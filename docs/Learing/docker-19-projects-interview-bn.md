# Docker 19: Project, interview প্রশ্ন, glossary

পড়া শেষ, এবার প্রমাণ। আটটা project ছোট থেকে বড় সাজানো, প্রতিটার শেষে "হয়েছে" বলার পরীক্ষা আছে। তারপর ৫০টা interview প্রশ্ন, একটা শেষ self test, আর যেসব শব্দে আটকান তার অর্থ।

## 1. আটটা project

প্রতিটা আলাদা GitHub repo-তে রাখুন। README-তে তিনটা জিনিস: architecture-এর ছবি, কীভাবে চালাতে হয়, আর কোন সিদ্ধান্ত কেন নিলেন। Interviewer code-এর চেয়ে শেষেরটা বেশি পড়েন।

### Project 1: নিজের একটা app container-এ (১ সপ্তাহ)

- **কাজ:** আপনার পুরোনো যেকোনো .NET API নিন। Multi-stage Dockerfile, `.dockerignore`, non-root, health check।
- **হয়েছে যখন:** image 400 MB-র নিচে, `docker run IMAGE id -u` দিলে 0 আসে না (`--entrypoint id` দিয়ে দেখুন), code বদলের পর restore layer `CACHED`, `docker stop`-এ exit code 0।
- **ফাইল:** 05, 06

### Project 2: পুরো stack Compose-এ (১ সপ্তাহ)

- **কাজ:** API, database, cache, proxy, migration। দুটো network, secret file, memory limit।
- **হয়েছে যখন:** নতুন কেউ `git clone` আর এক command-এ চালাতে পারে, database বাইরে থেকে ছোঁয়া যায় না, `down` করে `up` দিলে data থাকে, database থামালে ready 503 কিন্তু live 200।
- **ফাইল:** 07, 08

### Project 3: আসল server-এ, HTTPS সহ (১ সপ্তাহ)

- **কাজ:** ছোট VPS বা EC2, নিজের domain, Caddy, শক্ত SSH, firewall, রাতের backup।
- **হয়েছে যখন:** SSL Labs-এ A, বাইরে থেকে `nmap`-এ শুধু 80 আর 443 (আর নিজের IP থেকে 22), reboot-এর পর সব নিজে ওঠে, backup থেকে নতুন database-এ restore করে দেখিয়েছেন কত মিনিট লাগে।
- **ফাইল:** 02, 03, 10

### Project 4: push করলেই deploy (১ সপ্তাহ)

- **কাজ:** GitHub Actions: lint, build, smoke test, scan, push, deploy, rollback।
- **হয়েছে যখন:** ইচ্ছা করে ভাঙা একটা version push করলে app আগের version-এই থাকে আর job লাল হয়। Action-গুলো SHA দিয়ে বাঁধা। Workflow ১০ মিনিটের কম।
- **ফাইল:** 09, 11

### Project 5: ECS Fargate, Terraform দিয়ে (২ সপ্তাহ)

- **কাজ:** VPC, ALB, ECS, RDS, Secrets Manager, OIDC role।
- **হয়েছে যখন:** খালি account থেকে `apply` দিয়ে চলা app, `destroy` দিয়ে সব শেষ, আবার `apply` দিয়ে ফেরত। GitHub-এ কোনো AWS key নেই। মাসিক খরচের হিসাব README-তে।
- **খরচ:** কাজ শেষে সেদিনই `destroy`।
- **ফাইল:** 12, 13, 14

### Project 6: চোখ লাগানো (১ সপ্তাহ)

- **কাজ:** Prometheus, Grafana, চারটা alert, k6 দিয়ে load test।
- **হয়েছে যখন:** app বন্ধ করলে ৩ মিনিটের মধ্যে ফোনে খবর আসে। Dashboard দেখে বলতে পারেন কত request-এ p95 এক সেকেন্ড ছাড়ায় আর প্রথমে কোনটা ফুরায়: CPU, memory, না database connection।
- **ফাইল:** 16

### Project 7: Kubernetes (২ সপ্তাহ)

