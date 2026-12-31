# Docker 04: Container-এর ভেতরে কী ঘটে

এই ফাইল শেষে আপনি বলতে পারবেন container আসলে কী দিয়ে তৈরি, `docker run` লিখলে পর্দার আড়ালে কোন program কী করে, আর memory limit, permission, বন্ধ হতে দেরি হওয়ার মতো সমস্যাগুলো কোথা থেকে আসে। এখানকার সব output Docker Engine 29.8, Windows-এর Docker Desktop আর `alpine:3` image দিয়ে সত্যি চালিয়ে নেওয়া।

## 1. Container কোন সমস্যার সমাধান

"আমার মেশিনে চলে" কথাটার পেছনে থাকে লুকানো নির্ভরতা: .NET-এর version, কোনো native library, font, timezone data, environment variable, file-এর path। Server-এ এর একটা আলাদা হলেই app ভাঙে।

Container app-এর সঙ্গে তার দরকারি সব file এক প্যাকেটে বেঁধে দেয়। প্যাকেটটার নাম **image**। Image থেকে চালু করা চলমান কপির নাম **container**। একই image আপনার laptop-এ, CI-তে, আর production-এ চলে।

Class আর object-এর তুলনাটা কাজে লাগে: image হলো class, container হলো object। একটা image থেকে অনেক container বানানো যায়, একটাকে বদলালে অন্যগুলো বদলায় না।

## 2. VM-এর সঙ্গে তফাত

| | Virtual machine | Container |
|---|---|---|
| ভেতরে কী থাকে | পুরো OS, নিজের kernel | app আর তার file, kernel host-এর |
| আকার | সাধারণত GB | কয়েক MB থেকে কয়েকশ MB |
| চালু হতে | OS boot করতে হয়, দশ সেকেন্ড থেকে মিনিট | একটা process চালু হওয়ার সময় |
| আলাদা রাখার দেয়াল | hypervisor, শক্ত | kernel-এর feature, তুলনায় পাতলা |
| অন্য OS চালানো | Linux host-এ Windows VM চলে | kernel এক হতে হবে |

শেষ সারির মানে: Linux container-এর Linux kernel লাগে, Windows container-এর Windows kernel। Windows laptop-এ Linux container চলে কারণ Docker Desktop আড়ালে একটা ছোট Linux VM চালায় (ধারা 11)।

## 3. Container হলো একটা সাধারণ process

এটাই সবচেয়ে জরুরি কথা। "Container" নামে kernel-এ কোনো জিনিস নেই। আছে সাধারণ process, যাকে kernel কয়েকটা জিনিস আলাদা করে দেখায় আর কয়েকটা সীমা বেঁধে দেয়।

```text
 container = process
           + namespaces     what it can SEE
           + cgroups        how much it can USE
           + own root files what it finds on disk (from the image)
           + reduced rights what it may ASK the kernel to do
```

### ল্যাব: kernel একটাই

```bash
docker run --rm alpine:3 sh -c 'head -3 /etc/os-release; uname -r'
```

```text
NAME="Alpine Linux"
ID=alpine
VERSION_ID=3.25.1
6.18.58.1-microsoft-standard-WSL2
```

`/etc/os-release` file-টা image-এর, তাই Alpine দেখায়। কিন্তু `uname -r` kernel-কে জিজ্ঞেস করে, আর kernel-টা host-এর। Alpine-এর নিজের কোনো kernel নেই।

### ল্যাব: একই process, দুই জায়গা থেকে দেখা

```bash
docker run -d --rm --name demo alpine:3 sleep 60
docker top demo
docker inspect demo --format 'pid on host={{.State.Pid}} runtime={{.HostConfig.Runtime}} net={{.HostConfig.NetworkMode}}'
```

```text
UID     PID     PPID    CMD
root    4140    4116    sleep 60

pid on host=4140 runtime=runc net=bridge
```

Host-এর চোখে এটা PID 4140, একটা সাধারণ `sleep`। Container-এর ভেতর থেকে দেখলে তার PID 1। একই process, দুটো নম্বর। পরের ধারায় কারণটা।

## 4. Namespace: process কী দেখতে পায়

**Namespace** kernel-এর একটা feature। একদল process-কে system-এর একটা অংশের নিজস্ব ছবি দেখায়।

| Namespace | কী আলাদা হয় | ফল |
|---|---|---|
| `pid` | process-এর তালিকা | ভেতরে শুধু নিজের process, প্রথমটা PID 1 |
| `net` | network card, IP, port, route | প্রতি container-এর নিজের IP আর নিজের port 8080 |
| `mnt` | filesystem-এর mount | নিজের `/`, host-এর file দেখা যায় না |
| `uts` | hostname | নিজের নাম |
| `ipc` | shared memory, semaphore | অন্যের shared memory দেখা যায় না |
| `cgroup` | cgroup-এর গাছ | নিজের সীমাটাই শুধু দেখে |
| `user` | user ID-র মানচিত্র | ভেতরের root বাইরে সাধারণ user হতে পারে |
| `time` | boot থেকে কত সময় গেছে তার ঘড়ি | Docker এটা আলাদা করে না |

