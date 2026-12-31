# Docker 01: সার্ভার কীভাবে কাজ করে

এই ফাইল শেষে আপনি বলতে পারবেন, browser-এ একটা URL লিখে Enter চাপলে পর্দায় পেজ আসা পর্যন্ত কোন মেশিনে, কোন program-এ, কী কী ঘটে। Docker, AWS, Kubernetes সবকিছু এই একই ঘটনার ওপর বানানো স্তর। ভিত্তিটা পরিষ্কার হলে বাকিগুলো মুখস্থ করতে হয় না।

## 1. সার্ভার আসলে কী

"সার্ভার" শব্দটা দুই অর্থে চলে, আর দুটো গুলিয়ে ফেললে পরে সমস্যা হয়।

- **Server program**: একটা সাধারণ program, যা একটা port-এ কান পেতে বসে থাকে, অনুরোধ এলে উত্তর দেয়। Kestrel, nginx, SQL Server, PostgreSQL সবই server program।
- **Server machine**: যে কম্পিউটারে ওই program চলে। এটা data center-এর rack-এ রাখা মেশিন হতে পারে, cloud-এর virtual machine হতে পারে, আপনার laptop-ও হতে পারে।

আপনি যখন Visual Studio থেকে project চালান আর `https://localhost:7123` খোলে, তখন আপনার laptop একটা server। Production server-এর সঙ্গে তফাতটা জাদুর না, দায়িত্বের: সেটা সবসময় চালু থাকে, বাইরে থেকে পৌঁছানো যায়, একসঙ্গে অনেকে ব্যবহার করে, আর কেউ keyboard-এ বসে থাকে না।

এই শেষ কথাটা থেকেই DevOps-এর বেশির ভাগ কাজ আসে। কেউ বসে নেই, তাই program নিজে থেকে চালু হতে হবে, মরে গেলে আবার উঠতে হবে, log কোথাও জমতে হবে, আর নতুন version হাতে copy না করে নিয়মে বাঁধা পথে যেতে হবে।

## 2. হার্ডওয়্যার: চারটা জিনিস, চার রকম সীমা

যেকোনো server-এর কাজ শেষ পর্যন্ত চারটা জিনিসে গিয়ে ঠেকে।

| অংশ | কী করে | ফুরিয়ে গেলে কী দেখবেন |
|---|---|---|
| CPU | হিসাব করে, instruction চালায় | সব request একটু একটু করে ধীর, load বাড়ে |
| RAM | চলমান program আর গরম data রাখে | swap শুরু হয় বা kernel program মেরে ফেলে (OOM kill) |
| Disk | স্থায়ী data রাখে | লেখা ব্যর্থ: `No space left on device`, database থেমে যায় |
| Network | data আনা-নেওয়া করে | download ধীর, connection timeout |

এদের গতির তফাত বিশাল। নিচের সংখ্যাগুলো আনুমানিক, মাপটা মাথায় রাখার জন্য:

| কাজ | আনুমানিক সময় |
|---|---|
| CPU cache থেকে পড়া | 1-10 ns |
| RAM থেকে পড়া | 100 ns |
| NVMe SSD থেকে random read | 100 µs |
| একই data center-এ network যাওয়া-আসা | 0.5 ms |
| Hard disk-এ একটা seek | 5-10 ms |
| অন্য দেশের server-এ যাওয়া-আসা | কয়েক দশ থেকে কয়েকশ ms |

এই টেবিল থেকেই অনেক সিদ্ধান্ত আসে:

- Database data RAM-এ রাখতে চায়, কারণ RAM disk-এর চেয়ে হাজার গুণ দ্রুত। তাই database server-এ RAM সবচেয়ে দরকারি।
- একটা পেজ বানাতে 100টা আলাদা query পাঠালে (N+1 সমস্যা) প্রতিটাতে network যাওয়া-আসা যোগ হয়। Query নিজে 0.1 ms নিলেও মোট 50 ms শুধু রাস্তায় যায়।
- App আর database দুই দেশে রাখলে কোনো code optimization সেটা ঠিক করতে পারবে না।

### CPU-bound আর I/O-bound

Report বানানো, image resize, password hash করা: এগুলো CPU-bound, CPU নিজে খাটে। Database query, file পড়া, অন্য API ডাকা: এগুলো I/O-bound, CPU বসে অপেক্ষা করে।

বেশির ভাগ web app I/O-bound। এই জন্যই ASP.NET Core-এ `async/await` এত গুরুত্বপূর্ণ: query-র উত্তর আসা পর্যন্ত thread-টা ছেড়ে দেওয়া হয়, সেই সময়ে সে অন্য request দেখে।

## 3. Power on থেকে service চালু হওয়া পর্যন্ত

একটা Linux server চালু হওয়ার পর যা যা ঘটে:

```text
 Power on
    |
    v
 Firmware (UEFI/BIOS)     checks hardware, finds a bootable disk
    |
    v
 Bootloader (GRUB)        loads the Linux kernel into RAM
    |
    v
 Kernel                   takes over CPU, RAM, disks, network card
    |
    v
 systemd (PID 1)          the first process, parent of everything else
    |
    +--> network          gets an IP address
    +--> sshd             listens on port 22, you can log in
    +--> dockerd          starts the containers marked "restart"
    +--> nginx            listens on ports 80 and 443
    +--> your app
```