- **কাজ:** kind cluster-এ একই app। Deployment, probe, HPA, Gateway API, Job দিয়ে migration, Argo CD।
- **হয়েছে যখন:** load চলার সময় নতুন version দিলেও একটা request-ও ব্যর্থ হয় না। Git-এ একটা লাইন বদলালে cluster নিজে বদলায়।
- **ফাইল:** 15

### Project 8: ইচ্ছা করে দুর্ঘটনা (২-৩ দিন)

- **কাজ:** Project 3 বা 5-এর উপর একজন বন্ধু গোপনে একটা জিনিস ভাঙবেন: ভুল security group, ভরা disk, ভুল password, memory limit 40 MB, মেয়াদ শেষ certificate। আপনি খুঁজে ঠিক করবেন, সময় ধরে।
- **হয়েছে যখন:** অন্তত পাঁচটার জন্য এক পাতার postmortem লিখেছেন: কী হলো, কীভাবে টের পেলেন, আসল কারণ, আর যেন না হয় তার জন্য কী বদলালেন।
- **কেন সবচেয়ে দামি:** চাকরিতে আপনার মূল্য তৈরি করা দিয়ে শুরু হয়, কিন্তু বিচার হয় ভাঙলে কী করেন তা দিয়ে।
- **ফাইল:** 16, 17

## 2. Interview প্রশ্ন

মুখে উত্তর দিন, তারপর খুলুন। ভালো উত্তরের গঠন: এক লাইনের মূল কথা, কেন, একটা নিজের উদাহরণ।

### Server আর Linux

**১. Browser-এ URL লিখে Enter চাপলে কী হয়?**

<details><summary>উত্তর</summary>

DNS নাম থেকে IP দেয়, TCP হাত মেলায়, TLS certificate যাচাই করে key ঠিক করে, HTTP request যায় reverse proxy-তে, সে app-কে দেয়, app database থেকে data এনে response বানায়, একই পথে ফেরে। তারপর browser HTML পড়ে CSS, JS, ছবির জন্য আরও request পাঠায়। এর পর বলুন কোন ধাপ ধীর হলে কীভাবে ধরবেন, সেটাই আপনাকে আলাদা করে।

</details>

**২. Load average কী? 8 মানে কি খারাপ?**

<details><summary>উত্তর</summary>

চলছে বা চলার অপেক্ষায় (disk-এর অপেক্ষা সহ) থাকা process-এর গড় সংখ্যা, 1, 5, 15 মিনিটের। 16 core-এ 8 আরামের, 2 core-এ 8 মানে লম্বা লাইন। CPU ফাঁকা অথচ load বেশি হলে disk দেখুন।

</details>

**৩. SIGTERM আর SIGKILL?**

<details><summary>উত্তর</summary>

SIGTERM অনুরোধ, process ধরে গুছিয়ে থামতে পারে। SIGKILL kernel সরাসরি মারে, ধরা যায় না। Docker, systemd, Kubernetes সবাই আগে TERM, সময় দিয়ে তারপর KILL।

</details>

**৪. Disk full, কিন্তু `du` দিয়ে বড় file পাচ্ছেন না?**

<details><summary>উত্তর</summary>

মোছা কিন্তু খোলা file (`lsof +L1`), inode শেষ (`df -i`), বা কোনো mount-এর নিচে লুকানো file।

</details>

**৫. Port 80 কে নিয়েছে?**

<details><summary>উত্তর</summary>

`sudo ss -tlnp 'sport = :80'`, বা `lsof -i :80`। Windows-এ `netstat -ano | findstr :80`, তারপর PID ধরে Task Manager।

</details>

**৬. Script-এর শুরুতে `set -euo pipefail` কেন?**

<details><summary>উত্তর</summary>

ব্যর্থ command, না-থাকা variable, আর pipe-এর মাঝের ব্যর্থতায় থামার জন্য। না দিলে ভুলের পরও এগিয়ে গিয়ে ক্ষতি বাড়ায়। সীমা: `if`-এর ভেতরে ডাকা function-এ `-e` কাজ করে না।

</details>

**৭. Zombie process কী?**

<details><summary>উত্তর</summary>