### ল্যাব: ভেতরের ছবি

```bash
docker run --rm alpine:3 ps
```

```text
PID   USER     TIME  COMMAND
    1 root      0:00 ps
```

পুরো মেশিনে শত process, কিন্তু এই container শুধু নিজেকে দেখে। এবার namespace-গুলোর পরিচয় নম্বর:

```bash
docker run --rm alpine:3 sh -c 'ls -l /proc/self/ns; hostname; ip addr'
```

```text
cgroup -> cgroup:[4026532458]
ipc    -> ipc:[4026532456]
mnt    -> mnt:[4026532454]
net    -> net:[4026532459]
pid    -> pid:[4026532457]
user   -> user:[4026531837]
uts    -> uts:[4026532455]

0fd0af4db5a4

1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536
    inet 127.0.0.1/8 scope host lo
2: eth0@if26: <BROADCAST,MULTICAST,UP,LOWER_UP,M-DOWN> mtu 1500
    inet 172.17.0.3/16 brd 172.17.255.255 scope global eth0
```

দুটো process-এর কোনো namespace নম্বর এক হলে তারা ওই জিনিসটা ভাগাভাগি করে। এখানে দুটো বিষয় লক্ষ করুন:

- Hostname হলো container ID-র প্রথম 12 অক্ষর।
- `user:[4026531837]` হলো kernel-এর প্রথম, মানে host-এর নিজের user namespace-এর নির্দিষ্ট নম্বর। অর্থাৎ Docker default-এ user namespace **আলাদা করে না**। ভেতরের root (UID 0) host-এর চোখেও UID 0। এই জন্যই container-এ root হিসেবে app চালানো ঝুঁকির (ফাইল 09)।

Namespace বন্ধও রাখা যায়। `--network host` দিলে container host-এর network সরাসরি ব্যবহার করে, `--pid host` দিলে host-এর সব process দেখে। দেয়ালের একেকটা ইট সরানোর মতো, দরকার ছাড়া করবেন না।

## 5. নিজের হাতে একটা container

Docker কোনো জাদু করে না, এটা দেখার সবচেয়ে ভালো উপায় Docker ছাড়া namespace বানানো। Linux-এর `unshare` command নতুন namespace-এ একটা process চালায়। আমরা এটা একটা container-এর ভেতরেই চালাব, তাই বাড়তি অধিকার দিতে হচ্ছে। এই অধিকারগুলো শুধু পরীক্ষার জন্য, production-এ না।

### ল্যাব: `unshare`

```bash
docker run --rm --cap-add SYS_ADMIN --security-opt seccomp=unconfined \
  --security-opt apparmor=unconfined alpine:3 sh -c '
  echo "outer: pid $$ host $(hostname)"
  unshare --fork --pid --mount-proc --uts --net sh -c "
    hostname mybox
    echo inner: pid \$\$ host \$(hostname)
    ps
    ip addr"
  echo "outer after: $(hostname)"'
```

```text
outer: pid 1 host 11be8b0e347a
inner: pid 1 host mybox
PID   USER     TIME  COMMAND
    1 root      0:00 sh -c hostname mybox; ...
    4 root      0:00 ps
1: lo: <LOOPBACK> mtu 65536 qdisc noop state DOWN qlen 1000
outer after: 11be8b0e347a
```

ভেতরের shell নিজেকে PID 1 ভাবে, নিজের hostname `mybox` করেছে, অথচ বাইরের hostname বদলায়নি। Network-এ শুধু একটা বন্ধ `lo` আছে, কোনো `eth0` নেই। নতুন network namespace খালি জন্মায়।

Docker এই জায়গা থেকে বাকি কাজটা করে: একটা **veth pair** (দুই মাথাওয়ালা virtual তার) বানায়, এক মাথা container-এর ভেতরে `eth0` নামে রাখে, অন্য মাথা host-এর `docker0` bridge-এ লাগায়, IP দেয়, আর বাইরে যাওয়ার জন্য NAT বসায়। ফাইল 07-এ এর বিস্তারিত।

## 6. cgroup: process কতটা ব্যবহার করতে পারে

**cgroup** (control group) kernel-এর আরেক feature। একদল process মিলে কত CPU, memory, আর কয়টা process ব্যবহার করতে পারবে, তার সীমা আর হিসাব রাখে। সীমা না দিলে একটা container পুরো মেশিনের সব memory খেয়ে ফেলতে পারে।

### ল্যাব: সীমাটা আসলে একটা file

