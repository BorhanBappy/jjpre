# Docker 10: এক server-এ production

একটা খালি Ubuntu server থেকে শুরু করে HTTPS, backup, rollback সহ চালু app পর্যন্ত। এই ফাইলের শেষে আপনি নিজের বা client-এর একটা VPS বা EC2 instance-এ নিশ্চিন্তে app তুলতে পারবেন, আর রাতে কিছু ভাঙলে আগের version-এ ফিরতে পারবেন।

অনেকে ভাবেন এক server-এ production মানে অপেশাদার কাজ। আসলে দিনে কয়েক হাজার ব্যবহারকারীর internal app, clinic, দোকান বা ছোট SaaS-এর জন্য এটাই সবচেয়ে সোজা আর সস্তা পথ। শুধু জেনে রাখুন কী ছাড় দিচ্ছেন: server নিজে মরলে app-ও বন্ধ। কতক্ষণ বন্ধ থাকা চলবে সেটা আগে ঠিক করুন, তারপর এই পথ নিন।

## 1. শেষে যা দাঁড়াবে

```text
 Internet
    |  80, 443
    v
 +------------------- Ubuntu server -------------------+
 |  ufw / cloud firewall: 22 (your IP), 80, 443        |
 |                                                     |
 |  [caddy] --> [api] --> [db]    volume: db-data      |
 |     |          |-----> [cache]                      |
 |  caddy-data                                         |
 |                                                     |
 |  systemd timer --> backup.sh --> S3 (off the server)|
 +-----------------------------------------------------+
```

## 2. Server বেছে নেওয়া

| জিনিস | ছোট app-এর শুরু | কখন বাড়াবেন |
|---|---|---|
| CPU | 2 vCPU | load average টানা core সংখ্যার উপরে |
| RAM | 4 GB | `free -h`-এ available নিয়মিত 15%-এর নিচে |
| Disk | 40-80 GB SSD | 70% ভরলে |
| OS | Ubuntu 24.04 LTS | LTS ছাড়া নেবেন না |
| জায়গা | বাংলাদেশের ব্যবহারকারীর জন্য Singapore বা Mumbai | দূরত্ব মানেই latency |

Build কখনো এই server-এ করবেন না। .NET build-এ এক-দুই GB RAM লাগে, আর সেটা চলন্ত app-এর RAM থেকেই যাবে। Build হবে CI-তে, server শুধু image টানবে।

## 3. প্রথম ৩০ মিনিট: server শক্ত করা

নতুন public server চালু হওয়ার কয়েক মিনিটের মধ্যেই bot এসে password আন্দাজ করা শুরু করে। তাই app-এর আগে এই কাজ।

```bash
# 1. update everything
sudo apt update && sudo apt full-upgrade -y

# 2. a normal user instead of root
sudo adduser deploy
sudo usermod -aG sudo deploy
sudo mkdir -p /home/deploy/.ssh
sudo cp ~/.ssh/authorized_keys /home/deploy/.ssh/
sudo chown -R deploy:deploy /home/deploy/.ssh
sudo chmod 700 /home/deploy/.ssh && sudo chmod 600 /home/deploy/.ssh/authorized_keys
```

এবার **নতুন একটা terminal খুলে** `ssh deploy@SERVER_IP` দিয়ে ঢুকতে পারছেন কিনা দেখুন। পারলে তবেই পরের ধাপ। না দেখে password বন্ধ করলে নিজেই বাইরে আটকে যেতে পারেন।

```bash
# 3. keys only, no root login
sudo tee /etc/ssh/sshd_config.d/00-hardening.conf <<'EOF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
EOF
sudo sshd -t && sudo systemctl restart ssh

# 4. firewall
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443
sudo ufw enable

# 5. security patches by themselves
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades

# 6. correct time, logs and certificates depend on it
timedatectl
```

ফাইলের নাম `00-` দিয়ে শুরু, কারণ `sshd` একই setting-এর **প্রথম** মানটাই নেয়, আর cloud image-এ প্রায়ই `50-cloud-init.conf` থাকে যেখানে password চালু করা।

