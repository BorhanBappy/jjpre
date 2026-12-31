# Docker 17: সমস্যা সমাধান ও Command Cheat Sheet

এই ফাইল পড়ে মুখস্থ করার জন্য না, সমস্যা হলে খোলার জন্য। প্রথম অংশে লক্ষণ ধরে কারণ আর command, শেষে এক জায়গায় সব দরকারি command।

## 1. যেভাবে খুঁজবেন

সমস্যা যা-ই হোক, এই পাঁচটা প্রশ্ন এই ক্রমে করুন:

1. **Error-টা হুবহু কী?** পুরো লাইন পড়ুন। "কাজ করছে না" কোনো তথ্য না।
2. **শেষ কী বদলেছে?** Code, config, image tag, server, certificate, traffic।
3. **কোন স্তরে ভাঙছে?** বাইরে থেকে ভেতরে এক ধাপ করে যান।
4. **একটা জিনিস বদলান, তারপর দেখুন।** একসাথে তিনটা বদলালে শেখা হয় না।
5. **সমাধানটা কারণ ঠিক করল, নাকি শুধু লক্ষণ?** Restart-এ ঠিক হলে সমস্যা আবার আসবে।

```text
  browser -> DNS -> firewall -> host port -> proxy -> container port -> app -> database
     1        2        3           4          5            6           7        8

  Test from the middle: does it answer on the server itself (4)?
    yes -> the problem is on the left  (1-3)
    no  -> the problem is on the right (5-8)
```

মাঝখান থেকে শুরু করলে প্রতি পরীক্ষায় অর্ধেক জায়গা বাদ যায়।

যেকোনো container সমস্যার প্রথম চার command:

```bash
docker compose ps -a                                   # running? healthy? exit code?
docker compose logs --tail 100 api                     # what does the app say?
docker inspect -f '{{json .State}}' tasks-api-1        # ExitCode, OOMKilled, Health
docker stats --no-stream                               # CPU and memory now
```

## 2. Container চালু হয়েই বন্ধ হয়ে যায়

**ক্রম:** exit code, তারপর log, তারপর একই image হাতে চালানো।

```bash
docker ps -a --filter name=api --format '{{.Names}}  {{.Status}}'
docker logs tasks-api-1
```

| Exit code | মানে | সাধারণ কারণ |
|---|---|---|
| 0 | কাজ শেষ, স্বাভাবিক | Main process background-এ চলে গেছে, বা image-এর কাজই একবার চলা |
| 1 | App নিজে error দিয়ে বেরিয়েছে | সেটিং নেই, database নেই। Log পড়ুন |
| 125 | Docker নিজেই চালাতে পারেনি | ভুল flag, port দখলে |
| 126 | ফাইল আছে, চালানো যায় না | `chmod +x` নেই |
| 127 | Command পাওয়া যায়নি | ভুল নাম বা path, CRLF |
| 134 | `SIGABRT` | .NET-এর unhandled exception, native library |
| 137 | `SIGKILL` | OOM, বা `docker stop`-এর সময় শেষ |
| 139 | `SIGSEGV` | Native code crash |
| 143 | `SIGTERM` | কেউ থামিয়েছে, স্বাভাবিক |

নিয়ম: 128-এর বেশি হলে 128 বাদ দিন, যা থাকে সেটা signal নম্বর (137 - 128 = 9 = `SIGKILL`)।

Log খালি? Container-এর ভেতরে ঢুকে দেখুন:

```bash
docker run --rm -it --entrypoint sh tasks-api:dev
```

Chiseled image-এ `sh` নেই। তখন image-এর build stage চালান: `docker build --target build -t dbg . && docker run --rm -it dbg sh`।

### Windows-এর বিশেষ ফাঁদ: CRLF

```text
exec /entrypoint.sh: no such file or directory
```

ফাইলটা আছে, তবু বলছে নেই। কারণ Git for Windows line ending `\r\n` করেছে, আর Linux খুঁজছে `/bin/sh\r` নামের program। সমাধান repo-তে `.gitattributes`:

```text
*.sh text eol=lf
```

তারপর `git add --renormalize .` দিয়ে ফাইলগুলো ঠিক করুন।

