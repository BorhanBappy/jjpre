# Docker 02: Linux, যতটা DevOps-এ লাগে

এই ফাইল শেষে আপনি একটা অচেনা Linux server-এ ঢুকে বলতে পারবেন কী চলছে, log কোথায়, disk কেন ভরল, আর কেন ধীর। সাথে নিজের কাজ bash script-এ বাঁধতে পারবেন। Container-এর ভেতরে, EC2-তে, CI runner-এ, সব জায়গায় Linux, তাই এই সময়টা কখনো নষ্ট হয় না।

## 1. শুরু: কোথায় শিখবেন

Windows-এ সবচেয়ে সহজ WSL2:

```powershell
wsl --install -d Ubuntu
```

তারপর Start menu থেকে Ubuntu খুলুন। এটা আসল Linux kernel, নকল না। ভুল করে ভাঙলে মুছে আবার নিন: `wsl --unregister Ubuntu` (ভেতরের সব file যাবে)।

Windows-এর file `/mnt/c/...`-এ পাওয়া যায়, কিন্তু ওখানে কাজ করলে অনেক ধীর। Project রাখুন Linux-এর নিজের folder-এ, যেমন `~/projects`।

**Distribution** মানে kernel + tool + package manager-এর একটা প্যাকেট।

| পরিবার | উদাহরণ | Package manager | কোথায় দেখবেন |
|---|---|---|---|
| Debian | Ubuntu, Debian | `apt` | বেশির ভাগ server, .NET image |
| Red Hat | RHEL, Rocky, Amazon Linux 2023 | `dnf` | প্রতিষ্ঠান, AWS |
| Alpine | Alpine | `apk` | ছোট container |

এই গাইডে Ubuntu।

## 2. Windows থেকে এলে যা আগে জানতে হবে

| Windows | Linux |
|---|---|
| `C:\`, `D:\` আলাদা drive | একটাই গাছ, শুরু `/` থেকে। নতুন disk একটা folder-এ জোড়া লাগে (mount) |
| `\` | `/` |
| `File.txt` আর `file.txt` এক | দুটো আলাদা file |
| CRLF line ending | LF। CRLF থাকলে script চলে না |
| `.exe` দেখে বোঝা যায় চলবে | permission-এ `x` থাকলে চলে, নাম যাই হোক |
| Registry | `/etc`-এর text file |
| Windows Service | systemd service |
| Event Viewer | `journalctl`, `/var/log` |
| Administrator | `root`, uid 0 |
| Remote Desktop | SSH |
| Task Scheduler | cron, systemd timer |

"Linux-এ সবকিছু file" কথাটার মানে: disk, process-এর তথ্য, device, এমনকি kernel-এর setting সবই file-এর মতো পড়া যায়। যেমন `cat /proc/meminfo`।

## 3. Folder-এর মানচিত্র

| Folder | ভেতরে |
|---|---|
| `/etc` | সব config |
| `/var/log` | log |
| `/var/lib` | program-এর data, যেমন `/var/lib/docker` |
| `/home/NAME`, `~` | user-এর নিজের folder |
| `/root` | root-এর home |
| `/tmp` | সাময়িক, reboot-এ মুছতে পারে |
| `/opt` | নিজে বসানো app |
| `/usr/bin` | program |
| `/proc`, `/sys` | kernel-এর তথ্য, আসল disk-এ নেই |
| `/run` | চলতি সময়ের file: pid, socket, Docker secret |
| `/dev` | device: disk, terminal, `/dev/null` |

## 4. চলাফেরা আর file

```bash
pwd                       # where am I
ls -lah                   # long, all (hidden too), human sizes
cd /etc && cd -           # go, then go back
mkdir -p a/b/c            # create the parents too
cp -r src dst             # copy a folder
mv old new                # move or rename
rm file ; rm -r folder    # there is no recycle bin
touch file                # empty file, or update its time
ln -s /opt/app/v2 current # symbolic link
```

`rm -rf "$DIR/"`-এ `DIR` খালি থাকলে সেটা `rm -rf /` হয়ে যায়। Script-এ সবসময় `"${DIR:?}"` লিখুন, খালি হলে থেমে যাবে।

### পড়া আর খোঁজা

```bash
cat file ; less file              # less: / to search, q to quit, G to the end
head -20 file ; tail -50 file
tail -f app.log                   # follow new lines
grep -rn "ConnectionString" /etc  # search in a folder, with line numbers
grep -i error app.log | wc -l     # count
grep -v healthcheck app.log       # everything except
find /var/log -name '*.log' -size +100M
find . -mtime -1 -type f          # changed in the last day
```

### Pipe আর redirect

Linux-এর আসল শক্তি এখানে: ছোট ছোট program জোড়া দিয়ে বড় কাজ।

```bash
# top 10 client addresses in an nginx log
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -10

