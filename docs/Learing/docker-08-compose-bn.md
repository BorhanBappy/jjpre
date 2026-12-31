# Docker 08: Docker Compose দিয়ে পুরো stack

Proxy, API, migration, database আর cache, পাঁচটা container এক command-এ চালু করবেন, আর কোনটা কার উপর নির্ভর করে, কে কাকে দেখতে পায়, কে কত memory পায় তা এক file-এ লিখে রাখবেন। এই file-ই পরে test server আর CI-তে চলবে।

## 1. Compose কেন

ফাইল 05 আর 07-এর নিয়মে পাঁচটা container হাতে চালাতে পাঁচটা লম্বা `docker run`, দুটো network, একটা volume, আর ঠিক ক্রম মনে রাখতে হয়। নতুন সহকর্মী এলে তাঁকে মুখে বোঝাতে হয়।

Compose-এ আপনি লেখেন **শেষে কী চাই**, কীভাবে করতে হবে তা না:

```bash
docker compose up -d     # make reality match the file
docker compose down      # remove it all, keep the data
```

File বদলে আবার `up -d` দিলে শুধু যেটা বদলেছে সেটা নতুন করে তৈরি হয়। এই ধরনটার নাম declarative, Terraform আর Kubernetes-ও এভাবে চলে।

কিছু নাম:

- File-এর নাম `compose.yaml`। পুরোনো `docker-compose.yml`-ও চলে।
- Command `docker compose` (মাঝে ফাঁকা)। `docker-compose` পুরোনো, আলাদা program, এখন আর support নেই।
- `version: "3.8"` লাইনের আর কোনো কাজ নেই, লিখলে warning আসে।

## 2. পুরো file

Folder:

```text
tasks/
  compose.yaml
  nginx.conf
  secrets/db_password.txt      never in Git
  Tasks.Api/                   code and Dockerfile, file 06
```

**`compose.yaml`**

```yaml
name: tasks

services:
  proxy:
    image: nginx:alpine
    ports:
      - "8080:80"
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    networks: [edge]
    depends_on:
      api:
        condition: service_healthy

  api:
    build:
      context: ./Tasks.Api
    image: tasks-api:dev
    environment: &api-env
      Db__Host: db
      Db__Name: tasks
      Db__User: tasks
      Redis__Host: cache:6379
    secrets: &api-secrets
      - source: db_password
        target: Db__Password
    networks: [edge, data]
    depends_on:
      migrate:
        condition: service_completed_successfully
      cache:
        condition: service_healthy
    read_only: true
    tmpfs: [/tmp]
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    stop_grace_period: 30s
    deploy:
      resources:
        limits:
          cpus: "1.0"
          memory: 256M
    restart: unless-stopped

  migrate:
    image: tasks-api:dev
    command: ["--migrate"]
    environment: *api-env
    secrets: *api-secrets
    networks: [data]
    depends_on:
      db:
        condition: service_healthy
    restart: "no"

  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_DB: tasks
      POSTGRES_USER: tasks
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    secrets: [db_password]
    volumes:
      - db-data:/var/lib/postgresql/data
    networks: [data]
    healthcheck:
      # Over TCP on purpose: the short-lived server used for the first setup listens only on a socket.
      test: ["CMD-SHELL", "pg_isready -h 127.0.0.1 -U tasks -d tasks"]
      interval: 5s
      timeout: 3s
      retries: 10
    deploy:
      resources:
        limits:
          memory: 256M
    restart: unless-stopped

  cache:
    image: redis:7-alpine
    command: ["redis-server", "--maxmemory", "64mb", "--maxmemory-policy", "allkeys-lru"]
    networks: [data]
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 10
    restart: unless-stopped

networks:
  edge:
  data:
    internal: true

volumes:
  db-data:

secrets:
  db_password:
    file: ./secrets/db_password.txt
```

**`nginx.conf`**

```nginx
# Docker's own DNS. Without this, nginx keeps the container IP it saw at start.
resolver 127.0.0.11 valid=10s;

server {
    listen 80;
    client_max_body_size 20m;

    location / {
        set $upstream http://api:8080;
        proxy_pass $upstream;

        proxy_set_header Host              $host;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        proxy_connect_timeout 5s;
        proxy_read_timeout    60s;
    }

    # Metrics are for the internal network only.
    location /metrics { return 404; }
}
```

চালান:

```bash
mkdir -p secrets && openssl rand -hex 16 > secrets/db_password.txt
echo "secrets/" >> .gitignore
docker compose up -d --build --wait
```