AWS বা অন্য cloud হলে security group-ই আসল firewall, `ufw` দ্বিতীয় স্তর। SSH port শুধু নিজের IP-র জন্য খুলুন।

> **সবচেয়ে জরুরি ফাঁদ:** Docker-এর published port `ufw` মানে না। Docker নিজে iptables rule বসায়, যেটা `ufw`-এর আগেই কাজ করে। তাই `ports: "5432:5432"` লিখলে `ufw`-এ বন্ধ থাকলেও database পুরো internet-এ খোলা। নিয়ম: `ports` শুধু proxy-র থাকবে। Server-এর ভেতর থেকে দরকার হলে `127.0.0.1:5432:5432`।

## 4. Docker Engine install

Server-এ Docker Desktop না, Docker Engine। Ubuntu-র নিজের `docker.io` package-ও না, Docker-এর নিজের repository, কারণ সেখানে Compose আর Buildx সহ নতুন version থাকে।

```bash
sudo apt install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

sudo tee /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Signed-By: /etc/apt/keyrings/docker.asc
EOF

sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo docker run --rm hello-world
```

`deploy` user-কে `docker` group-এ দিলে `sudo` লাগে না:

```bash
sudo usermod -aG docker deploy   # log out and in again
```

কিন্তু বুঝে দিন। `docker` group-এর সদস্য মানে কার্যত root। সে `docker run -v /:/host` দিয়ে পুরো disk পড়তে পারে।

### Daemon-এর setting

```bash
sudo tee /etc/docker/daemon.json <<'EOF'
{
  "log-driver": "local",
  "log-opts": { "max-size": "10m", "max-file": "5" },
  "live-restore": true
}
EOF
sudo systemctl restart docker
```

- **log-driver:** default `json-file`-এ কোনো সীমা নেই। এক container মাসের পর মাস log লিখে disk ভরিয়ে দেয়, তারপর database লেখা বন্ধ করে, তারপর সব বন্ধ। এটা container production-এর সবচেয়ে সাধারণ দুর্ঘটনা। সীমা শুধু নতুন তৈরি container-এ লাগে, পুরোনোগুলো আবার create করতে হবে।
- **live-restore:** Docker daemon restart বা patch update হলেও container চলতে থাকে।

## 5. App-এর folder

```bash
sudo mkdir -p /opt/tasks/secrets
sudo chown -R deploy:deploy /opt/tasks
chmod 700 /opt/tasks/secrets
```

ভেতরে থাকবে:

```text
/opt/tasks/
  compose.yaml            base file, same as on the laptop (file 08)
  compose.prod.yaml       what is different on the server
  Caddyfile               domain, HTTPS, proxy
  .env                    image tag, registry
  secrets/db_password.txt
  deploy.sh
  backup.sh
```

### যা server-এ আলাদা

**`compose.prod.yaml`**

```yaml
# Used on the server together with compose.yaml. See COMPOSE_FILE in .env.
x-logging: &logging
  driver: local
  options: { max-size: 10m, max-file: "5" }

services:
  proxy:
    image: caddy:2-alpine
    ports: !override
      - "80:80"
      - "443:443"
      - "443:443/udp"
    volumes: !override
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - caddy-data:/data
      - caddy-config:/config
    restart: unless-stopped
    logging: *logging

  api:
    build: !reset null
    image: ${REGISTRY}/tasks-api:${IMAGE_TAG}
    logging: *logging

  migrate:
    image: ${REGISTRY}/tasks-api:${IMAGE_TAG}
    logging: *logging

  db:
    logging: *logging

  cache:
    logging: *logging

volumes:
  caddy-data:
  caddy-config:
```

`!override` আগের তালিকা মুছে নতুনটা বসায়। না দিলে Compose দুই file-এর `ports` **যোগ** করে, ফলে laptop-এর `8080:80`-ও server-এ খুলে যেত। `!reset null` মানে base file-এর `build` অংশটা ফেলে দাও, কারণ server build করবে না।