```bash
docker run --rm --memory 64m --cpus 0.5 --pids-limit 50 alpine:3 \
  sh -c 'cd /sys/fs/cgroup; for f in memory.max memory.swap.max cpu.max pids.max; do echo "$f = $(cat $f)"; done; free -m; nproc'
```

```text
memory.max = 67108864
memory.swap.max = 67108864
cpu.max = 50000 100000
pids.max = 50
              total        used        free      shared  buff/cache   available
Mem:           5863         637        1557          27        3668        5014
4
```

এক এক করে পড়ুন:

- `memory.max` 67108864 byte = 64 MB। এর বেশি নিতে গেলে kernel process মারবে।
- `memory.swap.max` আরও 64 MB। শুধু `--memory` দিলে Docker সমান পরিমাণ swap-এর অনুমতিও দেয়। Swap একদম না চাইলে `--memory-swap`-এ একই মান দিন: `--memory 64m --memory-swap 64m`।
- `cpu.max` মানে প্রতি 100000 µs-এ 50000 µs, অর্থাৎ আধা core।
- **`free` আর `nproc` ভুল ছবি দেখায়।** তারা পুরো মেশিনের 5863 MB আর 4 core বলছে, 64 MB আর আধা core না। কারণ তারা `/proc/meminfo`-র মতো host-এর file পড়ে, cgroup পড়ে না।

শেষ বিষয়টা বহু পুরোনো program-কে ভুগিয়েছে: তারা ভাবে 6 GB আছে, তারপর মারা পড়ে। .NET-এর আধুনিক version cgroup পড়ে। GC default-এ limit-এর 75% পর্যন্ত heap নেয়, আর `Environment.ProcessorCount` CPU limit-কে ওপরের পূর্ণ সংখ্যায় ধরে, মানে `--cpus 0.5` দিলে 1।

### ল্যাব: memory limit পেরোলে কী হয়

`tail /dev/zero` শেষ না হওয়া একটা লাইন memory-তে জমাতে থাকে:

```bash
docker run --rm --memory 32m alpine:3 sh -c 'tail /dev/zero; echo "exit code: $?"; grep -E "^(max|oom|oom_kill) " /sys/fs/cgroup/memory.events'
```

```text
Killed
exit code: 137
max 246
oom 1
oom_kill 1
```

Kernel-এর **OOM killer** process-টাকে মেরেছে। 137 = 128 + 9, আর 9 হলো `SIGKILL`। Production-এ container হঠাৎ 137 দিয়ে বন্ধ হলে প্রথম সন্দেহ memory। নিশ্চিত হতে:

```bash
docker inspect mycontainer --format '{{.State.OOMKilled}} {{.State.ExitCode}}'
```

App-এর log-এ এর কোনো চিহ্ন থাকে না। `SIGKILL` ধরা যায় না, তাই app শেষ কথা লেখার সুযোগ পায় না।

### ল্যাব: CPU limit পেরোলে কী হয়

CPU-র বেলায় কেউ মরে না, থামিয়ে রাখা হয়। আধা core দিয়ে 4 সেকেন্ড ধরে পুরো দমে একটা loop:

```bash
docker run --rm --cpus 0.5 alpine:3 sh -c 'timeout 4 sh -c "while :; do :; done"; grep -E "usage_usec|nr_periods|nr_throttled|throttled_usec" /sys/fs/cgroup/cpu.stat'
```

```text
usage_usec 2159822
nr_periods 45
nr_throttled 41
throttled_usec 1882339
```

4 সেকেন্ডে CPU পেয়েছে 2.16 সেকেন্ড, ঠিক আধার কাছাকাছি। 45টা পালার 41টায় তাকে মাঝপথে থামতে হয়েছে (**throttling**)। বাইরে থেকে এটা দেখায় "মাঝে মাঝে request 50-100 ms বেশি নেয়"। CPU limit খুব আঁটসাঁট হলে এই লক্ষণ আসে, অথচ CPU graph-এর গড় স্বাভাবিক দেখায়।

### ল্যাব: process-এর সংখ্যার সীমা

```bash
docker run --rm --pids-limit 10 alpine:3 sh -c 'for i in $(seq 1 15); do sleep 2 & done; wait'
```

```text
sh: line 0: can't fork: Resource temporarily unavailable
```

একটা bug বা আক্রমণ অসীম process বানাতে থাকলে (fork bomb) এই সীমা মেশিনকে বাঁচায়। Linux-এ thread-ও এই হিসাবে ধরা হয়, তাই .NET app-এর জন্য 10 দেবেন না; 100-200 থেকে শুরু করে দেখে ঠিক করুন।

## 7. Image layer আর overlayfs

Image একটা বড় file না, কয়েকটা **layer**-এর স্তূপ। প্রতিটা layer আগেরটার ওপর কী যোগ, বদল বা মোছা হলো তার তালিকা। Container চালু হলে সবার ওপরে একটা পাতলা **writable layer** বসে।