দুটো জিনিস মনে রাখুন।

**PID 1**: Kernel নিজে একটাই process চালু করে, তার নম্বর (process ID) 1। বাকি সবাই তার সন্তান বা নাতি। সাধারণ server-এ PID 1 হলো `systemd`। Container-এর ভেতরে PID 1 হয় আপনার app, আর তার ফলে কিছু আচরণ বদলে যায় (ফাইল 04)।

**Service মানে login ছাড়া চলা program**: Windows-এ যেমন Windows Service, Linux-এ তেমন systemd service। কেউ login না করলেও সেটা boot-এর সঙ্গে চালু হয়। আপনি যদি SSH করে ঢুকে `dotnet MyApp.dll` চালান, সেটা service না। Terminal বন্ধ করলে সেটাও মরে যায়। এই ভুলটা প্রথমবার deploy করার সময় প্রায় সবাই করে।

## 4. Kernel, user space আর system call

Operating system দুই ভাগে চলে।

```text
 +--------------------------------------------------------------+
 | USER SPACE                                                   |
 |   nginx        dotnet MyApp.dll        postgres       bash   |
 |   (no direct access to disk, network card or other memory)   |
 +-----------------------------+--------------------------------+
                               |  system calls: open, read, write,
                               |  socket, accept, fork, exec ...
 +-----------------------------v--------------------------------+
 | KERNEL                                                       |
 |   scheduler | memory | filesystem | network stack | drivers  |
 +-----------------------------+--------------------------------+
                               |
 +-----------------------------v--------------------------------+
 | HARDWARE:  CPU      RAM      Disk      Network card          |
 +--------------------------------------------------------------+
```

**Kernel** হলো OS-এর মূল অংশ, একমাত্র যার hardware ছোঁয়ার অধিকার আছে। আপনার program user space-এ চলে, সরাসরি disk বা network card ছুঁতে পারে না। কিছু লাগলে kernel-কে অনুরোধ করে। এই অনুরোধের নাম **system call** বা syscall।

`File.ReadAllText("a.txt")` লিখলে .NET runtime শেষ পর্যন্ত `open`, `read`, `close` syscall করে। Kernel দেখে এই process-এর ওই file পড়ার permission আছে কিনা, তারপর data এনে দেয়।

এই ভাগটা DevOps-এ কেন দরকার:

- **Container-এর নিজের kernel নেই।** সব container host-এর একই kernel-কে syscall করে। তাই container VM-এর চেয়ে হালকা, আবার আলাদা করার দেয়ালটাও VM-এর চেয়ে পাতলা।
- **Permission শেষ পর্যন্ত kernel দেখে**, আপনার program না।
- Program আর kernel আলাদা জিনিস বলেই Ubuntu-র container Debian host-এও চলে। দুজনেরই kernel Linux, শুধু user space-এর file আলাদা।

## 5. Process আর thread

**Program** হলো disk-এ রাখা file। **Process** হলো সেই program-এর একটা চলমান কপি। একই program দুবার চালালে দুটো process, তাদের memory আলাদা।

একটা process-এর নিজের যা থাকে:

- একটা নম্বর (PID), আর যে তাকে চালু করেছে তার নম্বর (PPID)
- নিজস্ব memory, অন্য process যেটা দেখতে পায় না
- একটা user পরিচয়, যা দিয়ে permission ঠিক হয়
- Environment variable
- খোলা file আর connection-এর তালিকা
- এক বা একাধিক thread

**Thread** হলো process-এর ভেতরে কাজের একটা ধারা। একই process-এর সব thread একই memory দেখে।

| | Process | Thread |
|---|---|---|
| Memory | আলাদা | ভাগাভাগি |
| একটা crash করলে | অন্য process বাঁচে | পুরো process মরে |
| তৈরি করার খরচ | বেশি | কম |
| কথা বলার উপায় | network, pipe, file | সরাসরি memory (lock লাগে) |

**CPU কে পাবে, সেটা ঠিক করে scheduler।** 4 core-এর মেশিনে একই মুহূর্তে সর্বোচ্চ 4টা thread চলে। হাজার thread থাকলে kernel খুব দ্রুত পালা বদলায়। প্রতিবার পালা বদলানোর (context switch) কিছু খরচ আছে, তাই অকারণে হাজার thread বানালে CPU কাজের বদলে পালা বদলাতে ব্যস্ত থাকে।

ASP.NET Core এই জন্য request প্রতি নতুন thread বানায় না। একটা **thread pool** রাখে। Request এলে pool থেকে একটা thread কাজ শুরু করে, `await`-এ পৌঁছে ফেরত যায়। কেউ `.Result` বা `.Wait()` লিখলে thread আটকে থাকে। চাপ বাড়লে pool ফুরিয়ে যায়, CPU প্রায় খালি অথচ সব request ঝুলে থাকে। এর নাম **thread pool starvation**।

