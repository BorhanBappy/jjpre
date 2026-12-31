# Docker 03: Networking

এই ফাইল শেষে আপনি "connect হচ্ছে না" শুনলে জানবেন ঠিক কোন স্তরে দেখতে হবে, `10.0.0.0/16` পড়তে পারবেন, আর 502, 503, 504-এর কোনটা কার দোষ তা বলতে পারবেন। Docker-এর network, AWS-এর VPC আর Kubernetes-এর Service সবই এই একই কয়টা ধারণা।

## 1. স্তরগুলো

```text
 Layer            question it answers          example       tool to check it
 ---------------  ---------------------------  ------------  -----------------
 Application (7)  what do they say?            HTTP, DNS     curl -v, dig
 TLS              is it private and genuine?   HTTPS         openssl s_client
 Transport (4)    which program?               TCP port 443  nc -zv, ss
 Network (3)      which machine?               IP address    ping, ip r
 Link (2)         which cable or Wi-Fi?        MAC address   ip link
```

এই ছবির আসল ব্যবহার debug-এ: **নিচ থেকে উপরে দেখুন।** IP পর্যন্ত পৌঁছায় না, অথচ HTTP header নিয়ে মাথা ঘামানো সময় নষ্ট।

## 2. IP address

IPv4 হলো চারটা সংখ্যা, প্রতিটা 0 থেকে 255, মোট 32 bit: `192.168.1.25`।

**Private range**, যেগুলো internet-এ চলে না, নিজের network-এর ভেতরে যে কেউ ব্যবহার করে:

| Range | কোথায় দেখেন |
|---|---|
| `10.0.0.0/8` | অফিস, AWS VPC |
| `172.16.0.0/12` | Docker-এর default network |
| `192.168.0.0/16` | বাসার router |

বিশেষ ঠিকানা:

- `127.0.0.1` বা `localhost`: এই machine নিজেই। **Container-এর ভেতরে `localhost` মানে সেই container, আপনার laptop না।** নতুনদের সবচেয়ে বড় বিভ্রান্তি এটা।
- `0.0.0.0`: শোনার সময় লিখলে "আমার সব ঠিকানায় শোনো"।
- `169.254.169.254`: cloud-এর ভেতরে machine-এর নিজের তথ্য পাওয়ার ঠিকানা।

### IPv6

128 bit, যেমন `2001:db8::1`। ঠিকানার অভাব নেই, তাই NAT লাগে না। AWS public IPv4-এর জন্য আলাদা দাম নেয় (ঘণ্টায় $0.005), IPv6-এর জন্য না। `localhost` কখনো `127.0.0.1`, কখনো `::1` হয়। App শুধু একটায় শুনলে অন্যটায় "connection refused" আসে।

## 3. CIDR: `/16`, `/24` মানে কী

`10.0.0.0/16`-এর `/16` বলছে প্রথম 16 bit network-এর নাম, বাকি 16 bit machine-এর জন্য।

| CIDR | কত ঠিকানা | কোন অংশ বদলায় |
|---|---|---|
| `/32` | 1 | কিছুই না, একটাই machine |
| `/28` | 16 | শেষ সংখ্যার একটু |
| `/24` | 256 | শেষ সংখ্যা |
| `/16` | 65,536 | শেষ দুটো |
| `/8` | 1.6 কোটি | শেষ তিনটা |
| `/0` | সব | পুরো internet |

মনে রাখার উপায়: সংখ্যা যত বড়, network তত ছোট। প্রতি এক বাড়লে অর্ধেক।

একটা VPC ভাগ করা:

```text
 10.0.0.0/16          whole VPC, 65,536 addresses
   10.0.0.0/24        public subnet, zone a
   10.0.1.0/24        public subnet, zone b
   10.0.10.0/24       private subnet, zone a
   10.0.11.0/24       private subnet, zone b
```

AWS প্রতি subnet-এ ৫টা ঠিকানা নিজে রাখে, তাই `/24`-এ ব্যবহারযোগ্য 251।

**দুই network-এর range যেন এক না হয়।** অফিসের VPN `172.17.0.0/16` আর Docker-এর default-ও তাই হলে, VPN-এর ওপারের server-এ যেতে গিয়ে packet নিজের Docker-এই আটকে যায়।

## 4. Subnet, gateway, routing

একই subnet-এর machine একে অন্যকে সরাসরি পায়। বাইরের হলে packet যায় **gateway**-তে, সে পরের জায়গায় পাঠায়। কোথায় পাঠাতে হবে তার তালিকা route table:

```text
$ ip r
default via 192.168.1.1 dev eth0          everything else goes to the router
172.17.0.0/16 dev docker0                 Docker's own network
192.168.1.0/24 dev eth0                   my own subnet, direct
```

সবচেয়ে নির্দিষ্ট route জেতে, মানে `/24` আগে, `default` সবার শেষে। AWS-এ "public subnet" আর "private subnet"-এর একমাত্র তফাত এই table-এ: public-এর `default` যায় internet gateway-তে।

## 5. NAT

বাসার দশটা যন্ত্র একটা public IP দিয়ে internet-এ যায়। Router বের হওয়ার সময় ভেতরের ঠিকানা বদলে নিজেরটা বসায়, আর মনে রাখে উত্তর এলে কাকে দেবে। এটাই NAT।

ফল: **ভেতর থেকে বাইরে যাওয়া যায়, বাইরে থেকে ভেতরে সরাসরি আসা যায় না।**

| জায়গা | NAT কে করে |
|---|---|
| বাসা | router |
| Docker | host-এর iptables। `-p 8080:80` মানে উল্টো NAT: host-এর 8080-এ এলে container-এর 80-এ পাঠাও |
| AWS private subnet | NAT Gateway, ঘণ্টা আর GB দুভাবেই দাম |

## 6. TCP আর UDP

**TCP** আগে হাত মেলায়, তারপর কথা, হারালে আবার পাঠায়, ক্রম ঠিক রাখে।

```text
 client                         server
   | ---- SYN ------------------> |     can we talk?
   | <--- SYN, ACK -------------- |     yes
   | ---- ACK ------------------> |     ok, starting
   | ==== data ================== |
   | ---- FIN ------------------> |     done
```

HTTP/1.1, HTTP/2, database, SSH সব TCP। **UDP** হাত মেলায় না, হারালে হারাল। DNS, ভিডিও call আর HTTP/3 (QUIC) UDP-র উপর।

তিনটা ফল, তিনটা আলাদা অর্থ:

| কী দেখলেন | মানে | কোথায় দেখবেন |
|---|---|---|
| সাথে সাথে **connection refused** | Machine-এ পৌঁছেছেন, ওই port-এ কেউ শুনছে না | app চলছে? ঠিক port? `127.0.0.1`-এ শুনছে? |
| অপেক্ষার পর **timeout** | Packet হারিয়ে যাচ্ছে, প্রায় সবসময় firewall | security group, ufw, route |
| **connection reset** | হাত মিলেছিল, তারপর ওপাশ কেটে দিয়েছে | app crash, proxy limit, TLS-এর port-এ HTTP |

এই একটা টেবিল মনে রাখলে network সমস্যার অর্ধেক সময় বাঁচে।

### Port

0 থেকে 65535। 1024-এর নিচের port নিতে Linux-এ সাধারণত root লাগে।

| Port | কে | Port | কে |
|---|---|---|---|
| 22 | SSH | 1433 | SQL Server |
| 53 | DNS | 3306 | MySQL |
| 80, 443 | HTTP, HTTPS | 5432 | PostgreSQL |
| 25, 587 | mail পাঠানো | 6379 | Redis |
| 3389 | RDP | 5672 | RabbitMQ |

বেশির ভাগ cloud 25 port বন্ধ রাখে spam ঠেকাতে। Mail পাঠাতে 587 দিয়ে SES বা SendGrid-এর মতো service নিন।

## 7. DNS

নাম থেকে IP বের করার ফোনবই।

```text
 browser -> OS cache -> resolver (ISP, 1.1.1.1)
              resolver -> root server:      who handles .com?
              resolver -> .com server:      who handles example.com?
              resolver -> example.com's NS: what is api.example.com?
              resolver <- 203.0.113.10, keep it for TTL seconds
```

| Record | কাজ | উদাহরণ |
|---|---|---|
| A | নাম → IPv4 | `api → 203.0.113.10` |
| AAAA | নাম → IPv6 | |
| CNAME | নাম → অন্য নাম | `www → example.com` |
| MX | mail কোথায় যাবে | |
| TXT | প্রমাণ, SPF, DKIM | domain-এর মালিক প্রমাণ |
| NS | এই zone কে চালায় | |
| CAA | কোন CA certificate দিতে পারবে | |

- `example.com`-এর মতো মূল নামে CNAME দেওয়া যায় না। Route 53-এর **Alias** এই সমস্যার সমাধান, load balancer-এর IP বদলালেও কাজ করে।
- **TTL**: কতক্ষণ সবাই পুরোনো উত্তর মনে রাখবে। Server বদলানোর এক-দুই দিন আগে TTL 60 সেকেন্ডে নামান, কাজ শেষে আবার বাড়ান। "DNS propagation" বলতে আসলে এই cache শেষ হওয়াকেই বোঝায়।

