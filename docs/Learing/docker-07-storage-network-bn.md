# Docker 07: Storage আর Network

এই ফাইল শেষে আপনি ঠিক করতে পারবেন কোন data কোথায় রাখবেন, volume আর PostgreSQL-এর backup নিয়ে ফেরত আনতে পারবেন, আর "container থেকে database পাচ্ছি না" ধরনের সমস্যা নিজে ধরতে পারবেন।

## 1. Writable layer কেন storage না

Container চালু হলে Docker image-এর read-only layer-গুলোর উপরে একটা পাতলা লেখার জায়গা বসায়, নাম writable layer। Container-এর ভেতরে আপনি যা লেখেন, ডিফল্টে সেখানেই যায়।

```text
 +-------------------------------+
 | writable layer (this container)|  <- deleted by "docker rm"
 +-------------------------------+
 | your app            read-only |
 | .NET runtime        read-only |  <- shared by every container of this image
 | Linux files         read-only |
 +-------------------------------+
```

তিনটা সমস্যা:

১. Container মুছলে লেখা data-ও মোছে। প্রতিটা deploy পুরোনো container মোছে।
২. অন্য container ওই data দেখতে পায় না।
৩. Image-এর file বদলাতে গেলে আগে পুরো file copy হয় (copy-on-write), তাই বেশি লেখালেখি ধীর। Database-এর জন্য একদম অনুপযুক্ত।

### ল্যাব: data হারানো

```bash
docker run --name w1 alpine:3 sh -c 'echo important > /data.txt'
docker diff w1
docker rm w1
docker run --rm alpine:3 cat /data.txt
```

```text
A /data.txt
cat: can't open '/data.txt': No such file or directory
```

## 2. তিন রকম mount

| | Named volume | Bind mount | tmpfs |
|---|---|---|---|
| কোথায় থাকে | Docker-এর নিজের folder-এ | Host-এর যে folder আপনি বলেন | RAM-এ |
| Container মুছলে | থাকে | থাকে | মুছে যায় |
| লেখার নিয়ম | `-v pgdata:/var/lib/postgresql/data` | `-v ./nginx.conf:/etc/nginx/conf.d/default.conf:ro` | `--tmpfs /tmp` |
| কখন | Database, upload করা file | Config file, development-এ source code | Cache, অস্থায়ী file, `read_only` container-এর `/tmp` |
| Windows-এ গতি | দ্রুত (Linux VM-এর ভেতরে) | ধীর (দুই OS-এর সীমানা পার হয়) | দ্রুত |

`-v`-এর বাঁ দিকে `/` বা `.` দিয়ে শুরু হলে bind mount। শুধু নাম হলে named volume। একটা `/`-এর ভুলে তাই পুরো অর্থ বদলে যায়।

`--mount` লেখাটা লম্বা, কিন্তু পরিষ্কার আর নিরাপদ:

```bash
docker run --rm --mount type=volume,src=pgdata,dst=/data alpine:3 ls /data
docker run --rm --mount type=bind,src="$PWD/conf",dst=/conf,readonly alpine:3 ls /conf
```

পার্থক্যটা কাজের: host-এ folder না থাকলে `-v` চুপচাপ একটা খালি folder বানায়, মালিক root। `--mount` সোজা error দেয়:

```text
invalid mount config for type "bind": bind source path does not exist: /no/such/dir
```

তাই path-এ বানান ভুল হলে `-v`-তে app খালি config folder পায়, আর আপনি ঘণ্টাখানেক অন্য জায়গায় কারণ খোঁজেন।

### ল্যাব: volume টেকে

```bash
docker volume create demo
docker run --rm -v demo:/data alpine:3 sh -c 'echo important > /data/a.txt'
docker run --rm -v demo:/data alpine:3 cat /data/a.txt
docker volume inspect -f '{{.Mountpoint}}' demo
```

```text
important
/var/lib/docker/volumes/demo/_data
```

প্রথম container মুছে গেছে (`--rm`), দ্বিতীয়টা তবু data পেয়েছে।

Docker Desktop-এ ওই `/var/lib/docker/...` path Windows-এ খুঁজে পাবেন না। ওটা WSL2 VM-এর ভেতরে। Docker Desktop-এর Volumes tab-এ দেখা যায়।

### ল্যাব: bind mount দিয়ে live বদল