```text
 container A              container B
 +------------------+     +------------------+
 | writable layer A |     | writable layer B |    <- gone when the container is removed
 +------------------+-----+------------------+
 | layer 3: your published app               |
 +-------------------------------------------+
 | layer 2: ASP.NET Core runtime             |    <- read only, stored once,
 +-------------------------------------------+       shared by all containers
 | layer 1: Ubuntu base files                |
 +-------------------------------------------+
```

স্তূপটাকে একটা সাধারণ filesystem হিসেবে দেখায় kernel-এর **overlayfs**। এটাও হাতে বানানো যায়।

### ল্যাব: হাতে বানানো overlay

```bash
docker run --rm --cap-add SYS_ADMIN --security-opt apparmor=unconfined --tmpfs /w alpine:3 sh -c '
cd /w && mkdir lower upper work merged
echo "from image" > lower/app.txt; echo "old" > lower/config.txt
mount -t overlay overlay -o lowerdir=lower,upperdir=upper,workdir=work merged
echo "changed" > merged/config.txt; rm merged/app.txt; echo "new" > merged/log.txt
echo "-- merged"; ls merged; echo "-- upper"; ls -l upper; echo "-- lower"; ls lower; cat lower/config.txt'
```

```text
-- merged
config.txt
log.txt
-- upper
c---------    0, 0  app.txt
-rw-r--r--    8     config.txt
-rw-r--r--    4     log.txt
-- lower
app.txt
config.txt
old
```

`lower` হলো image, `upper` হলো container-এর writable layer, `merged` হলো app যা দেখে। তিনটা ঘটনা:

- **বদল:** `config.txt` বদলাতে গিয়ে পুরো file-টা আগে `upper`-এ copy হয়েছে, তারপর বদলেছে। `lower`-এর আসলটা এখনও `old`। এর নাম **copy-on-write**। তাই বড় file (যেমন database-এর data file) writable layer-এ রাখলে ধীর হয়। ওগুলোর জায়গা volume।
- **মোছা:** `app.txt` `lower` থেকে যায়নি। `upper`-এ একটা বিশেষ চিহ্ন (`c` ধরনের, `0, 0`) বসেছে, নাম **whiteout**, যা বলে "এটা লুকাও"।
- **নতুন:** `log.txt` শুধু `upper`-এ।

দ্বিতীয় ঘটনার একটা জরুরি ফল আছে। Dockerfile-এর এক layer-এ 500 MB file এনে পরের layer-এ `rm` করলে image ছোট হয় না। আর এক layer-এ password রেখে পরেরটায় মুছলে password image-এই থেকে যায়, যে কেউ বের করতে পারে।

### ল্যাব: container কী বদলেছে

```bash
docker run -d --rm --name demo alpine:3 sleep 60
docker exec demo sh -c 'echo hi > /root/note.txt; rm /etc/motd; echo x >> /etc/hosts.allow'
docker diff demo
docker ps -s --filter name=demo --format '{{.Names}} {{.Size}}'
docker run --rm alpine:3 ls -A /root
```

```text
C /root
A /root/note.txt
C /etc
A /etc/hosts.allow
D /etc/motd
demo 20.5kB (virtual 9.16MB)
```

`A` যোগ, `C` বদল, `D` মোছা। শেষ command-এর output খালি: একই image থেকে বানানো দ্বিতীয় container-এ `note.txt` নেই। Container-এর নিজের লেখা 20.5 kB, আর image-সহ মোট 9.16 MB। দশটা container চললেও image-এর অংশ disk-এ একবারই থাকে।

`docker diff` debug-এও কাজে লাগে: app ভেতরে কোথায় file লিখছে, সেটা এক command-এ দেখা যায়। যা রাখতে হবে তা volume-এ সরান, বাকিটা `--read-only` দিয়ে বন্ধ করুন।

## 8. অধিকার কমানো: capability, seccomp, AppArmor

Linux-এ root-এর ক্ষমতা কয়েক ডজন টুকরায় ভাগ করা, প্রতিটার নাম **capability**। যেমন `NET_BIND_SERVICE` (1024-এর নিচের port নেওয়া), `SYS_TIME` (ঘড়ি বদলানো), `SYS_ADMIN` (mount-সহ অনেক কিছু)। Docker container-এর root-কে অল্প কয়েকটা দেয়।

### ল্যাব: container-এর root পুরো root না

```bash
docker run --rm alpine:3 sh -c 'grep CapEff /proc/self/status; date -s 2020-01-01'
docker run --rm --cap-drop ALL alpine:3 sh -c 'grep CapEff /proc/self/status; chown 1000 /etc/hostname'
```

```text
CapEff:	00000000a80425fb
date: can't set date: Operation not permitted

CapEff:	0000000000000000
chown: /etc/hostname: Operation not permitted
```