শেষ হয়ে গেছে, কিন্তু parent তার exit code এখনো নেয়নি। Memory নেয় না, শুধু PID। Container-এ PID 1 এই কাজ না করলে জমে, `--init` দিলে সমাধান।

</details>

### Network

**৮. Connection refused আর timeout?**

<details><summary>উত্তর</summary>

Refused: machine পর্যন্ত পৌঁছেছে, port-এ কেউ নেই। Timeout: উত্তরই নেই, সাধারণত firewall বা route।

</details>

**৯. 502, 503, 504?**

<details><summary>উত্তর</summary>

তিনটাই proxy দেয়। 502: app-কে পায়নি বা ভাঙা উত্তর। 503: পেছনে সুস্থ কেউ নেই বা চাপ বেশি। 504: app সময়মতো উত্তর দেয়নি।

</details>

**১০. L4 আর L7 load balancer?**

<details><summary>উত্তর</summary>

L4 শুধু IP আর port দেখে, দ্রুত, যেকোনো TCP। L7 HTTP বোঝে, path বা host ধরে ভাগ, redirect, TLS শেষ করা পারে। Web-এ ALB, অন্য protocol-এ NLB।

</details>

**১১. `10.0.0.0/20`-এ কত ঠিকানা?**

<details><summary>উত্তর</summary>

2^12 = 4096। AWS subnet-এ ৫টা বাদ দিয়ে 4091।

</details>

**১২. TLS handshake সংক্ষেপে?**

<details><summary>উত্তর</summary>

Client নাম (SNI) সহ hello পাঠায়, server certificate দেয়, client CA, নাম আর মেয়াদ যাচাই করে, দুজনে asymmetric পদ্ধতিতে একটা session key ঠিক করে, বাকি কথা সেই symmetric key-তে, কারণ সেটা দ্রুত।

</details>

### Docker

**১৩. Container আর VM-এর তফাত?**

<details><summary>উত্তর</summary>

VM-এর নিজের kernel আছে, hypervisor-এর উপর। Container host-এর kernel ভাগ করে, namespace দিয়ে আলাদা দেখে আর cgroup দিয়ে সীমায় থাকে। তাই container মিলিসেকেন্ডে চালু আর হালকা, কিন্তু দেয়াল VM-এর চেয়ে পাতলা।

</details>

**১৪. Namespace আর cgroup?**

<details><summary>উত্তর</summary>

Namespace ঠিক করে process **কী দেখবে**: নিজের PID, network, mount, hostname। Cgroup ঠিক করে **কতটা পাবে**: memory, CPU, process সংখ্যা।

</details>

**১৫. Image আর container?**

<details><summary>উত্তর</summary>

Image হলো অপরিবর্তনীয় layer আর config। Container হলো সেই image থেকে চলা process আর তার উপরে একটা লেখার layer। Class আর object-এর মতো।

</details>

**১৬. Layer cache কীভাবে কাজে লাগাবেন?**

<details><summary>উত্তর</summary>

কম বদলানো জিনিস উপরে। আগে শুধু `.csproj` আর restore, তারপর code। এক layer বদলালে নিচের সব আবার হয়।

</details>

**১৭. CMD আর ENTRYPOINT?**

<details><summary>উত্তর</summary>

ENTRYPOINT মূল program, CMD তার default argument। `docker run image X`-এ X বসে CMD-র জায়গায়। Exec form ব্যবহার করুন যাতে program নিজেই PID 1 হয় আর SIGTERM পায়।

</details>

**১৮. Multi-stage build কেন?**

<details><summary>উত্তর</summary>

Build-এর tool শেষ image-এ যায় না, তাই ছোট আর কম দুর্বলতা। গাইডের app-এ 1.36 GB থেকে 346 MB, chiseled-এ 186 MB।

</details>

**১৯. Volume আর bind mount?**

<details><summary>উত্তর</summary>

Volume Docker নিজে সামলায়, data-র জন্য। Bind mount host-এর নির্দিষ্ট path, config বা development-এর code-এর জন্য। Bind mount-এ uid না মিললে permission সমস্যা বেশি।

</details>

**২০. Container কেন সাথে সাথে বন্ধ হয়ে যায়?**

<details><summary>উত্তর</summary>

