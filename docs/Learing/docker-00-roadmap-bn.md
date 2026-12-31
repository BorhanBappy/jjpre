# Docker 00: রোডম্যাপ ও কীভাবে পড়বেন

এই গাইড একজন .NET developer-কে শূন্য থেকে এমন জায়গায় নেয়, যেখানে তিনি নিজে একটা app-কে container বানিয়ে, পরীক্ষা করে, AWS-এ চালিয়ে, নজরে রেখে, ভাঙলে ঠিক করতে পারেন। Docker এখানে কেন্দ্র, কিন্তু Docker একা যথেষ্ট না। তাই server, Linux আর network দিয়ে শুরু, AWS, Terraform আর Kubernetes দিয়ে শেষ।

তথ্যগুলো ডিসেম্বর ২০২৬-এর। Docker Engine 29, Compose v5, .NET 10 (LTS), Kubernetes 1.38, Terraform 1.17 ধরে লেখা।

## 1. DevOps আসলে কী

DevOps কোনো tool না, কোনো একটা পদও না। যে দল code লেখে আর যে দল server চালায়, তাদের মাঝের দেয়াল সরিয়ে দেওয়ার নাম DevOps। লক্ষ্য দুটো: পরিবর্তন তাড়াতাড়ি ব্যবহারকারীর কাছে যাবে, আর গেলে কিছু ভাঙবে না।

এই দুটো একসাথে পাওয়া যায় কেবল তখনই, যখন হাতের কাজ machine-কে দেওয়া হয়:

```text
 code --> build --> test --> image --> registry --> deploy --> observe
   ^                                                              |
   +------------------- learn, fix, improve ----------------------+
```

| ধাপ | কোন tool | কোন ফাইলে |
|---|---|---|
| code, build, test | Git, .NET SDK, Dockerfile | 06, 11 |
| image, registry | Docker, GHCR, ECR | 06, 09 |
| deploy | Compose, ECS, Kubernetes | 08, 10, 13, 15 |
| infrastructure | AWS, Terraform | 12, 14 |
| observe | Prometheus, Grafana, CloudWatch | 16 |
| সবকিছুর নিচে | server, Linux, network | 01, 02, 03 |

Docker এই চেইনের মাঝখানে বসে, কারণ image হলো সেই একক জিনিস যা laptop, test server আর production সব জায়গায় একই থাকে।

## 2. ফাইলের তালিকা

| ফাইল | বিষয় | স্তর |
|---|---|---|
| 01 | Server কীভাবে কাজ করে | ভিত্তি |
| 02 | Linux | ভিত্তি |
| 03 | Networking | ভিত্তি |
| 04 | Container ভেতরে কীভাবে কাজ করে | ভিত্তি |
| 05 | Docker দৈনন্দিন ব্যবহার | Docker |
| 06 | Image ও Dockerfile | Docker |
| 07 | Storage ও Docker network | Docker |
| 08 | Docker Compose | Docker |
| 09 | Registry ও security | Docker |
| 10 | এক server-এ production | Production |
| 11 | CI/CD, GitHub Actions | Production |
| 12 | AWS-এর ভিত্তি | Cloud |
| 13 | AWS-এ container, ECS Fargate | Cloud |
| 14 | Terraform | Cloud |
| 15 | Kubernetes | Advanced |
| 16 | Observability ও reliability | Advanced |
| 17 | Troubleshooting ও cheat sheet | হাতের কাছে রাখুন |
| 18 | পুরোনো বড় .NET app container-এ নেওয়া | Case study |
| 19 | Project, interview প্রশ্ন, glossary | যাচাই |
| 20 | nginx, শুরু থেকে production | Docker, 08-এর পরে পড়ুন |

**ক্রম:** 01 থেকে 11 পর্যন্ত ক্রমে পড়ুন, প্রতিটা আগেরটার উপর দাঁড়িয়ে। nginx-এর ফাইল 20 পড়ুন 08-এর পরে। 12, 13, 14-ও ক্রমে। 15 আর 16 এরপর যেকোনো ক্রমে। 17 পড়ার জিনিস না, আটকালে খোলার জিনিস।

**তাড়া থাকলে:** 01, 04, 05, 06, 08, 10, 11, 13। বাকিগুলো দরকার হলে।

## 3. একটাই app, শুরু থেকে শেষ

পুরো গাইডে একটা ছোট app বারবার আসবে, নাম `tasks-api`। .NET 10-এর minimal API, সাথে PostgreSQL, Redis আর একটা reverse proxy।

```text
            +---------+      +-----------+      +------------+
 browser -->|  proxy  |----->| tasks-api |----->| PostgreSQL |
            | (nginx/ |      | (.NET 10) |      +------------+
            |  Caddy) |      |           |----->| Redis      |
            +---------+      +-----------+      +------------+
```

একই app প্রথমে laptop-এ চলবে (ফাইল 06, 08), তারপর এক server-এ (10), তারপর নিজে নিজে deploy হবে (11), তারপর AWS-এ (13, 14), তারপর Kubernetes-এর manifest পাবে (15)। App একই, শুধু চারপাশ বদলায়। তাই প্রতিবার নতুন জিনিসটাই চোখে পড়বে।

SQL Server না নিয়ে PostgreSQL নেওয়ার কারণ: SQL Server container-এর কমপক্ষে 2 GB RAM লাগে, PostgreSQL কয়েক দশ MB-তে চলে। নিয়মগুলো দুটোতেই এক।

## 4. যা install করবেন