## 6. Port আর socket: program-রা কীভাবে network-এ কথা বলে

একটা মেশিনে একটা IP address, কিন্তু program অনেক। কোন data কোন program-এর, সেটা বলে **port**: 0 থেকে 65535 পর্যন্ত একটা নম্বর। IP হলো বাড়ির ঠিকানা, port হলো ফ্ল্যাট নম্বর।

**Socket** হলো kernel-এর দেওয়া একটা হাতল, যেটা দিয়ে program network-এ পড়ে আর লেখে। Server program তিনটা ধাপে কাজ শুরু করে:

```text
 bind    "port 8080 is mine"
 listen  "kernel, accept connections for me and keep them in a queue"
 accept  "give me the next connection"   (repeats forever)
```

"App port 8080-এ চলছে" মানে ঠিক এটাই: একটা process `listen` অবস্থায় আছে।

### একই port-এ হাজার user কীভাবে

Server-এর port একটাই, 443। কিন্তু প্রতিটা connection চেনা হয় চারটা মান মিলিয়ে:

```text
 client IP      client port    server IP       server port
 203.0.113.5    51044          198.51.100.10   443
 203.0.113.5    51045          198.51.100.10   443     <- same user, second tab
 203.0.113.9    51044          198.51.100.10   443     <- another user
```

Client-এর port-টা তার OS এলোমেলোভাবে বেছে নেয়, একে **ephemeral port** বলে। চারটার যেকোনো একটা আলাদা হলেই connection আলাদা। তাই এক port-এ লাখ connection সম্ভব।

### `127.0.0.1` আর `0.0.0.0`

Program কোন address-এ কান পাতল, সেটা ঠিক করে কে তার কাছে পৌঁছাতে পারবে।

| Listen address | কে পৌঁছাতে পারে |
|---|---|
| `127.0.0.1:8080` | শুধু একই মেশিনের program |
| `10.0.1.5:8080` | ওই নির্দিষ্ট network দিয়ে আসা লোক |
| `0.0.0.0:8080` | মেশিনের সব network দিয়ে আসা লোক |

Container-এ এই টেবিলটা প্রতিদিন কাজে লাগে। Container-এর ভেতরে app `127.0.0.1`-এ শুনলে বাইরে থেকে কেউ, এমনকি host-ও, পৌঁছাতে পারে না, কারণ container-এর `127.0.0.1` তার একার। Microsoft-এর ASP.NET Core image তাই `ASPNETCORE_HTTP_PORTS=8080` দিয়ে সব address-এ শোনে।

### ল্যাব: কে কোন port-এ শুনছে

Windows-এ PowerShell:

```powershell
Get-NetTCPConnection -State Listen |
  Select-Object LocalAddress, LocalPort, @{n='Process';e={(Get-Process -Id $_.OwningProcess).Name}} |
  Sort-Object LocalPort
```

Linux-এ:

```bash
sudo ss -tlnp
```

`-t` মানে TCP, `-l` মানে listening, `-n` মানে নম্বর দেখাও (নাম না), `-p` মানে কোন process। কোনো ASP.NET Core project চালিয়ে আবার দেখুন, নতুন একটা লাইন যোগ হবে। দ্বিতীয়বার একই port-এ চালাতে গেলে `address already in use` আসবে, কারণ এক port-এর মালিক একজনই।

## 7. একটা request-এর পুরো যাত্রা

ধরা যাক কেউ browser-এ `https://shop.example.com/orders/15` খুলল। সামনে nginx, পেছনে ASP.NET Core, তার পেছনে database।

```text
 Browser        DNS          Server machine
    |            |       +-------------------------------------------+
    |--1. name?->|       |                                           |
    |<--IP-------|       |   nginx :443      app :8080     db :5432  |
    |                    |     |                |             |      |
    |--2. TCP handshake------->|                |             |      |
    |--3. TLS handshake------->|                |             |      |
    |--4. GET /orders/15------>|                |             |      |
    |                    |     |--5. HTTP------>|             |      |
    |                    |     |                |--6. SQL---->|      |
    |                    |     |                |<--rows------|      |
    |                    |     |<--7. HTML------|             |      |
    |<--8. encrypted HTML------|                |             |      |
    |                    |                                           |
    |--9. GET css, js, images (same connection)                      |
    |                    +-------------------------------------------+
```

### ধাপ 1: নাম থেকে IP (DNS)

Network নাম চেনে না, IP চেনে। Browser OS-কে জিজ্ঞেস করে `shop.example.com` কার ঠিকানা। OS আগে নিজের cache দেখে, তারপর `hosts` file, তারপর DNS server-কে জিজ্ঞেস করে। উত্তর আসে `198.51.100.10`। উত্তরটা কিছুক্ষণ cache-এ থাকে, কতক্ষণ সেটা domain-এর মালিক ঠিক করে দেয় (TTL)।

**এখানে ভাঙলে:** `This site can't be reached`, `DNS_PROBE_FINISHED_NXDOMAIN`। Server-এর log-এ কিছুই থাকবে না, কারণ server পর্যন্ত কেউ আসেইনি।