PID 1 শেষ মানে container শেষ। হয় কাজ শেষ, নয় crash, নয় program background-এ চলে গেছে। `docker logs` আর `docker inspect -f '{{.State.ExitCode}} {{.State.OOMKilled}}'` দেখুন।

</details>

**২১. Exit code 137?**

<details><summary>উত্তর</summary>

128 + 9, SIGKILL। হয় memory limit পার (`OOMKilled=true`), নয় `docker stop`-এর সময়ের মধ্যে থামেনি।

</details>

**২২. দুই container কীভাবে কথা বলে?**

<details><summary>উত্তর</summary>

একই user-defined network-এ রেখে নাম দিয়ে। Docker-এর DNS 127.0.0.11 নামকে IP বানায়। Default bridge-এ নাম কাজ করে না। `localhost` মানে নিজে।

</details>

**২৩. Docker socket mount করলে ঝুঁকি কী?**

<details><summary>উত্তর</summary>

Host-এর root পাওয়ার সমান, কারণ সেই socket দিয়ে privileged container চালানো যায়।

</details>

**২৪. Image-এ secret ঢুকে গেছে। কী করবেন?**

<details><summary>উত্তর</summary>

আগে secret বদলান, কারণ ধরে নিতে হবে ফাঁস হয়েছে। তারপর image মুছে নতুন build, এবার `--mount=type=secret` দিয়ে। পরের layer-এ `rm` করলে কাজ হয় না।

</details>

**২৫. Docker আর containerd-র সম্পর্ক?**

<details><summary>উত্তর</summary>

`docker` CLI কথা বলে `dockerd`-র সাথে, সে `containerd`-কে, সে `runc` দিয়ে container বানায়। Kubernetes সরাসরি containerd ব্যবহার করে, তাই Docker-এর image সেখানেও চলে, কারণ দুটোই OCI মানে।

</details>

### CI/CD

**২৬. Continuous Delivery আর Deployment?**

<details><summary>উত্তর</summary>

Delivery: প্রতিটা build যেকোনো সময় দেওয়ার যোগ্য, মানুষ button চাপে। Deployment: পাস করলেই নিজে production-এ।

</details>

**২৭. Rolling, blue/green, canary?**

<details><summary>উত্তর</summary>

Rolling: একটা একটা করে, সস্তা, কিছুক্ষণ দুই version। Blue/green: পুরো দ্বিতীয় set, এক ঝটকায় বদল, ফেরা দ্রুত, খরচ দ্বিগুণ। Canary: অল্প ব্যবহারকারী দিয়ে শুরু, metric ভালো হলে বাকিরা।

</details>

**২৮. Downtime ছাড়া column rename?**

<details><summary>উত্তর</summary>

Expand/contract: নতুন nullable column, দুটোতেই লেখা, পুরোনো data copy, নতুন থেকে পড়া, পরের release-এ পুরোনো column মোছা। প্রতিটা ধাপে আগের code-ও চলে।

</details>

**২৯. OIDC দিয়ে AWS-এ deploy কেন ভালো?**

<details><summary>উত্তর</summary>

কোনো স্থায়ী key নেই, token কয়েক মিনিট থেকে এক ঘণ্টার, আর নির্দিষ্ট repo ও environment-এর সাথে বাঁধা। চুরি করার মতো কিছু জমা থাকে না।

</details>

**৩০. Pipeline ৪০ মিনিট লাগে। কী করবেন?**

<details><summary>উত্তর</summary>

আগে মাপুন কোন ধাপ কত। তারপর layer cache বাইরে রাখা, স্বাধীন job একসাথে চালানো, ধীর test আলাদা করা, শুধু বদলানো অংশ build। আন্দাজে না, সবচেয়ে বড় ধাপ থেকে।

</details>

### AWS আর Terraform

**৩১. Security group আর NACL?**

<details><summary>উত্তর</summary>

Security group resource-এর গায়ে, stateful, শুধু allow। NACL subnet-এ, stateless, allow আর deny, নম্বরের ক্রমে। রোজকার কাজ security group-এ।

</details>

**৩২. Public আর private subnet-এর তফাত?**

<details><summary>উত্তর</summary>