```bash
mkdir site && echo v1 > site/index.html
docker run -d --name site -p 127.0.0.1:18083:80 -v "$PWD/site:/usr/share/nginx/html:ro" nginx:alpine
curl localhost:18083
echo v2 > site/index.html
curl localhost:18083
docker exec site sh -c 'echo x > /usr/share/nginx/html/a'
```

```text
v1
v2
sh: can't create /usr/share/nginx/html/a: Read-only file system
```

Container restart ছাড়াই বদল এসেছে। `:ro` দেওয়ায় container host-এর file বদলাতে পারেনি। Config file সব সময় `:ro` দিন।

একটা ফাঁদ: একটা মাত্র **file** bind mount করলে আর editor সেটা "নতুন file লিখে পুরোনোটা বদলে দেয়" পদ্ধতিতে save করলে, container পুরোনো file-ই দেখতে থাকে। কারণ mount হয় file-এর inode-এ, নামে না। সমাধান: container restart, অথবা file-এর বদলে পুরো folder mount।

আরেকটা ফাঁদ: mount নিচের জিনিস ঢেকে দেয়। Image-এর `/app`-এ আপনার dll আছে, আর আপনি `-v ./src:/app` দিলেন, dll আর দেখা যাবে না। ব্যতিক্রম একটাই: **খালি named volume** প্রথমবার mount হলে Docker image-এর ওই folder-এর file আর মালিকানা volume-এ copy করে দেয়। Bind mount-এ copy হয় না।

### ল্যাব: tmpfs

```bash
docker run --rm --tmpfs /cache:size=16m alpine:3 \
  sh -c 'df -h /cache | tail -1; dd if=/dev/zero of=/cache/f bs=1M count=20'
```

```text
tmpfs                    16.0M         0     16.0M   0% /cache
dd: error writing '/cache/f': No space left on device
```

`size` দিন সব সময়। tmpfs RAM খায়, আর সেটা container-এর memory limit-এর মধ্যেই গোনা হয়।

## 3. Permission: non-root container-এর সবচেয়ে সাধারণ ঝামেলা

নিরাপত্তার জন্য app root না হয়ে সাধারণ user-এ চলে। Microsoft-এর .NET image-এ সেই user-এর UID ১৬৫৪। কিন্তু নতুন volume-এর মালিক সাধারণত root। ফল:

```bash
docker volume create up
docker run --rm -u 1654 -v up:/data alpine:3 sh -c 'id; ls -ld /data; touch /data/x'
```

```text
uid=1654 gid=0(root) groups=0(root)
drwxr-xr-x    2 root     root          4096 Dec 30 13:34 /data
touch: /data/x: Permission denied
```

মূল কথা: Linux permission দেখে **নম্বর** (UID), নাম না। Container-এর `app` user আর host-এর `app` user আলাদা নম্বরের হলে তারা ভিন্ন মানুষ।

তিনটা সমাধান, পছন্দের ক্রমে:

**১. Dockerfile-এ folder বানিয়ে মালিক ঠিক করুন।** খালি named volume প্রথম mount-এ মালিকানা copy করে নেয়, তাই এরপর আর কিছু লাগে না:

```dockerfile
RUN mkdir -p /app/uploads && chown $APP_UID /app/uploads
USER $APP_UID
```

**২. আগে থেকে থাকা volume-এ একবার মালিক বদলান:**

```bash
docker run --rm -v up:/data alpine:3 chown 1654:1654 /data
docker run --rm -u 1654 -v up:/data alpine:3 sh -c 'touch /data/x && ls -l /data'
```

```text
-rw-r--r--    1 1654     root             0 Dec 30 13:35 x
```

**৩. Linux host-এ bind mount হলে** host-এর folder-এর মালিক বদলান: `sudo chown -R 1654:1654 /opt/tasks/uploads`।

`chmod 777` দেবেন না। কাজ করে, কিন্তু host-এর যেকোনো user আর যেকোনো container তখন লিখতে পারে।

Windows-এ Docker Desktop bind mount-এ permission নিয়ে ঢিলা, তাই laptop-এ সমস্যা ধরা পড়ে না, server-এ গিয়ে পড়ে। এটা "আমার machine-এ তো চলে"-র খুব পরিচিত কারণ।

## 4. Volume-এর backup আর restore

Volume-এ সরাসরি হাত না দিয়ে একটা ছোট container দিয়ে কাজ করুন। সে volume আর host-এর folder, দুটোই mount করে `tar` চালায়:

```bash
# Backup
docker run --rm -v demo:/data:ro -v "$PWD:/backup" alpine:3 \
  tar czf /backup/demo.tgz -C /data .

# Restore into a new volume
docker volume create demo2
docker run --rm -v demo2:/data -v "$PWD:/backup:ro" alpine:3 \
  tar xzf /backup/demo.tgz -C /data
docker run --rm -v demo2:/data alpine:3 cat /data/a.txt
```

Windows-এর Git Bash-এ `/data` path-কে Windows path বানিয়ে ফেলে। Command-এর আগে `MSYS_NO_PATHCONV=1` দিন, অথবা PowerShell ব্যবহার করুন (`$PWD`-এর জায়গায় `${PWD}`)।

**চলমান database-এর volume এভাবে copy করবেন না।** Copy চলার সময়ও database লিখছে, তাই file-গুলো পরস্পরের সাথে মেলে না, restore-এ database খুলবে না। Database-এর জন্য তার নিজের tool লাগে।

### PostgreSQL

```bash
# Dump while the database keeps running
docker exec pg pg_dump -U postgres -d postgres -Fc > tasks.dump

# Is the file readable? What is inside?
docker exec -i pg pg_restore --list < tasks.dump | grep TABLE

# Restore into a NEW database, look at it, then switch
docker exec pg createdb -U postgres restored
docker exec -i pg pg_restore -U postgres -d restored < tasks.dump
docker exec pg psql -U postgres -d restored -c 'SELECT * FROM t'
```

```text
217; 1259 16384 TABLE public t postgres
3452; 0 16384 TABLE DATA public t postgres

 id | name
----+-------
  1 | rahim
  2 | karim
(2 rows)
```

- `-Fc` মানে custom format: সংকুচিত, আর `pg_restore` দিয়ে বেছে বেছে table ফেরানো যায়।
- Dump-এ `-t` দেবেন না। `docker exec -t` terminal জোড়ে, আর terminal binary data-র line ending বদলে file নষ্ট করে।
- পুরোনো **PowerShell 5.1**-এর `>` binary output নষ্ট করে, কারণ সে text ধরে encoding বদলায়। Dump নিন container-এর ভেতরে, তারপর তুলে আনুন: `docker exec pg pg_dump -U postgres -Fc -f /tmp/t.dump postgres`, তারপর `docker cp pg:/tmp/t.dump .`।
- Restore করে না দেখা backup আসলে backup না। মাসে একবার নতুন database-এ ফিরিয়ে row গুনে দেখুন।

SQL Server container হলে ভেতর থেকে `BACKUP DATABASE ... TO DISK = '/var/opt/mssql/backup/x.bak'` চালিয়ে `docker cp` দিয়ে তুলুন।

### ফাঁদ: password বদলালাম, তবু পুরোনোটাই চলে

```bash
docker rm -f pg
docker run -d --name pg -e POSTGRES_PASSWORD=different -v pgdata:/var/lib/postgresql/data postgres:17-alpine
docker logs pg | grep -i skipping
```

```text
PostgreSQL Database directory appears to contain a database; Skipping initialization
```

`POSTGRES_PASSWORD`, `POSTGRES_DB` আর `/docker-entrypoint-initdb.d`-এর script শুধু **খালি volume-এ প্রথমবার** কাজ করে। Volume-এ আগের database থাকলে এগুলো উপেক্ষা হয়। Password বদলাতে `ALTER USER postgres PASSWORD '...'` চালাতে হয়।

### ফাঁদ: PostgreSQL-এর বড় version বদলানো

`postgres:16` থেকে `postgres:17` করলে পুরোনো volume খুলবে না, কারণ disk-এর format বদলায়। পুরোনো version-এ dump নিন, নতুন খালি volume-এ restore করুন। `17.1` থেকে `17.2` হলে কিছু লাগে না।

## 5. Docker network-এর ধরন

| Driver | কী | কখন |
|---|---|---|
| `bridge` (নিজের বানানো) | এক host-এর ভেতরে একটা ব্যক্তিগত network, নাম দিয়ে খোঁজা যায় | প্রায় সব সময় |
| `bridge` (ডিফল্ট) | `--network` না দিলে এখানে যায়। নাম দিয়ে খোঁজা যায় **না** | হাতে এক-দুটো container চালালে |
| `host` | নিজের network নেই, সরাসরি host-এর network | বিশেষ ক্ষেত্রে, Linux-এ সর্বোচ্চ গতি বা অনেক port লাগলে |
| `none` | কোনো network নেই, শুধু loopback | বাইরের file নিয়ে কাজ, যেখানে network থাকা বিপদ |
| `overlay` | একাধিক host-এর container-কে এক network-এ আনে | Docker Swarm। Kubernetes-এ একই কাজ করে CNI plugin |

