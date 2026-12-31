# Docker 20: nginx, শুরু থেকে production

nginx কী, ভেতরে কীভাবে চলে, আর কীভাবে একে static site, reverse proxy, load balancer আর HTTPS-এর দরজা হিসেবে বসাবেন। এই ফাইল শেষে অচেনা কোনো server-এর nginx config খুলে আপনি বলতে পারবেন কোন request কোথায় যাবে, আর 502 বা 413 এলে কোন লাইনে হাত দিতে হবে।

ফাইল 08-এর পরে পড়লে সবচেয়ে সুবিধা, কারণ ওখানে nginx একবার চালিয়ে ফেলেছেন।

## 1. nginx কী

nginx (উচ্চারণ "ইঞ্জিন-এক্স") একটা **web server program**। একটা port-এ শোনে, HTTP request নেয়, উত্তর দেয়। বড় অফিসের reception-এর মতো ভাবুন: সবাই আগে ওখানে আসে, সে কাউকে নিজেই জবাব দেয়, কাউকে ঠিক ঘরে পাঠায়, কাউকে ঢুকতেই দেয় না। ভেতরের ঘর বদলালেও বাইরের লোক একই দরজা চেনে।

| ভূমিকা | কী করে |
|---|---|
| Static file server | HTML, CSS, JS, ছবি সরাসরি disk থেকে দেয় |
| Reverse proxy | request নিয়ে পেছনের app-কে (Kestrel, Node, Python) পাঠায় |
| Load balancer | একই app-এর কয়েকটা copy-র মধ্যে ভাগ করে |
| TLS termination | HTTPS এখানেই শেষ, ভেতরে HTTP |
| পাহারাদার | size-এর সীমা, rate limit, cache, compression |

**nginx আপনার C# code চালায় না।** Code চালায় Kestrel, nginx তার সামনে দাঁড়ায়। IIS-এ দুটো কাজ এক জায়গায় ছিল বলে এই ভাগটা প্রথমে নতুন লাগে।

```text
                     +--> /assets/*   file from disk, nginx answers itself
 browser --> nginx --+--> /api/*      proxy to Kestrel (.NET)
   443               +--> /admin/*    proxy to another app
                     +--> *.php, .env refused
```

নামের মিল থেকে একটা ভুল বোঝা এড়িয়ে যান। Kubernetes-এর community project "Ingress NGINX" মার্চ ২০২৬-এ retire হয়েছে। সেটা nginx-এর উপর বানানো আলাদা project। nginx নিজে আগের মতোই চালু আছে।

## 2. ভেতরে কীভাবে চলে

```text
 master process (root)         reads the config, opens port 80 and 443
   |-- worker process          handles thousands of connections
   |-- worker process          one worker for each CPU core
   +-- cache processes         only if a cache is configured
```

পুরোনো web server প্রতিটা connection-এর জন্য একটা thread বা process রাখত। দশ হাজার connection মানে দশ হাজার thread, বেশির ভাগ শুধু অপেক্ষায় বসে, অথচ RAM নিচ্ছে। nginx-এর একটা worker একাই হাজার হাজার connection দেখে: যার data এসেছে তার কাজ একটু করে, তারপর পরেরটা। C#-এর `async/await`-এর পেছনের ধারণাও এটাই।

এর দুটো ফল:

- কম RAM-এ অনেক connection। তাই ধীর mobile user-দের সামলানোর কাজ nginx-কে দেওয়া যায়, Kestrel মুক্ত থাকে।
- **Reload-এ connection কাটে না।** `nginx -s reload` দিলে master নতুন config দিয়ে নতুন worker চালায়, পুরোনো worker হাতের কাজ শেষ করে চলে যায়।

প্রতিটা proxy করা request দুটো connection নেয়, একটা browser-এর দিকে, একটা app-এর দিকে। `worker_connections 1024` থাকলে তাই এক worker প্রায় ৫০০ চলতি request সামলায়।

## 3. বসানো আর file-এর জায়গা