## 3. Port-এ পৌঁছানো যাচ্ছে না

**ক্রম:** container চলছে? port publish করা? app ঠিক ঠিকানায় শুনছে? firewall?

```bash
docker compose ps                         # PORTS must show 0.0.0.0:8080->80/tcp
docker port tasks-proxy-1
curl -v http://localhost:8080/health/live # on the server itself
sudo ss -tlnp | grep 8080                 # who listens on the host?
```

| `curl` কী বলে | মানে |
|---|---|
| `Connection refused` | Machine আছে, কিন্তু ওই port-এ কেউ শুনছে না |
| `Connection timed out` | Packet হারাচ্ছে: firewall, security group, ভুল IP |
| `Empty reply` / `Connection reset by peer` | Port খোলা, কিন্তু ভেতরে app নেই বা অন্য port-এ |
| `Could not resolve host` | DNS |

সবচেয়ে সাধারণ কারণগুলো:

1. **App `localhost`-এ শুনছে।** Container-এর `localhost` মানে শুধু সেই container। `0.0.0.0`-তে শুনতে হবে। .NET-এর container image-এ `ASPNETCORE_HTTP_PORTS=8080` আগে থেকে ঠিক করা, কিন্তু `appsettings.json`-এ `"Urls": "http://localhost:5000"` থাকলে সেটাই জেতে।
2. **Port উল্টো লেখা।** `-p HOST:CONTAINER`। `-p 80:8080` মানে host-এর 80, container-এর 8080।
3. **`EXPOSE` দিয়ে port খোলা ভাবা।** `EXPOSE` শুধু নোট, কিছু খোলে না।
4. **`127.0.0.1:8080:80` লেখা।** তখন শুধু ওই server থেকেই পাওয়া যায়।

### Port আগে থেকে দখলে

```text
Bind for 0.0.0.0:8080 failed: port is already allocated
```

```bash
docker ps --filter publish=8080                 # another container?
sudo ss -tlnp 'sport = :8080'                   # Linux: another process?
```

```powershell
Get-NetTCPConnection -LocalPort 8080 | Select-Object OwningProcess
netsh interface ipv4 show excludedportrange protocol=tcp
```

Windows-এ কেউ port ব্যবহার করছে না, তবু `access permissions` error আসে? দ্বিতীয় command দেখুন: Hyper-V কিছু port-এর সীমা আগে থেকে দখল করে রাখে। অন্য port নিন।

## 4. আমার কম্পিউটারে চলে, server-এ চলে না

**ক্রম:** একই image? একই config? একই CPU? একই data?

| পার্থক্য | কীভাবে ধরবেন | সমাধান |
|---|---|---|
| Image আলাদা | `docker inspect -f '{{.Image}}' CONTAINER` দুই জায়গায় | `latest` না, Git SHA বা digest দিয়ে deploy |
| Config আলাদা | `docker compose config`, `docker compose exec api env` | সব config environment-এ, তালিকা repo-তে |
| ফাইলের নামে বড়-ছোট হাত | Log-এ `FileNotFoundException`, `404` | Linux-এ `Logo.png` আর `logo.png` আলাদা ফাইল |
| Path-এ `\` | `uploads\images` নামে একটা আজব ফাইল তৈরি হয় | `Path.Combine("uploads", "images")` |
| CPU আলাদা | `exec format error` | অংশ 12 |
| Secret ফাইল নেই | Compose folder বানিয়ে ফেলে, অথবা mount error | Bind mount-এর উৎস আগে আছে কি না দেখুন |
| Memory কম | `OOMKilled: true` | অংশ 9 |
| Outbound বন্ধ | `curl -v https://api.example.com` server থেকে | Firewall, NAT, security group |

`env`-এর output-এ password থাকে। Chat বা ticket-এ paste করার আগে মুছুন।

## 5. 502, 503, 504

তিনটাই **proxy** বা load balancer বলে, app না। Proxy বেঁচে আছে, সমস্যা তার পেছনে।