```bash
dig +short api.example.com            # just the answer
dig api.example.com @1.1.1.1          # ask another resolver
dig +trace api.example.com            # follow the whole path
ipconfig /flushdns                    # Windows: forget the cache
```

Docker আর Kubernetes-এর নিজের ছোট DNS আছে। Container-এ `db` লিখলে Docker-এর `127.0.0.11` উত্তর দেয়। `/etc/hosts` file DNS-এর আগে দেখা হয়, test-এ কাজে লাগে।

## 8. HTTP

```text
 POST /tasks HTTP/1.1                 method, path
 Host: api.example.com                which site on this server
 Content-Type: application/json       headers
 Authorization: Bearer eyJ...

 {"title":"learn docker"}             body
```

```text
 HTTP/1.1 201 Created
 Content-Type: application/json
 Location: /tasks/1

 {"id":1,"title":"learn docker"}
```

`Host` header-এর কারণেই এক IP-তে শত শত site চলে: proxy এটা দেখে ঠিক app-এ পাঠায়।

| Code | মানে | কার দোষ |
|---|---|---|
| 200, 201, 204 | ঠিক আছে | |
| 301, 308 | স্থায়ীভাবে অন্য ঠিকানা | browser মনে রাখে, সাবধানে দিন |
| 302, 307 | আপাতত অন্য ঠিকানা | |
| 304 | বদলায়নি, নিজের copy নাও | |
| 400 | request-এর গঠন ভুল | client |
| 401 | কে আপনি জানি না | client, login |
| 403 | চিনি, কিন্তু অনুমতি নেই | client, permission |
| 404 | নেই | |
| 413 | body বেশি বড় | proxy-র সীমা, nginx `client_max_body_size` |
| 429 | অনেক বেশি request | client |
| 500 | app-এর ভেতরে exception | app |
| 502 | proxy app-কে পায়নি, বা আধা উত্তর পেয়েছে | app বন্ধ বা crash |
| 503 | এখন নিতে পারছি না | কোনো সুস্থ app নেই, বা চাপ বেশি |
| 504 | app সময়মতো উত্তর দেয়নি | app বা database ধীর |

### 502, 503, 504 আলাদা করা

তিনটাই আসে **proxy বা load balancer থেকে**, app থেকে না। তাই app-এর log-এ হয়তো কিছুই পাবেন না।

- **502**: proxy app-এ connect করতে গিয়ে ব্যর্থ। App চলছে? ঠিক port? সম্প্রতি restart? Memory শেষ হয়ে মরেছে?
- **503**: load balancer-এর পেছনে একটাও সুস্থ copy নেই। Health check-এর path ঠিক আছে?
- **504**: app বেঁচে আছে, কিন্তু সীমার মধ্যে (nginx আর ALB দুটোরই default 60 সেকেন্ড) উত্তর নেই। ধীর query খুঁজুন। Timeout বাড়ানো বেশির ভাগ সময় শুধু সমস্যা ঢাকে।

### HTTP/1.1, 2, 3

| | HTTP/1.1 | HTTP/2 | HTTP/3 |
|---|---|---|---|
| নিচে | TCP | TCP | QUIC (UDP) |
| এক connection-এ | একবারে একটা request | অনেকগুলো একসাথে | অনেকগুলো, একটা আটকালে বাকিরা না |
| কোথায় | proxy থেকে app | browser থেকে proxy | mobile, দুর্বল network |

gRPC-র HTTP/2 লাগে। WebSocket আর SignalR চাইলে nginx-এ `Upgrade` আর `Connection` header পাঠাতে হয়, Caddy আর ALB নিজেই করে।

## 9. TLS আর HTTPS

তিনটা কাজ: কেউ পড়তে পারবে না, কেউ মাঝপথে বদলাতে পারবে না, আর server সত্যিই সে, যে সে বলছে।

```text
 client  -- hello, I want api.example.com (SNI) -->            server
 client  <- certificate: "api.example.com", signed by a CA --  server
 client     checks: name matches? not expired? CA trusted?
 both       agree on a session key (asymmetric, slow, once)
 both       talk with that key (symmetric, fast)
```