`.env` file Compose নিজে থেকে পড়ে। `COMPOSE_FILE` বলে দেয় কোন দুই file একসাথে নিতে হবে, তাই প্রতিবার `-f` লিখতে হয় না:

**`.env`**

```text
COMPOSE_FILE=compose.yaml:compose.prod.yaml
REGISTRY=ghcr.io/CHANGE-ME
IMAGE_TAG=none
```

Password কখনো `.env` বা Git-এ না:

```bash
openssl rand -hex 24 > secrets/db_password.txt
chmod 644 secrets/db_password.txt
```

`644` দেখে চমকাবেন না। Compose-এর file secret আসলে bind mount, তাই container-এর ভেতরের user (`uid 1654`) পড়তে পারতে হবে। বাইরের লোক আটকায় folder-এর `700`। PostgreSQL এই password শুধু **প্রথমবার**, খালি volume-এ database বানানোর সময় নেয়। পরে file বদলালে database-এর password বদলায় না, `ALTER USER` চালাতে হয়।

## 6. HTTPS: Caddy

**`Caddyfile`**

```text
tasks.example.com {
    encode zstd gzip
    header Strict-Transport-Security "max-age=31536000"

    @internal path /metrics
    respond @internal 404

    reverse_proxy api:8080 {
        health_uri /health/ready
        health_interval 10s
        # Keep retrying for a moment while a new container starts.
        lb_try_duration 10s
    }
}
```

Domain-এর `A` record server-এর IP-তে দিন, তারপর Caddy চালু করুন। Let's Encrypt থেকে certificate আনা, HTTP থেকে HTTPS-এ পাঠানো আর মেয়াদ শেষের আগে নবায়ন সব নিজে করে। শর্ত তিনটা: DNS ঠিক, port 80 আর 443 বাইরে থেকে খোলা, আর `caddy-data` volume আছে। Volume না থাকলে প্রতি restart-এ নতুন certificate চাইবে আর Let's Encrypt-এর সীমায় আটকে যাবেন।

| | Caddy | nginx | Traefik |
|---|---|---|---|
| HTTPS | নিজে নিজে | certbot বসাতে হয় | নিজে নিজে |
| Config | কয়েক লাইন | বেশি, কিন্তু সব জায়গায় চেনা | container label |
| কখন | এক server, কম ঝামেলা | team আগে থেকে জানে | অনেক app, ঘন ঘন বদলায় |

### App-কে জানাতে হবে যে সামনে proxy আছে

Proxy HTTPS শেষ করে ভেতরে HTTP পাঠায়। App তখন ভাবে request `http://`, আর client-এর IP হলো proxy-র IP। ফল: login-এর পর redirect ভুল URL-এ যায়, `UseHttpsRedirection` ঘুরপাক খায়, আর audit log-এ সবার IP এক। সমাধান `Program.cs`-এর `UseForwardedHeaders()`, যেটা `X-Forwarded-Proto` আর `X-Forwarded-For` পড়ে।

ASP.NET Core default-এ শুধু localhost থেকে আসা header বিশ্বাস করে। Container-এ proxy অন্য IP-তে থাকে, তাই `KnownIPNetworks` আর `KnownProxies` খালি করা। এটা নিরাপদ **শুধু এই কারণে** যে api container-এর কোনো published port নেই। Port খুলে দিলে যে কেউ নকল IP পাঠাতে পারত।

## 7. Deploy ও rollback

**`scripts/deploy.sh`**

