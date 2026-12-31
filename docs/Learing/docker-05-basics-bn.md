# Docker 05: প্রতিদিনের Docker, install থেকে cleanup

এই ফাইল শেষে আপনি যেকোনো image চালাতে, ভেতরে ঢুকে দেখতে, log পড়তে, RAM/CPU বেঁধে দিতে, আর container মরে গেলে exit code দেখে কারণ বলতে পারবেন। পুরোনো জিনিস মুছতেও পারবেন, database না হারিয়ে।

Container ভেতরে কীভাবে কাজ করে (namespace, cgroup) সেটা ফাইল 04-এ আছে। এখানে শুধু ব্যবহার।

## 1. তিনটা শব্দ আগে পরিষ্কার করুন

- **Image**: চালানোর জন্য তৈরি একটা প্যাকেট। এতে আছে আপনার app, runtime, library আর চালানোর নির্দেশ। Image কখনো বদলায় না।
- **Container**: image থেকে চালানো একটা process, যার নিজের আলাদা filesystem, network আর process তালিকা আছে। একটা image থেকে যত খুশি container হয়।
- **Registry**: image রাখার জায়গা। Docker Hub সবচেয়ে পরিচিত। NuGet package-এর জন্য nuget.org যা, image-এর জন্য registry তা।

.NET-এর ভাষায় মিলিয়ে নিন: image হলো class, container হলো object। Class একটা, object অনেকগুলো, আর object-এর state অন্য object-এ যায় না।

## 2. Install

### Windows (আপনার laptop)

Linux container চালাতে Linux kernel লাগে। Windows-এ সেটা দেয় WSL2, মানে Windows-এর ভেতরে একটা হালকা Linux VM। Docker Desktop সেই VM-এর ভেতরে Docker Engine চালায়।

১. PowerShell খুলুন (Run as administrator):

```powershell
wsl --install
```

২. Restart দিন।
৩. docker.com থেকে Docker Desktop নামিয়ে install করুন। "Use WSL 2 instead of Hyper-V" চালু রাখুন।
৪. Docker Desktop খুলুন, engine running হওয়া পর্যন্ত অপেক্ষা করুন।
৫. পরীক্ষা করুন:

```powershell
docker version
docker run --rm hello-world
```

`docker version`-এ দুটো অংশ দেখবেন: `Client` আর `Server`। শুধু `Client` এলে আর connection error দেখালে বুঝবেন Docker Desktop চালু নেই।

**License:** Docker Desktop ব্যক্তিগত, শিক্ষা আর ছোট প্রতিষ্ঠানের জন্য free। বড় প্রতিষ্ঠানে paid subscription লাগে (২৫০-এর বেশি কর্মী, অথবা বছরে ১০ মিলিয়ন ডলারের বেশি আয়)। Docker Engine নিজে open source, server-এ সেটাই চলে।

**RAM বেঁধে দিন:** WSL2 ডিফল্টে PC-র অর্ধেক পর্যন্ত RAM নিতে পারে। ৮-১৬ GB-র PC-তে `C:\Users\<আপনার নাম>\.wslconfig` ফাইল বানিয়ে সীমা দিন:

```ini
[wsl2]
memory=4GB
processors=2
```

তারপর `wsl --shutdown` দিয়ে Docker Desktop আবার চালু করুন।