### ধাপ 2: TCP connection

Browser ওই IP-র port 443-এ TCP connection খোলে। তিনটা ছোট packet যাওয়া-আসা করে: SYN, SYN-ACK, ACK। এটা করে দুই পাশের **kernel**। Server-এ nginx তখনও কিছু জানে না। Handshake শেষ হলে kernel connection-টা nginx-এর queue-তে রাখে।

**এখানে ভাঙলে:**
- `connection refused`: মেশিন আছে, কিন্তু ওই port-এ কেউ শুনছে না।
- `timed out`: মেশিন নেই, বা firewall packet চুপচাপ ফেলে দিচ্ছে।

এই দুটোর তফাত অনেক সময় বাঁচায়। প্রথমটা program-এর সমস্যা, দ্বিতীয়টা network বা firewall-এর।

### ধাপ 3: TLS handshake

`https`-এর `s` এখানে। Server তার certificate পাঠায়। Browser দেখে certificate-টা এই নামের কিনা, মেয়াদ আছে কিনা, আর বিশ্বস্ত কেউ সই করেছে কিনা। তারপর দুজন মিলে একটা গোপন key ঠিক করে, পরের সব data সেই key দিয়ে encrypt হয়।

**এখানে ভাঙলে:** browser-এর লাল সতর্কতা পাতা, `certificate has expired`।

### ধাপ 4: HTTP request

এবার encrypted পথ দিয়ে আসল অনুরোধ যায়। খুলে দেখলে সেটা সাধারণ text:

```http
GET /orders/15 HTTP/1.1
Host: shop.example.com
Cookie: .AspNetCore.Identity.Application=CfDJ8...
Accept: text/html
```

Server-এর ভেতরে পথটা এ রকম: network card packet পায়, kernel packet জোড়া লাগিয়ে socket-এর buffer-এ রাখে, kernel nginx-কে জাগায়, nginx পড়ে decrypt করে।

### ধাপ 5: Reverse proxy থেকে app

nginx দেখে `Host` আর path, নিয়ম অনুযায়ী request-টা `127.0.0.1:8080`-এ পাঠায়। এটা একটা **নতুন, আলাদা** TCP connection, সাধারণত encryption ছাড়া।

এর দুটো ফল আছে:
- App-এর চোখে client হলো nginx। আসল user-এর IP আর `https` ছিল কিনা, সেটা nginx `X-Forwarded-For` আর `X-Forwarded-Proto` header-এ জানায়। App-কে ওই header পড়তে বলতে হয়, নইলে redirect ভুল হয়।
- App বন্ধ থাকলে nginx-এর হাতে উত্তর নেই, সে user-কে `502 Bad Gateway` দেয়।

### ধাপ 6: Kestrel, middleware, database

Kestrel (ASP.NET Core-এর নিজের web server) request পড়ে `HttpContext` বানায়। তারপর middleware pipeline: exception handler, static files, routing, authentication, authorization, শেষে আপনার controller বা endpoint।

```text
 Kestrel -> ExceptionHandler -> StaticFiles -> Routing -> Auth -> Endpoint
                                                                     |
                                                       DbContext -> connection pool
                                                                     |
                                                                 database
```

Controller query চালায়। EF Core সেটাকে SQL বানায়, connection pool থেকে একটা তৈরি connection নেয়, SQL পাঠায়। `await` করা হলে thread এই সময়ে ফেরত যায়। Database index দেখে row খুঁজে ফেরত দেয়। Connection আবার pool-এ যায়।

### ধাপ 7, 8, 9: ফেরার পথ

App HTML বা JSON বানায়। nginx সেটা compress আর encrypt করে browser-এ পাঠায়। Browser HTML পড়ে দেখে আরও CSS, JavaScript, ছবি লাগবে। সেগুলোর জন্য একই connection আবার ব্যবহার হয়, নতুন handshake লাগে না।

### ল্যাব: প্রতিটা ধাপের সময় মাপুন

`curl` প্রতিটা ধাপ কখন শেষ হলো সেটা বলতে পারে:

```bash
curl -s -o /dev/null https://www.cloudflare.com/cdn-cgi/trace \
  -w 'dns   %{time_namelookup}\ntcp   %{time_connect}\ntls   %{time_appconnect}\nttfb  %{time_starttransfer}\ntotal %{time_total}\n'
```

একটা বাস্তব run-এর ফল (সেকেন্ডে):

```text
dns   0.039386
tcp   0.042023
tls   0.468467
ttfb  0.472362
total 0.472462
```

সংখ্যাগুলো শুরু থেকে যোগফল, তাই ধাপের সময় পেতে আগেরটা বাদ দিন:

| ধাপ | সময় | মানে |
|---|---|---|
| DNS | 39 ms | নাম খোঁজা, cache-এ থাকলে প্রায় শূন্য |
| TCP | 3 ms | server খুব কাছে (CDN-এর কাছের শহর) |
| TLS | 426 ms | এখানে সবচেয়ে বেশি; প্রথম connection-এ certificate যাচাইও এতে আছে |
| Server-এর কাজ | 4 ms | request পাঠানো থেকে প্রথম byte (TTFB) |
| Download | 0.1 ms | উত্তর খুব ছোট |