| Code | Proxy যা বলছে | আগে দেখুন |
|---|---|---|
| **502** Bad Gateway | App-এর কাছে গিয়েছিলাম, উত্তর পাইনি বা উল্টাপাল্টা পেয়েছি | App চলছে? port ঠিক? crash করেছে? |
| **503** Service Unavailable | পাঠানোর মতো সুস্থ কেউ নেই | Health check, target group, capacity |
| **504** Gateway Timeout | App সময়মতো উত্তর দেয়নি | ধীর query, বাইরের API, lock |

```bash
docker compose logs --tail 50 proxy
docker compose exec proxy wget -qO- http://api:8080/health/ready    # same path as the proxy
```

nginx-এর error log-এর ভাষা:

| Log | কারণ |
|---|---|
| `connect() failed (111: Connection refused) while connecting to upstream` | App ওই port-এ শুনছে না |
| `host not found in upstream` / `could not be resolved` | নাম ভুল, বা একই network-এ নেই |
| `upstream timed out (110: Connection timed out) while reading response header` | App ধীর (504) |
| `upstream prematurely closed connection` | App request-এর মাঝখানে মরেছে |
| `upstream sent too big header` | Cookie বা header বড়, `proxy_buffer_size` বাড়ান |

- **শুধু deploy-এর সময় 502:** পুরোনো container বন্ধ হচ্ছে, proxy তখনো পাঠাচ্ছে। Health check, graceful shutdown আর drain সময় দরকার (ফাইল 10, 13)।
- **Container বদলানোর পর স্থায়ী 502:** nginx পুরোনো IP মনে রেখেছে। `resolver 127.0.0.11` আর variable দিয়ে `proxy_pass` (ফাইল 08-এর `nginx.conf`)।
- **ALB-তে মাঝে মাঝে 502:** App-এর keep-alive timeout ALB-র idle timeout-এর (default 60 সেকেন্ড) চেয়ে কম হলে হয়। Kestrel-এর default 130 সেকেন্ড, তাই সাধারণত নিরাপদ, নিজে কমালে সমস্যা।

504 দেখে timeout বাড়ানো শেষ উপায়। আগে দেখুন কেন ৬০ সেকেন্ড লাগছে।

## 6. Database-এ connection হচ্ছে না

**ক্রম:** নাম পাওয়া যাচ্ছে? port খোলা? password ঠিক? সীমা শেষ?

```bash
docker compose ps db
docker run --rm --network tasks_data postgres:17-alpine pg_isready -h db -p 5432
docker compose logs --tail 50 db
```

| Error | মানে |
|---|---|
| `Connection refused` | নাম ঠিক, database এখনো চালু হয়নি বা port ভুল |
| `Name or service not known` | Host-এর নাম ভুল, বা আলাদা network |
| Timeout | Firewall বা security group |
| `password authentication failed for user` | Password ভুল |
| `too many clients already` | Connection শেষ (ফাইল 16, capacity) |
| `database "x" does not exist` | নাম ভুল, বা volume পুরোনো |

যে ভুলগুলো সবচেয়ে বেশি হয়:

1. **`localhost` লেখা।** API container-এর `localhost` হলো API container নিজে। Compose-এ service-এর নাম লিখুন (`db`)। Host-এ চলা database-এর জন্য Docker Desktop-এ `host.docker.internal`। Linux-এ একই নাম পেতে Compose-এ `extra_hosts: ["host.docker.internal:host-gateway"]` লাগে।
2. **Host port ব্যবহার করা।** `5433:5432` থাকলেও container থেকে container-এ port 5432।
3. **`.env`-এ password বদলানো, কিন্তু volume পুরোনো।** `POSTGRES_PASSWORD` শুধু প্রথমবার, খালি volume-এ কাজ করে। Dev-এ volume মুছে নতুন করুন, production-এ `ALTER USER ... PASSWORD`।
4. **Database চালু হতে সময় লাগা।** `depends_on`-এ `condition: service_healthy` দিন, আর app-এ retry রাখুন।

### SQL Server ব্যবহার করলে