**Code কোথায় রাখবেন:** `C:\` বা `D:\`-এর folder container-এ mount করলে প্রতিটা file read দুই OS-এর সীমানা পার হয়, তাই ধীর লাগে। হাজার হাজার ছোট file (যেমন `node_modules`) হলে পার্থক্যটা চোখে পড়ে। তখন project WSL-এর ভেতরে (`~/projects`) রাখুন।

### Linux server

Server-এ Docker Desktop লাগে না, শুধু Docker Engine। Ubuntu-তে ধাপগুলো ফাইল 10-এ আছে। `apt install docker.io` দেবেন না। ওটা Ubuntu-র নিজের package, Docker-এর অফিসিয়াল release না।

## 3. `docker run` দিলে ভেতরে কী হয়

```bash
docker run -d --name web -p 127.0.0.1:18081:80 nginx:alpine
```

```text
 docker CLI
    |  1. REST call over a socket: "create a container from nginx:alpine"
    v
 dockerd (daemon)
    |  2. Is the image here?  No -> pull its layers from the registry
    |  3. Create the container: read-only image layers + one empty writable layer
    |  4. Create a network interface, give it an IP, open the published port
    v
 containerd -> runc
    |  5. Create namespaces and cgroups, then start the process
    v
 nginx (PID 1 inside the container)
```

খেয়াল করুন, `docker` নিজে container চালায় না। ওটা একটা client, শুধু daemon-কে অনুরোধ পাঠায়। তাই CLI আর daemon আলাদা computer-এও থাকতে পারে।

Command-এর গঠন মনে রাখুন। Option সব সময় image-এর **আগে**। Image-এর পরে যা লেখেন, সেটা container-এর ভেতরের command:

```text
docker run [options for Docker] IMAGE [command and arguments for the container]
```

`docker run nginx:alpine -p 8080:80` তাই কাজ করে না। `-p` তখন nginx-এর argument হয়ে যায়।

### সবচেয়ে বেশি লাগে এমন option

| Option | কাজ |
|---|---|
| `-d` | background-এ চালায় (detached) |
| `--name web` | নিজের দেওয়া নাম। না দিলে Docker এলোমেলো নাম দেয় |
| `--rm` | process শেষ হলে container নিজে মুছে যায়। পরীক্ষার জন্য আদর্শ |
| `-it` | keyboard আর terminal জোড়ে। Shell চালাতে লাগে |
| `-p 127.0.0.1:18081:80` | host-এর 18081 থেকে container-এর 80 |
| `-e KEY=value` | environment variable |
| `--env-file .env` | file থেকে অনেকগুলো environment variable |
| `-v data:/var/lib/app` | volume জোড়ে (ফাইল 07) |
| `--network net1` | কোন network-এ থাকবে (ফাইল 07) |
| `--memory 256m --cpus 0.5` | RAM আর CPU-র সীমা |
| `--restart unless-stopped` | মরে গেলে আবার চালায় |
| `-u 1654` | কোন user হিসেবে চলবে |
| `--entrypoint sh` | image-এর ENTRYPOINT বদলে দেয়, debug-এ কাজে লাগে |

### ল্যাব: প্রথম web server

```bash
docker run -d --name web -p 127.0.0.1:18081:80 nginx:alpine
docker ps
curl -I http://localhost:18081
```

```text
NAMES       IMAGE          STATUS        PORTS
web         nginx:alpine   Up 1 second   127.0.0.1:18081->80/tcp

HTTP/1.1 200 OK
Server: nginx/1.31.11
Content-Type: text/html
```

## 4. Container-এর জীবনচক্র

```text
              create            start                process ends
   (image) ----------> Created ----------> Running -----------------> Exited
                                            |   ^                       |
                                      pause |   | unpause        start  |
                                            v   |                       |
                                           Paused          Running <----+
                                                                        |
                                                              rm        v
                                                                     (gone)