`none`-এ কী দেখা যায়:

```bash
docker run --rm --network none alpine:3 sh -c 'ip addr; ping -c1 -W1 1.1.1.1'
```

```text
1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536
    inet 127.0.0.1/8 scope host lo
ping: sendto: Network unreachable
```

Bridge network-এর ছবি:

```text
                     host (server)
  +--------------------------------------------------------+
  |  eth0  203.0.113.10                                    |
  |    |                                                   |
  |    |  NAT (iptables / nftables rules made by Docker)   |
  |    |                                                   |
  |  br-xxxx  172.24.0.1   (virtual switch = the network)  |
  |    |            |             |                        |
  |  proxy        api           cache                      |
  |  172.24.0.2   172.24.0.3    172.24.0.4                 |
  +--------------------------------------------------------+

  out:  container -> br-xxxx -> NAT -> eth0 -> internet
  in :  internet -> eth0:80 -> DNAT -> 172.24.0.2:80   (only with -p)
```

## 6. Container-রা একে অন্যকে নাম দিয়ে খোঁজে

### ল্যাব: ডিফল্ট bridge-এ নাম কাজ করে না

```bash
docker run -d --name cache redis:7-alpine
docker run --rm alpine:3 ping -c1 -W1 cache
```

```text
ping: bad address 'cache'
```

### ল্যাব: নিজের network-এ করে

```bash
docker rm -f cache
docker network create app
docker run -d --name cache --network app redis:7-alpine
docker run --rm --network app alpine:3 sh -c '
  grep nameserver /etc/resolv.conf
  nslookup cache
  echo PING | nc -w1 cache 6379'
```

```text
nameserver 127.0.0.11
Name:	cache
Address: 172.24.0.2

+PONG
```

`127.0.0.11` হলো Docker-এর নিজের DNS server, শুধু নিজের বানানো network-এ থাকে। সে container-এর নাম, `--network-alias` আর Compose-এর service নাম চেনে। বাইরের নাম পেলে host-এর DNS-এ পাঠিয়ে দেয়।

তাই নিয়ম: **IP কখনো লিখবেন না, নাম লিখবেন।** Container আবার বানালে IP বদলায়, নাম বদলায় না।

যে program একবার DNS খুঁজে IP মনে রেখে দেয়, সেটা container বদলের পরে পুরোনো IP-তে যেতে থাকে। nginx-এর `proxy_pass http://api:8080;` ঠিক এটাই করে, আর তখন API নতুন করে deploy-এর পরে 502 আসে। সমাধান `resolver 127.0.0.11` আর upstream-কে variable-এ রাখা, যা sample project-এর `nginx.conf`-এ করা আছে (ফাইল 08)।

## 7. localhost নিয়ে বিভ্রান্তি

এটা নতুনদের এক নম্বর সমস্যা। **`localhost` মানে সব সময় "আমি নিজে"।** Container-এর ভেতরে `localhost` মানে ওই container, host না, পাশের container-ও না।

```bash
docker run --rm --network app alpine:3 sh -c 'nc -w1 localhost 6379 </dev/null; echo exit=$?'
```

```text
exit=1
```

Redis চলছে, কিন্তু অন্য container-এ। এই container-এর নিজের ভেতরে 6379-এ কেউ শুনছে না।

| App কোথায় | Database কোথায় | Connection string-এর Host |
|---|---|---|
| Host-এ (Visual Studio) | Container-এ, `-p 127.0.0.1:5432:5432` | `localhost` |
| Container-এ | একই network-এর container-এ | container বা service-এর নাম, যেমন `db` |
| Container-এ | Windows host-এ (আপনার SQL Server) | `host.docker.internal` |
| Container-এ | অন্য server বা RDS-এ | তার DNS নাম |

দ্বিতীয় সারিতে port হবে container-এর **ভেতরের** port (5432)। Host-এ `-p 5433:5432` দিলেও container থেকে `db:5432`, `5433` না। একই network-এর container-দের `-p` লাগেই না।