"সাইট slow" অভিযোগে এটাই প্রথম মাপ। TTFB-র অংশ বড় হলে আপনার app বা database ধীর। TCP-র অংশ বড় হলে server দূরে। Download বড় হলে পেজ ভারী।

## 8. Web server, app server, reverse proxy

তিনটা নাম প্রায়ই মিশে যায়, কারণ একই program একাধিক ভূমিকা নিতে পারে।

- **Web server**: HTTP বোঝে, file পাঠাতে পারে। nginx, Apache, IIS, Caddy।
- **App server**: আপনার code চালায় আর HTTP-তে উত্তর দেয়। Kestrel।
- **Reverse proxy**: সামনে দাঁড়িয়ে request নেয়, পেছনের কাউকে পাঠায়। nginx, Caddy, IIS, AWS-এর load balancer।

Kestrel নিজেই সরাসরি internet-এ বসতে পারে। তবু সামনে reverse proxy রাখা হয়, কারণ:

1. একটা IP-র 443 port দিয়ে অনেকগুলো app চালানো যায় (`shop.` এক app, `api.` আরেক app)।
2. TLS certificate এক জায়গায় থাকে, প্রতিটা app-এ না।
3. একাধিক copy-র মধ্যে request ভাগ করা যায়।
4. App restart হওয়ার সময়ও সামনে কেউ একজন থাকে।
5. Rate limit, compression, request size সীমা এক জায়গায় বসে।

IIS থেকে এলে এই মিলটা কাজে লাগবে:

| Windows/IIS | Linux |
|---|---|
| IIS | nginx বা Caddy |
| Application Pool | systemd service বা container |
| `w3wp.exe` | `dotnet MyApp.dll` process |
| Site binding (host name, port) | nginx-এর `server_name` আর `listen` |
| `web.config`-এর env var | service file বা container-এর env var |
| App pool recycle | container বা service restart |
| Event Viewer | `journalctl` বা `docker logs` |
| Web Deploy / file copy | image pull করে নতুন container |
| Task Scheduler | cron বা systemd timer |

একটা বড় তফাত: IIS app pool নিজে থেকে idle হলে বন্ধ হয়, নির্দিষ্ট সময় পরপর recycle হয়। Linux-এ এসব নেই। Process চলতেই থাকে। তাই যে memory leak IIS-এর নিয়মিত recycle-এ ঢাকা ছিল, Linux-এ গেলে সেটা ধরা পড়ে।

## 9. Database server-এর ভেতরে

Database-ও একটা server program, শুধু HTTP-র বদলে নিজের protocol-এ কথা বলে। SQL Server port 1433, PostgreSQL 5432, MySQL 3306, Redis 6379।

```text
 app --(connection pool)--> database process
                              |
                              +-- parse SQL, choose a plan
                              +-- buffer pool (RAM): is the page here?
                              |       yes -> answer at once
                              |       no  -> read the page from disk
                              +-- transaction log (disk): written first on commit
```

তিনটা জিনিস deploy করার সময় সরাসরি কাজে লাগে।

**Connection দামি।** নতুন connection মানে TCP, login, memory। তাই app connection বন্ধ না করে pool-এ রেখে দেয়। Pool-এর একটা সর্বোচ্চ সীমা আছে, .NET-এ সাধারণত default 100। আপনার app-এর 10টা copy চললে সর্বোচ্চ 10 × 100 = 1000 connection হতে পারে। PostgreSQL-এর default সীমা 100। App-এর copy বাড়ানোর পর হঠাৎ `too many clients already` এলে কারণ এটাই।

**Commit মানে disk-এ লেখা।** Database commit নিশ্চিত করার আগে transaction log disk-এ লেখে, যাতে বিদ্যুৎ গেলেও data না হারায়। তাই database-এর disk ধীর হলে সব লেখা ধীর।

**Database-এর data disk-ই আসল সম্পদ।** App server মুছে আবার বানানো যায়। Database-এর data মুছে গেলে backup ছাড়া উপায় নেই। পুরো system-এর নকশা এই একটা সত্যকে ঘিরে।

## 10. একটা server কত request নিতে পারে

তিনটা শব্দ আলাদা রাখুন:

- **Latency**: একটা request-এ কত সময় লাগে।
- **Throughput**: প্রতি সেকেন্ডে কতগুলো request শেষ হয়।
- **Concurrency**: একই মুহূর্তে কতগুলো request ভেতরে আছে।

এদের সম্পর্ক সহজ, নাম Little's Law:

```text
 concurrency = throughput x latency
```

উদাহরণ: প্রতি সেকেন্ডে 200টা request আসে, প্রতিটায় 0.1 s লাগে। তাহলে ভেতরে গড়ে 200 × 0.1 = 20টা request থাকে। এখন database ধীর হয়ে latency 2 s হলো। Throughput একই রাখতে গেলে ভেতরে 400টা request লাগবে। 100টা connection-এর pool ফুরিয়ে যাবে, বাকিরা লাইনে দাঁড়াবে, latency আরও বাড়বে।