```

- `docker run` = `create` + `start` (image না থাকলে আগে `pull`)।
- Container ততক্ষণই বাঁচে, যতক্ষণ তার **main process** (PID 1) বাঁচে। Process শেষ, container-ও শেষ। "আমার container চালু হয়েই বন্ধ হয়ে যায়" প্রশ্নের উত্তর প্রায় সব সময় এটাই।
- `Exited` মানে মুছে যায়নি। File, log, exit code সব আছে। `docker rm` দিলে তবে যায়।

```bash
docker create --name job alpine:3 echo hi   # Created, not running
docker start -a job                         # runs and shows the output
docker ps -a                                # -a also lists the stopped ones
docker rm job
```

```text
hi
```

### বন্ধ করা: `stop` বনাম `kill`

`docker stop` আগে SIGTERM পাঠায়, মানে "ভদ্রভাবে গুটিয়ে নাও"। ১০ সেকেন্ডেও বন্ধ না হলে SIGKILL পাঠায়, যেটা process ধরতে বা আটকাতে পারে না। `docker kill` সরাসরি SIGKILL।

SIGKILL-এ চলমান request মাঝপথে কাটে, database transaction rollback হয়, লেখা শেষ না হওয়া file নষ্ট থাকে। তাই production-এ সব সময় `stop`। বেশি সময় লাগলে: `docker stop -t 30 web`।

## 5. দেখা আর খোঁজা

### `docker ps`

```bash
docker ps                                             # running
docker ps -a                                          # all
docker ps -a --filter status=exited
docker ps --filter name=web --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
docker ps -q                                          # only IDs, useful in scripts
```

### `docker logs`

Container-এর process যা stdout আর stderr-এ লেখে, Docker সেটা ধরে রাখে।

```bash
docker logs web                 # everything
docker logs -f --tail 100 web   # last 100 lines, then keep following
docker logs --since 10m web     # last 10 minutes
docker logs -t web              # add a timestamp to each line
```

তাই container-এর app-কে file-এ না লিখে **console-এ** log লিখতে হয়। ASP.NET Core ডিফল্টে console-এই লেখে। File-এ লিখলে `docker logs` খালি দেখাবে, আর container মুছলে log-ও যাবে।

একটা ফাঁদ: ডিফল্ট log driver-এ (`json-file`) কোনো আকারের সীমা নেই। মাসের পর মাস চললে log একাই disk ভরে দিতে পারে। সমাধান ফাইল 10-এ।

### `docker exec`

চলমান container-এর ভেতরে আরেকটা process চালায়।

```bash
docker exec -it web sh                 # open a shell; use bash if the image has it
docker exec web cat /etc/os-release    # one command, no shell needed
docker exec -u 0 -it web sh            # as root, even if the app runs as another user
```

```text
NAME="Alpine Linux"
ID=alpine
```

তিনটা কথা:

- `exec` চলে শুধু **চলমান** container-এ। বন্ধ হয়ে যাওয়া container দেখতে `docker logs`, `docker inspect`, বা `docker cp` লাগবে।
- Container-এ ঢুকে কিছু ঠিক করবেন না। Container আবার বানালেই সেই ঠিক করাটা হারাবে। ঠিক করতে হয় Dockerfile বা config।
- Chiseled বা distroless image-এ shell-ই থাকে না, তাই `sh` চলবে না। তখন একটা সহকারী container ওই একই network-এ জুড়ে দেখতে হয়: `docker run --rm -it --network container:web alpine:3 sh`।

### `docker cp`

```bash
docker cp web:/etc/nginx/conf.d/default.conf .     # container to host
docker cp index.html web:/usr/share/nginx/html/    # host to container
```

বন্ধ container থেকেও file তোলা যায়। Crash dump বা log উদ্ধারে কাজে লাগে।

### ল্যাব: container-এর বদল কেন টেকে না

```bash
echo '<h1>hello</h1>' > index.html
docker cp index.html web:/usr/share/nginx/html/index.html
curl http://localhost:18081

docker stop web && docker start web
curl http://localhost:18081