- `Microsoft.Data.SqlClient`-এর নতুন version-এ encryption default চালু। Certificate বিশ্বস্ত না হলে `certificate chain was issued by an authority that is not trusted` আসে। Dev-এ `TrustServerCertificate=True`, production-এ আসল certificate।
- Windows-এর SQL Server-এ container থেকে ঢুকতে হলে SQL Server Configuration Manager-এ **TCP/IP** চালু করতে হবে, firewall-এ 1433 খুলতে হবে, আর Windows Authentication চলবে না, SQL login লাগবে।
- `Globalization Invariant Mode is not supported`: image-এ ICU library নেই (alpine, chiseled)। সাধারণ `aspnet:10.0` image বা `-extra` যুক্ত tag নিন, আর `InvariantGlobalization` বন্ধ রাখুন।

## 7. Container-এর ভেতরে DNS কাজ করে না

```bash
docker compose exec proxy cat /etc/resolv.conf        # expect: nameserver 127.0.0.11
docker compose exec proxy nslookup api
docker compose exec proxy nslookup example.com
```

| কোনটা ব্যর্থ | কারণ |
|---|---|
| শুধু `api` | এক network-এ নেই, নাম ভুল, বা default `bridge` network (সেখানে নাম কাজ করে না) |
| শুধু `example.com` | Network `internal: true`, host-এর DNS বা VPN |
| দুটোই | Docker daemon-এর DNS সেটিং, host firewall |

VPN চালু করার পর ভেঙেছে? `daemon.json`-এ DNS ঠিক করে দিন: `{"dns": ["10.0.0.2", "1.1.1.1"]}` (প্রথমটা অফিসের DNS)।

Tool নেই এমন image-এ পাশে একটা debug container বসান, একই network-এর ভেতরে:

```bash
docker run --rm -it --network container:tasks-api-1 nicolaka/netshoot
```

এখন আপনি `tasks-api-1`-এর চোখে network দেখছেন: `dig db`, `curl localhost:8080/health/live`, `ss -tlnp` সব চলে।

## 8. Disk ভরে গেছে

```text
no space left on device
```

```bash
df -h                                             # which disk?
df -i                                             # out of inodes? (many small files)
docker system df -v                               # images, containers, volumes, cache
sudo du -xh --max-depth=1 /var | sort -h | tail
sudo sh -c 'du -h /var/lib/docker/containers/*/*-json.log' | sort -h | tail -5
sudo journalctl --disk-usage
```

কম ঝুঁকি থেকে বেশি ঝুঁকির ক্রমে খালি করুন:

```bash
docker builder prune                    # 1. build cache: safe, next build is slower
docker image prune                      # 2. untagged images: safe
docker image prune -a --filter until=168h   # 3. unused images older than 7 days
sudo journalctl --vacuum-size=500M      # 4. old system logs
```

**`docker volume prune -a` চালাবেন না, যতক্ষণ না নিশ্চিত।** Container মুছে ফেলা থাকলে database-এর নামওয়ালা volume-ও "অব্যবহৃত", আর মোছা volume ফেরে না। `docker system prune --volumes` নামহীন (anonymous) volume মোছে, তবে তার আগে সব বন্ধ container মুছে দেয়। দুটোর আগেই `docker volume ls` আর `docker ps -a` দেখুন।

Log-ই যদি কারণ হয়, মূল সমাধান `daemon.json`-এ rotation (`max-size`, `max-file`), যা শুধু নতুন তৈরি container-এ কাজ করে।

মোছা ফাইল, কিন্তু জায়গা ফেরেনি? কোনো process ফাইলটা এখনো খুলে রেখেছে: `sudo lsof +L1`। সেই process restart করুন।

## 9. Memory শেষ, OOM

```bash
docker inspect -f '{{.State.OOMKilled}} {{.State.ExitCode}}' tasks-api-1
sudo dmesg -T | grep -i 'killed process'
free -h
docker stats --no-stream
```

| লক্ষণ | মানে |
|---|---|
| `OOMKilled: true` | Container নিজের limit পেরিয়েছে |
| `OOMKilled: false`, exit 137, `dmesg`-এ `Out of memory` | পুরো server-এর RAM শেষ, kernel একজনকে বেছে মেরেছে |
| Exit 137, `dmesg` খালি | `docker stop`-এ app সময়মতো থামেনি, Docker মেরেছে |