```bash
# on a server
sudo apt install -y nginx

# or with Docker, nothing to install
docker run --rm -p 8080:80 nginx:alpine
```

| Path | কী |
|---|---|
| `/etc/nginx/nginx.conf` | মূল config |
| `/etc/nginx/conf.d/*.conf` | প্রতিটা site-এর config, এখানে লিখুন |
| `/etc/nginx/sites-available`, `sites-enabled` | Ubuntu-র নিজের নিয়ম: প্রথমটায় file, দ্বিতীয়টায় symlink দিলে চালু |
| `/usr/share/nginx/html` | Docker image-এ default page |
| `/var/log/nginx/` | `access.log`, `error.log` |

| Command | কাজ |
|---|---|
| `sudo nginx -t` | config-এ ভুল আছে কিনা |
| `sudo nginx -T` | সব include সহ পুরো config ছাপায় |
| `sudo systemctl reload nginx` | connection না কেটে নতুন config |
| `docker compose exec proxy nginx -s reload` | container-এ একই কাজ |

**অভ্যাস করুন: `sudo nginx -t && sudo systemctl reload nginx`।** ভুল config নিয়ে `restart` দিলে nginx আর ওঠে না, আর তার পেছনের সব site একসাথে বন্ধ।

## 4. Config-এর গঠন

```nginx
# main context: the whole process
worker_processes auto;

events {
    worker_connections 1024;
}

http {
    # shared by every site
    include       mime.types;
    sendfile      on;

    server {                      # one site
        listen 80;
        server_name example.com;

        location / {              # one group of URLs in that site
            root /var/www/example;
        }
    }
}
```

- দুই রকম লেখা: **directive** (`listen 80;`, শেষে সেমিকোলন) আর **block** (`server { ... }`)।
- ভেতরের block বাইরেরটার setting পায়, আর নিজে লিখলে সেটা জেতে।
- `conf.d/*.conf`-এর file `http { }`-এর ভেতরে বসে। তাই সেখানে সরাসরি `server` লিখবেন, `http` না।
- সেমিকোলন ভুলে গেলে error দেখায় পরের লাইনে। "unknown directive" পেলে আগের লাইনটাও দেখুন।

## 5. Static site