Route table। Public-এর default route internet gateway-তে। Private-এর হয় নেই, নয় NAT-এ।

</details>

**৩৩. IAM role আর user?**

<details><summary>উত্তর</summary>

User-এর স্থায়ী credential। Role কেউ সাময়িকভাবে নেয়, STS অল্প সময়ের credential দেয়। App, EC2, ECS, CI সবার জন্য role।

</details>

**৩৪. ECS-এ execution role আর task role?**

<details><summary>উত্তর</summary>

Execution role ব্যবহার করে ECS নিজে: image টানা, secret পড়া, log লেখা। Task role ব্যবহার করে আপনার code, যেমন S3-তে লেখা। Task চালুই না হলে প্রথমটা, চলার সময় AccessDenied হলে দ্বিতীয়টা দেখুন।

</details>

**৩৫. ECS, EKS, না EC2?**

<details><summary>উত্তর</summary>

এক-দুটো app, কম budget: EC2-তে Compose। কয়েকটা service, server সামলাতে চাই না: ECS Fargate। Kubernetes-এর tool বা একাধিক cloud দরকার, আর চালানোর লোক আছে: EKS। শেষেরটার control plane-এর দামই ঘণ্টায় $0.10।

</details>

**৩৬. Terraform state কী, কেন সাবধান?**

<details><summary>উত্তর</summary>

Code-এর সাথে আসল resource-এর মিলের খাতা। হারালে Terraform জানে না কী তার। ভেতরে secret থাকতে পারে। তাই S3-তে, encryption, versioning, lock সহ, Git-এ কখনো না।

</details>

**৩৭. কেউ console থেকে হাতে কিছু বদলেছে। কী হবে?**

<details><summary>উত্তর</summary>

পরের `plan`-এ drift দেখাবে আর `apply` code-এর মতো করে ফেরাবে। বদলটা দরকারি হলে আগে code-এ আনুন। বারবার হলে console-এর লেখার অধিকার কমান।

</details>

**৩৮. AWS বিল হঠাৎ দ্বিগুণ। কোথায় দেখবেন?**

<details><summary>উত্তর</summary>

Cost Explorer-এ service, তারপর usage type ধরে। সাধারণ অপরাধী: NAT Gateway-র data, ভুলে থাকা load balancer আর RDS, CloudWatch log, খালি পড়ে থাকা EBS আর public IPv4, region-এর বাইরে data।

</details>

### Kubernetes

**৩৯. Pod কেন, সরাসরি container না?**

<details><summary>উত্তর</summary>

Pod হলো একসাথে থাকা এক বা কয়েকটা container, একই IP আর volume। Sidecar (log, proxy) পাশে রাখা যায়। Schedule হয় pod ধরে।

</details>

**৪০. Liveness আর readiness probe?**

<details><summary>উত্তর</summary>

Liveness ব্যর্থ হলে restart, readiness ব্যর্থ হলে traffic বন্ধ। Liveness-এ database check রাখলে database ধীর হওয়া মাত্র সব pod একসাথে restart হয়।

</details>

**৪১. CrashLoopBackOff কীভাবে দেখবেন?**

<details><summary>উত্তর</summary>

`kubectl logs POD --previous`, `kubectl describe pod POD`-এর শেষে events আর exit code। সাধারণ কারণ: config বা secret নেই, database পাচ্ছে না, memory limit কম, খুব কড়া liveness probe।

</details>

**৪২. Request আর limit?**

<details><summary>উত্তর</summary>

Request দেখে scheduler জায়গা দেয়, এটা নিশ্চিত ভাগ। Limit সর্বোচ্চ। Memory limit পার হলে মারা যায়, CPU limit পার হলে শুধু ধীর হয়।

</details>

**৪৩. Kubernetes Secret কি নিরাপদ?**

<details><summary>উত্তর</summary>

Default-এ শুধু base64, encryption না। etcd encryption চালু করুন, RBAC দিয়ে পড়া সীমিত করুন, আর আসল জায়গা হিসেবে External Secrets Operator দিয়ে Secrets Manager ব্যবহার করুন।

</details>

### Reliability

**৪৪. SLI, SLO, error budget?**