## 8. Container থেকে Windows host

আপনার PC-তে install করা SQL Server container থেকে পেতে:

```bash
docker run --rm alpine:3 nslookup host.docker.internal
```

```text
Name:	host.docker.internal
Address: 192.168.65.254
```

Connection string: `Server=host.docker.internal,1433;User Id=...;Password=...;TrustServerCertificate=True`

কাজ না করলে এই তিনটা দেখুন:

১. SQL Server Configuration Manager-এ TCP/IP চালু আছে কি না, port 1433 স্থির করা আছে কি না।
২. Linux container-এ Windows Authentication (`Trusted_Connection=True`) চলে না। SQL login লাগবে, আর server-এ mixed mode।
৩. Windows Firewall 1433 আটকাচ্ছে কি না।

`TrustServerCertificate=True` শুধু development-এ। Production-এ আসল certificate লাগে, নাহলে মাঝপথে কেউ সংযোগ পড়তে পারে।

Linux server-এ `host.docker.internal` নিজে থেকে থাকে না। যোগ করতে: `--add-host host.docker.internal:host-gateway`।

## 9. Published port আর firewall: বিপদের জায়গা

Ubuntu server-এ আপনি এটা করলেন:

```bash
sudo ufw default deny incoming
sudo ufw allow 22,80,443/tcp
sudo ufw enable
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=x postgres:17-alpine
```

`ufw status` বলছে 5432 বন্ধ। বাস্তবে গোটা ইন্টারনেট থেকে database খোলা।

কারণ: `ufw`-এর নিয়ম বসে `INPUT` chain-এ, মানে যে packet host নিজে গ্রহণ করবে সেগুলোর জন্য। Docker `-p`-এর জন্য DNAT নিয়ম বসায়, যা packet-এর গন্তব্য বদলে container-এর IP করে দেয়। তখন packet আর host-এর জন্য না, সে `FORWARD` পথে যায়, `INPUT`-এ আসেই না।

```text
 packet to :5432
     |
  PREROUTING: Docker's DNAT -> 172.17.0.2:5432
     |
  destination is now a container, so: FORWARD  ->  container
     |
     x  INPUT (where ufw's rules live) is never reached
```

সমাধান, গুরুত্বের ক্রমে:

১. **Database আর cache-এর port publish করবেন না।** একই Docker network-এর app এমনিই পায়।
২. নিজে দেখতে লাগলে শুধু loopback-এ খুলুন: `-p 127.0.0.1:5432:5432`, তারপর laptop থেকে SSH tunnel: `ssh -L 5432:localhost:5432 user@server`।
৩. Cloud-এ security group দিয়ে বাইরে থেকেই আটকান। ওটা server-এর বাইরে বসে, তাই Docker পাশ কাটাতে পারে না।
৪. নিজের নিয়ম লাগলে `iptables`-এর `DOCKER-USER` chain-এ দিন, Docker ওটা আগে দেখে। Docker Engine 29-এর পরীক্ষামূলক nftables mode-এ `DOCKER-USER` chain নেই, সেখানে আলাদা table বানাতে হয়।

যাচাই করুন সব সময় **বাইরের** machine থেকে: `nc -zv your-server-ip 5432`। Server-এর ভেতর থেকে দেখলে ভুল ভরসা পাবেন।

## 10. Internal network: database-কে ইন্টারনেট থেকে কাটা

```bash
docker network create --internal data
docker run --rm --network data alpine:3 sh -c 'ip route; wget -T 3 -qO- http://1.1.1.1; echo exit=$?'
```

```text
172.24.0.0/16 dev eth0 scope link  src 172.24.0.2
wget: can't connect to remote host (1.1.1.1): Network unreachable
exit=1
```

`--internal` network-এ default route-ই নেই। ওই network-এর container একে অন্যকে পায়, বাইরে যেতে পারে না। Database hack হলেও data বাইরে পাঠানো কঠিন হয়।

সাধারণ নকশা দুটো network:

```text
 internet -> proxy ---- edge ---- api ---- data (internal) ---- db, cache
```

`api` দুই network-এ থাকে, তাই দুই দিকেই কথা বলতে পারে। `proxy` থেকে `db`-তে যাওয়ার কোনো পথ নেই। Sample project-এর Compose file ঠিক এভাবেই বানানো (ফাইল 08)।