তারপর ঠিক করুন leak না কম limit: memory কি **ধাপে ধাপে বাড়তেই থাকে** (leak), নাকি একটা মানে গিয়ে **স্থির হয়** (limit কম)? .NET-এ দেখতে:

```bash
dotnet-counters collect -p 1 --format csv     # inside an SDK or debug container
dotnet-gcdump collect -p 1                    # what fills the heap
```

ছোট VPS-এ ২ GB swap দিলে হঠাৎ OOM কমে, কিন্তু নিয়মিত swap ব্যবহার মানে RAM কম।

## 10. Build ধীর

```bash
docker build --progress=plain . 2>&1 | tee build.log
```

| কোথায় সময় যায় | কারণ | সমাধান |
|---|---|---|
| `transferring context` | `.git`, `bin`, `node_modules` যাচ্ছে | `.dockerignore` |
| প্রতিবার `dotnet restore` | `COPY . .` restore-এর আগে | আগে শুধু `.csproj` copy (ফাইল 06) |
| CI-তে সবসময় শুরু থেকে | প্রতি run-এ নতুন machine | `cache-from`, `cache-to` |
| `arm64` build খুব ধীর | QEMU দিয়ে নকল CPU | `--platform=$BUILDPLATFORM`-এ build, `-a $TARGETARCH` |
| Image নামানো | বড় base image | ছোট runtime image, কাছের registry |
| Windows folder থেকে build | `C:` ও WSL-এর মধ্যে ফাইল আনা-নেওয়া | Project WSL-এর ভেতরে (`~/projects`) রাখুন |

## 11. Permission denied

| কোথায় | কারণ | সমাধান |
|---|---|---|
| `/var/run/docker.sock` | আপনি `docker` group-এ নেই | `sudo usermod -aG docker $USER`, তারপর নতুন login। এই group মানে কার্যত root |
| App `/app/...`-এ লিখতে পারছে না | Non-root user, ফাইলের মালিক root | লেখার folder volume বা `/tmp`-তে নিন, বা `COPY --chown=$APP_UID` |
| Volume-এ লেখা যায় না | Volume-এর মালিক অন্য uid | নিচের command |
| Bind mount-এ লেখা যায় না | Host-এর folder-এর uid আলাদা | Host-এ `sudo chown -R 1654:1654 ./data` |
| `Read-only file system` | `read_only: true` | ওই path-এ `tmpfs` বা volume |
| Port 80-তে শুনতে পারে না | Non-root, port 1024-এর নিচে | App 8080-এ, host-এ `80:8080` |
| সব ঠিক, তবু না (RHEL, Fedora) | SELinux | Bind mount-এ `:Z` |

```bash
docker compose exec api id                                     # who am I?
docker run --rm -v VOLUME_NAME:/data alpine ls -ln /data       # who owns it?
docker run --rm -v VOLUME_NAME:/data alpine chown -R 1654:1654 /data
```

`chmod 777` সমাধান না। এতে সবাই লিখতে পারে, আর আসল কারণ চাপা পড়ে।

## 12. exec format error, x509, সময়

### exec format error

```text
exec /usr/bin/dotnet: exec format error
```

Image এক CPU-র জন্য বানানো, machine আরেক CPU-র। Apple Silicon Mac বা Graviton `arm64`, বেশিরভাগ server `amd64`।

```bash
uname -m                                                       # x86_64 or aarch64
docker image inspect -f '{{.Os}}/{{.Architecture}}' tasks-api:dev
docker buildx imagetools inspect registry.example.com/tasks-api:3f2a9c1

docker buildx build --platform linux/amd64,linux/arm64 -t registry.example.com/tasks-api:3f2a9c1 --push .
```

Script-এর প্রথম লাইনে `#!/bin/sh` না থাকলেও একই error আসে।

### x509 ও certificate