`id` বলে root, তবু ঘড়ি বদলাতে পারে না, কারণ `SYS_TIME` দেওয়া হয়নি। `--cap-drop ALL` দিলে `chown`-ও পারে না। সাধারণ web app-এর কোনো capability লাগে না, তাই `--cap-drop ALL` প্রায় সবসময় নিরাপদ।

আরও দুটো স্তর আছে:

- **seccomp**: কোন syscall করা যাবে তার তালিকা। Docker-এর default profile বিপজ্জনক কিছু syscall বন্ধ রাখে।
- **AppArmor** (Ubuntu) বা **SELinux** (RHEL): কোন path পড়া-লেখা যাবে তার নিয়ম।

`--privileged` এই সবগুলো দেয়াল একসঙ্গে সরিয়ে দেয়। ইন্টারনেটে "এটা দিলে ঠিক হয়ে যায়" পরামর্শ অনেক পাবেন। Production-এ দেবেন না; ওই container দখল হলে host-ও দখল হওয়ার কাছাকাছি।

## 9. OCI: সবাই একই নিয়ম মানে

**OCI** (Open Container Initiative) তিনটা জিনিসের মান ঠিক করেছে: image দেখতে কেমন, container কীভাবে চালু হয়, আর registry-র সঙ্গে কীভাবে কথা হয়। এই জন্যই Docker-এ বানানো image Kubernetes, Podman, AWS সবখানে চলে।

Image-এর ভেতরে থাকে চার ধরনের জিনিস:

```text
 tag "alpine:3"
    |
    v
 index            one image, many platforms (amd64, arm64 ...)
    |
    v
 manifest         for one platform: which config, which layers
    |      \
    v       v
 config     layer, layer, layer   (compressed tar files)
 (cmd, env,
  user ...)
```

### ল্যাব: image খুলে দেখা

```bash
docker save alpine:3 | tar t
```

```text
blobs/
blobs/sha256/
blobs/sha256/19992df94a42b92122f2a60ad3d65731ee0f2bd8499d4dbca0037db2e59fd646
blobs/sha256/4982316723c1242097cdb63f1362899011d8f95168da8a619a774453b7d9e1c1
...
index.json
manifest.json
oci-layout
```

প্রতিটা file-এর নাম তার নিজের content-এর SHA-256 hash, একে **digest** বলে। এতে তিনটা সুবিধা:

- একই layer দুই image-এ থাকলে একবারই রাখা আর download হয়।
- এক byte বদলালেও digest বদলায়, তাই গোপনে কিছু বদলানো ধরা পড়ে।
- `alpine:3`-এর মতো **tag** যে কেউ অন্য image-এ সরাতে পারে। `alpine@sha256:deacde40...`-এর মতো digest সরানো যায় না। কোন image চলছে তা নিশ্চিত করতে digest লাগে (ফাইল 09)।

Layer-এর ইতিহাস দেখতে:

```bash
docker history alpine:3
```

```text
IMAGE          CREATED       CREATED BY                                      SIZE
deacde40308b   2 weeks ago   CMD ["/bin/sh"]                                 0B
<missing>      2 weeks ago   ADD alpine-minirootfs-3.25.1-x86_64.tar.gz /…   9.12MB
```

`<missing>` ভুল না, এর মানে মাঝের layer-টার আলাদা কোনো image নেই।

## 10. `docker run` লিখলে কে কী করে

Docker একটা program না, কয়েকটার শিকল:

```text
 docker (CLI)            only sends HTTP requests
    |  /var/run/docker.sock  (a named pipe on Windows)
    v
 dockerd                 API, networks, volumes, builds, logs
    |
    v
 containerd              pulls images, keeps layers, manages container life
    |
    v
 containerd-shim         one per container, stays while the container lives
    |
    v
 runc                    creates namespaces + cgroups, starts the process, exits
    |
    v
 your process (PID 1 in the container)
```

`docker run -d -p 8080:80 nginx:alpine` লিখলে ধাপগুলো:

1. CLI অনুরোধটা `dockerd`-এর API-তে পাঠায়।
2. Image না থাকলে containerd registry থেকে manifest আর layer নামায়।
3. Read-only layer-এর ওপর একটা writable layer বসে, overlay mount হয়।
4. `dockerd` network namespace, veth, IP আর port-এর নিয়ম তৈরি করে।
5. shim `runc`-কে ডাকে। `runc` namespace, cgroup, capability, seccomp বসিয়ে image-এর command চালু করে নিজে বেরিয়ে যায়।
6. shim থেকে যায়: process-এর stdout ধরে, exit code মনে রাখে।

এই গঠন থেকে কয়েকটা বাস্তব ফল:

- **Daemon restart হলে container মরতেই হবে, এমন না।** Process-এর অভিভাবক shim, `dockerd` না। `daemon.json`-এ `"live-restore": true` দিলে Docker upgrade-এর সময়ও container চলতে থাকে।
- **`docker.sock` মানে root।** ওই socket-এ যে লিখতে পারে, সে host-এর `/` mount করা container চালাতে পারে। তাই `docker` group-এর সদস্য হওয়া কার্যত root হওয়া। `docker.sock` কোনো container-এ mount করার আগে দুবার ভাবুন।
- **Kubernetes-এর Docker লাগে না।** সে সরাসরি containerd-র সঙ্গে কথা বলে। আপনার image ঠিকই চলে, কারণ দুটোই OCI।

আপনার মেশিনের version দেখুন:

```bash
docker version --format '{{range .Server.Components}}{{.Name}}={{.Version}} {{end}}'
docker info --format 'storage={{.Driver}} cgroup=v{{.CgroupVersion}} kernel={{.KernelVersion}}'
```

```text
Engine=29.8.0 containerd=v2.3.4 runc=1.4.3 docker-init=0.19.0
storage=overlayfs cgroup=v2 kernel=6.18.58.1-microsoft-standard-WSL2
```

Engine 29 থেকে নতুন install-এ image রাখে containerd নিজে (storage `overlayfs`)। পুরোনো install upgrade করলে আগের `overlay2` driver-ই থাকে। দুটোর মূল ধারণা একই, শুধু disk-এর path আর `docker images`-এর size দেখানোর ধরন আলাদা।

## 11. Windows-এ Docker Desktop আর WSL2

Windows-এর kernel Linux syscall বোঝে না। তাই Docker Desktop **WSL2** দিয়ে একটা ছোট Linux VM চালায়, আপনার সব Linux container ওটার ভেতরে থাকে।

```text
 Windows
   docker.exe ----named pipe----> Docker Desktop
                                       |
   +-----------------------------------v--------------------+
   | WSL2 virtual machine (real Linux kernel)               |
   |   dockerd, containerd, all your containers             |
   +--------------------------------------------------------+
   C:\code  <----- slow bridge (9P) ----->  /mnt/c/code
```

এ থেকে যা জানা দরকার:

- **RAM:** ওপরের `free` output-এ 5863 MB ছিল VM-এর RAM, laptop-এর না। VM বেশি RAM খেলে `C:\Users\you\.wslconfig`-এ সীমা দিন, তারপর `wsl --shutdown`:

```ini
[wsl2]
memory=6GB
processors=4
```

- **ধীর bind mount:** `C:\`-এর folder container-এ mount করলে প্রতিটা file পড়া VM-এর দেয়াল পেরোয়। হাজার হাজার ছোট file (`node_modules`, `bin`, `obj`) হলে খুব ধীর। Code WSL-এর নিজের filesystem-এ (`\\wsl$\Ubuntu\home\...`) রাখলে দ্রুত।
- **File change ধরা:** Windows-এর path থেকে mount করা folder-এ hot reload অনেক সময় বদল টের পায় না। `DOTNET_USE_POLLING_FILE_WATCHER=1` দিলে ধরে, তবে CPU খরচ বাড়ে।
- **Line ending:** Windows-এ Git `CRLF` বসালে container-এ shell script ভাঙে: `exec ./start.sh: no such file or directory`, অথচ file আছে। `.gitattributes`-এ `*.sh text eol=lf` রাখুন।
- **Case sensitive path:** Linux-এ `Logo.png` আর `logo.png` আলাদা। Windows-এ চলা link container-এ 404 দিতে পারে।
- **`localhost`:** `-p` দিয়ে publish করা port Docker Desktop Windows-এর `localhost`-এ পৌঁছে দেয়। Container-এর ভেতর থেকে Windows-এর কোনো service-এ যেতে `host.docker.internal` নামটা ব্যবহার করুন।

Linux server-এ VM নেই, Docker Engine সরাসরি চলে। তাই Desktop-এ যা দেখলেন তার চেয়ে server-এ গতি ভালো, আর `localhost`-এর সুবিধাগুলোর কিছু নেই।

## 12. PID 1 আর signal: container বন্ধ হতে 10 সেকেন্ড লাগে কেন

`docker stop` দিলে Docker process-কে `SIGTERM` (ভদ্রভাবে "বন্ধ হও") পাঠায়। default 10 সেকেন্ড অপেক্ষা করে, তারপরও বেঁচে থাকলে `SIGKILL` (সঙ্গে সঙ্গে মৃত্যু)।

সমস্যা হলো PID 1 বিশেষ। সাধারণ process `SIGTERM`-এর কোনো ব্যবস্থা না রাখলে kernel তাকে মেরে দেয়। PID 1-এর বেলায় kernel তা করে না, signal-টা চুপচাপ বাদ যায়। Container-এ আপনার app-ই PID 1।

### ল্যাব: চার রকম PID 1

```bash
# 1. PID 1 ignores SIGTERM
docker run -d --rm --name s1 alpine:3 sleep 300;  time docker stop -t 5 s1