docker rm -f web
docker run -d --name web -p 127.0.0.1:18081:80 nginx:alpine
curl -s http://localhost:18081 | grep title
```

```text
<h1>hello</h1>
<h1>hello</h1>
<title>Welcome to nginx!</title>
```

`stop` আর `start`-এর পরে বদলটা ছিল, কারণ container একই। `rm`-এর পরে নতুন container, তাই image-এর আসল file ফিরে এসেছে। Deploy মানেই পুরোনো container মুছে নতুন বানানো, তাই যা টিকতে হবে সেটা volume-এ বা database-এ থাকতে হবে (ফাইল 07)।

কী কী বদলেছে দেখতে `docker diff web`। `A` মানে যোগ, `C` মানে বদল, `D` মানে মোছা:

```text
A /run/nginx.pid
C /usr/share/nginx/html/index.html
C /etc/nginx/conf.d/default.conf
```

### `docker inspect`

Container-এর সব তথ্য JSON-এ দেয়। পুরোটা না পড়ে `--format` দিয়ে দরকারি অংশ তুলুন:

```bash
docker inspect -f '{{.State.Status}} exit={{.State.ExitCode}} oom={{.State.OOMKilled}}' web
docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' web
docker inspect -f '{{json .Config.Entrypoint}} {{json .Config.Cmd}}' web
docker inspect -f '{{range .Mounts}}{{.Type}} {{.Source}} -> {{.Destination}}{{println}}{{end}}' web
docker inspect -f '{{range .Config.Env}}{{println .}}{{end}}' web
docker inspect -f '{{json .State.Health}}' web
```

প্রথম তিনটার output:

```text
running exit=0 oom=false
172.17.0.4
["/docker-entrypoint.sh"] ["nginx","-g","daemon off;"]
```

`{{ }}`-এর ভেতরের ভাষাটা Go template। PowerShell আর bash, দুটোতেই পুরোটা single quote-এ রাখুন।

খেয়াল করুন, environment variable এখানে খোলা দেখা যায়। যার Docker চালানোর অনুমতি আছে, সে সব password পড়তে পারে। এজন্য secret file ভালো (ফাইল 08 আর 09)।

### `docker stats` আর `docker top`

```bash
docker stats --no-stream
docker top web
```

```text
NAME        CPU %     MEM USAGE / LIMIT     MEM %     PIDS
web         0.00%     5.004MiB / 5.725GiB   0.09%     5
```

`LIMIT`-এ পুরো machine-এর RAM দেখালে বুঝবেন container-এ কোনো সীমা দেওয়া নেই।

### `docker events` আর `docker port`

```bash
docker events --since 10m      # what the daemon did: start, die, oom, health_status
docker port web                # 80/tcp -> 127.0.0.1:18081
```

রাতে container নিজে নিজে restart হলে `docker events` বলে দেয় কখন আর কেন।

## 6. Port publish

`-p`-এর গঠন: `[host IP:]host port:container port`। বাঁয়ে host, ডানে container।

```bash
-p 127.0.0.1:18081:80   # only this computer can open it
-p 18081:80             # every network interface, so the whole network can open it
-p 80                   # Docker picks a free host port; see it with docker port
```

- Dockerfile-এর `EXPOSE` কোনো port খোলে না। ওটা শুধু লেখা থাকে, image কোন port-এ শোনে।
- Container-এর ভেতরে app-কে `0.0.0.0`-তে শুনতে হয়। `localhost`-এ শুনলে শুধু ওই container নিজে পায়, `-p` দিয়েও বাইরে থেকে আসে না। .NET 8 থেকে Microsoft-এর ASP.NET image ডিফল্টে 8080 port-এ সব interface-এ শোনে (`ASPNETCORE_HTTP_PORTS=8080`), তাই সমস্যা হয় না।
- একই host port দুই container নিতে পারে না:

```text
Bind for 127.0.0.1:18082 failed: port is already allocated
```

তখন হয় অন্য host port দিন, নয় `docker ps` দেখে পুরোনোটা বন্ধ করুন। Docker-এর বাইরের কোনো program ধরে রাখলে PowerShell-এ `Get-NetTCPConnection -LocalPort 18082`, Linux-এ `ss -ltnp | grep 18082`।

Server-এ `-p 5432:5432` লিখলে database ইন্টারনেটে খুলে যেতে পারে, `ufw` চালু থাকলেও। কারণটা ফাইল 07-এ।

## 7. Environment variable

App-এর code এক রেখে পরিবেশ বদলানোর মূল উপায় এটাই। Dev, staging, production, তিন জায়গায় একই image, শুধু environment আলাদা।

```bash
docker run --rm -e APP_ENV=prod -e Db__Host=db alpine:3 env
```

```text
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
HOSTNAME=a02308a95c81
Db__Host=db
APP_ENV=prod
HOME=/root
```

ASP.NET Core `Db__Host`-কে `Db:Host` হিসেবে পড়ে, আর সেটা `appsettings.json`-এর মান ঢেকে দেয়। Linux-এ variable-এর নামে `:` চলে না, তাই দুটো underscore।

`--env-file`-এর ফাঁদ: এখানে quote খোলা হয় না। `NAME="abc"` লিখলে মানের ভেতরে `"` চিহ্নও ঢুকে যায়।