# how many responses of each status code
awk '{print $9}' access.log | sort | uniq -c

# value from JSON
curl -s https://api.github.com/repos/docker/compose/releases/latest | jq -r .tag_name
```

| চিহ্ন | কাজ |
|---|---|
| `a \| b` | a-র output b-র input |
| `> file` | output file-এ, আগেরটা মুছে |
| `>> file` | শেষে যোগ |
| `2> file` | শুধু error |
| `> file 2>&1` | দুটোই এক file-এ |
| `> /dev/null` | ফেলে দাও |
| `a && b` | a সফল হলে b |
| `a \|\| b` | a ব্যর্থ হলে b |
| `$(cmd)` | command-এর output এখানে বসাও |

`sed` দিয়ে বদল, `awk` দিয়ে column, `cut` দিয়ে টুকরো, `sort`, `uniq`, `wc` দিয়ে গোনা। এই কয়টা জানলে বেশির ভাগ log-এর প্রশ্নের উত্তর এক লাইনে।

### Editor

Server-এ `nano` সহজ: Ctrl+O save, Ctrl+X বের। `vim`-এ আটকে গেলে: `Esc`, তারপর `:q!` Enter (save ছাড়া) বা `:wq` (save করে)।

## 5. User আর permission

```text
 -rwxr-x---  1  deploy  www-data  4096  Dec 30  deploy.sh
 |\_/\_/\_/     owner   group
 | |  |  +---- others: nothing
 | |  +------- group:  read, execute
 | +---------- owner:  read, write, execute
 +------------ type:   - file, d folder, l link
```

| অক্ষর | সংখ্যা | File-এ | Folder-এ |
|---|---|---|---|
| r | 4 | পড়া | ভেতরের নাম দেখা |
| w | 2 | লেখা | file বানানো ও মোছা |
| x | 1 | চালানো | ভেতরে ঢোকা |

যোগ করে লেখা হয়: `rwx` = 7, `r-x` = 5, `r--` = 4।

```bash
chmod 600 ~/.ssh/id_ed25519       # only the owner reads; SSH refuses anything looser
chmod +x deploy.sh
chown -R deploy:deploy /opt/app
id ; whoami ; groups
sudo -u deploy ls /opt/app        # run as another user, good for testing access
```

- Folder-এ `x` না থাকলে ভেতরের file-এ অধিকার থাকলেও পৌঁছানো যায় না। "Permission denied" পেলে পুরো পথের প্রতিটা folder দেখুন: `namei -l /opt/app/data/file`।
- `chmod 777` কখনো সমাধান না। এটা সমস্যা লুকায়, আর সবাইকে লেখার অধিকার দেয়।
- **Kernel নাম দেখে না, শুধু uid নম্বর দেখে।** Container-এর uid 1654 আর host-এর uid 1654 kernel-এর কাছে একই লোক। Container-এর volume-এ permission সমস্যার মূল কারণ এটাই (ফাইল 07)।

`sudo` মানে একটা command root হিসেবে। `sudo -i` দিয়ে root হয়ে বসে থাকবেন না, এক ভুলেই সব শেষ, আর কে কী করল log-এ বোঝা যায় না।

## 6. Process আর signal

```bash
ps aux | grep dotnet
ps -ef --forest           # who started whom
top                       # live; M sorts by memory, P by CPU, 1 shows each core
htop                      # nicer, install it
pgrep -a dotnet
kill 1234                 # SIGTERM: please stop
kill -9 1234              # SIGKILL: stop now
```

| Signal | নম্বর | মানে | ধরা যায়? |
|---|---|---|---|
| SIGHUP | 1 | terminal বন্ধ, বা config আবার পড়ো | হ্যাঁ |
| SIGINT | 2 | Ctrl+C | হ্যাঁ |
| SIGKILL | 9 | এখনই মরো | না |
| SIGTERM | 15 | গুছিয়ে থামো | হ্যাঁ |

`kill -9` শেষ উপায়। এতে program file বন্ধ করার, transaction শেষ করার সুযোগ পায় না। আগে `kill`, কয়েক সেকেন্ড অপেক্ষা, তারপর দরকার হলে `-9`।

Signal-এ মরলে exit code হয় 128 + নম্বর। তাই 143 মানে SIGTERM, 137 মানে SIGKILL (প্রায়ই memory শেষ)।

```bash
echo $?                   # exit code of the last command, 0 is success
long-job &                # in the background
nohup long-job > out.log 2>&1 &   # survives logout
tmux                      # a terminal that survives a lost SSH connection
```

Server-এ লম্বা কাজ সবসময় `tmux`-এর ভেতরে চালান। `Ctrl+b` তারপর `d` দিয়ে বেরিয়ে আসুন, `tmux attach` দিয়ে ফিরুন।

## 7. systemd: service চালানো

Windows Service-এর Linux রূপ। Boot-এর পর kernel প্রথম যে process চালায় সেটাই systemd, PID 1। বাকি সব সে চালায়।

```bash
systemctl status nginx
sudo systemctl restart nginx
sudo systemctl reload nginx        # new config without dropping connections
sudo systemctl enable --now nginx  # start now and on every boot
systemctl --failed                 # what is broken
systemctl list-timers
```

Container ছাড়া একটা .NET app চালাতে:

```ini
# /etc/systemd/system/myapp.service
[Unit]
Description=My API
After=network-online.target
Wants=network-online.target