# 2. --init puts a tiny init program in front
docker run -d --rm --init --name s2 alpine:3 sleep 300;  time docker stop -t 5 s2

# 3. the program handles SIGTERM itself
docker run -d --rm --name s3 alpine:3 sh -c 'trap "echo got SIGTERM, closing; exit 0" TERM; echo ready; while :; do sleep 1; done'
time docker stop -t 5 s3

# 4. a shell is PID 1, the real program is its child
docker run -d --rm --name s4 alpine:3 sh -c 'sleep 300; echo bye';  time docker stop -t 5 s4
```

একটা run-এর সময়। মেশিন তখন ব্যস্ত ছিল, তাই `docker stop` নিজেই প্রায় 3.5 s নিচ্ছিল; তফাতটা দেখুন, মোট সংখ্যা না:

| পরিস্থিতি | সময় | কী হলো |
|---|---|---|
| 1. `sleep` সরাসরি PID 1 | 8.7 s | `SIGTERM` বাদ গেল, 5 s পর `SIGKILL` |
| 2. `--init` সহ | 3.5 s | init signal পৌঁছে দিল, সঙ্গে সঙ্গে বন্ধ |
| 3. নিজে signal ধরে | 3.5 s | log-এ `got SIGTERM, closing` |
| 4. shell PID 1, আসল কাজ তার সন্তান | 7.5 s | shell signal পৌঁছে দেয়নি |

চার নম্বরটা বাস্তবে সবচেয়ে বেশি ঘটে। ভেতরে দেখুন:

```text
PID   USER     TIME  COMMAND
    1 root      0:00 sh -c sleep 300; echo bye
    7 root      0:00 sleep 300