চলমান container-এর environment বদলানো যায় না। নতুন মান দিতে container আবার বানাতে হয়।

## 8. RAM আর CPU-র সীমা

সীমা না দিলে একটা container পুরো server-এর RAM খেয়ে নিতে পারে, আর তখন database-সহ অন্য সব মরে।

```bash
docker run --rm --cpus 0.5 --memory 64m alpine:3 \
  sh -c 'cat /sys/fs/cgroup/memory.max /sys/fs/cgroup/cpu.max; nproc'
```

```text
67108864
50000 100000
4
```

মানে:

- RAM সীমা ৬৭১০৮৮৬৪ byte = ৬৪ MB।
- CPU: প্রতি ১০০০০০ মাইক্রোসেকেন্ডে ৫০০০০ পাবে, মানে অর্ধেক core।
- `nproc` তবু ৪ দেখাচ্ছে। Container host-এর সব core "দেখে", কিন্তু ব্যবহার করতে পারে সীমা পর্যন্ত।

দুটো সীমার আচরণ আলাদা:

| | CPU সীমা ছাড়ালে | RAM সীমা ছাড়ালে |
|---|---|---|
| কী হয় | Process থামিয়ে থামিয়ে চালানো হয় (throttle), app ধীর হয় | Kernel process মেরে ফেলে (OOM kill) |
| চিহ্ন | Latency বাড়ে, error নেই | Exit code 137, `OOMKilled=true` |

.NET runtime এই সীমা নিজে পড়ে। GC heap-এর সর্বোচ্চ ডিফল্টে container-এর RAM সীমার ৭৫%। তাই .NET container-এ সীমা দিলে GC সেই অনুযায়ী চলে।

`--memory 256m` একা দিলে container আরও ২৫৬ MB পর্যন্ত swap নিতে পারে। Swap বন্ধ করতে `--memory-swap`-এ একই মান দিন।

### ল্যাব: ইচ্ছা করে OOM

```bash
docker run --name oom --memory 32m --memory-swap 32m alpine:3 \
  sh -c 'x=a; while true; do x=$x$x; done'
echo $?
docker inspect -f 'OOMKilled={{.State.OOMKilled}} ExitCode={{.State.ExitCode}}' oom
docker rm oom
```

```text
137
OOMKilled=true ExitCode=137
```

## 9. Restart policy

| Policy | আচরণ | কখন |
|---|---|---|
| `no` | কখনো আবার চালায় না (ডিফল্ট) | এক-কালীন কাজ, পরীক্ষা |
| `on-failure:3` | exit code 0 না হলে সর্বোচ্চ ৩ বার চেষ্টা | Job, যেটা কখনো কখনো ব্যর্থ হয় |
| `unless-stopped` | সব সময় চালায়, আপনি নিজে থামালে থেমে থাকে | বেশিরভাগ service |
| `always` | সব সময় চালায়। আপনি থামালেও daemon restart হলে আবার চালু | কমই লাগে |