```text
SERVICE   STATUS                      PORTS
api       Up 16 seconds (healthy)     8080/tcp
cache     Up 54 seconds (healthy)     6379/tcp
db        Up 58 seconds (healthy)     5432/tcp
migrate   Exited (0) 18 seconds ago
proxy     Up 5 seconds                0.0.0.0:8080->80/tcp
```

`migrate`-এর `Exited (0)` ঠিক আছে, সে একবারের কাজ করে চলে গেছে। শুধু `proxy`-র পাশে host port, বাকিদের বাইরে থেকে ছোঁয়া যায় না।

```bash
curl localhost:8080/
curl -X POST localhost:8080/tasks -H 'Content-Type: application/json' -d '{"title":"learn docker"}'
curl localhost:8080/tasks
curl localhost:8080/health/ready
```

```text
{"app":"tasks-api","version":"dev","host":"5601ab64f322","scheme":"http","clientIp":"172.22.0.1"}
{"id":1,"title":"learn docker"}
[{"id":1,"title":"learn docker"}]
Healthy
```

PowerShell 5-এ `curl` আসলে `Invoke-WebRequest`-এর ডাকনাম। `curl.exe` লিখুন, বা Git Bash ব্যবহার করুন।

## 3. চালু হওয়ার ক্রম: `depends_on` আর health check

```text
 db (healthy) ------> migrate (completed) --> api (healthy) --> proxy
 cache (healthy) ----------------------------^
```

শুধু `depends_on: [db]` লিখলে Compose অপেক্ষা করে db-র container **চালু হওয়া** পর্যন্ত, database **তৈরি হওয়া** পর্যন্ত না। PostgreSQL প্রথমবার data folder সাজাতে কয়েক সেকেন্ড নেয়, ততক্ষণে app চেষ্টা করে ব্যর্থ।

| Condition | অপেক্ষা কতক্ষণ |
|---|---|
| `service_started` | process চালু হলেই (default) |
| `service_healthy` | health check পাস হওয়া পর্যন্ত |
| `service_completed_successfully` | exit code 0 দিয়ে শেষ হওয়া পর্যন্ত |

`db`-র health check-এ `-h 127.0.0.1` কেন? PostgreSQL-এর image প্রথমবার ভেতরে একটা সাময়িক server চালায় database বানাতে, সেটা শুধু Unix socket-এ শোনে, TCP-তে না। `-h` না দিলে `pg_isready` সেই সাময়িক server দেখেই "তৈরি" বলে, আর ঠিক তার পরের মুহূর্তে server restart হয়। তখন `migrate` মাঝে মাঝে ব্যর্থ হয়, আর এমন মাঝে-মাঝে-হওয়া ভুলই খুঁজে পাওয়া সবচেয়ে কঠিন।

`depends_on` শুধু শুরুর সময় কাজ করে। চলতে চলতে database restart হলে app-কেই আবার connect করতে জানতে হবে। EF Core-এ `EnableRetryOnFailure()`, Npgsql আর SqlClient-এর pool নতুন connection নিজে নেয়।

## 4. Service-এর প্রতিটা অংশ

### `environment` আর YAML anchor

`migrate` আর `api`-র setting এক। দুবার লিখলে একদিন একটা বদলাবে, অন্যটা না। `&api-env` দিয়ে নাম দিয়ে `*api-env` দিয়ে আবার আনা হয়েছে। এটা YAML-এর নিজের feature, Compose-এর না।

### `secrets`

Environment variable-এ password রাখলে `docker inspect`-এ দেখা যায়, আর error report-এ চলে যেতে পারে। Secret আসে file হয়ে, `/run/secrets/`-এ।

এক file দুইজন দুই নামে পড়ে:

- PostgreSQL পড়ে `/run/secrets/db_password`, `POSTGRES_PASSWORD_FILE` বলে দেওয়ায়। বেশির ভাগ official image-এ `_FILE` দিয়ে এই সুবিধা আছে।
- API পায় `/run/secrets/Db__Password` নামে (`target`), আর `AddKeyPerFile` সেটাকে `Db:Password` setting বানায়।

মনে রাখুন, সাধারণ Compose-এ secret মানে host-এর file-টার bind mount, encrypted কিছু না। লাভ হলো Git, inspect আর log-এর বাইরে থাকা।

### `networks`

```text
 host:8080 --> [proxy] ---- edge ---- [api] ---- data (internal) ---- [db] [cache] [migrate]
```

`proxy` শুধু `edge`-এ, `db` শুধু `data`-তে। তাই proxy দখল হলেও সেখান থেকে database-এর নামই খুঁজে পাওয়া যায় না। `internal: true` মানে ওই network থেকে internet-এ যাওয়া যায় না, database-এর দরকারও নেই। `api` দুই network-এই, তাই সে বাইরেও যেতে পারে।