<details><summary>উত্তর</summary>

SLI যা মাপি (সফল request-এর ভাগ), SLO লক্ষ্য (৯৯.৯%), বাকি ০.১% হলো error budget: ৩০ দিনে প্রায় ৪৩ মিনিট। Budget থাকলে দ্রুত release, ফুরালে আগে স্থিরতা।

</details>

**৪৫. RTO আর RPO?**

<details><summary>উত্তর</summary>

RTO: কতক্ষণে ফিরতে হবে। RPO: কতটা সময়ের data হারালে চলবে। রাতে একবার backup মানে RPO প্রায় ২৪ ঘণ্টা। দুটোই ব্যবসার সিদ্ধান্ত, কারণ কমাতে টাকা লাগে।

</details>

### পরিস্থিতি

**৪৬. শুক্রবার বিকেলে deploy-এর পর error ২০%। কী করবেন?**

<details><summary>উত্তর</summary>

আগে rollback, পরে কারণ। সবাইকে জানান কী হচ্ছে। Rollback-এ না কমলে deploy কারণ না, তখন metric দেখে আর কী বদলেছে খুঁজুন। স্থির হলে log আর trace থেকে কারণ বের করুন, দোষ না খুঁজে postmortem লিখুন, আর এমন test বা alert যোগ করুন যেটা আগে ধরত।

</details>

**৪৭. App শুধু সকাল ৯টায় ধীর হয়।**

<details><summary>উত্তর</summary>

সবাই একসাথে login করে। Metric-এ দেখুন তখন কী ভরে: CPU, database connection, lock। একই সময়ে কোনো report বা backup চলে কিনা। সমাধান কারণ অনুযায়ী: cache, ভারী কাজ অন্য সময়ে, আগে থেকে copy বাড়ানো (scheduled scaling)।

</details>

**৪৮. Memory ধীরে ধীরে বাড়ে, তিন দিন পর container মরে।**

<details><summary>উত্তর</summary>

Leak, বা limit না জেনে cache বাড়া। Graph-এ সিঁড়ির মতো ওঠা দেখুন। `dotnet-counters` দিয়ে GC heap, `dotnet-gcdump` দুই সময়ে নিয়ে তুলনা। সাধারণ কারণ: static তালিকা, event handler না ছাড়া, সীমাহীন `MemoryCache`। Restart সাময়িক, সমাধান না।

</details>

**৪৯. পাঁচ জনের startup, একটা .NET API। কী infrastructure দেবেন?**

<details><summary>উত্তর</summary>

Kubernetes না। একটা server-এ Compose বা ECS Fargate, managed database, GitHub Actions, uptime check, backup। কারণ দলের সময় সবচেয়ে দামি। কখন বদলাবেন তাও বলুন: service বাড়লে, downtime-এর দাম বাড়লে।

</details>

**৫০. যা জানেন না এমন কিছু জিজ্ঞেস করলে?**

<details><summary>উত্তর</summary>

বলুন জানেন না, তারপর কীভাবে বের করতেন সেটা বলুন: কোন log, কোন docs, কোন পরীক্ষা। Operations-এর কাজ মানেই অজানা সমস্যা, তাই এই উত্তরটাই তাঁরা আসলে শুনতে চান।

</details>

## 3. শেষ self test

নোট না দেখে করতে পারলে গাইড শেষ:

- [ ] কাগজে একটা request-এর পুরো পথ আঁকুন, প্রতিটা ধাপে কী ভাঙতে পারে সহ
- [ ] খালি folder থেকে ২০ মিনিটে একটা .NET API-র Dockerfile আর compose file
- [ ] একটা container-এর ভেতর থেকে অন্যটা না পাওয়ার কারণ ৫ মিনিটে বের করা
- [ ] নতুন server-এ ১ ঘণ্টায় HTTPS সহ app
- [ ] Backup থেকে database ফেরত
- [ ] খারাপ deploy থেকে ৫ মিনিটে rollback
- [ ] VPC, subnet, route table, security group মুখে বোঝানো
- [ ] `terraform plan` পড়ে বলা কী মুছবে
- [ ] AWS-এ কী কী চলছে আর মাসে কত, আন্দাজ না করে বলা
- [ ] একজন নতুন মানুষকে ১০ মিনিটে container কী বোঝানো