```

`SIGTERM` যায় `sh`-এর কাছে, `sleep` কিছুই জানে না। Dockerfile-এ `CMD dotnet MyApp.dll` (shell form) বা `ENTRYPOINT ["./start.sh"]` লিখলে এই ফাঁদে পড়া যায়। সমাধান:

- Exec form লিখুন: `ENTRYPOINT ["dotnet", "MyApp.dll"]`। তখন app নিজেই PID 1।
- Start script লাগলে শেষ লাইনে `exec dotnet MyApp.dll` লিখুন। `exec` নতুন process না বানিয়ে shell-এর জায়গায় app-কে বসায়।
- App নিজে signal না ধরলে `--init` দিন (Compose-এ `init: true`)।

ASP.NET Core `SIGTERM` ধরে: নতুন request নেওয়া বন্ধ করে, চলমানগুলো শেষ হতে দেয়, তারপর exit code 0 দিয়ে বেরোয়। এর নাম **graceful shutdown**। এটা কাজ না করলে প্রতি deploy-তে কিছু user-এর request মাঝপথে কাটা পড়ে।

### Zombie process

Process মারা গেলে তার exit code নেওয়া তার বাবার কাজ। বাবা না নিলে সে তালিকায় **zombie** হয়ে থাকে। সাধারণ Linux-এ এতিম process-দের দায়িত্ব নেয় PID 1 (systemd)। Container-এ PID 1 আপনার app, সে অন্যের সন্তানের খবর রাখে না। App যদি ঘনঘন বাইরের program চালায় (যেমন PDF tool), zombie জমে `pids` সীমায় ঠেকতে পারে। `--init` এই কাজটাও করে।

## 13. Container কোথায় আলাদা করে না

- **Kernel:** সবাই একই kernel-এ। Kernel-এর নিরাপত্তা bug থাকলে container থেকে host-এ বেরোনো সম্ভব। তাই host-এর kernel নিয়মিত update করতে হয়।
- **ঘড়ি:** আলাদা না। Timezone হলো শুধু file আর env var, সেটা আলাদা হতে পারে: `TZ=Asia/Dhaka`।
- **`/proc/meminfo`, `/proc/cpuinfo`:** host-এর তথ্য দেখায়।
- **Disk-এর জায়গা:** default-এ সীমা নেই। এক container log বা file লিখে host-এর পুরো disk ভরাতে পারে।
- **User ID:** default-এ host-এর সঙ্গে এক।

অবিশ্বস্ত লোকের code চালাতে হলে সাধারণ container যথেষ্ট না। তখন VM, অথবা gVisor বা Kata Containers-এর মতো বাড়তি দেয়াল লাগে। AWS Fargate এই জন্য প্রতিটা task-কে আলাদা করে রাখে, দুই task একই kernel ভাগ করে না।

## 14. সংক্ষেপে ইতিহাস আর বিকল্প

Namespace আর cgroup Docker-এর আগে থেকেই Linux-এ ছিল। 2013-তে Docker তিনটা জিনিস যোগ করে সেগুলোকে সবার হাতে দেয়: layer-ওয়ালা image, Dockerfile, আর registry। পরে ভেতরের অংশগুলো (containerd, runc) আলাদা project হয়ে খোলা মান হয়।

| নাম | কী |
|---|---|
| Docker Engine | এই গাইডের মূল tool, Linux-এ বিনামূল্যে |
| Docker Desktop | Windows/Mac-এর জন্য VM-সহ প্যাকেজ; বড় company-তে paid licence লাগে |
| Podman | daemon ছাড়া, প্রায় একই command, default-এ rootless |
| containerd | Kubernetes আর Docker দুটোরই ভেতরে |
| gVisor, Kata Containers | বাড়তি নিরাপত্তার runtime |

## নিজেকে পরীক্ষা করুন

**1. Debian server-এ Ubuntu image-এর container চলে কীভাবে? Windows Server-এ Linux container সরাসরি চলে না কেন?**

<details><summary>উত্তর</summary>

Image-এ kernel থাকে না, শুধু user space-এর file থাকে। Debian আর Ubuntu দুটোই Linux kernel ব্যবহার করে, তাই চলে। Windows-এর kernel Linux syscall বোঝে না, তাই মাঝে Linux VM লাগে (WSL2)।

</details>

**2. Container exit code 137 দিয়ে বন্ধ হলো, app-এর log-এ কোনো error নেই। কী দেখবেন?**

<details><summary>উত্তর</summary>

137 = 128 + 9 (`SIGKILL`)। `docker inspect`-এ `.State.OOMKilled` দেখুন। `true` হলে memory limit পেরিয়েছে। `false` হলে হয়তো `docker stop`-এর সময় app `SIGTERM`-এ সাড়া দেয়নি, তাই পরে মারা হয়েছে, অথবা host-এর নিজের memory ফুরিয়েছিল।

</details>

**3. `--memory 512m` দিয়েছেন, ভেতরে `free -m` বলছে 16000 MB। Limit কাজ করছে না?**

<details><summary>উত্তর</summary>

করছে। `free` host-এর `/proc/meminfo` পড়ে, cgroup-এর সীমা জানে না। আসল সীমা `cat /sys/fs/cgroup/memory.max`।

</details>

**4. Dockerfile-এ প্রথম `RUN`-এ 400 MB-র installer নামালেন, পরের `RUN`-এ মুছলেন। Image কেন ছোট হলো না?**

<details><summary>উত্তর</summary>

প্রতিটা `RUN` আলাদা layer। পরের layer শুধু whiteout চিহ্ন দিয়ে file লুকায়, আগের layer-এ data থেকে যায়। একই `RUN`-এ নামানো, ব্যবহার, মোছা করতে হবে, অথবা multi-stage build।

</details>

**5. প্রতি deploy-তে পুরোনো container বন্ধ হতে ঠিক 10 সেকেন্ড লাগে। কারণ আর সমাধান?**

<details><summary>উত্তর</summary>

App `SIGTERM` পাচ্ছে না বা ধরছে না, তাই Docker 10 সেকেন্ড পর `SIGKILL` দিচ্ছে। সাধারণ কারণ shell form বা `exec` ছাড়া start script। Exec form লিখুন, script-এ `exec` দিন, বা `--init` ব্যবহার করুন।

</details>

**6. Container-এর ভেতরে `whoami` বলে root, তবু `mount` বা ঘড়ি বদলানো যায় না। কেন?**

<details><summary>উত্তর</summary>

Docker container-এর root-কে সব capability দেয় না। `SYS_ADMIN`, `SYS_TIME` বাদ থাকে, সঙ্গে seccomp আর AppArmor আছে। তবু UID 0 host-এও UID 0, তাই non-root user-এ চালানো ভালো।

</details>

**7. CPU graph গড়ে 40%, তবু p99 latency খারাপ। CPU limit আছে 0.5। কী সন্দেহ করবেন?**

<details><summary>উত্তর</summary>

Throttling। অল্প সময়ের ঝাঁকুনিতে app তার 100 ms-এর কোটা শেষ করে বাকি সময় থেমে থাকে। `/sys/fs/cgroup/cpu.stat`-এ `nr_throttled` বাড়ছে কিনা দেখুন, তারপর limit বাড়ান।

</details>

**8. Monitoring tool বলছে তার `/var/run/docker.sock` mount লাগবে। ঝুঁকি কী?**

<details><summary>উত্তর</summary>

ওই socket-এ লেখার অধিকার মানে host-এর root: সে host-এর `/` mount করা privileged container চালাতে পারে। Tool-টা সত্যিই লাগলে বিশ্বস্ত image নিন, digest দিয়ে বাঁধুন, আর সম্ভব হলে শুধু পড়ার API খোলা রাখে এমন socket proxy ব্যবহার করুন।

</details>