```nginx
server {
    listen 80;
    server_name docs.example.com;
    root /var/www/docs;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

`/guide/a.html` চাইলে nginx দেয় `/var/www/docs/guide/a.html`।

`try_files` ক্রমে খোঁজে: এই নামে file আছে? folder আছে? নাহলে শেষেরটা। React বা Angular app-এ শেষেরটা `/index.html` দিন, কারণ `/orders/5` নামে কোনো file নেই, URL-টা browser-এর ভেতরের JavaScript সামলায়।

`root` আর `alias` গুলিয়ে যায়:

| লেখা | `/img/a.png` চাইলে কোন file |
|---|---|
| `location /img/ { root /data; }` | `/data/img/a.png`, পুরো URL যোগ হয় |
| `location /img/ { alias /data/pictures/; }` | `/data/pictures/a.png`, মেলা অংশ বদলে যায় |

`alias`-এ `location` আর path দুটোর শেষেই `/` রাখুন। একটায় বাদ গেলে `/img../` ধরনের URL দিয়ে বাইরের file পড়া যেতে পারে, এটা পরিচিত একটা security ভুল।

## 6. এক server-এ অনেক site

nginx আগে `listen` port দেখে, তারপর `Host` header-এর সাথে `server_name` মেলায়।

```nginx
server { listen 80; server_name shop.example.com;  location / { proxy_pass http://127.0.0.1:5001; } }
server { listen 80; server_name api.example.com;   location / { proxy_pass http://127.0.0.1:5002; } }

# Anything else, such as bots that try the bare IP address.
server {
    listen 80 default_server;
    server_name _;
    return 444;                   # close the connection without an answer
}
```

কোনোটা না মিললে যায় `default_server`-এ। সেটা না লিখলে **প্রথম `server` block-টাই** default হয়ে যায়। "নতুন domain দিলাম, অন্য site খুলছে"-র কারণ প্রায় সবসময় এটাই।

## 7. `location` কীভাবে মেলে

nginx-এর সবচেয়ে বেশি ভুল বোঝা অংশ। Config-এ আগে লেখা মানেই আগে মেলে না।

| লেখা | ধরন |
|---|---|
| `location = /health` | হুবহু এই URL |
| `location ^~ /assets/` | এই দিয়ে শুরু, মিললে regex আর দেখবে না |
| `location ~ \.php$` | regex, ছোট-বড় অক্ষর আলাদা |
| `location ~* \.(png\|jpg)$` | regex, ছোট-বড় এক |
| `location /api/` | এই দিয়ে শুরু |

ক্রমটা:

```text
 1. exact match (=)             found? use it, stop
 2. longest matching prefix     remember it; has ^~ ? use it, stop
 3. regex, in file order        first one that matches wins, stop
 4. nothing matched in step 3   use the prefix remembered in step 2
```

মানে prefix-এর মধ্যে **সবচেয়ে লম্বাটা** জেতে, regex-এর মধ্যে **আগে লেখাটা**, আর regex সাধারণ prefix-কে হারায়।

```nginx
location /            { ... }   # A
location /api/        { ... }   # B
location ^~ /assets/  { ... }   # C
location ~* \.png$    { ... }   # D
```

| URL | কে | কেন |
|---|---|---|
| `/about` | A | আর কিছু মেলে না |
| `/api/tasks` | B | A-র চেয়ে লম্বা |
| `/api/chart.png` | **D** | regex সাধারণ prefix B-কে হারায় |
| `/assets/logo.png` | C | `^~` থাকায় regex দেখা হয় না |

তৃতীয় সারির মতো ঘটনায় app-এর তৈরি করা ছবি 404 হয়ে যায়। Regex কম ব্যবহার করুন, `^~` আর prefix দিয়ে বেশির ভাগ কাজ চলে।

## 8. Reverse proxy: .NET app-এর সামনে

```nginx
location / {
    proxy_pass http://127.0.0.1:5000;

    proxy_http_version 1.1;
    proxy_set_header Host              $host;
    proxy_set_header X-Real-IP         $remote_addr;
    proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

| Header | না দিলে |
|---|---|
| `Host` | app নিজের নাম ভাবে `127.0.0.1:5000`, তৈরি করা link আর redirect ভুল হয় |
| `X-Forwarded-For` | log আর rate limit-এ সবার IP nginx-এর IP |
| `X-Forwarded-Proto` | app ভাবে `http`, HTTPS redirect ঘুরপাক খায় |

App-এ `UseForwardedHeaders()` না থাকলে এই header পাঠিয়েও লাভ নেই। ফাইল 06-এর `Program.cs` দেখুন।

### শেষের `/`-এর ফাঁদ

```nginx
location /api/ { proxy_pass http://app:8080;  }   # app receives /api/tasks
location /api/ { proxy_pass http://app:8080/; }   # app receives /tasks
```

`proxy_pass`-এ port-এর পরে কিছু থাকলে, শুধু `/` হলেও, `location`-এর মেলা অংশটা **কেটে** সেটা বসে। এক অক্ষরের জন্য পুরো API 404 দেয়। App কোন path পাচ্ছে সেটা app-এর log-এ দেখুন, আন্দাজ করবেন না।

### Buffer

nginx app-এর উত্তর আগে নিজে জমিয়ে নেয়, তারপর ধীরে ধীরে client-কে দেয়। তাই ধীর mobile network-এর জন্য Kestrel আটকে থাকে না। দুই জায়গায় এটা বাধা:

- **Streaming বা Server-Sent Events:** লেখা টুকরো টুকরো না এসে একবারে আসে। ওই `location`-এ `proxy_buffering off;`।
- **বড় cookie:** ASP.NET Core Identity-র cookie বড় হলে 502, আর log-এ `upstream sent too big header`:

```nginx
proxy_buffer_size       16k;
proxy_buffers           8 16k;
proxy_busy_buffers_size 32k;
```

### WebSocket আর SignalR

```nginx
# in the http context, so directly in conf.d and outside "server"
map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}

server {
    # ...
    location /hubs/ {
        proxy_pass http://app:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade    $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_set_header Host       $host;
        proxy_read_timeout 1h;
    }
}
```

এটা না দিলে SignalR চুপচাপ ধীর পদ্ধতিতে (long polling) নেমে যায়। চলে, তাই কেউ টের পায় না, শুধু চাপ বাড়ে। `proxy_read_timeout`-এর default 60 সেকেন্ড, এর মধ্যে কোনো data না এলে connection কাটা পড়ে।

## 9. Load balancing

```nginx
upstream tasks_api {
    least_conn;
    server 10.0.10.11:8080 max_fails=3 fail_timeout=10s;
    server 10.0.10.12:8080 max_fails=3 fail_timeout=10s;
    server 10.0.10.13:8080 backup;
    keepalive 32;
}

server {
    listen 80;
    location / {
        proxy_pass http://tasks_api;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
    }
}
```

| পদ্ধতি | কীভাবে ভাগ | কখন |
|---|---|---|
| কিছু না লিখলে | পালা করে | সব server এক রকম |
| `weight=3` | বেশি ওজনে বেশি request | server ছোট-বড় |
| `least_conn` | যার হাতে কাজ কম | request-এর সময় কম-বেশি |
| `ip_hash` | এক IP সবসময় এক server-এ | session memory-তে, একাধিক copy-র SignalR |

- **`max_fails` আর `fail_timeout`:** ১০ সেকেন্ডের মধ্যে ৩ বার connect ব্যর্থ হলে ওই server ১০ সেকেন্ড বাদ। Open source nginx **আগে থেকে** health check করে না, আসল request ব্যর্থ হলে তবেই জানে। আগে থেকে দেখা চাইলে NGINX Plus, HAProxy, Caddy বা AWS ALB।
- **একজন ব্যর্থ হলে পরেরজন:** GET-এ নিজে থেকেই হয়। POST পাঠানো হয়ে গেলে হয় না, কারণ তাতে একই order দুবার হতে পারত।
- **`keepalive`:** app-এর সাথে connection খোলা রাখে, প্রতিবার নতুন করে হাত মেলাতে হয় না। কাজ করতে `proxy_http_version 1.1` আর খালি `Connection` header লাগে।

### Container-এর IP বদলালে

nginx `upstream`-এর নাম শুধু চালু হওয়ার সময় একবার IP-তে বদলায়। Container নতুন হলে IP বদলাতে পারে, তখন টানা 502। দুই সমাধান:

```nginx
resolver 127.0.0.11 valid=10s;

# way 1: a variable, works on every version
location / {
    set $target http://api:8080;
    proxy_pass $target;
}

# way 2: nginx 1.27.3 or newer, keeps the load balancing features
upstream tasks_api {
    zone tasks_api 64k;
    server api:8080 resolve;
}
```

`127.0.0.11` শুধু Docker-এর ভেতরে চলে। Server-এ বা Kubernetes-এ সেখানকার নিজের DNS দিন।

## 10. HTTPS

### Certificate

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d example.com -d www.example.com
sudo certbot renew --dry-run
```

Certbot Let's Encrypt থেকে certificate আনে, config-এ লাইন বসায়, আর নবায়নের timer চালু করে। আগে DNS ঠিক থাকতে হবে, আর port 80 বাইরে থেকে খোলা। Port 80 "এখন তো HTTPS" ভেবে বন্ধ করে দিলে নবায়নও ব্যর্থ হয়, আর টের পান মেয়াদ শেষের দিন।

### Config

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name example.com www.example.com;
    return 301 https://example.com$request_uri;
}

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    http2 on;
    server_name example.com;

    ssl_certificate     /etc/letsencrypt/live/example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;
    ssl_protocols       TLSv1.2 TLSv1.3;
    ssl_session_cache   shared:TLS:10m;

    add_header Strict-Transport-Security "max-age=31536000" always;

    location / { proxy_pass http://127.0.0.1:5000; }
}
```

- `fullchain.pem` দিন, `cert.pem` না। মাঝের certificate ছাড়া browser চলে, কিন্তু mobile app আর অন্য server-এর call ব্যর্থ হয়।
- `http2 on;` nginx 1.25.1 থেকে। পুরোনোতে লেখা হতো `listen 443 ssl http2;`।
- `Strict-Transport-Security` দেওয়ার আগে নিশ্চিত হোন HTTPS ঠিকঠাক চলে। Browser এক বছর আর HTTP-তে ফিরবে না।

Certificate-এর ঝামেলা একেবারে না চাইলে Caddy, ফাইল 10-এ আছে। দুটোই ঠিক সিদ্ধান্ত।

## 11. গতি: compression আর cache

```nginx
# conf.d/performance.conf
gzip            on;
gzip_vary       on;
gzip_proxied    any;
gzip_min_length 1024;
gzip_types      text/css application/javascript application/json image/svg+xml;
```

`gzip_types` না লিখলে শুধু HTML ছোট হয়। JPG, PNG, ZIP তালিকায় দেবেন না, ওগুলো আগে থেকেই compressed।

**Browser cache:**

```nginx
location ^~ /assets/ {
    root /var/www/app;
    add_header Cache-Control "public, max-age=31536000, immutable";
}
```

শুধু সেই file-এ, যার নামে hash আছে (`app.3f2a9c.js`)। Content বদলালে নাম বদলায়, তাই এক বছর রাখা নিরাপদ। `index.html`-এ কখনো না।

**nginx নিজে cache:**

```nginx
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=api:10m max_size=1g inactive=10m;

server {
    # ...
    location /api/public/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_cache           api;
        proxy_cache_valid     200 1m;
        proxy_cache_use_stale error timeout updating http_500 http_502 http_503;
        proxy_cache_lock      on;
        add_header X-Cache-Status $upstream_cache_status;
    }
}
```

`use_stale` থাকলে app মরলেও কিছুক্ষণ পুরোনো উত্তর যায়। `X-Cache-Status`-এ `HIT` বা `MISS` দেখে বুঝবেন কাজ হচ্ছে কিনা।

> **বিপদ:** login করা ব্যবহারকারীর page cache করবেন না। একজনের তথ্য আরেকজন দেখে ফেলবে। শুধু সবার জন্য এক এমন URL-এ cache দিন। উত্তরে `Set-Cookie` থাকলে nginx নিজেই cache করে না, `proxy_ignore_headers` দিয়ে সেই রক্ষাটা বন্ধ করবেন না।

## 12. সীমা আর rate limit

```nginx
# http context
limit_req_zone  $binary_remote_addr zone=general:10m rate=10r/s;
limit_req_zone  $binary_remote_addr zone=login:10m   rate=5r/m;
limit_req_status 429;

server {
    # ...
    client_max_body_size 20m;

    location / {
        limit_req zone=general burst=20 nodelay;
        proxy_pass http://127.0.0.1:5000;
    }

    location = /account/login {
        limit_req zone=login burst=5 nodelay;
        proxy_pass http://127.0.0.1:5000;
    }
}
```

- `rate=10r/s` মানে প্রতি ১০০ ms-এ একটা। একটা page একসাথে ১৫টা file চাইলে সেটাই সীমা ছাড়ায়, তাই `burst` লাগে। `nodelay` মানে burst-এর ভেতরেরগুলো আটকে না রেখে সাথে সাথে।
- `limit_req_status` না দিলে 503 যায়, আর দেখে মনে হয় server নষ্ট।
- সামনে আরেকটা load balancer বা CDN থাকলে `$binary_remote_addr` সবার জন্য একই হয়, তখন **সবাই একসাথে block**। আগে `real_ip` ঠিক করুন:

```nginx
set_real_ip_from 10.0.0.0/16;         # only your own load balancer
real_ip_header   X-Forwarded-For;
real_ip_recursive on;
```

| Directive | Default | বদলাবেন যখন |
|---|---|---|
| `client_max_body_size` | 1m | upload-এ 413 |
| `proxy_connect_timeout` | 60s | 5s করুন, মরা app-এর জন্য এক মিনিট বসে থাকবেন কেন |
| `proxy_read_timeout` | 60s | লম্বা report, শুধু ওই `location`-এ |
| `keepalive_timeout` | 75s | সাধারণত না |

বড় upload-এ তিন জায়গায় সীমা থাকে: nginx, Kestrel (`MaxRequestBodySize`, default প্রায় 28.6 MB) আর form-এর `MultipartBodyLengthLimit`। তিনটাই মেলাতে হয়।

## 13. নিরাপত্তা

```nginx
server_tokens off;                                   # hide the version number

add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;

location ~ /\.(?!well-known) { return 404; }         # .git, .env

location /metrics {
    allow 10.0.0.0/16;
    deny  all;
    proxy_pass http://127.0.0.1:5000;
}
```

**`add_header`-এর ফাঁদ:** কোনো `location`-এ একটাও `add_header` লিখলে বাইরের **সব** `add_header` সেখানে বাদ যায়। যোগ হয় না, বদলে যায়। `/assets/`-এ শুধু `Cache-Control` দিলেন, আর সেখানে security header-গুলো চুপচাপ উধাও। সব header একটা file-এ রেখে প্রতিটা জায়গায় `include` করুন।

`always` না লিখলে 404 বা 500 উত্তরে header যায় না।

Folder-এর তালিকা দেখানো (`autoindex on`) public site-এ দেবেন না।

## 14. Log

```nginx
log_format timed escape=json
  '{"time":"$time_iso8601","ip":"$remote_addr","host":"$host","request":"$request",'
  '"status":$status,"bytes":$body_bytes_sent,"total":$request_time,'
  '"app":"$upstream_response_time","upstream":"$upstream_addr"}';

access_log /var/log/nginx/access.log timed;
```

সবচেয়ে দামি দুটো ঘর:

| `total` | `app` | মানে |
|---|---|---|
| বেশি | বেশি | app বা database ধীর |
| বেশি | কম | client-এর network ধীর, বা বড় file |
| কম | `-` | nginx নিজেই উত্তর দিয়েছে |

"Site ধীর" অভিযোগে প্রথম প্রশ্ন "কার দোষ", তার উত্তর এই দুই সংখ্যায়।

Official Docker image log পাঠায় stdout আর stderr-এ, তাই `docker compose logs proxy` দিলেই দেখা যায়।

## 15. Docker-এ nginx

```yaml
services:
  proxy:
    image: nginx:1.30-alpine
    ports: ["80:80", "443:443"]
    volumes:
      - ./nginx/conf.d:/etc/nginx/conf.d:ro
      - ./certs:/etc/nginx/certs:ro
    healthcheck:
      test: ["CMD", "wget", "-q", "--spider", "http://127.0.0.1/nginx-health"]
      interval: 10s
    restart: unless-stopped
```

Health check-এর জন্য config-এ:

```nginx
location = /nginx-health { access_log off; return 200 "ok"; }
```

- **Folder mount করুন, একটা file না।** অনেক editor save করার সময় নতুন file বানিয়ে পুরোনোটার জায়গায় বসায়। Container তখনো পুরোনোটা ধরে আছে, আর আপনি `reload` দিয়েও বদল দেখেন না।
- **`proxy_pass http://localhost:5000` container-এ কাজ করবে না।** ওখানে `localhost` মানে nginx-এর নিজের container। Service-এর নাম দিন: `http://api:8080`।
- **Environment variable config-এ সরাসরি বসে না।** Official image-এর সুবিধা: `/etc/nginx/templates/site.conf.template` রাখলে চালু হওয়ার সময় `${API_HOST}` বদলে `conf.d/site.conf` বানায়।
- **`host not found in upstream "api"`** লিখে nginx চালুই না হলে: ওই নামের container এখনো নেই, বা এক network-এ না। `depends_on` দিন, বা section 9-এর variable-এর নিয়ম।
- **Non-root চাইলে** `nginxinc/nginx-unprivileged`, port 8080-তে শোনে।

`nginx:alpine` না লিখে version দিন। nginx-এর জোড় সংখ্যার version (1.28, 1.30) stable, বিজোড় (1.29, 1.31) mainline, যেখানে নতুন feature আগে আসে। দুটোই production-এ চলে।

## 16. সব মিলিয়ে একটা config

```nginx
# /etc/nginx/conf.d/shop.conf : React front end, .NET API, HTTPS

limit_req_zone $binary_remote_addr zone=api:10m rate=20r/s;
limit_req_status 429;

map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}

upstream shop_api {
    least_conn;
    server 127.0.0.1:5001 max_fails=3 fail_timeout=10s;
    server 127.0.0.1:5002 max_fails=3 fail_timeout=10s;
}

server {
    listen 80;
    server_name shop.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    http2 on;
    server_name shop.example.com;

    ssl_certificate     /etc/letsencrypt/live/shop.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/shop.example.com/privkey.pem;
    ssl_protocols       TLSv1.2 TLSv1.3;

    server_tokens        off;
    client_max_body_size 20m;
    root                 /var/www/shop;

    include snippets/security-headers.conf;

    # Front end. Unknown paths belong to the client-side router.
    location / {
        try_files $uri /index.html;
    }

    location = /index.html {
        include snippets/security-headers.conf;
        add_header Cache-Control "no-cache" always;
    }

    location ^~ /assets/ {
        include snippets/security-headers.conf;
        add_header Cache-Control "public, max-age=31536000, immutable";
        try_files $uri =404;
    }

    # API
    location /api/ {
        limit_req zone=api burst=40 nodelay;
        proxy_pass http://shop_api;
        include snippets/proxy.conf;
    }

    # SignalR
    location /hubs/ {
        proxy_pass http://shop_api;
        include snippets/proxy.conf;
        proxy_read_timeout 1h;
    }

    location ~ /\.(?!well-known) { return 404; }
}
```

```nginx
# /etc/nginx/snippets/proxy.conf
proxy_http_version    1.1;
proxy_connect_timeout 5s;
proxy_set_header Host              $host;
proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
proxy_set_header X-Forwarded-Proto $scheme;
proxy_set_header Upgrade           $http_upgrade;
proxy_set_header Connection        $connection_upgrade;
```

`snippets/security-headers.conf`-এ section 13-এর `add_header` তিনটা। API-র দুই copy-তে SignalR চালালে `least_conn`-এর বদলে `ip_hash` দিন।

## 17. ভাঙলে কোথায় দেখবেন

ক্রম: `nginx -t`, তারপর `error.log`, তারপর nginx-এর machine বা container থেকেই `curl` দিয়ে app-কে সরাসরি।

| লক্ষণ | `error.log`-এ | সমাধান |
|---|---|---|
| 502 | `connect() failed (111: Connection refused)` | app বন্ধ, ভুল port, বা container-এ `localhost` |
| 502 | `upstream prematurely closed connection` | app request-এর মাঝে মরেছে, app-এর log দেখুন |
| 502 | `upstream sent too big header` | `proxy_buffer_size` |
| 502 | `connect() to ... failed (13: Permission denied)` | RHEL ধরনের OS-এ SELinux: `setsebool -P httpd_can_network_connect 1` |
| 504 | `upstream timed out` | ধীর query খুঁজুন, শেষে timeout |
| 413 | `client intended to send too large body` | `client_max_body_size` |
| 403 | `Permission denied` বা `directory index ... is forbidden` | worker-এর user file পড়তে পারে না, বা `index.html` নেই |
| 404 | `open() "/wrong/path" failed` | `root` না `alias`, log-এ আসল path লেখা আছে |
| ভুল site খোলে | কিছু না | `server_name` মেলেনি, `default_server`-এ গেছে |
| Redirect ঘুরপাক | কিছু না | `X-Forwarded-Proto` নেই, বা CDN HTTP-তে আসছে |
| বদল করেছি, কাজ হয় না | কিছু না | reload দেননি, বা `nginx -T`-তে দেখুন file টা আদৌ পড়ছে কিনা |

## 18. nginx, না অন্য কিছু

| | ভালো যেখানে | কম ভালো যেখানে |
|---|---|---|
| nginx | সব জায়গায় চেনা, দ্রুত, static file | HTTPS আলাদা বসাতে হয়, config-এ ফাঁদ আছে |
| Caddy | নিজে নিজে HTTPS, ছোট config | কম উদাহরণ, কম লোক জানে |
| Traefik | container label দেখে নিজে route বানায় | debug কঠিন, শিখতে সময় |
| HAProxy | load balancing-এ সেরা | static file দেয় না |
| IIS | Windows, Windows login | শুধু Windows |
| YARP | C#-এ নিজের proxy, .NET দলের জন্য | নিজেকে চালাতে হয় |
| AWS ALB | server সামলাতে হয় না, health check আছে | মাসিক দাম, শুধু AWS |

ALB-র পেছনে ECS-এ থাকলে nginx সাধারণত লাগে না, ALB একই কাজ করে। এক server-এ কয়েকটা site চালালে nginx বা Caddy লাগেই।

## নিজেকে পরীক্ষা করুন

**১. nginx আর Kestrel-এর তফাত এক লাইনে?**

<details><summary>উত্তর</summary>

Kestrel আপনার .NET code চালায়, nginx সামনে দাঁড়িয়ে HTTPS, static file, ভাগ করা আর সীমার কাজ করে, তারপর request Kestrel-কে দেয়।

</details>

**২. `location /api/` আর `location ~* \.png$` দুটোই আছে। `/api/chart.png` কোথায় যাবে?**

<details><summary>উত্তর</summary>

Regex-এ। nginx সবচেয়ে লম্বা prefix মনে রাখে, কিন্তু তাতে `^~` না থাকলে regex দেখে, আর মিললে regex জেতে। API-তে রাখতে `location ^~ /api/` লিখুন।

</details>

**৩. `proxy_pass http://app:8080;` আর `proxy_pass http://app:8080/;`, `location /api/`-এর ভেতরে। `/api/tasks`-এ app কী পায়?**

<details><summary>উত্তর</summary>

প্রথমটায় `/api/tasks`, দ্বিতীয়টায় `/tasks`। শেষে `/` থাকলে `location`-এর মেলা অংশ কেটে সেটা বসে।

</details>

**৪. `/assets/`-এ `Cache-Control` যোগ করার পর সেখানে `X-Content-Type-Options` আর আসছে না। কেন?**

<details><summary>উত্তর</summary>

ভেতরের block-এ একটা `add_header` থাকলেই বাইরের সব `add_header` বাদ যায়। Header-গুলো একটা snippet-এ রেখে ওখানেও `include` করুন।

</details>

**৫. CDN বসানোর পর rate limit সবাইকে একসাথে আটকাচ্ছে। কেন?**

<details><summary>উত্তর</summary>

এখন সব request CDN-এর IP থেকে আসে, তাই nginx সবাইকে একজন ভাবে। `set_real_ip_from`-এ CDN-এর range আর `real_ip_header` দিন, তাহলে আসল client-এর IP ধরে গুনবে।

</details>

**৬. Log-এ `request_time` 9.2, `upstream_response_time` 0.05। App কি ধীর?**

<details><summary>উত্তর</summary>

না, app 50 ms-এ উত্তর দিয়েছে। বাকি সময় গেছে client-কে পাঠাতে: ধীর network বা বড় response। Compression, ছোট response বা CDN দেখুন।

</details>

**৭. কেন `restart` না দিয়ে `nginx -t && reload`?**

<details><summary>উত্তর</summary>

`-t` ভুল config আগেই ধরে, আর reload চলতি connection কাটে না। ভুল config নিয়ে restart দিলে nginx ওঠে না, পেছনের সব site বন্ধ হয়।

</details>