```bash
#!/usr/bin/env bash
# Usage: ./deploy.sh <image-tag>
# Runs on the server. Starts the new image and goes back if it does not become healthy.
set -euo pipefail

cd "${APP_DIR:-/opt/tasks}"
new_tag="${1:?usage: deploy.sh <image-tag>}"
old_tag="$(sed -n 's/^IMAGE_TAG=//p' .env)"

# The steps are joined with && because "set -e" is off inside a function called from "if".
start() {
  sed -i "s/^IMAGE_TAG=.*/IMAGE_TAG=$1/" .env &&
    docker compose pull --quiet api &&
    docker compose up -d --wait --wait-timeout 120
}

echo "Deploying ${new_tag} (now: ${old_tag})"
if start "$new_tag"; then
  echo "Done: ${new_tag} is live."
  exit 0
fi

echo "${new_tag} did not become healthy. Last logs:" >&2
docker compose logs --tail 30 migrate api >&2 || true
if [[ "$old_tag" != "none" ]]; then
  echo "Going back to ${old_tag}" >&2
  start "$old_tag"
fi
exit 1
```

কীভাবে কাজ করে:

1. `.env` থেকে এখনকার tag মনে রাখে।
2. নতুন tag লিখে image টানে। টানা ব্যর্থ হলে চলন্ত app-এ হাতই পড়ে না।
3. `up -d --wait` নতুন container চালু করে আর health check সবুজ হওয়া পর্যন্ত অপেক্ষা করে। `migrate` service আগে চলে।
4. ১২০ সেকেন্ডে সুস্থ না হলে log দেখায় আর আগের tag-এ ফেরে। `exit 1` থাকায় CI-ও লাল হয়।

```bash
./deploy.sh 3f2a9c1
```

```text
Deploying v1 (now: none)
 Container tasks-db-1 Healthy
 Container tasks-migrate-1 Exited
 Container tasks-api-1 Healthy
 Container tasks-proxy-1 Healthy
Done: v1 is live.
```

**Rollback-এর শর্ত:** আগের code যেন নতুন database schema-তেও চলে। Deploy script code ফেরাতে পারে, মুছে ফেলা column ফেরাতে পারে না। এই নিয়মের নাম expand/contract, ফাইল 11-এ আছে।

### Downtime কতটা

`docker compose up -d` পুরোনো container থামিয়ে তারপর নতুনটা চালায়। মাঝখানের ফাঁক .NET app-এ কয়েক সেকেন্ড। `Caddyfile`-এর `lb_try_duration` সেই সময়ে request ধরে রাখে, তাই ব্যবহারকারী error-এর বদলে একটু ধীর response পায়।

একেবারে শূন্য downtime লাগলে blue/green:

```text
 step 1   caddy --> api-blue (old)      api-green (new) starts, gets tested
 step 2   caddy --> api-green           api-blue still running
 step 3   caddy --> api-green           api-blue stopped after some minutes
```

দুই service `api-blue` আর `api-green` রাখুন, সুস্থ হলে `Caddyfile`-এর লক্ষ্য বদলে `docker compose exec proxy caddy reload --config /etc/caddy/Caddyfile`। এতে RAM দ্বিগুণ লাগে আর দুই version কিছুক্ষণ একসাথে একই database-এ চলে। বারবার এই দরকার পড়লে সেটা ECS বা Kubernetes-এ যাওয়ার সংকেত, ওখানে rolling update আগে থেকেই আছে।

## 8. Backup

Backup না থাকলে production নেই। আর restore করে না দেখা পর্যন্ত ওটা backup না, আশা।

**`scripts/backup.sh`**

```bash
#!/usr/bin/env bash
# Nightly PostgreSQL backup: dump, check, copy off the server, delete old local files.
set -euo pipefail

cd "${APP_DIR:-/opt/tasks}"
dir="${BACKUP_DIR:-/var/backups/tasks}"
file="${dir}/tasks-$(date +%F-%H%M).dump"
mkdir -p "$dir"

docker compose exec -T db pg_dump -U tasks -d tasks --format=custom > "${file}.part"
docker compose exec -T db pg_restore --list < "${file}.part" > /dev/null
mv "${file}.part" "$file"

aws s3 cp "$file" "s3://CHANGE-ME-backups/tasks/" --only-show-errors
find "$dir" -name '*.dump' -mtime +7 -delete
echo "Backup saved: ${file}"
```