[Service]
WorkingDirectory=/opt/myapp
ExecStart=/usr/bin/dotnet /opt/myapp/MyApp.dll
Restart=always
RestartSec=5
User=myapp
Environment=ASPNETCORE_URLS=http://127.0.0.1:5000
EnvironmentFile=/etc/myapp.env

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload       # after every change of a unit file
sudo systemctl enable --now myapp
```

লক্ষ্য করুন, `Restart`, `User`, `Environment` সবই Docker-এ আবার দেখবেন। Docker আর systemd একই kernel-এর সুবিধা (cgroup) ব্যবহার করে।

### Log: journald

```bash
journalctl -u myapp -f                      # follow one service
journalctl -u myapp --since "1 hour ago"
journalctl -p err -b                        # errors since the last boot
journalctl -k | grep -i "out of memory"     # did the kernel kill something
sudo journalctl --vacuum-size=500M          # free disk space
```

## 8. Package

```bash
sudo apt update                  # refresh the list, installs nothing
sudo apt install -y htop jq
sudo apt full-upgrade -y
apt list --upgradable
sudo apt autoremove --purge      # old kernels and unused packages
dpkg -L nginx                    # which files did it install
dpkg -S /usr/bin/curl            # which package owns this file
```

`curl https://... | sudo bash` ধরনের install লাইন চালানোর আগে script-টা নামিয়ে পড়ুন। আপনি root হিসেবে অচেনা code চালাচ্ছেন।

## 9. SSH

```bash
ssh-keygen -t ed25519 -C "laptop"          # once, set a passphrase
ssh-copy-id deploy@203.0.113.10            # put the public key on the server
ssh deploy@203.0.113.10
```

- `id_ed25519` private key, কখনো কোথাও পাঠাবেন না। `id_ed25519.pub` public, যেকোনো জায়গায় দেওয়া যায়।
- PowerShell-এ `ssh-copy-id` নেই। Public key-র লেখা server-এর `~/.ssh/authorized_keys`-এ নতুন লাইনে বসান।

রোজ টাইপ না করতে `~/.ssh/config`:

```text
Host prod
    HostName 203.0.113.10
    User deploy
    IdentityFile ~/.ssh/id_ed25519
```

এখন শুধু `ssh prod`।

```bash
scp file.txt prod:/opt/app/                    # copy a file
rsync -av --delete ./dist/ prod:/opt/app/dist/ # copy only what changed
ssh -L 5433:localhost:5432 prod                # tunnel
```

শেষেরটা খুব কাজের: server-এর database বাইরে না খুলে, নিজের laptop-এর `localhost:5433` দিয়ে সেখানে ঢোকা।