| Error | কারণ | সমাধান |
|---|---|---|
| `x509: certificate signed by unknown authority` | অফিসের proxy নিজের certificate বসায়, বা private registry | সেই CA machine আর image দুটোতেই যোগ করুন |
| `x509: certificate has expired or is not yet valid` | মেয়াদ শেষ, **অথবা machine-এর ঘড়ি ভুল** | আগে `date -u` দেখুন |
| `certificate is valid for X, not Y` | ভুল নামে ডাকছেন | Certificate-এর নাম আর URL মেলান |
| .NET: `UntrustedRoot` / `PartialChain` | CA নেই, বা server মাঝের certificate পাঠায়নি | Full chain দিন |

```bash
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -issuer -dates
```

Debian বা Ubuntu ভিত্তিক image-এ CA যোগ:

```dockerfile
COPY company-ca.crt /usr/local/share/ca-certificates/
RUN update-ca-certificates
```

Code-এ certificate যাচাই বন্ধ করা (`return true`) সমাধান না, এতে মাঝখানের যে কেউ traffic পড়তে পারে।

### ঘড়ি ও timezone

Container-এর নিজের ঘড়ি নেই, host-এর ঘড়ি ব্যবহার করে। তাই সময় **ভুল** হলে host ঠিক করুন, ৬ ঘণ্টার **পার্থক্য** হলে সেটা timezone।

```bash
date -u; docker compose exec proxy date -u      # must be equal
timedatectl                                     # Linux: "System clock synchronized: yes"
wsl --shutdown                                  # Windows: fixes clock drift after sleep
```

Container-এ timezone সাধারণত UTC, আপনার laptop-এ Asia/Dhaka। তাই `DateTime.Now` দুই জায়গায় আলাদা মান দেয়। ঠিক পথ:

- Database আর log-এ সবসময় UTC (`DateTime.UtcNow`, `timestamptz`)
- শুধু দেখানোর সময় রূপান্তর: `TimeZoneInfo.FindSystemTimeZoneById("Asia/Dhaka")`। IANA নাম Linux ও আধুনিক Windows দুটোতেই চলে।
- পুরোনো code `DateTime.Now`-এ ভরা হলে সাময়িকভাবে `TZ=Asia/Dhaka` environment variable দিন। Image-এ `tzdata` থাকতে হবে, chiseled-এ নেই, `-extra`-তে আছে।

ভুল ঘড়ির লুকানো লক্ষণ: JWT "not yet valid", AWS-এ `SignatureDoesNotMatch` বা `RequestTimeTooSkewed`, TOTP code মেলে না।

## 13. Windows: WSL2 সব RAM বা disk খেয়ে ফেলছে

Task Manager-এ `Vmmem` বা `VmmemWSL` অনেক RAM নিচ্ছে। WSL2 হলো একটা VM, default-এ Windows-এর মোট RAM-এর 50% পর্যন্ত নিতে পারে। `%UserProfile%\.wslconfig`:

```ini
[wsl2]
memory=4GB
processors=2
swap=2GB

[experimental]
autoMemoryReclaim=gradual
```

```powershell
wsl --shutdown
```

তারপর Docker Desktop আবার চালু করুন। `memory` খুব কমালে build আর database OOM হবে। SQL Server container-এর নিজেরই অন্তত 2 GB লাগে।

**Disk:** Docker-এর সব data একটা `.vhdx` ফাইলে, সাধারণত `%LOCALAPPDATA%\Docker\wsl\disk\docker_data.vhdx`। ভেতরে image মুছলেও ফাইলটা নিজে ছোট হয় না। আগে prune, তারপর Docker Desktop বন্ধ করে admin PowerShell-এ:

```text
wsl --shutdown
diskpart
  select vdisk file="C:\Users\YOU\AppData\Local\Docker\wsl\disk\docker_data.vhdx"
  attach vdisk readonly
  compact vdisk
  detach vdisk
  exit
```

ফাইলটা **মুছবেন না**, সব image আর volume ওটার ভেতরে।

## 14. AWS ও Terraform-এর সাধারণ আটকানো