চলমান container-কে আরেক network-এ জোড়া: `docker network connect data api`।

## 11. অন্য container-এর network-এ ঢুকে debug

Production image-এ `curl`, `ping`, এমনকি shell-ও থাকে না। তখন যন্ত্রপাতি-সহ আরেকটা container ওর network-এ বসিয়ে দিন:

```bash
docker run -d --name web nginx:alpine
docker run --rm --network container:web alpine:3 sh -c 'wget -qO- http://localhost | grep title'
```

```text
<title>Welcome to nginx!</title>
```

এখানে দুই container একই network namespace ভাগ করছে, তাই `localhost` দুজনের জন্য এক। Kubernetes-এর Pod ঠিক এই ধারণায় তৈরি (ফাইল 15)।

DNS, TCP dump-এর মতো ভারী কাজে `nicolaka/netshoot` image জনপ্রিয়, ভেতরে প্রায় সব network tool আছে।

## 12. MTU: ছোট request চলে, বড়টা ঝুলে থাকে

MTU হলো এক packet-এ সর্বোচ্চ কত byte যাবে। সাধারণ Ethernet-এ ১৫০০। VPN, কিছু cloud network আর overlay network নিজের header যোগ করে বলে তাদের MTU কম (যেমন ১৪৫০ বা ১৪২০)। Docker-এর bridge ডিফল্টে ১৫০০ ধরে।

চিহ্ন খুব নির্দিষ্ট: `ping` চলে, `curl` connect হয়, কিন্তু TLS handshake-এ বা বড় response-এ ঝুলে যায়। কারণ ছোট packet পার হয়, বড়গুলো পথে হারায়, আর "packet বড়" বলা ICMP বার্তাটা firewall আটকে দেয়।

```bash
ip link show eth0 | grep mtu                       # MTU of the server's own network
docker run --rm alpine:3 ip link show eth0         # MTU inside a container
ping -M do -s 1422 example.com                     # on Linux: does a 1450 byte packet pass?
```

`1422 + 28` byte header = ১৪৫০। Server-এর MTU container-এর চেয়ে কম হলে network বানানোর সময় মিলিয়ে দিন:

```bash
docker network create -o com.docker.network.driver.mtu=1450 app
```

ডিফল্ট bridge-এর জন্য `/etc/docker/daemon.json`-এ `"mtu": 1450`।

## 13. Address range-এর সংঘর্ষ

Docker নিজের network-এর জন্য `172.17.0.0/16`, `172.18.0.0/16` এমন range নেয়। আপনার অফিসের VPN বা AWS VPC-ও যদি `172.17.x.x` ব্যবহার করে, তাহলে ওই ঠিকানার packet VPN-এ না গিয়ে Docker-এর network-এ চলে যাবে। চিহ্ন: Docker চালু করলে অফিসের কোনো server আর খোলে না।

`/etc/docker/daemon.json`-এ অব্যবহৃত range দিন (Docker Desktop-এ Settings > Docker Engine):

```json
{
  "default-address-pools": [
    { "base": "10.201.0.0/16", "size": 24 }
  ]
}
```

তারপর Docker restart করে network-গুলো আবার বানান। পুরোনো network পুরোনো range-ই রাখে।

## 14. Network সমস্যা খোঁজার ক্রম

১. **Container চলছে?** `docker ps`। Restart loop হলে আগে `docker logs`।
২. **একই network-এ আছে?** `docker network inspect app -f '{{range .Containers}}{{.Name}} {{end}}'`
৩. **নাম খুলছে?** `docker run --rm --network app alpine:3 nslookup db`
৪. **Port খোলা?** `docker run --rm --network app alpine:3 nc -zv db 5432`
৫. **App কোন ঠিকানায় শুনছে?** `docker run --rm --network container:api alpine:3 netstat -ltn`। `127.0.0.1` দেখলে সমস্যা ওখানেই, `0.0.0.0` বা `:::` দরকার।
৬. **Host থেকে?** `docker port proxy`, তারপর `curl -v`।
৭. **বাইরে থেকে?** Security group, firewall, DNS।

Error-এর ভাষাও পথ দেখায়:

| Error | মানে |
|---|---|
| `bad address`, `Name or service not known` | DNS। ভুল নাম, বা এক network-এ নেই |
| `Connection refused` | ঠিকানা ঠিক, কিন্তু ওই port-এ কেউ শুনছে না |
| `Connection timed out` | Packet পৌঁছায় না বা উত্তর ফেরে না। Firewall বা route |
| `Network unreachable` | যাওয়ার পথই নেই। `internal` বা `none` network |