প্রথমবার ঢোকার সময় "authenticity of host can't be established" আসে। Server-এর পরিচয় মনে রাখা হচ্ছে। পরে কোনোদিন "REMOTE HOST IDENTIFICATION HAS CHANGED" এলে, আপনি server বদলেছেন জানলে `ssh-keygen -R 203.0.113.10` দিন। না জানলে থামুন, মাঝে কেউ থাকতে পারে।

SSH শক্ত করার নিয়ম ফাইল 10-এ।

## 10. Network দেখা

```bash
ip a                              # my addresses
ip r                              # routes, "default via" is the gateway
ss -tulpn                         # who listens on which port (needs sudo for names)
curl -v https://example.com       # DNS, TCP, TLS, HTTP step by step
curl -s -o /dev/null -w '%{http_code} %{time_total}\n' https://example.com
dig +short example.com
nc -zv db.internal 5432           # is this port reachable
sudo tcpdump -i any port 5432 -n  # are the packets arriving at all
```

`ss`-এর output-এ ঠিকানাটা খেয়াল করুন:

| ঠিকানা | মানে |
|---|---|
| `127.0.0.1:5432` | শুধু এই machine থেকে |
| `0.0.0.0:5432` | সব network থেকে |
| `[::]:80` | সব, IPv6 সহ |

"Server-এ চলে, বাইরে থেকে ঢোকা যায় না"-র অর্ধেক কারণ app `127.0.0.1`-এ শুনছে। বিস্তারিত ফাইল 03-এ।

## 11. Disk

```bash
df -h                              # free space per filesystem
df -i                              # free inodes: many tiny files can use them up
sudo du -xh --max-depth=1 / | sort -h | tail    # what is big
sudo du -sh /var/lib/docker
lsblk                              # disks and partitions
sudo lsof +L1                      # deleted files still held open
```

**Disk full, কিন্তু file মুছেও জায়গা ফেরেনি?** কোনো process মোছা file এখনো খুলে রেখেছে। `lsof +L1` দিয়ে বের করে সেই process restart দিন। চলতি log `rm` না করে `truncate -s 0 app.log`।

| সাধারণ কারণ | সমাধান |
|---|---|
| Docker log-এর সীমা নেই | `log-opts`, ফাইল 10 |
| পুরোনো image | `docker image prune` |
| journald | `--vacuum-size` |
| পুরোনো kernel | `apt autoremove --purge` |
| `/tmp` বা backup | `find ... -mtime +7 -delete` |

Cloud-এ disk বাড়ানোর পর filesystem-ও বাড়াতে হয়: `sudo growpart /dev/nvme0n1 1`, তারপর ext4-এ `sudo resize2fs /dev/nvme0n1p1`।

## 12. Memory আর swap

```bash
free -h
```

```text
               total        used        free      shared  buff/cache   available
Mem:           3.8Gi       1.9Gi       210Mi        12Mi       1.7Gi       1.7Gi
```

`free` কম দেখে ভয় পাবেন না। Linux ফাঁকা RAM দিয়ে disk-এর file মনে রাখে (`buff/cache`), দরকার হলে সাথে সাথে ছেড়ে দেয়। দেখবেন **`available`**।

`available` শূন্যের কাছে গেলে kernel একটা process মেরে ফেলে, এটাই OOM killer। প্রমাণ:

```bash
journalctl -k | grep -iE "out of memory|oom"
```

ছোট server-এ 2 GB swap রাখলে হঠাৎ চাপে সাথে সাথে মৃত্যু হয় না, শুধু ধীর হয়:

```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## 13. Bash script

### যে মাথাটা সবসময় দেবেন

```bash
#!/usr/bin/env bash
set -euo pipefail
```

| অংশ | কাজ |
|---|---|
| `-e` | কোনো command ব্যর্থ হলে থামো |
| `-u` | না-থাকা variable ব্যবহার করলে থামো |
| `-o pipefail` | pipe-এর মাঝের ব্যর্থতাও ব্যর্থতা |

`-e` ছাড়া script `cd /wrong/path` ব্যর্থ হওয়ার পরও এগিয়ে গিয়ে ভুল folder-এ `rm` চালাতে পারে। আর মনে রাখুন, `if`, `&&`, `||`-এর ভেতরে ডাকা function-এ `-e` কাজ করে না।

### ভাষাটা এক নজরে

```bash
#!/usr/bin/env bash
set -euo pipefail