| লক্ষণ | আগে দেখুন |
|---|---|
| ECS task বারবার বন্ধ হয় | `aws ecs describe-tasks`-এর `stoppedReason`, তারপর CloudWatch log |
| `CannotPullContainerError` | Execution role, image tag, আর internet বা VPC endpoint-এর পথ |
| `ResourceInitializationError: unable to pull secrets` | Execution role-এর `GetSecretValue`, network-এর পথ |
| Target `unhealthy` | Health check path ও port, security group-এ ALB থেকে 8080, startup কত সময় নেয় |
| `AccessDenied` | Message-এর ভেতরে কোন role, কোন action, কোন resource লেখা থাকে। `aws sts get-caller-identity` |
| `ExpiredToken` | আবার login: `aws sso login` |
| Terraform `Error acquiring the state lock` | অন্য কেউ চালাচ্ছে? না হলে lock id দিয়ে `terraform force-unlock` |
| `plan`-এ অচেনা `destroy` | **থামুন।** State, workspace, region, account মিলিয়ে দেখুন |

Kubernetes-এর debug table ফাইল 15-তে।

## 15. Cheat sheet

### Docker

```bash
docker run -d --name web -p 8080:80 --restart unless-stopped nginx:alpine
docker run --rm -it alpine sh
docker ps -a
docker logs -f --tail 100 --since 10m web
docker exec -it web sh
docker inspect web
docker cp web:/etc/nginx/nginx.conf .
docker stop web && docker rm web
docker build -t app:dev .
docker build --no-cache --progress=plain -t app:dev .
docker image history app:dev
docker tag app:dev registry.example.com/app:3f2a9c1
docker push registry.example.com/app:3f2a9c1
docker volume ls; docker volume inspect NAME
docker network ls; docker network inspect NAME
docker system df
docker events --since 10m
```

### Compose

```bash
docker compose up -d --build --wait
docker compose ps -a
docker compose logs -f api
docker compose exec api id
docker compose run --rm migrate
docker compose restart api
docker compose up -d --no-deps api         # replace only this service
docker compose pull
docker compose config                      # final file after variables and overrides
docker compose down                        # keeps volumes
docker compose down -v                     # DELETES volumes and their data
```

### Linux

```bash
ss -tlnp                                   # listening ports
curl -sS -o /dev/null -w '%{http_code} %{time_total}s\n' https://example.com
dig +short example.com
df -h; du -xh --max-depth=1 . | sort -h
free -h; uptime
top                                        # press M for memory, P for CPU
ps aux --sort=-%mem | head
journalctl -u docker --since '1 hour ago'
systemctl status docker
tail -f /var/log/syslog
grep -rn 'text' /etc/nginx
find / -xdev -size +500M 2>/dev/null
chmod +x deploy.sh; chown user:group file
ssh -L 5432:localhost:5432 user@server     # tunnel to a private port
```

### AWS CLI

```bash
aws sts get-caller-identity
aws configure list
aws ecr get-login-password | docker login --username AWS --password-stdin ACCOUNT.dkr.ecr.ap-south-1.amazonaws.com
aws ecs describe-services --cluster tasks --services api --query 'services[0].events[:5]'
aws ecs list-tasks --cluster tasks --desired-status STOPPED
aws ecs describe-tasks --cluster tasks --tasks TASK_ARN --query 'tasks[0].[stoppedReason,containers[0].reason]'
aws ecs update-service --cluster tasks --service api --force-new-deployment
aws ecs execute-command --cluster tasks --task TASK_ARN --container api --interactive --command sh
aws logs tail /ecs/tasks-api --follow --since 10m
aws elbv2 describe-target-health --target-group-arn TG_ARN
aws s3 cp file s3://bucket/path/
aws ce get-cost-and-usage --time-period Start=2026-12-01,End=2026-12-31 --granularity MONTHLY --metrics UnblendedCost --group-by Type=DIMENSION,Key=SERVICE
```

`execute-command`-এর জন্য service-এ `enableExecuteCommand` চালু থাকতে হবে, image-এ shell থাকতে হবে। `aws ce`-র প্রতিটা request-এ সামান্য টাকা কাটে।

### Terraform

```bash
terraform init
terraform fmt -recursive
terraform validate
terraform plan -out plan.tfplan
terraform apply plan.tfplan
terraform state list
terraform state show aws_ecs_service.api
terraform output url
terraform plan -refresh-only               # did somebody change things by hand?
terraform destroy                          # DELETES everything in the state
```

### kubectl