## 4. Certification

সার্টিফিকেট project-এর বদলি না, কিন্তু পড়ার একটা কাঠামো দেয়, আর CV বাছাইয়ে কাজে আসে। এই ক্রমে:

| ক্রম | Exam | কেন |
|---|---|---|
| 1 | AWS Solutions Architect Associate (SAA-C03) | AWS-এর পুরো ছবি, সবচেয়ে চেনা |
| 2 | HashiCorp Terraform Associate (004) | ছোট, দ্রুত, সরাসরি কাজে লাগে |
| 3 | CKA (Certified Kubernetes Administrator) | হাতে-কলমে পরীক্ষা, দাম বেশি পায় |
| 4 | AWS DevOps Engineer Professional | ১-২ বছর কাজ করার পর |

একদম নতুন হলে আগে AWS Cloud Practitioner নেওয়া যায়, তবে developer-দের জন্য সরাসরি SAA-তে যাওয়া সাধারণত ঠিক। Exam-এর version বদলায়, বুক করার আগে official page দেখুন।

## 5. যে docs হাতে রাখবেন

| বিষয় | কোথায় |
|---|---|
| Docker | `docs.docker.com`, বিশেষ করে Dockerfile reference আর Compose file reference |
| .NET image | `github.com/dotnet/dotnet-docker` |
| AWS | `docs.aws.amazon.com/ecs`, Well-Architected Framework |
| দাম | `calculator.aws` |
| Terraform | `developer.hashicorp.com/terraform`, `registry.terraform.io` |
| Kubernetes | `kubernetes.io/docs` |
| SRE | `sre.google/books`, Google-এর বই, free |
| Linux command | `man`, `tldr.sh`, `explainshell.com` |

## 6. Glossary