এই জন্য একটা ছোট slow query পুরো site ফেলে দিতে পারে, অথচ CPU দেখায় 10%। "CPU খালি, তবু সব আটকে" দেখলে ভাবুন সবাই কীসের লাইনে দাঁড়িয়ে: database connection, lock, নাকি বাইরের কোনো API।

**গড় দিয়ে বিচার করবেন না।** 99 জন 50 ms-এ পেল, 1 জন 10 s-এ পেল, গড় প্রায় 150 ms, শুনতে ভালো। তাই percentile দেখা হয়। p95 = 800 ms মানে 95% request 800 ms-এর মধ্যে শেষ, বাকি 5% আরও ধীর।

## 11. Physical server থেকে container পর্যন্ত

```text
 Physical            Virtual machine          Container

 +-----------+       +-----+ +-----+          +-----+ +-----+ +-----+
 |   App     |       | App | | App |          | App | | App | | App |
 |           |       +-----+ +-----+          | libs| | libs| | libs|
 +-----------+       | OS  | | OS  |          +-----+-+-----+-+-----+
 |    OS     |       +-----+-+-----+          |  container runtime  |
 +-----------+       |  hypervisor |          +---------------------+
 | hardware  |       +-------------+          |   one OS (kernel)   |
 +-----------+       |  hardware   |          +---------------------+
                     +-------------+          |  hardware or a VM   |
                                              +---------------------+
```

**Physical server (bare metal):** একটা মেশিন, একটা OS। নতুন server মানে কেনা, বসানো, সপ্তাহের কাজ। বেশির ভাগ সময় CPU অলস পড়ে থাকে।

**Virtual machine:** **Hypervisor** নামের software একটা মেশিনকে কয়েকটা নকল মেশিনে ভাগ করে। প্রতিটা VM-এর নিজের পুরো OS আর kernel থাকে। Hypervisor দুই ধরনের: type 1 সরাসরি hardware-এর ওপর বসে (KVM, Hyper-V, VMware ESXi), type 2 সাধারণ OS-এর ভেতরে app হিসেবে চলে (VirtualBox)। VM মিনিটে তৈরি হয়, GB মাপের হয়, দেয়াল শক্ত।

**Container:** পুরো OS না, শুধু একটা process, সঙ্গে তার দরকারি file। Kernel সবার এক। সেকেন্ডের কম সময়ে চালু হয়, MB মাপের হয়।

এরা একে অন্যের বদলি না। Cloud-এ সাধারণ ছবি হলো physical server-এর ওপর VM, VM-এর ভেতরে container।

**Serverless** (AWS Lambda) আরেক ধাপ: আপনি শুধু function দেন, মেশিন আপনার চোখের আড়ালে। Server অবশ্যই আছে, শুধু দায়িত্ব আপনার না।

## 12. Cloud মানে কী

Cloud হলো অন্যের data center-এর মেশিন, যা API ডেকে মিনিটে ভাড়া নেওয়া যায় আর যতক্ষণ ব্যবহার ততক্ষণের বিল। আসল পরিবর্তন এই "API" শব্দে। Server বানানো যখন একটা API call, তখন সেটা code দিয়ে করা যায়, version control-এ রাখা যায়, ভাঙলে আবার বানানো যায়। ফাইল 14-এর Terraform এই কথার ওপর দাঁড়িয়ে।

কতটা দায়িত্ব আপনার, সেই অনুযায়ী ভাগ:

| | আপনি দেখেন | তারা দেখে | উদাহরণ |
|---|---|---|---|
| নিজের server | সবকিছু | কিছু না | অফিসের rack |
| IaaS | OS, runtime, app, data | hardware, network | AWS EC2 |
| Container platform | image, app, data | OS, hardware | ECS Fargate |
| PaaS | app, data | runtime, OS, hardware | Azure App Service |
| SaaS | শুধু ব্যবহার | সবকিছু | Gmail |

নিচে নামলে কাজ কমে, স্বাধীনতাও কমে। কোনোটাই "সেরা" না। ছোট team-এর জন্য managed service প্রায়ই সস্তা, কারণ মানুষের সময়ও খরচ।

## 13. Stateless আর stateful

**Stateless** server কোনো request-এর পরে নিজের কাছে এমন কিছু রাখে না যা পরের request-এ লাগবে। **Stateful** server রাখে।

কেন এটা এত গুরুত্বপূর্ণ? দুটো copy চালালে কী হয় দেখুন:

```text
 request 1: login   ---> copy A   (session kept in A's memory)
 request 2: /orders ---> copy B   ("who are you? please log in")
```

App stateless হলে যেকোনো copy যেকোনো request নিতে পারে, যেকোনো copy মুছে ফেলা যায়, দরকারে দশটা বানানো যায়। Container-এর পুরো দর্শন এর ওপর: container যেকোনো সময় মারা যেতে পারে, ভেতরের file-ও তার সঙ্গে যায়।