- প্রথমে `.part` নামে লেখে, `pg_restore --list` দিয়ে পড়া যায় কিনা দেখে, তারপর আসল নাম দেয়। তাই অর্ধেক লেখা file কখনো backup বলে গণ্য হয় না।
- `aws s3 cp` server-এর বাইরে copy রাখে। একই disk-এ রাখা backup disk-এর সাথেই যায়।
- `exec -T` জরুরি। না দিলে terminal mode binary dump নষ্ট করতে পারে।

প্রতি রাতে চালাতে systemd timer:

```bash
sudo tee /etc/systemd/system/tasks-backup.service <<'EOF'
[Unit]
Description=Back up the tasks database

[Service]
Type=oneshot
User=deploy
ExecStart=/opt/tasks/backup.sh
EOF

sudo tee /etc/systemd/system/tasks-backup.timer <<'EOF'
[Unit]
Description=Nightly tasks backup

[Timer]
OnCalendar=*-*-* 02:30:00
Persistent=true

[Install]
WantedBy=timers.target
EOF

sudo install -d -o deploy -g deploy /var/backups/tasks
sudo systemctl daemon-reload
sudo systemctl enable --now tasks-backup.timer
sudo systemctl start tasks-backup.service    # run once now
journalctl -u tasks-backup.service -n 20
```

Cron-এর চেয়ে timer ভালো দুই কারণে: `Persistent=true` থাকলে রাতে server বন্ধ থাকলেও চালু হয়ে backup নেয়, আর log `journalctl`-এ পাওয়া যায়।

### Restore অনুশীলন

মাসে একবার, আলাদা একটা database-এ:

```bash
docker compose exec -T db createdb -U tasks restore_test
docker compose exec -T db pg_restore -U tasks -d restore_test < /var/backups/tasks/FILE.dump
docker compose exec -T db psql -U tasks -d restore_test -c 'SELECT count(*) FROM tasks'
docker compose exec -T db dropdb -U tasks restore_test
```

কত মিনিট লাগল লিখে রাখুন। ওটাই আপনার আসল recovery time।

## 9. চালু রাখার রুটিন

| কত ঘন ঘন | কাজ | Command |
|---|---|---|
| সবসময় | বাইরে থেকে uptime check | UptimeRobot, Healthchecks.io বা CloudWatch Synthetics |
| প্রতিদিন | backup হয়েছে কিনা | `systemctl list-timers`, S3-তে নতুন file |
| সপ্তাহে | disk, memory | `df -h`, `docker system df`, `free -h` |
| সপ্তাহে | পুরোনো image | `docker image prune -a --filter "until=336h"` |
| মাসে | base image update | CI-তে নতুন build, তারপর deploy |
| মাসে | restore অনুশীলন | উপরে দেখুন |
| মাসে | OS patch ও reboot | `sudo apt full-upgrade`, `/var/run/reboot-required` আছে কিনা |

`docker image prune -a` কোনো container যে image ব্যবহার করছে না তা সব মোছে, `until=336h` শেষ ১৪ দিনেরগুলো রেখে দেয়, যাতে rollback-এর image হাতে থাকে। Production-এ `docker system prune --volumes` চালাবেন না, থেমে থাকা কিছুর data চলে যেতে পারে।

`restart: unless-stopped` থাকায় server reboot হলে সব নিজে উঠবে। বিশ্বাস না করে একবার `sudo reboot` দিয়ে দেখুন, আসল দিনে না।

## 10. Database কি container-এ রাখবেন

| | Container-এ | Managed (RDS ইত্যাদি) |
|---|---|---|
| খরচ | server-এর ভেতরেই | আলাদা মাসিক বিল |
| Backup, patch, failover | আপনার দায়িত্ব | provider করে |
| কখন ঠিক | ছোট app, dev, test, কম budget | data হারালে ব্যবসা থামে |

PostgreSQL container-এ ভালোই চলে, volume ঠিক থাকলে। প্রশ্ন Docker পারে কিনা তা না। প্রশ্ন হলো রাত তিনটায় disk নষ্ট হলে কে ঠিক করবে।