| কী | কেন | কখন |
|---|---|---|
| Windows Terminal, Git, VS Code | রোজকার কাজ | এখনই |
| WSL2 + Ubuntu | Linux শেখার জায়গা | ফাইল 02 |
| Docker Desktop | Docker, Compose, Buildx একসাথে | ফাইল 05 |
| .NET 10 SDK | sample app | ফাইল 06 |
| GitHub account | registry আর CI/CD | ফাইল 09, 11 |
| AWS account + AWS CLI v2 | cloud | ফাইল 12 |
| Terraform | infrastructure as code | ফাইল 14 |
| kubectl, kind | Kubernetes | ফাইল 15 |

```powershell
wsl --install -d Ubuntu
winget install Docker.DockerDesktop
winget install Microsoft.DotNet.SDK.10
winget install Amazon.AWSCLI
winget install Hashicorp.Terraform
```

8 GB RAM-এ চলবে, 16 GB হলে আরাম। Docker Desktop সর্বোচ্চ কত RAM নেবে সেটা বেঁধে দেওয়া যায়, নিয়মটা ফাইল 04-এ।

Docker Desktop ব্যক্তিগত ব্যবহার, শিক্ষা আর ছোট প্রতিষ্ঠানের জন্য free। 250-এর বেশি কর্মী বা বছরে 10 মিলিয়ন ডলারের বেশি আয়ের প্রতিষ্ঠানে paid subscription লাগে। Linux server-এর Docker Engine সবার জন্য open source।

## 5. ১২ সপ্তাহের পরিকল্পনা

দিনে দেড় থেকে দুই ঘণ্টা ধরে। সময় কম হলে সপ্তাহ বাড়ান, ক্রম বদলাবেন না।

| সপ্তাহ | পড়ুন | শেষে হাতে যা থাকবে |
|---|---|---|
| 1 | 01, 02-এর প্রথম অর্ধেক | WSL2 Ubuntu-তে স্বচ্ছন্দ চলাফেরা, একটা request-এর পুরো পথ কাগজে আঁকা |
| 2 | 02-এর বাকি, 03 | একটা bash script, `curl -v` আর `ss` পড়তে পারা |
| 3 | 04, 05 | হাতে চালানো nginx, PostgreSQL, Redis container |
| 4 | 06 | নিজের Dockerfile, ছোট image, layer cache কাজ করছে |
| 5 | 07, 08, 20 | `docker compose up` দিয়ে পুরো stack, নিজের লেখা nginx config |
| 6 | 09, 10 | একটা আসল server-এ HTTPS সহ app |
| 7 | 11 | push করলেই test, build, scan, deploy |
| 8 | 12 | নিরাপদ AWS account, নিজের VPC |
| 9 | 13 | ECS Fargate-এ চলা app, তারপর সব মুছে ফেলা |
| 10 | 14 | একই stack Terraform দিয়ে, `destroy` করে আবার `apply` |
| 11 | 15 | kind cluster-এ app, rolling update আর rollback |
| 12 | 16, 18, 19 | dashboard, alert, একটা restore drill, interview প্রশ্ন |

## 6. পড়ার নিয়ম

1. **Command নিজে লিখুন।** Copy-paste করলে হাত শেখে না। বড় file copy করতে পারেন, command না।
2. **ইচ্ছা করে ভাঙুন।** Database বন্ধ করে দিন, ভুল port দিন, memory 32 MB করে দিন। তারপর logs দেখে কারণ বের করুন। Production-এ আপনার দাম ঠিক এই দক্ষতায়।
3. **প্রতি ফাইলের শেষের প্রশ্ন না দেখে উত্তর দিন।** আটকে গেলে ওই section-এ ফিরে যান।
4. **AWS-এ কাজ শেষে মুছে ফেলুন।** ভুলে চালু রাখা load balancer আর database-ই বিলের সবচেয়ে সাধারণ কারণ। আগে budget alert, তারপর resource (ফাইল 12)।
5. **নোট রাখুন।** কোন error, কী কারণ, কী দিয়ে ঠিক হলো। এক বছর পর এটাই আপনার নিজের playbook।

## 7. যা নিয়ে ভুল ধারণা হয়

- **"Docker জানলেই DevOps।"** Docker packaging-এর সমাধান। Deploy, network, security, monitoring আলাদা দক্ষতা।
- **"Kubernetes ছাড়া production হয় না।"** ছোট আর মাঝারি বেশির ভাগ app-এর জন্য এক-দুইটা server আর Compose, বা ECS Fargate যথেষ্ট। Kubernetes-এর নিজের খরচ আর জটিলতা আছে।
- **"Container মানে ছোট VM।"** না। Container একটা আলাদা করে রাখা process। পুরো ব্যাখ্যা ফাইল 04-এ।
- **"Container-এ দিলেই secure।"** Default setting-এ অনেক দরজা খোলা থাকে। ফাইল 09।
- **"Cloud মানেই সস্তা।"** Cloud-এ যা চালু রাখবেন তার দাম দেবেন, ব্যবহার করুন বা না করুন।

## 8. কোনটা চালিয়ে দেখা, কোনটা না

- **চালানো হয়েছে:** `tasks-api`-এর code, Dockerfile, Compose stack, nginx আর `deploy.sh` দিয়ে প্রথম deploy। Image-এর মাপ, build-এর সময় আর output সেখান থেকে নেওয়া।
- **শুধু syntax যাচাই:** ফাইল 14-র মূল Terraform code, GitHub Actions workflow, Prometheus-এর config।
- **চালানো হয়নি:** AWS account আর Kubernetes cluster-এ কিছু, `backup.sh`, rollback-এর পথ, ফাইল 14-র `https.tf`, ফাইল 20-এর config।

তাই শেষ দলের কোনো কিছু আসল কাজে নেওয়ার আগে নিজে পরীক্ষার পরিবেশে একবার চালান। Error পেলে ফাইল 17 খুলুন।