```bash
docker run -d --name flaky --restart on-failure:3 alpine:3 sh -c 'echo start; sleep 1; exit 1'
sleep 10; docker logs flaky
```

```text
start
start
start
start
```

প্রথমবার ১ + ৩ বার আবার চেষ্টা = ৪। প্রতিবার অপেক্ষার সময় দ্বিগুণ হয় (১০০ ms থেকে শুরু), যাতে ভাঙা container CPU খেয়ে না ফেলে।

Restart policy শুধু process **মরলে** কাজ করে। App ঝুলে গেলে (process বেঁচে, উত্তর নেই) Docker নিজে restart দেয় না। `HEALTHCHECK` শুধু `unhealthy` লেখে। ওই container বদলে দেওয়ার কাজ করে ECS বা Kubernetes।

## 10. Exit code পড়া

Container বন্ধ হলে প্রথম কাজ exit code দেখা:

```bash
docker ps -a --filter name=web --format '{{.Names}} {{.Status}}'
docker inspect -f '{{.State.ExitCode}} {{.State.OOMKilled}} {{.State.Error}}' web
```

| Code | মানে | প্রথমে কী দেখবেন |
|---|---|---|
| 0 | কাজ শেষ করে নিজে বন্ধ হয়েছে | Service হলে: main process কি foreground-এ চলছে? |
| 1 | App নিজে error দিয়ে বেরিয়েছে | `docker logs`। Config, connection string, exception |
| 125 | `docker run` নিজেই ভুল। Container চালুই হয়নি | Option-এর বানান, port আগে থেকে নেওয়া, volume path |
| 126 | Command আছে, চালানো যায় না | Execute permission নেই, script-এ `chmod +x` লাগবে |
| 127 | Command পাওয়া যায়নি | নামের বানান, `PATH`, script-এ Windows line ending (CRLF) |
| 137 | SIGKILL খেয়েছে (128 + 9) | `OOMKilled` true হলে RAM কম। False হলে `docker kill`, বা `stop`-এর সময় পেরিয়েছে |
| 139 | Segmentation fault (128 + 11) | Native library, ভুল CPU architecture |
| 143 | SIGTERM-এ বন্ধ হয়েছে (128 + 15) | স্বাভাবিক। কেউ `stop` দিয়েছে বা deploy হয়েছে |

১২৮-এর বেশি code মানে signal-এ মৃত্যু: code থেকে ১২৮ বাদ দিলে signal নম্বর।

আসল error-গুলো দেখতে এমন:

```text
$ docker run --rm --memory=abc alpine:3 true          # 125
invalid argument "abc" for "-m, --memory" flag: invalid size: 'abc'

$ docker run --rm alpine:3 /etc/passwd                # 126
exec: "/etc/passwd": permission denied

$ docker run --rm alpine:3 nosuchcmd                  # 127
exec: "nosuchcmd": executable file not found in $PATH
```

### ল্যাব: 143 আর 137-এর পার্থক্য

```bash
docker run -d --name a --init alpine:3 sleep 300
docker stop a;      docker inspect -f '{{.State.ExitCode}}' a

docker run -d --name b alpine:3 sleep 300
docker stop -t 3 b; docker inspect -f '{{.State.ExitCode}}' b
docker rm a b
```

```text
143
137
```

`b`-তে `sleep` নিজেই PID 1। Linux-এ PID 1 কোনো signal-এর handler নিজে না বসালে SIGTERM উপেক্ষা হয়। তাই ৩ সেকেন্ড পরে SIGKILL, code 137। `a`-তে `--init` একটা ছোট init process-কে PID 1 বানায়, সে signal-টা `sleep`-কে পৌঁছে দেয়। আপনার app deploy-এর সময় প্রতিবার ঠিক ১০ সেকেন্ড ঝুলে থাকলে কারণ এটাই। Dockerfile-এ এর সমাধান ফাইল 06-এ।