Major version বদলানো (17 থেকে 18) শুধু tag বদলে হয় না, data-র format আলাদা। `pg_dump` দিয়ে বের করে নতুন volume-এ `pg_restore` করতে হয়। তাই `postgres:latest` লেখা বিপজ্জনক।

## 11. চালু করার আগের checklist

- [ ] SSH: শুধু key, root বন্ধ, শুধু নিজের IP
- [ ] `ports` শুধু proxy-র। বাইরে থেকে `nmap -Pn SERVER_IP` দিয়ে দেখা হয়েছে
- [ ] HTTPS চলছে, HTTP নিজে HTTPS-এ যায়
- [ ] Container non-root, `read_only`, `cap_drop: ALL`
- [ ] প্রতিটা service-এ memory limit ও log সীমা
- [ ] Health check আছে, `depends_on` সেটা মানে
- [ ] Image tag নির্দিষ্ট, `latest` না
- [ ] Secret Git-এ নেই, log-এ নেই
- [ ] Backup server-এর বাইরে যায়, একবার restore করে দেখা হয়েছে
- [ ] Rollback একবার ইচ্ছা করে চালিয়ে দেখা হয়েছে
- [ ] `sudo reboot` দিয়ে সব নিজে ওঠে
- [ ] Uptime check আর disk alert আপনার ফোনে আসে

## নিজেকে পরীক্ষা করুন

**১. `ufw`-এ 5432 বন্ধ, তবু বাইরে থেকে database-এ ঢোকা যাচ্ছে। কেন?**

<details><summary>উত্তর</summary>

Compose file-এ `ports: "5432:5432"` আছে। Docker নিজের iptables rule বসায়, সেটা `ufw`-এর rule-এর আগেই packet ধরে container-এ পাঠিয়ে দেয়। `ports` সরিয়ে দিন, অথবা `127.0.0.1:5432:5432` লিখুন।

</details>

**২. Server-এ কেন build করবেন না?**

<details><summary>উত্তর</summary>

Build-এ অনেক CPU আর RAM লাগে, চলন্ত app তখন ধীর হয় বা OOM হয়। তাছাড়া test করা image আর চালানো image এক থাকে না, এবং server-এ source code আর SDK রাখতে হয়।

</details>

**৩. `if start "$tag"; then` লেখা script-এ `set -e` থাকা সত্ত্বেও function-এর ভেতরের ব্যর্থ command-এ script থামে না কেন?**

<details><summary>উত্তর</summary>

Bash `if`-এর condition-এ চলা function-এর ভেতরে `set -e` বন্ধ রাখে। তাই command-গুলো `&&` দিয়ে জোড়া, যাতে একটা ব্যর্থ হলে পরেরটা না চলে আর function নিজেও ব্যর্থ ফেরত দেয়।

</details>

**৪. Compose override file-এ `ports` লিখলেন, কিন্তু laptop-এর port-ও server-এ খুলে গেল। কী করবেন?**

<details><summary>উত্তর</summary>

Compose তালিকা যোগ করে, বদলায় না। `ports: !override` লিখলে আগের তালিকা বাদ যায়।

</details>

**৫. `secrets/db_password.txt`-এর password বদলে `docker compose up -d` দিলেন, app আর database-এ ঢুকতে পারে না। কেন?**

<details><summary>উত্তর</summary>

`POSTGRES_PASSWORD_FILE` শুধু খালি data folder-এ প্রথম initialization-এর সময় পড়া হয়। Database-এ পুরোনো password-ই আছে, app নতুনটা দিচ্ছে। `ALTER USER tasks PASSWORD '...'` চালাতে হবে।

</details>

**৬. Backup প্রতি রাতে সফল দেখাচ্ছে। তাহলে restore অনুশীলন কেন?**

<details><summary>উত্তর</summary>

সফল মানে শুধু command ভুল ছাড়া শেষ হয়েছে। File-এ সব table আছে কিনা, permission ঠিক কিনা, আর ফেরাতে কতক্ষণ লাগে, এগুলো restore না করলে জানা যায় না।

</details>