### `nginx.conf`-এর `resolver`

nginx চালু হওয়ার সময় একবারই `api` নামের IP খোঁজে, তারপর সেটাই ধরে রাখে। API-র container নতুন হলে IP বদলাতে পারে, আর nginx পুরোনো ঠিকানায় গিয়ে 502 দেয়। `resolver 127.0.0.11` আর `set $upstream` মিলে nginx-কে বাধ্য করে নিয়মিত নতুন করে খুঁজতে। দুটোই লাগে: সরাসরি `proxy_pass http://api:8080` লিখলে `resolver` কাজে আসে না।

### নিরাপত্তার চার লাইন

| লাইন | কী আটকায় |
|---|---|
| `read_only: true` | container-এর file বদলানো, নতুন program নামিয়ে রাখা |
| `tmpfs: [/tmp]` | আটকায় না, উল্টো: লেখার একমাত্র জায়গা, RAM-এ |
| `cap_drop: [ALL]` | kernel-এর বিশেষ অধিকার |
| `no-new-privileges` | চলতে চলতে root হওয়া |

`/app`-এ লিখতে গেলে এখন:

```text
touch: cannot touch '/app/x': Read-only file system
```

.NET app সাধারণত এতে কোনো ঝামেলা করে না। করলে log-এ path দেখা যায়, সেটা `tmpfs` বা volume-এ দিন।

### `deploy.resources.limits`

নাম `deploy` হলেও সাধারণ `docker compose up`-এ কাজ করে। Limit না দিলে এক container-এর memory leak পুরো server-কে নিয়ে ডোবে। .NET cgroup-এর limit দেখে নিজের heap সীমার ভেতরে রাখে (default-এ limit-এর 75%), তাই limit দেওয়া app-এর জন্যও ভালো।

চলার সময়ের আসল ব্যবহার:

```text
NAME                 MEM USAGE / LIMIT
tasks-api-1          29.86MiB / 256MiB
tasks-db-1           20.3MiB / 256MiB
```

### `stop_grace_period`

`docker compose stop` SIGTERM দিয়ে এতক্ষণ অপেক্ষা করে, তারপর SIGKILL। Default ১০ সেকেন্ড। App-এর `ShutdownTimeout` (20s) এর চেয়ে কম রাখুন, তাহলে app নিজে গুছিয়ে থামার সময় পায়।

### `restart`

| মান | কখন আবার চালু |
|---|---|
| `no` | কখনো না। একবারের কাজে এটাই |
| `on-failure` | exit code 0 না হলে |
| `unless-stopped` | সবসময়, আপনি নিজে থামালে ছাড়া |
| `always` | নিজে থামালেও daemon restart হলে আবার |

## 5. রোজকার command

| কাজ | Command |
|---|---|
| চালু, সুস্থ হওয়া পর্যন্ত অপেক্ষা | `docker compose up -d --wait` |
| Code বদলের পর | `docker compose up -d --build api` |
| Log | `docker compose logs -f --tail 100 api` |
| ভেতরে ঢোকা | `docker compose exec api sh` |
| Database-এ ঢোকা | `docker compose exec db psql -U tasks` |
| একবারের কাজ | `docker compose run --rm migrate` |
| একটা service থামানো | `docker compose stop api` |
| সব মোছা, data থাকবে | `docker compose down` |
| সব মোছা, **data-ও** | `docker compose down -v` |
| শেষে file টা কী দাঁড়াল | `docker compose config` |
| একটা service নতুন করে | `docker compose up -d --force-recreate api` |

`docker compose restart` file-এর বদল পড়ে **না**, শুধু পুরোনো container আবার চালায়। Setting বদলালে `up -d` দিন।

`down -v`-এর `-v` production-এ অভ্যাস করবেন না। ওটা database মোছে, জিজ্ঞেস করে না।

## 6. Variable আর `.env`

দুটো আলাদা জিনিস, নাম কাছাকাছি বলে সবাই গুলিয়ে ফেলে:

- **`.env` file**: Compose নিজে পড়ে, `compose.yaml`-এর `${NAME}` ভরতে। Container-এর ভেতরে যায় না।
- **`env_file:`**: এই file-এর সব লাইন container-এর environment-এ যায়।

```yaml
services:
  api:
    image: ghcr.io/me/tasks-api:${IMAGE_TAG:?set IMAGE_TAG in .env}
    environment:
      LOG_LEVEL: ${LOG_LEVEL:-Information}
    env_file: [./api.env]
```