ASP.NET Core নিজে SIGTERM ধরে, চলমান request শেষ করে, তারপর code 0 দিয়ে বেরোয়।

## 11. Image নিয়ে দৈনন্দিন কাজ

```bash
docker images                        # what is on this machine
docker pull postgres:17-alpine       # download without running
docker history nginx:alpine          # the layers and their sizes
docker image inspect nginx:alpine    # architecture, env, entrypoint, digest
docker tag myapp:dev myapp:1.4.0     # a second name for the same image
docker rmi myapp:dev                 # remove a name; the layers go when no name is left
docker save -o app.tar myapp:1.4.0   # to a file, for a server without internet
docker load -i app.tar
```

Tag না দিলে Docker `latest` ধরে। `latest` মানে "সবচেয়ে নতুন" না, এটা শুধু একটা ডিফল্ট নাম। আপনার machine-এ ছয় মাস আগের `latest` থাকলে `docker run` সেটাই চালাবে, নতুন করে নামাবে না। তাই সব সময় version লিখুন।

## 12. নিরাপদে পরিষ্কার করা

আগে দেখুন কে কত জায়গা নিচ্ছে:

```bash
docker system df
```

```text
TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE
Images          16        12        4.006GB   2GB (49%)
Containers      38        0         888.8kB   888.8kB (100%)
Local Volumes   4         4         214.7MB   0B (0%)
Build Cache     12        0         285.4MB   285.4MB
```

তারপর নিরাপদ থেকে বিপজ্জনক, এই ক্রমে:

| Command | কী মোছে | ঝুঁকি |
|---|---|---|
| `docker builder prune` | Build cache | পরের build ধীর হবে, আর কিছু না |
| `docker image prune` | নামহীন (dangling) image | কম |
| `docker container prune` | সব বন্ধ container | ওদের log আর writable layer যায় |
| `docker image prune -a` | কোনো container ব্যবহার করছে না এমন **সব** image | আবার নামাতে হবে। Local-এ build করা, push না করা image চিরতরে যায় |
| `docker volume prune` | কোনো container ব্যবহার করছে না এমন anonymous volume | Data |
| `docker volume prune -a` | নাম দেওয়া অব্যবহৃত volume-ও | **Database চলে যেতে পারে** |
| `docker system prune --volumes` | উপরের প্রায় সব একসাথে | **Data** |

`system prune --volumes` কেন ভয়ের: Docker-এর চোখে "অব্যবহৃত" মানে "এই মুহূর্তে কোনো container-এর সাথে জোড়া নেই"। আপনি `docker compose down` দিলে container মুছে যায়, আর PostgreSQL-এর volume তখন অব্যবহৃত হয়ে যায়। এরপর volume prune দিলে data চলে যাবে। Recycle bin নেই, undo নেই। Docker-এর version ভেদে নাম দেওয়া volume ধরা হয় কি না বদলেছে (Engine 23 থেকে `-a` ছাড়া শুধু anonymous volume), কিন্তু সেই ভরসায় data রাখবেন না।

নিয়ম:

১. Server-এ prune দেওয়ার আগে `docker volume ls` আর backup দেখুন।
২. `--volumes` আর `volume prune -a` script বা cron-এ কখনো রাখবেন না।
৩. জায়গা লাগলে আগে `docker builder prune` আর `docker image prune`। বেশিরভাগ সময় এতেই হয়।
৪. নাম ধরে মুছুন: `docker rm web`, `docker volume rm old-test-data`।

Volume কেউ ব্যবহার করলে Docker মুছতে দেয় না:

```text
Error response from daemon: remove pg-data: volume is in use - [ebd12120d97c...]
```

## 13. কাজ শেষে নিজের ল্যাব মুছুন

```bash
docker rm -f web flaky
```