name="${1:?usage: greet.sh NAME [COUNT]}"   # required argument
count="${2:-1}"                             # optional, default 1

log() { echo "$(date +%T) $*" >&2; }        # messages to stderr, data to stdout

if [[ ! -d /opt/app ]]; then
  log "folder is missing"
  exit 1
fi

for i in $(seq 1 "$count"); do
  echo "Hello $name ($i)"
done

while read -r line; do
  echo "server: $line"
done < servers.txt

case "$name" in
  prod|production) log "careful" ;;
  *)               log "ok" ;;
esac

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT                   # clean up even after an error
```

### Quote

Variable সবসময় `"$x"`। Quote ছাড়া `my file.txt` দুটো আলাদা শব্দ হয়ে যায়, আর `*` থাকলে folder-এর সব file-এর নাম বসে যায়। Single quote-এ (`'$x'`) variable বসে না।

### Test

| লেখা | সত্য যখন |
|---|---|
| `[[ -f x ]]`, `[[ -d x ]]` | file আছে, folder আছে |
| `[[ -z "$x" ]]`, `[[ -n "$x" ]]` | খালি, খালি না |
| `[[ "$a" == "$b" ]]` | text সমান |
| `(( a > b ))` | সংখ্যা |
| `[[ "$x" =~ ^[0-9]+$ ]]` | regex মেলে |

### কাজের একটা script: সুস্থ হওয়া পর্যন্ত অপেক্ষা

```bash
#!/usr/bin/env bash
# Usage: wait-for.sh URL [seconds]
set -euo pipefail

url="${1:?usage: wait-for.sh URL [seconds]}"
deadline=$(( SECONDS + ${2:-60} ))

until curl --silent --fail --max-time 3 --output /dev/null "$url"; do
  if (( SECONDS >= deadline )); then
    echo "Not ready in time: $url" >&2
    exit 1
  fi
  sleep 2
done
echo "Ready: $url"
```

লেখার পর `shellcheck script.sh` চালান। এটা bash-এর lint, নতুনদের প্রায় সব ভুল ধরে। আর script একশো লাইন ছাড়ালে Python বা C#-এ যান।

Windows-এ লেখা script-এ `/usr/bin/env: 'bash\r': No such file or directory` এলে line ending CRLF। `sed -i 's/\r$//' script.sh`, আর repo-তে `.gitattributes`-এ `*.sh text eol=lf`।

## 14. সময় ধরে কাজ: cron

```bash
crontab -e
```

```text
# minute hour day month weekday  command
30 2 * * *   /opt/app/backup.sh >> /var/log/backup.log 2>&1
*/5 * * * *  /opt/app/check.sh
0 9 * * 1    /opt/app/weekly.sh
```

Cron-এ যা সবাই ভোগে:

- Terminal-এ চলে, cron-এ চলে না। Cron-এর `PATH` খুব ছোট, তাই পুরো path লিখুন।
- Output না ধরলে error হারিয়ে যায়।
- Server-এর timezone প্রায়ই UTC। রাত ২:৩০ UTC মানে ঢাকায় সকাল ৮:৩০। `timedatectl` দেখুন।
- আগেরটা শেষ না হতেই পরেরটা শুরু: `flock -n /tmp/backup.lock /opt/app/backup.sh`।

নতুন কাজে systemd timer ভালো, ফাইল 10-এ উদাহরণ।

## 15. Environment variable

```bash
export DB_HOST=db.internal         # for this shell and its children
DB_HOST=x ./app                    # for one command only
env | sort
printenv PATH
tr '\0' '\n' < /proc/1234/environ  # what a running process really got
```

`export` শুধু এই terminal-এর জন্য। স্থায়ী করতে `~/.bashrc`। systemd service সেটা পড়ে না, তার জন্য `EnvironmentFile`।

## 16. "Server ধীর": কোন ক্রমে দেখবেন

আন্দাজে restart দেবেন না, দিলে প্রমাণ মুছে যায়। ৬০ সেকেন্ডের রুটিন:

```bash
uptime                      # load: compare with the number of cores (nproc)
free -h                     # available memory
df -h                       # disk full?
top -o %CPU                 # who uses the CPU
vmstat 1 5                  # r: waiting for CPU, wa: waiting for disk, si/so: swapping
iostat -xz 1 3              # disk busy? (package sysstat)
ss -s                       # number of connections
journalctl -p err --since "30 min ago"
docker stats --no-stream    # which container
```

| যা দেখলেন | মানে | পরের পদক্ষেপ |
|---|---|---|
| CPU 100%, `wa` কম | হিসাবের চাপ | কোন process, সম্প্রতি কী deploy হয়েছে |
| Load বেশি, CPU ফাঁকা, `wa` বেশি | disk-এর জন্য লাইন | কে লিখছে: `iotop`, ধীর query |
| `available` শূন্য, `si/so` বেশি | RAM শেষ, swap চলছে | কোন process বাড়ছে, leak? |
| সব ফাঁকা, তবু ধীর | বাইরের কিছুর জন্য অপেক্ষা | database, অন্য API, lock, connection pool |
| `df` 100% | লেখা যাচ্ছে না | section 11 |

শেষ সারিটা web app-এ সবচেয়ে বেশি হয়। App server ফাঁকা, কারণ সে শুধু database-এর উত্তরের অপেক্ষায়। তখন server বড় করলে কোনো লাভ নেই।

## 17. যা মুখস্থ রাখার মতো

```text
 where am I        pwd, whoami, hostname, cat /etc/os-release
 what runs         systemctl --failed, ps aux, ss -tulpn, docker ps
 what happened     journalctl -u X --since, tail -f, dmesg -T
 resources         top, free -h, df -h, du -sh
 network           curl -v, dig, nc -zv, ip a
 files             ls -lah, find, grep -rn, less