## 15. পরিষ্কার

```bash
docker rm -f web cache site
docker network rm app data
docker volume rm demo demo2 up
```

`docker network prune` নিরাপদ, শুধু অব্যবহৃত network মোছে, data না। `docker volume prune` নিয়ে সতর্কতা ফাইল 05-এ।

## নিজেকে পরীক্ষা করুন

**১. Named volume আর bind mount, কোনটা database-এর জন্য, কোনটা nginx config-এর জন্য? কেন?**

<details><summary>উত্তর</summary>

Database-এর জন্য named volume: Docker নিজে সামলায়, permission মেলে, Windows-এ দ্রুত। Config-এর জন্য read-only bind mount: file Git-এ থাকে, host-এ বদলালে container দেখে, আর container ওটা নষ্ট করতে পারে না।

</details>

**২. App container-এর connection string-এ `Host=localhost;Port=5433`। Compose-এ আছে `db` service, `ports: "5433:5432"`। কী কী ভুল?**

<details><summary>উত্তর</summary>

দুটো। `localhost` মানে app container নিজে, হবে `db`। আর `5433` host-এর port, container থেকে container-এ ভেতরের port লাগে, তাই `5432`। ঠিক রূপ: `Host=db;Port=5432`।

</details>

**৩. Server-এ `ufw` শুধু 22, 80, 443 খোলা রেখেছে। তবু বাইরে থেকে Redis ধরা যাচ্ছে। কীভাবে সম্ভব, আর কী করবেন?**

<details><summary>উত্তর</summary>

কেউ `-p 6379:6379` দিয়েছে। Docker-এর DNAT নিয়মের জন্য packet `FORWARD` পথে যায়, `ufw`-এর `INPUT` নিয়ম দেখেই না। Redis-এর port publish বাদ দিন, app একই network থেকে `cache:6379`-এ যাবে। দেখার দরকার হলে `127.0.0.1:6379:6379`। Password ছাড়া Redis খোলা ছিল, তাই server-এ অনুপ্রবেশ হয়েছে ধরে নিয়ে তদন্ত করুন।

</details>

**৪. Compose-এ `POSTGRES_PASSWORD` বদলে আবার চালালেন, নতুন password-এ login হয় না। কেন?**

<details><summary>উত্তর</summary>

ওই variable শুধু খালি data folder-এ প্রথমবার কাজ করে। Volume-এ আগের database আছে, তাই পুরোনো password-ই চলছে। পুরোনো password-এ ঢুকে `ALTER USER ... PASSWORD` চালান।

</details>

**৫. API আবার deploy করলেন, API সুস্থ, কিন্তু nginx 502 দিচ্ছে। nginx restart দিলে ঠিক হয়। কারণ?**

<details><summary>উত্তর</summary>

nginx চালু হওয়ার সময় `api`-র IP একবার খুঁজে মনে রেখেছিল। নতুন container নতুন IP পেয়েছে। `resolver 127.0.0.11 valid=10s;` দিয়ে upstream-কে variable-এ রাখলে nginx মাঝে মাঝে নতুন করে নাম খোঁজে।

</details>

**৬. চলমান PostgreSQL-এর volume `tar` দিয়ে backup নিলেন। কী সমস্যা হতে পারে?**

<details><summary>উত্তর</summary>

Copy চলার সময়ও file বদলাচ্ছিল। ফলে বিভিন্ন file বিভিন্ন মুহূর্তের, একসাথে মেলে না। Restore-এর পরে database না-ও খুলতে পারে, বা চুপচাপ নষ্ট data থাকতে পারে। `pg_dump` ব্যবহার করুন, অথবা container থামিয়ে copy নিন।

</details>

**৭. Non-root container upload folder-এ লিখতে পারছে না, laptop-এ পারছিল। কোথায় দেখবেন?**

<details><summary>উত্তর</summary>

`ls -ln` দিয়ে folder-এর মালিকের UID, আর container-এ `id` দিয়ে app-এর UID মেলান। Docker Desktop bind mount-এর permission প্রায় উপেক্ষা করে, Linux করে না। Dockerfile-এ folder বানিয়ে `chown $APP_UID` দিন, বা host-এর folder-এ `chown 1654:1654`।

</details>