```bash
kubectl config current-context
kubectl get pods -A -o wide
kubectl describe pod POD -n NS
kubectl logs POD -n NS --previous
kubectl logs -l app=api -n NS --tail 50 --prefix
kubectl exec -it POD -n NS -- sh
kubectl port-forward service/api 8081:80 -n NS
kubectl apply -f FILE --dry-run=server
kubectl diff -f FILE
kubectl rollout status deployment/api -n NS
kubectl rollout undo deployment/api -n NS
kubectl rollout restart deployment/api -n NS
kubectl scale deployment/api --replicas=3 -n NS
kubectl get events -n NS --sort-by=.lastTimestamp
kubectl top pods -n NS
kubectl explain deployment.spec.strategy
```

## নিজেকে পরীক্ষা করুন

**1. `curl` দিলে এক জায়গা থেকে `Connection refused`, আরেক জায়গা থেকে `timed out`। পার্থক্য কী বলে?**

<details><summary>উত্তর</summary>

`refused` মানে packet machine পর্যন্ত পৌঁছেছে, কিন্তু ওই port-এ কেউ শুনছে না। `timed out` মানে packet পথেই হারাচ্ছে, সাধারণত firewall বা security group। প্রথমটায় app দেখুন, দ্বিতীয়টায় network।

</details>

**2. Exit code 137, `OOMKilled: false`, `dmesg`-এও কিছু নেই। কী হয়েছে?**

<details><summary>উত্তর</summary>

`docker stop` বা deploy-এর সময় app `SIGTERM` পেয়ে সময়মতো থামেনি, তাই Docker `SIGKILL` দিয়েছে। দেখুন app PID 1 হিসেবে signal পাচ্ছে কি না (exec form `ENTRYPOINT`) আর grace period যথেষ্ট কি না।

</details>

**3. `docker compose down && up`-এর পর নতুন `POSTGRES_PASSWORD` কাজ করছে না, `password authentication failed`। কেন?**

<details><summary>উত্তর</summary>

ওই variable শুধু খালি volume-এ প্রথমবার database বানানোর সময় পড়া হয়। Volume পুরোনো, তাই পুরোনো password-ই আছে। `ALTER USER` দিয়ে বদলান। Dev-এ data দরকার না হলে `down -v`।

</details>

**4. ৮০% disk ভরা, একজন বলল `docker system prune -a --volumes` চালাতে। কী বলবেন?**

<details><summary>উত্তর</summary>

না। এটা সব বন্ধ container মোছে, তারপর যে নামহীন volume আর কেউ ব্যবহার করছে না সেগুলোও। নামহীন volume-এ চলা কোনো database তখন বন্ধ থাকলে তার data যাবে। আগে `docker system df -v` দেখে কারণ জানুন, তারপর build cache ও পুরোনো image মুছুন।

</details>

**5. Laptop-এ ছবি আসে, server-এ `404`। Log-এ path ঠিকই দেখায়। কী সন্দেহ করবেন?**

<details><summary>উত্তর</summary>

ফাইলের নামে বড়-ছোট হাতের পার্থক্য, অথবা path-এ `\`। Windows দুটোই মেনে নেয়, Linux নেয় না। `ls -la` দিয়ে আসল নাম মিলিয়ে দেখুন।

</details>

**6. ALB থেকে 503, কিন্তু ECS task `RUNNING`। পরের ধাপ?**

<details><summary>উত্তর</summary>

`aws elbv2 describe-target-health` দিয়ে দেখুন target `healthy` কি না আর কারণ কী। সাধারণত health check path বা port ভুল, security group-এ ALB থেকে container port খোলা নেই, অথবা `/health/ready` database না পেয়ে ব্যর্থ হচ্ছে।

</details>

**7. হঠাৎ সব JWT "not yet valid" আর AWS call `RequestTimeTooSkewed` দিচ্ছে। একটাই কারণ কী হতে পারে?**

<details><summary>উত্তর</summary>

Host-এর ঘড়ি পিছিয়ে বা এগিয়ে গেছে। `date -u` আসল সময়ের সঙ্গে মেলান। Linux-এ time sync চালু করুন, Windows-এ `wsl --shutdown` দিন।

</details>