| লেখা | মানে |
|---|---|
| `${X}` | না থাকলে খালি, একটা warning |
| `${X:-abc}` | না থাকলে `abc` |
| `${X:?message}` | না থাকলে থেমে যাও, message দেখাও |

YAML-এ `$` লিখতে চাইলে `$$`। Shell-এ আগে থেকে থাকা variable `.env`-এর উপর জেতে।

## 7. Development আর production আলাদা করা

এক file নকল করে দুটো বানাবেন না, একদিন আলাদা হয়ে যাবে। মূল file এক, তার উপর ছোট override:

| File | কখন |
|---|---|
| `compose.yaml` | সবার জন্য সত্য |
| `compose.override.yaml` | laptop-এ নিজে থেকেই যোগ হয় |
| `compose.prod.yaml` | server-এ, `COMPOSE_FILE` বা `-f` দিয়ে |

Laptop-এর জন্য:

```yaml
# compose.override.yaml
services:
  api:
    environment:
      ASPNETCORE_ENVIRONMENT: Development
    read_only: false
    develop:
      watch:
        - action: rebuild
          path: ./Tasks.Api
          ignore: [bin/, obj/]
  db:
    ports:
      - "127.0.0.1:5432:5432"   # so a database tool on the laptop can connect
```

জোড়া লাগার নিয়ম: একক মান (image, command) বদলে যায়, তালিকা (ports, volumes) **যোগ** হয়, `environment` key ধরে মেলে। যোগ না চাইলে `!override`, ফেলে দিতে `!reset null`। Production file ফাইল 10-এ।

সবসময় `docker compose config` দিয়ে শেষ ফল দেখুন, বিশেষ করে `ports`।

### Watch

`docker compose watch` file বদলালে নিজে কাজ করে: `sync` file copy করে (React-এর মতো hot reload থাকলে), `sync+restart` copy করে container restart দেয়, `rebuild` নতুন image বানায় (.NET-এ সাধারণত এটা)।

বাস্তবে .NET developer-দের সবচেয়ে আরামের পথ অন্যটা: **শুধু db আর cache Compose-এ, API Visual Studio-তে।** Debugger, hot reload সব থাকে।

```bash
docker compose up -d db cache
```

### Profile

সবসময় লাগে না এমন service:

```yaml
  pgadmin:
    image: dpage/pgadmin4:9
    profiles: [tools]
```

`docker compose --profile tools up -d` দিলে তবেই ওঠে।

## 8. SQL Server ব্যবহার করলে

```yaml
  db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      ACCEPT_EULA: "Y"
      MSSQL_PID: Developer
      MSSQL_SA_PASSWORD: ${SA_PASSWORD:?set SA_PASSWORD in .env}
      MSSQL_MEMORY_LIMIT_MB: "2048"
    volumes:
      - mssql-data:/var/opt/mssql
    healthcheck:
      test: ["CMD-SHELL", "/opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P \"$$MSSQL_SA_PASSWORD\" -C -Q 'SELECT 1' -b"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 30s
```

- কমপক্ষে 2 GB RAM চাই, কম হলে চালু হয়ে নিজেই বন্ধ হয়ে যায়।
- Password-এ বড়, ছোট, সংখ্যা, চিহ্ন মিলিয়ে অন্তত ৮ অক্ষর। দুর্বল হলে container চালু হয়েই বন্ধ, কারণ শুধু log-এ।
- `Developer` edition production-এ ব্যবহার করা license ভঙ্গ। Production-এ Express বা কেনা license।
- Connection string: `Server=db,1433;Database=App;User Id=app;Password=...;TrustServerCertificate=True`। Container-এর নাম, তারপর কমা, তারপর port।
- Image শুধু amd64।

## 9. ইচ্ছা করে ভাঙা

পড়ে শেখার চেয়ে ভেঙে শেখা দ্রুত। প্রতিটার আগে নিজে অনুমান করুন কী হবে।

### ল্যাব: database বন্ধ

```bash
docker compose stop db
curl -i localhost:8080/health/live
curl -i localhost:8080/health/ready
docker compose start db
```

live 200, ready 503। App বেঁচে আছে, কিন্তু কাজের জন্য তৈরি না। Load balancer এই `ready` দেখে traffic সরায়, restart করে না। এই তফাতটাই health check দুটো হওয়ার কারণ।

### ল্যাব: চলতে থাকা request-এর মাঝে stop

দুটো terminal নিন:

```bash
curl -w ' %{http_code}\n' 'localhost:8080/slow?seconds=6'    # terminal 1
docker compose stop api                                       # terminal 2, right after
```