- **Certificate** বলে "এই public key এই domain-এর", আর একটা **CA** (যেমন Let's Encrypt) তাতে সই করে। Browser CA-দের তালিকা আগে থেকে বিশ্বাস করে।
- **Let's Encrypt** free। মেয়াদ ছোট, আর দিন দিন আরও ছোট হচ্ছে। তাই হাতে নবায়ন বাদ, Caddy, certbot বা ACM দিয়ে automatic।
- **TLS termination:** proxy বা load balancer HTTPS শেষ করে, ভেতরে HTTP। App-কে `X-Forwarded-Proto` দিয়ে জানাতে হয় আসল request HTTPS ছিল।
- **HSTS** header browser-কে বলে এই site-এ আর কখনো HTTP-তে যাবে না।

```bash
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -issuer -dates
```

| Error | কারণ |
|---|---|
| certificate has expired | নবায়ন হয়নি, বা server-এর ঘড়ি ভুল |
| hostname mismatch | certificate অন্য নামের |
| unable to get local issuer certificate | মাঝের certificate পাঠানো হয়নি, বা container-এ CA তালিকা নেই, বা অফিসের proxy মাঝে |
| wrong version number | HTTP port-এ HTTPS বলছেন |

Code-এ certificate যাচাই বন্ধ করা (`ServerCertificateCustomValidationCallback => true`) সমাধান না। তাতে TLS-এর তিন নম্বর কাজটাই বাদ যায়।

## 10. Firewall

কোন packet ঢুকবে আর বের হবে তার নিয়ম। তিন জায়গায় থাকতে পারে, আর তিনটাই একসাথে অনুমতি দিলে তবে ঢোকে:

```text
 internet -> cloud security group -> host firewall (ufw) -> app listens on the right address
```

- **Stateful** (security group, ufw): ভেতরে ঢুকতে দিলে তার উত্তর নিজে নিজেই বের হতে পারে।
- **Stateless** (AWS NACL): উত্তরের জন্যও আলাদা নিয়ম লিখতে হয়, সেই কারণে ভুল হয় বেশি।

নিয়ম লেখার নিয়ম: সব বন্ধ, তারপর যা লাগে শুধু সেটা, শুধু যার লাগে তার জন্য। Database port পুরো internet-এর (`0.0.0.0/0`) জন্য কখনো না।

Docker published port `ufw` এড়িয়ে যায়। কেন আর কী করবেন, ফাইল 07 আর 10-এ।

## 11. Proxy আর load balancer

| | কার পক্ষে | উদাহরণ |
|---|---|---|
| Forward proxy | client-এর | অফিসের internet proxy |
| Reverse proxy | server-এর | nginx, Caddy, Traefik, YARP, IIS |

Reverse proxy একাই অনেক কাজ করে: HTTPS শেষ করা, domain আর path দেখে ঠিক app-এ পাঠানো, static file, compression, rate limit, আর app বদলানোর সময় ব্যবহারকারীর সামনে স্থির একটা ঠিকানা।

### Layer 4 আর layer 7

| | L4 (AWS NLB) | L7 (AWS ALB, nginx) |
|---|---|---|
| কী দেখে | শুধু IP আর port | URL, header, cookie |
| পারে | TCP, UDP যেকোনো কিছু | path ধরে ভাগ, redirect, login |
| গতি | বেশি | একটু কম |
| কখন | database, game, MQTT | web, API |

### কাকে পাঠাবে

- **Round robin**: পালা করে।
- **Least connections**: যার হাতে কাজ কম। Request-এর সময় কম-বেশি হলে এটা ভালো।
- **Sticky session**: একই ব্যবহারকারী একই server-এ। পুরোনো app-এ লাগে যেখানে session memory-তে। ওই server মরলে সবার login যায়, তাই session বাইরে (Redis, database) নেওয়াই আসল সমাধান।

### Client-এর আসল IP

App দেখে proxy-র IP। আসলটা থাকে `X-Forwarded-For: client, proxy1, proxy2`-তে। **বাম দিকের মানটা যে কেউ বানিয়ে পাঠাতে পারে।** তাই শুধু নিজের proxy-র যোগ করা অংশ বিশ্বাস করুন, আর app-কে সরাসরি internet-এ খুলবেন না।

## 12. "Connect হচ্ছে না": ক্রম ধরে

ধরুন app থেকে `db.internal:5432`-এ যাওয়া যাচ্ছে না। **যেখানে সমস্যা সেখান থেকে** চালান, নিজের laptop থেকে না:

```text
 1. name     dig +short db.internal          no answer?   DNS, wrong name, wrong network
 2. route    ip r get 10.0.10.5              wrong way?   route table, VPN, range clash
 3. port     nc -zv db.internal 5432         timeout?     firewall on the path
                                             refused?     nobody listens there
 4. listen   ss -tlnp | grep 5432 (on db)    127.0.0.1?   change the listen address
 5. TLS      openssl s_client ...            error?       certificate, clock, name
 6. app      curl -v / psql                  error?       password, permission, config
```

`ping` ব্যর্থ মানেই machine বন্ধ না। AWS আর অনেক firewall ping আটকায়, অথচ port খোলা। তাই `nc -zv`।

Container-এ এসব tool থাকে না। আলাদা একটা container-কে একই network-এ ঢুকিয়ে সেখান থেকে দেখুন:

```bash
docker run --rm -it --network container:api nicolaka/netshoot
```

## 13. গতি কোথায় হারায়

```bash
curl -s -o /dev/null https://example.com/ -w \
'dns %{time_namelookup}  tcp %{time_connect}  tls %{time_appconnect}  first byte %{time_starttransfer}  total %{time_total}\n'
```

| কোন ধাপ বড় | মানে |
|---|---|
| dns | resolver ধীর |
| tcp - dns | দূরত্ব। এক যাওয়া-আসার সময় |
| tls - tcp | আরও এক-দুই বার যাওয়া-আসা |
| first byte - tls | **app আর database**। প্রায় সবসময় এখানেই |
| total - first byte | response বড়, বা bandwidth কম |

ঢাকা থেকে Singapore বা Mumbai যাওয়া-আসা কয়েক দশ মিলিসেকেন্ড, আমেরিকা দুইশোর উপরে। একটা page-এ দশটা পরপর request থাকলে সেটা দশ গুণ হয়। তাই region কাছে নিন, static file CDN-এ দিন, connection আবার ব্যবহার করুন। .NET-এ প্রতি request-এ নতুন `HttpClient` বানাবেন না, `IHttpClientFactory` নিন, নাহলে port-ও ফুরিয়ে যায়।

## নিজেকে পরীক্ষা করুন

**১. `10.0.4.0/22`-এ কতটা ঠিকানা, কোথা থেকে কোথায়?**

<details><summary>উত্তর</summary>

32 - 22 = 10 bit, 2^10 = 1024টা। `10.0.4.0` থেকে `10.0.7.255`।

</details>

**২. এক server-এ connection refused, আরেকটায় timeout। দুটোর কারণ কীভাবে আলাদা?**

<details><summary>উত্তর</summary>

Refused মানে machine পর্যন্ত পৌঁছেছে, port-এ কেউ শুনছে না: app বন্ধ, ভুল port, বা অন্য ঠিকানায় শুনছে। Timeout মানে packet-এর কোনো উত্তরই নেই, প্রায় সবসময় firewall বা route।

</details>

**৩. App-এর log-এ কোনো error নেই, কিন্তু ব্যবহারকারী 504 পাচ্ছেন। কোথায় দেখবেন?**

<details><summary>উত্তর</summary>

504 দিচ্ছে proxy বা load balancer, কারণ app সময়মতো উত্তর দেয়নি। App-এর request-এর সময়, ধীর query, বাইরের API call, আর thread বা connection pool শেষ হয়েছে কিনা দেখুন।

</details>

**৪. App container-এ connection string-এ `Host=localhost` দিয়ে database পাচ্ছেন না, অথচ laptop থেকে পান। কেন?**

<details><summary>উত্তর</summary>

Container-এর ভেতরে `localhost` মানে সেই container নিজে। একই Docker network-এ থাকলে service-এর নাম (`db`) লিখুন, host-এ চললে `host.docker.internal`।

</details>

**৫. Server বদলাবেন আগামীকাল। DNS নিয়ে আজ কী করবেন?**

<details><summary>উত্তর</summary>

TTL কমিয়ে 60 সেকেন্ড করুন, আর পুরোনো TTL-এর সমান সময় অপেক্ষা করুন, যাতে সবার cache-এ নতুন ছোট TTL চলে আসে। কাজের পর কিছুদিন পুরোনো server-ও চালু রাখুন।

</details>

**৬. HTTPS site-এ login করলে `http://` ঠিকানায় redirect হয়। কারণ?**

<details><summary>উত্তর</summary>

TLS শেষ হয় proxy-তে, app পায় HTTP, তাই ভাবে scheme `http`। Proxy-কে `X-Forwarded-Proto` পাঠাতে হবে, আর app-এ `UseForwardedHeaders` সবার আগে দিতে হবে।

</details>

**৭. `ping api.example.com` ব্যর্থ। Server কি বন্ধ?**

<details><summary>উত্তর</summary>

বলা যায় না। অনেক firewall ICMP আটকায়। `nc -zv api.example.com 443` বা `curl -v` দিয়ে আসল port দেখুন।

</details>