ASP.NET Core app-এ state কোথায় লুকিয়ে থাকে, আর কোথায় সরাবেন:

| লুকানো state | সমস্যা | কোথায় রাখবেন |
|---|---|---|
| `AddDistributedMemoryCache` / `IMemoryCache`-এ session | অন্য copy দেখে না | Redis |
| Data Protection key (cookie encrypt করে) | copy বদলালে সবাই logout | database বা Redis |
| `wwwroot/uploads`-এ upload করা file | container গেলে file গেল | S3-এর মতো object storage বা volume |
| `static` variable-এ counter বা lock | প্রতি copy-তে আলাদা মান | database বা Redis |
| Local disk-এর log file | container-এর সঙ্গে মুছে যায় | stdout-এ লিখুন, বাইরে জমান |
| `BackgroundService` | প্রতি copy-তে আলাদা চলে, একই কাজ দুবার | আলাদা worker বা database lock |

Database, Redis, file storage নিজেরা stateful, সেটা এড়ানো যায় না। লক্ষ্য হলো state-কে অল্প কয়েকটা জায়গায় জড়ো করা, আর সেই জায়গাগুলোর backup আর যত্ন আলাদা করে নেওয়া।

## 14. চাপ বাড়লে: scaling আর load balancer

**Vertical scaling (scale up):** বড় মেশিন নেওয়া। সহজ, code বদলাতে হয় না। কিন্তু একটা সীমা আছে, সাধারণত restart লাগে, আর মেশিন একটাই থাকে।

**Horizontal scaling (scale out):** বেশি মেশিন বা বেশি copy। প্রায় সীমাহীন, একটা মরলে বাকিরা থাকে। শর্ত হলো app stateless হতে হবে।

বাস্তবে app-কে পাশে বাড়ানো হয়, database-কে প্রথমে ওপরে বাড়ানো হয়, কারণ database পাশে বাড়ানো কঠিন।

**Load balancer** সামনে দাঁড়িয়ে request ভাগ করে:

```text
                    +----------------+
 users ---443-----> | load balancer  |
                    +---+----+----+--+
                        |    |    |
                health? |    |    |  every few seconds: GET /health
                        v    v    v
                      app1  app2  app3
                       ok    ok   FAIL  <- gets no traffic until it is ok again
                        \    |
                         v   v
                        database
```

ভাগ করার সাধারণ নিয়ম:

- **Round robin**: পালা করে একজনের পর একজন।
- **Least connections**: যার হাতে এখন কাজ কম তাকে।
- **IP hash / sticky session**: একই user সবসময় একই copy-তে। App stateful হলে এটা জোড়াতালির সমাধান। ওই copy মরলে তার সব user-এর session যায়।

**Health check** load balancer-এর চোখ। দুটো প্রশ্ন আলাদা রাখুন:

- **Liveness**: process বেঁচে আছে? না হলে restart দরকার।
- **Readiness**: এখন request নিতে পারবে? না হলে কিছুক্ষণ traffic দিও না, restart লাগবে না।

Database সাময়িক বন্ধ থাকলে readiness fail করা ঠিক, liveness fail করা ভুল। Liveness-এ database check রাখলে database-এর সমস্যায় সব app copy একসঙ্গে restart হতে থাকে, তাতে সমস্যা বাড়ে। এই গাইডের `tasks-api`-তে তাই দুটো আলাদা endpoint: `/health/live` আর `/health/ready`।

## 15. কোনটা মরলে সব মরে

**Single point of failure (SPOF)** হলো এমন অংশ যেটা একা নষ্ট হলে পুরো service বন্ধ। একটা server-এ সব থাকলে সেই server-ই SPOF। দুটো app server আর একটা database থাকলে database হলো SPOF।

প্রতিটা অংশ নিয়ে জিজ্ঞেস করুন: "এটা এখন মরলে কী হবে, আর কতক্ষণে ফিরবে?" সব SPOF সরানো দরকার নেই, প্রতিটা সরাতে টাকা আর জটিলতা লাগে। জেনে রাখা দরকার।

Availability শতাংশে মাপা হয়। হিসাবটা সরল:

| Availability | বছরে বন্ধ থাকার সুযোগ | মাসে (30 দিন) |
|---|---|---|
| 99% | 3.65 দিন | 7.2 ঘণ্টা |
| 99.9% | 8.76 ঘণ্টা | 43.2 মিনিট |
| 99.95% | 4.38 ঘণ্টা | 21.6 মিনিট |
| 99.99% | 52.6 মিনিট | 4.3 মিনিট |

অংশগুলো পরপর লাগানো থাকলে availability গুণ হয়। 99.9%-এর তিনটা অংশ পরপর: 0.999 × 0.999 × 0.999 ≈ 99.7%। আবার একই কাজের দুটো copy পাশাপাশি থাকলে দুটো একসঙ্গে মরার সম্ভাবনা অনেক কম। তাই copy বাড়ানো হয়, আর copy-গুলো আলাদা ভবনে (AWS-এ আলাদা Availability Zone) রাখা হয়।