```text
finished 200
```

App SIGTERM পেয়ে নতুন কাজ নেওয়া বন্ধ করেছে, কিন্তু হাতের কাজ শেষ করেছে। এখন আবার request দিলে nginx দেয় 502, কারণ পেছনে কেউ নেই।

### ল্যাব: container মুছলেও data থাকে

```bash
docker compose down
docker compose up -d --wait
curl localhost:8080/tasks      # the tasks are still there
docker compose down -v         # now they are gone
```

### ল্যাব: ভুল password

`secrets/db_password.txt` বদলে `docker compose up -d --force-recreate` দিন। API আর database-এ ঢুকতে পারবে না, কারণ PostgreSQL password নেয় শুধু প্রথমবার। `docker compose logs migrate` পড়ুন, তারপর নিজে ঠিক করুন।

## 10. একাধিক copy

```bash
docker compose up -d --scale api=3
```

`api`-তে `ports` নেই বলে এটা সম্ভব। Host port থাকলে তিনজন একই port নিয়ে মারামারি করত। Docker-এর DNS `api` নামে তিনটা IP ফেরত দেয়, `curl localhost:8080/` কয়েকবার দিলে `host` বদলাতে দেখবেন।

চালু হলেও ভাবুন app আসলেই পারে কিনা: login session memory-তে? Background job তিনবার চলবে? File local disk-এ? উত্তর "হ্যাঁ" হলে আগে সেগুলো ঠিক করতে হবে, ফাইল 18-তে পুরো তালিকা।

## 11. Compose-এর সীমা

Compose এক machine-এর জন্য। যখন এগুলো লাগে তখন ECS বা Kubernetes-এর কথা ভাবুন:

- এক server মরলে অন্য server-এ নিজে উঠবে
- চাপ বাড়লে নিজে copy বাড়বে
- Downtime ছাড়া rolling update প্রতিদিন কয়েকবার
- অনেক দল, অনেক service, আলাদা অধিকার

তার আগে না। এক server-এ Compose চালানো দলের সংখ্যা যত ভাবেন তার চেয়ে অনেক বেশি।

## নিজেকে পরীক্ষা করুন

**১. `depends_on: [db]` দেওয়া, তবু প্রথমবার `up` দিলে app বলে connection refused। কেন?**

<details><summary>উত্তর</summary>

এভাবে লিখলে শুধু container চালু হওয়া পর্যন্ত অপেক্ষা করে, database তৈরি হওয়া পর্যন্ত না। `db`-তে `healthcheck` দিন আর `condition: service_healthy` লিখুন।

</details>

**২. API নতুন করে deploy করার পর nginx 502 দিচ্ছে, nginx restart দিলে ঠিক। কারণ কী?**

<details><summary>উত্তর</summary>

nginx চালু হওয়ার সময়ের IP মনে রেখেছে, নতুন container-এর IP আলাদা। `resolver 127.0.0.11` আর variable দিয়ে `proxy_pass` লিখুন।

</details>

**৩. `compose.yaml`-এ environment বদলে `docker compose restart api` দিলেন, কিছু বদলাল না। কেন?**

<details><summary>উত্তর</summary>

`restart` পুরোনো container-ই আবার চালায়। নতুন setting-এ নতুন container বানাতে `docker compose up -d` লাগে।

</details>

**৪. `.env` file-এ `DB_HOST=db` লিখলেন, app পাচ্ছে না। কেন?**

<details><summary>উত্তর</summary>

`.env` শুধু `compose.yaml`-এর `${...}` ভরার জন্য। Container-এ পাঠাতে `environment: DB_HOST: ${DB_HOST}` বা `env_file` লিখতে হবে।

</details>

**৫. `--scale api=3` দিলে "port is already allocated"। সমাধান?**

<details><summary>উত্তর</summary>

`api`-তে host port বাঁধা আছে, এক port তিন container নিতে পারে না। `ports` সরিয়ে সামনে proxy দিন।

</details>

**৬. `docker compose down` আর `docker compose down -v`-এর তফাত?**

<details><summary>উত্তর</summary>

প্রথমটা container আর network মোছে, volume থাকে। দ্বিতীয়টা named volume-ও মোছে, মানে database-এর সব data।

</details>

**৭. `/health/live`-এ database check রাখলে কী ক্ষতি?**

<details><summary>উত্তর</summary>

Database কয়েক সেকেন্ড আটকালে orchestrator সব app copy-কে মৃত ভেবে restart করবে। তাতে database ঠিক হয় না, উল্টো সবাই একসাথে উঠে নতুন চাপ দেয়।

</details>