```

Command ভুলে গেলে `man ls`, `ls --help`, বা সহজ উদাহরণের জন্য `tldr ls`। `Ctrl+R` দিয়ে আগের command খুঁজুন, সবচেয়ে বেশি সময় বাঁচায় এটাই।

## নিজেকে পরীক্ষা করুন

**১. `chmod 640 app.conf`: কে কী পারবে?**

<details><summary>উত্তর</summary>

মালিক পড়তে ও লিখতে (6), group শুধু পড়তে (4), বাকিরা কিছুই না (0)।

</details>

**২. File-এ আপনার read অধিকার আছে, তবু "Permission denied"। কারণ কী হতে পারে?**

<details><summary>উত্তর</summary>

পথের কোনো একটা folder-এ `x` নেই। `namei -l /full/path` দিয়ে প্রতিটা ধাপের permission দেখুন।

</details>

**৩. `free -h`-এ free মাত্র 150 MB, কিন্তু available 2 GB। চিন্তার কিছু আছে?**

<details><summary>উত্তর</summary>

না। Linux ফাঁকা RAM disk cache-এ ব্যবহার করছে, দরকারে ছেড়ে দেবে। `available` শূন্যের দিকে গেলে চিন্তা।

</details>

**৪. 20 GB-র log file `rm` করলেন, `df` আগের মতোই। কেন?**

<details><summary>উত্তর</summary>

App file-টা এখনো খুলে রেখেছে, তাই kernel জায়গা ছাড়েনি। `sudo lsof +L1` দিয়ে process বের করে restart দিন। ভবিষ্যতে `truncate -s 0` ব্যবহার করুন আর log rotation দিন।

</details>

**৫. Script terminal-এ চলে, cron-এ চলে না। প্রথম তিন সন্দেহ?**

<details><summary>উত্তর</summary>

ছোট `PATH` (পুরো path লিখুন), আলাদা working directory (script-এর শুরুতে `cd`), আর environment variable না থাকা (`~/.bashrc` cron পড়ে না)। Output file-এ পাঠিয়ে আসল error দেখুন।

</details>

**৬. Load average 12, core 4, কিন্তু CPU ব্যবহার 10%। কী ভাববেন?**

<details><summary>উত্তর</summary>

Process-গুলো CPU-র না, disk বা network storage-এর অপেক্ষায় আটকে আছে। `vmstat`-এর `wa` আর `iostat -xz` দেখুন।

</details>

**৭. Exit code 137 আর 143-এর তফাত?**

<details><summary>উত্তর</summary>

143 = 128 + 15, SIGTERM পেয়ে থেমেছে, স্বাভাবিক বন্ধ। 137 = 128 + 9, SIGKILL, মানে জোর করে মারা হয়েছে, প্রায়ই memory শেষ বা সময়মতো না থামার কারণে।

</details>