`rm -f` মানে চলমান থাকলেও SIGKILL দিয়ে মোছা। নিজের ল্যাবে ঠিক আছে, database container-এ না।

## নিজেকে পরীক্ষা করুন

**১. `docker run -d ubuntu:24.04` দিলেন, সাথে সাথে `Exited (0)`। কেন?**

<details><summary>উত্তর</summary>

Image-এর main process হলো `bash`। Terminal না থাকায় bash সাথে সাথে শেষ হয়েছে, তাই container-ও শেষ। Code 0, মানে কোনো error না। Container বাঁচিয়ে রাখতে হলে এমন process লাগে যেটা foreground-এ চলতেই থাকে।

</details>

**২. Container-এর ভেতরে `curl localhost:5000` কাজ করে, host থেকে `-p 5000:5000` দিয়েও কাজ করে না। কারণ?**

<details><summary>উত্তর</summary>

App `127.0.0.1:5000`-এ শুনছে, মানে শুধু container-এর নিজের loopback-এ। `-p` traffic পাঠায় container-এর `eth0` IP-তে। App-কে `0.0.0.0:5000`-এ শোনাতে হবে, যেমন `ASPNETCORE_HTTP_PORTS=5000`।

</details>

**৩. Exit code 137 দেখলেন। RAM বাড়ানোর আগে কী যাচাই করবেন?**

<details><summary>উত্তর</summary>

`docker inspect -f '{{.State.OOMKilled}}'`। `true` হলে RAM-এর সীমা ছাড়িয়েছে। `false` হলে কেউ `docker kill` দিয়েছে, অথবা `docker stop`-এর সময় পেরিয়ে SIGKILL হয়েছে, মানে app SIGTERM ধরছে না। দ্বিতীয় ক্ষেত্রে RAM বাড়িয়ে লাভ নেই।

</details>

**৪. সহকর্মী container-এ ঢুকে config ঠিক করে দিল, সব চলছে। পরের deploy-এ আবার ভাঙল। কেন?**

<details><summary>উত্তর</summary>

বদলটা ছিল ওই container-এর writable layer-এ। Deploy পুরোনো container মুছে image থেকে নতুন বানায়, তাই বদল হারিয়েছে। ঠিক করতে হতো image-এ, mount করা config file-এ, বা environment variable-এ।

</details>

**৫. `docker compose down`-এর পরে `docker system prune -a --volumes` দিলে কী হারাতে পারেন?**

<details><summary>উত্তর</summary>

`down` সব container মুছেছে, তাই project-এর সব image আর volume তখন "অব্যবহৃত"। Image আবার নামানো বা build করা যায়। Volume-এর data ফেরানো যায় না, backup ছাড়া।

</details>

**৬. RAM সীমা আর CPU সীমা ছাড়ালে আচরণ আলাদা কেন?**

<details><summary>উত্তর</summary>

CPU হলো সময়, পরে দেওয়া যায়। তাই kernel process-কে অপেক্ষা করায়, app ধীর হয়। RAM জায়গা, process ওটা ধরে রেখেছে, অপেক্ষা করিয়ে লাভ নেই। তাই kernel process মেরে জায়গা ছাড়ায়।

</details>

**৭. `--restart unless-stopped` আছে, তবু app উত্তর দিচ্ছে না আর Docker restart-ও দিচ্ছে না। কেন?**

<details><summary>উত্তর</summary>

Restart policy process মরলে কাজ করে। এখানে process বেঁচে আছে কিন্তু ঝুলে গেছে (deadlock, thread pool শেষ)। `HEALTHCHECK` থাকলে `unhealthy` দেখাবে, কিন্তু Docker একা শুধু লিখে রাখে। নিজে বদলে দেওয়ার জন্য ECS বা Kubernetes-এর মতো orchestrator লাগে, আর আসল সমাধান app-এর ঝুলে যাওয়ার কারণ ঠিক করা।

</details>