| শব্দ | সহজ অর্থ |
|---|---|
| ALB | AWS-এর HTTP বোঝা load balancer |
| Artifact | build-এর ফল, যেমন image বা zip |
| AZ | একটা region-এর ভেতরে আলাদা data center |
| Autoscaling | চাপ দেখে copy বাড়ানো-কমানো |
| Base image | যে image-এর উপর নিজেরটা বানান |
| Bind mount | host-এর folder container-এ সরাসরি |
| Blue/green | দুই পুরো set রেখে traffic এক ঝটকায় বদল |
| Bridge network | এক machine-এর container-দের ভেতরের network |
| BuildKit | Docker-এর build engine |
| Canary | আগে অল্প ব্যবহারকারীকে নতুন version |
| Capability | root-এর ক্ষমতার আলাদা আলাদা টুকরো |
| cgroup | process কতটা CPU, memory পাবে তার সীমা |
| CIDR | IP range লেখার নিয়ম, `10.0.0.0/16` |
| Cluster | একসাথে কাজ করা machine-এর দল |
| Container | আলাদা করে রাখা, সীমায় বাঁধা process |
| containerd | container চালানো আর image রাখার program |
| Control plane | cluster-এর মাথা, সিদ্ধান্ত নেয় |
| CVE | জানা দুর্বলতার আন্তর্জাতিক নম্বর |
| Daemon | পেছনে চলতে থাকা program |
| Declarative | কীভাবে না, শেষে কী চাই তা লেখা |
| Digest | content-এর hash, বদলায় না |
| Drift | code আর আসল অবস্থার অমিল |
| Egress | বাইরে যাওয়া traffic |
| Error budget | লক্ষ্যের ভেতরে থেকেও যতটা ভুল চলবে |
| Fargate | server না দেখে container চালানো |
| GitOps | Git-এ যা লেখা, cluster নিজেকে তেমন রাখে |
| Graceful shutdown | হাতের কাজ শেষ করে থামা |
| Health check | সুস্থ কিনা জানার নিয়মিত প্রশ্ন |
| Hypervisor | এক machine-এ অনেক VM চালানোর স্তর |
| IaC | infrastructure code হিসেবে লেখা |
| IAM | AWS-এ কে কী পারবে |
| Idempotent | বারবার করলেও ফল এক |
| Image | app আর তার সব নির্ভরতার অপরিবর্তনীয় প্যাকেট |
| Immutable | তৈরির পর বদলায় না, নতুনটা দিয়ে বদলানো হয় |
| Ingress | ভেতরে আসা traffic |
| Kernel | OS-এর কেন্দ্র, hardware সামলায় |
| Latency | উত্তর আসতে কত সময় |
| Layer | image-এর একটা স্তর |
| Namespace | process কী দেখতে পাবে তার সীমা। Kubernetes-এ আলাদা অর্থ: নামের ভাগ |
| NAT | ভেতরের ঠিকানা বদলে বাইরে পাঠানো |
| Observability | বাইরে থেকে দেখে ভেতরের অবস্থা বোঝা |
| OCI | image আর runtime-এর সাধারণ নিয়ম |
| OIDC | এক সেবার পরিচয় দিয়ে আরেক সেবায় ঢোকা |
| OOM | memory শেষ, kernel process মারে |
| Orchestrator | অনেক container চালায়, মরলে তোলে: ECS, Kubernetes |
| overlayfs | layer একটার উপর একটা বসিয়ে এক folder দেখানো |
| p95 | ৯৫% request এই সময়ের মধ্যে শেষ |
| PID 1 | container-এর প্রথম process, এ মরলে সব শেষ |
| Pod | Kubernetes-এ চালানোর সবচেয়ে ছোট একক |
| Probe | Kubernetes-এর health check |
| Provenance | image কোথা থেকে, কীভাবে তৈরি তার প্রমাণ |
| Registry | image রাখার জায়গা |
| Reverse proxy | server-এর সামনে দাঁড়িয়ে request ভাগ করে |
| Rollback | আগের version-এ ফেরা |
| RPO, RTO | কতটা data হারানো চলে, কতক্ষণে ফিরতে হবে |
| runc | সত্যি সত্যি container তৈরি করে যে ছোট program |
| Runner | CI-এর কাজ যে machine-এ চলে |
| SBOM | image-এর উপাদানের তালিকা |
| Secret | password, key, token |
| Security group | AWS-এর stateful firewall |
| Sidecar | মূল container-এর পাশে সাহায্যকারী |
| SLO | নিজেদের ঠিক করা মানের লক্ষ্য |
| Stateless | নিজের ভেতরে কিছু জমা রাখে না |
| Task definition | ECS-এ container চালানোর নির্দেশপত্র |
| Terraform state | code আর আসল resource-এর মিলের খাতা |
| Throughput | সেকেন্ডে কত কাজ |
| Volume | container-এর বাইরে থাকা স্থায়ী data |
| VPC | AWS-এ নিজের আলাদা network |

## নিজেকে পরীক্ষা করুন

**১. Interview-তে "Docker কী" জিজ্ঞেস করলে প্রথম দুই বাক্য কী বলবেন?**

<details><summary>উত্তর</summary>

"Docker app আর তার সব নির্ভরতা একটা image-এ বাঁধে, আর সেই image যেকোনো জায়গায় একইভাবে চালায়। ভেতরে সেটা VM না, host-এর kernel-এ চলা একটা process, namespace দিয়ে আলাদা আর cgroup দিয়ে সীমায় রাখা।"

</details>

**২. Portfolio-তে একটাই project দেখাতে পারলে কোনটা?**

<details><summary>উত্তর</summary>

Project 5-এর সাথে 6: Terraform দিয়ে তৈরি, pipeline দিয়ে deploy, dashboard আর alert সহ। এতে code, cloud, automation আর চালানো, চারটাই একসাথে দেখা যায়। README-তে খরচ আর একটা দুর্ঘটনার postmortem দিন।

</details>

**৩. এই গাইড শেষ। এরপর কী?**

<details><summary>উত্তর</summary>

নিজের কাজের আসল একটা সমস্যা নিন আর সমাধান করুন। যেমন অফিসের app-এর deploy কত মিনিট লাগে মাপুন, তারপর অর্ধেক করুন। নতুন tool শেখার চেয়ে একটা জিনিস production-এ বছরখানেক চালানো বেশি শেখায়।

</details>