## 16. সমস্যা দেখলে কোন স্তরে ভাববেন

| কী দেখছেন | সম্ভবত কোন স্তর | প্রথম প্রশ্ন |
|---|---|---|
| নাম খুঁজে পায় না | DNS | record ঠিক আছে? নতুন record হলে TTL পেরিয়েছে? |
| `timed out` | network, firewall | IP ঠিক? port খোলা? |
| `connection refused` | process নেই, বা `127.0.0.1`-এ শুনছে | `ss -tlnp` কী বলে? |
| certificate error | TLS | মেয়াদ? সঠিক নাম? |
| `502` | proxy আছে, app নেই | app চলছে? log কী বলে? |
| `504` | app আছে, ধীর | কোন query বা API আটকে? |
| `500` | আপনার code | app-এর log |
| `200` কিন্তু ধীর | app, database, বা দূরত্ব | `curl -w` দিয়ে কোন ধাপ বড়? |

এই টেবিলের মূল কথা: বাইরে থেকে ভেতরে একেক স্তর যাচাই করুন। কোন স্তর পর্যন্ত ঠিক আছে জানলে বাকিটা ছোট হয়ে আসে।

## নিজেকে পরীক্ষা করুন

**1. SSH করে ঢুকে `dotnet MyApp.dll` চালালেন, site চলছে। Laptop বন্ধ করলেন, site বন্ধ। কেন?**

<details><summary>উত্তর</summary>

Process-টা আপনার login session-এর সন্তান ছিল। Session শেষ হলে সেও মরে। App-কে systemd service বা `restart` policy সহ container হিসেবে চালাতে হবে, যাতে সেটা login-এর ওপর নির্ভর না করে আর reboot-এর পর নিজে ওঠে।

</details>

**2. Server-এর port 443 একটাই, তাহলে একসঙ্গে 5000 জন কীভাবে connected থাকে?**

<details><summary>উত্তর</summary>

Connection চেনা হয় client IP, client port, server IP, server port এই চারটা মিলিয়ে। Client-এর দিকের মান আলাদা বলে প্রতিটা connection আলাদা। Port 443-এ শুধু একজন `listen` করতে পারে, কিন্তু connection অসংখ্য হতে পারে।

</details>

**3. Container-এর ভেতরে app `127.0.0.1:8080`-এ শুনছে, port publish করা আছে, তবু host থেকে খোলে না। কেন?**

<details><summary>উত্তর</summary>

Container-এর নিজের network আছে, তাই তার `127.0.0.1` শুধু তার ভেতর থেকে দেখা যায়। Host থেকে আসা traffic container-এর `eth0`-তে পৌঁছায়, সেখানে কেউ শুনছে না। App-কে `0.0.0.0:8080`-এ শুনতে হবে।

</details>

**4. সব request ধীর, অথচ app server-এর CPU 8%। কোথায় খুঁজবেন?**

<details><summary>উত্তর</summary>

Request-গুলো কিছুর জন্য অপেক্ষা করছে। দেখুন: slow query বা database lock, ফুরিয়ে যাওয়া connection pool, ধীর বাইরের API, অথবা `.Result`/`.Wait()`-এর কারণে thread pool starvation। CPU কম থাকা মানে server ভালো আছে, এমন না।

</details>

**5. `connection refused` আর `timed out`-এর তফাত কী?**

<details><summary>উত্তর</summary>

`refused` মানে মেশিন পর্যন্ত packet পৌঁছেছে আর মেশিন স্পষ্ট জানিয়েছে ওই port-এ কেউ নেই। `timed out` মানে কোনো উত্তরই আসেনি: ভুল IP, বন্ধ মেশিন, বা firewall packet ফেলে দিচ্ছে।

</details>

**6. App-এর copy 2 থেকে 8 করার পর database `too many clients already` দেয়। কেন, কী করবেন?**

<details><summary>উত্তর</summary>

প্রতি copy-র নিজের connection pool। 8টা copy × 100 = সর্বোচ্চ 800 connection, PostgreSQL-এর default সীমা 100। প্রতি copy-র `Maximum Pool Size` কমান, যাতে মোট যোগফল database-এর সীমার নিচে থাকে। দরকারে সীমা বাড়ান বা মাঝে PgBouncer-এর মতো pooler বসান।

</details>

**7. প্রতি সেকেন্ডে 50টা request, প্রতিটা 400 ms। ভেতরে গড়ে কয়টা request থাকে?**

<details><summary>উত্তর</summary>

50 × 0.4 = 20টা। Latency 4 s হয়ে গেলে একই চাপে 200টা লাগবে।

</details>

**8. Liveness check-এ database query রাখা কেন খারাপ?**

<details><summary>উত্তর</summary>

Database কিছুক্ষণ সাড়া না দিলে সব app copy একসঙ্গে "মৃত" ধরা হবে আর restart হবে, অথচ restart-এ database ঠিক হয় না। উল্টো সবাই একসঙ্গে উঠে database-এ নতুন চাপ দেয়। Database check readiness-এ রাখুন।

</details>
