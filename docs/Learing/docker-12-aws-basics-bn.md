# Docker 12: AWS-এর ভিত্তি

এই ফাইল শেষে আপনি একটা AWS account নিরাপদে চালু করতে পারবেন, IAM policy আর trust policy পড়ে বুঝতে পারবেন কে কী করতে পারে, VPC-র ছবি এঁকে বলতে পারবেন একটা request কোন পথে database পর্যন্ত যায়, আর মাস শেষে বিল কোথা থেকে এল সেটা ধরতে পারবেন। Container চালানোর অংশ ফাইল 13-এ, আর সবকিছু code দিয়ে বানানোর অংশ ফাইল 14-এ।

সব command WSL Ubuntu-র bash-এ লেখা। Git Bash-এ `/ecs/tasks-api`-এর মতো argument Windows path-এ বদলে যায়, তাই ওখানে অদ্ভুত error পাবেন। Region ধরা হয়েছে Mumbai, মানে `ap-south-1`।

## 1. AWS কী, আর আপনার চেনা জিনিসের সাথে মিল

AWS অন্যের data center-এর server, disk, network আর তার ওপরের তৈরি software ভাড়া দেয়। প্রতিটা কাজ একটা API call। Console-এ button চাপা, CLI-তে command দেওয়া আর Terraform চালানো, তিনটাই শেষে একই API ডাকে। এটা মাথায় থাকলে বাকি সব সহজ: "কে, কোন API, কোন জিনিসের ওপর ডাকছে" প্রশ্নটাই IAM, আর "API ডাকলে কী তৈরি হলো" প্রশ্নটাই বিল।

| নিজের server-এ যা চেনেন | AWS-এ নাম | পার্থক্যটা কোথায় |
|---|---|---|
| Hyper-V বা VMware-এর VM | EC2 | মিনিটে তৈরি, সেকেন্ড হিসেবে ভাড়া |
| Router, VLAN, subnet | VPC | পুরোটা software, হাতে cable নেই |
| Windows Firewall rule | Security Group | Rule-এ IP-র বদলে অন্য group-এর নাম দেওয়া যায় |
| SQL Server-এর আলাদা machine | RDS | OS-এ ঢুকতে পারবেন না, backup আর patch AWS করে |
| File share (SMB, NFS) | FSx, EFS | Size আগে থেকে ঠিক করতে হয় না (EFS) |
| `wwwroot/uploads` folder | S3 | File system না, HTTP দিয়ে object রাখা আর পড়া |
| IIS ARR, nginx, F5 | ALB, NLB | নিজে patch করতে হয় না |
| DNS Manager | Route 53 | Health check দেখে উত্তর বদলাতে পারে |
| win-acme, certificate store | ACM | Certificate নিজে নিজে renew হয় |
| Active Directory user আর service account | IAM, IAM Identity Center | Service account-এর password নেই, আছে role |
| Event Viewer, log folder | CloudWatch Logs | Server মরে গেলেও log থাকে |
| Task Scheduler, SQL Agent job | EventBridge Scheduler | আলাদা server লাগে না |
| MSMQ, RabbitMQ | SQS | Queue-এর server চালাতে হয় না |
| `appsettings.json`-এর password | Secrets Manager, Parameter Store | কে কখন পড়ল তার হিসাব থাকে |
| Docker Hub-এর private repo | ECR | Login চলে IAM দিয়ে |

## 2. Region, Availability Zone আর edge

**Region** হলো পৃথিবীর একটা এলাকা, যেমন Mumbai (`ap-south-1`) বা Singapore (`ap-southeast-1`)। বেশির ভাগ service region-ভিত্তিক: Mumbai-তে বানানো VPC Singapore-এ দেখা যায় না। "আমার server কোথায় গেল" ভয়ের কারণ প্রায়ই console-এর ওপরে ভুল region বেছে থাকা।

**Availability Zone (AZ)** হলো একই region-এর ভেতরে আলাদা এক বা একাধিক data center, আলাদা বিদ্যুৎ আর network সহ। Mumbai-তে আছে `ap-south-1a`, `1b`, `1c`। একটা AZ বন্ধ হওয়া বিরল, কিন্তু হয়। তাই production-এ সবকিছু অন্তত দুই AZ-তে ছড়ানো থাকে।

**Edge location** হলো CloudFront-এর ছোট ছোট জায়গা, যেগুলো ব্যবহারকারীর কাছে static file রেখে দেয়।

```text
AWS
 +-- Region ap-south-1 (Mumbai)
 |    +-- AZ ap-south-1a   [ subnet A ]  EC2, ECS task, EBS volume
 |    +-- AZ ap-south-1b   [ subnet B ]  EC2, ECS task, EBS volume
 |    +-- regional: VPC, S3 bucket, ECR, ALB, RDS endpoint
 +-- Region ap-southeast-1 (Singapore)
 +-- Global: IAM, Route 53, CloudFront
```

Region বাছার সময় চারটা জিনিস দেখুন:

1. **Latency**: বাংলাদেশের ব্যবহারকারীর জন্য Mumbai সাধারণত সবচেয়ে কাছের। নিশ্চিত হতে নিজের network থেকে মেপে নিন।
2. **আইন আর চুক্তি**: ডেটা দেশের বাইরে রাখা যাবে কিনা সেটা আগে জানুন। AWS-এর বাংলাদেশে কোনো region নেই।
3. **দাম**: একই service-এর দাম region-ভেদে বদলায়।
4. **Service আছে কিনা**: নতুন service সব region-এ একসাথে আসে না।

## 3. নতুন account: প্রথম দিনের কাজ

### Free plan-এর হিসাব

15 জুলাই 2025-এর পরে খোলা account-এ পুরোনো "12 মাস free" নিয়ম নেই। এখন খোলার সময় $100 credit পাবেন, আর কয়েকটা কাজ শেষ করে আরও সর্বোচ্চ $100। Account খোলার সময় দুটো plan-এর একটা বাছতে হয়:

| | Free plan | Paid plan |
|---|---|---|
| Credit | একই | একই |
| টাকা কাটবে? | না | Credit শেষ হলে কাটবে |
| মেয়াদ | 6 মাস বা credit শেষ, যেটা আগে | মেয়াদ নেই |
| মেয়াদ শেষে | Account বন্ধ, upgrade না করলে 90 দিন পরে ডেটা মুছে যায় | কিছু বদলায় না |
| সব service | কিছু বাদ | সব |

শেখার জন্য free plan ভালো, কারণ ভুলে বড় বিল আসা অসম্ভব। একটা ফাঁদ আছে: AWS Organizations চালু করলে free plan নিজে নিজে paid plan হয়ে যায়।

### প্রথম ঘণ্টার checklist

1. **Root user-এ MFA দিন।** Root user মানে যে email দিয়ে account খুলেছেন। এর ক্ষমতা কোনো policy দিয়ে কমানো যায় না। MFA মানে password-এর পরে phone app বা security key-র দ্বিতীয় প্রমাণ।
2. **Root-এর access key বানাবেন না।** থাকলে মুছুন। Access key মানে মেয়াদহীন username আর password-এর জোড়া। GitHub-এ ভুলে push হওয়া key কয়েক মিনিটে bot খুঁজে পায় আর আপনার account-এ crypto miner চালায়।
3. **দৈনিক কাজের জন্য আলাদা identity বানান** (নিচে)। Root শুধু account বন্ধ করা, plan বদলানোর মতো হাতে গোনা কাজের জন্য।
4. **Budget alert বসান** (নিচে)।
5. **Account-এর contact email সচল রাখুন।** AWS abuse বা billing নোটিশ ওখানেই পাঠায়।
6. **কোন region ব্যবহার করবেন ঠিক করুন**, আর সেটার বাইরে কিছু বানাবেন না। Attacker-রা প্রায়ই আপনার না দেখা region-এ জিনিস চালায়।

### মানুষের জন্য identity: IAM user না Identity Center

- **IAM Identity Center**: এক login দিয়ে অনেক account, সব credential অস্থায়ী। একাধিক মানুষ বা একাধিক account থাকলে এটাই সঠিক পথ। এর পূর্ণ সংস্করণের জন্য AWS Organizations লাগে, তাই free plan-এ চালু করলে plan বদলে paid হয়ে যাবে।
- **IAM user + MFA**: একজনের শেখার account-এ যথেষ্ট, যদি **access key না বানান**। CLI-এর জন্য `aws login` আছে, যেটা browser-এর login থেকে অস্থায়ী credential নেয়।

শেখার জন্য: IAM console-এ একটা user বানান (যেমন `admin`), console access দিন, `AdministratorAccess` policy দিন, MFA বসান, root থেকে sign out করে এই user দিয়ে ঢুকুন।

### ল্যাব: budget alert

Budget টাকা কাটা থামায় না, শুধু খবর দেয়। তবু এটাই সবচেয়ে সস্তা নিরাপত্তা। Section 4-এর CLI বসানোর পরে এটা চালান, অথবা console-এর Billing and Cost Management থেকে করুন।

```bash
cat > budget.json <<'E'
{
  "BudgetName": "monthly-10-usd",
  "BudgetLimit": { "Amount": "10", "Unit": "USD" },
  "TimeUnit": "MONTHLY",
  "BudgetType": "COST"
}
E

cat > notify.json <<'E'
[
  {
    "Notification": {
      "NotificationType": "FORECASTED",
      "ComparisonOperator": "GREATER_THAN",
      "Threshold": 80,
      "ThresholdType": "PERCENTAGE"
    },
    "Subscribers": [{ "SubscriptionType": "EMAIL", "Address": "you@example.com" }]
  }
]
E

aws budgets create-budget \
  --account-id "$(aws sts get-caller-identity --query Account --output text)" \
  --budget file://budget.json \
  --notifications-with-subscribers file://notify.json
```

`FORECASTED` মানে মাস শেষে খরচ সীমার 80% ছাড়াবে বলে মনে হলেই email। `ACTUAL` দিলে খরচ হয়ে যাওয়ার পরে জানবেন। দুটো রাখাই ভালো। Billing-এর তথ্য কয়েক ঘণ্টা দেরিতে আসে, তাই এটা real-time পাহারাদার না।

## 4. AWS CLI v2

```bash
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o awscliv2.zip
sudo apt install -y unzip
unzip -q awscliv2.zip
sudo ./aws/install
aws --version
```

Version 2.32.0 বা তার বেশি হতে হবে, কারণ `aws login` তার আগে নেই।

```bash
aws configure set region ap-south-1
aws configure set output json
aws login
aws sts get-caller-identity
```

`aws login` browser খুলে আপনার console-এর login ব্যবহার করে। Credential নিজে নিজে 15 মিনিট পরপর বদলায়, আর `aws logout` দিলে মুছে যায়। IAM user-এর administrator না হলে তাকে `SignInLocalDevelopmentAccess` managed policy দিতে হবে।

শেষ command-টা সবচেয়ে কাজের। এটা বলে আপনি এই মুহূর্তে কে:

```json
{
    "UserId": "AIDAEXAMPLEID",
    "Account": "123456789012",
    "Arn": "arn:aws:iam::123456789012:user/admin"
}
```

কোনো permission error এলে প্রথমে এটা চালান। অর্ধেক সময় দেখা যায় আপনি অন্য account বা অন্য role-এ আছেন।

**ARN** হলো AWS-এর প্রতিটা জিনিসের পুরো ঠিকানা: `arn:aws:SERVICE:REGION:ACCOUNT:RESOURCE`। IAM global বলে তার region ঘর খালি।

কাজের কয়েকটা অভ্যাস:

```bash
# Pick only the fields you need. --query uses JMESPath and runs on your machine.
aws ec2 describe-instances \
  --query 'Reservations[].Instances[].{id:InstanceId,type:InstanceType,state:State.Name}' \
  --output table

# Work with several accounts.
aws configure list-profiles
AWS_PROFILE=staging aws sts get-caller-identity

# Some tools do not understand "aws login" yet. Give them the temporary keys as variables.
eval "$(aws configure export-credentials --format env)"
```

CLI credential খোঁজে এই ক্রমে: command-এর option, environment variable, `~/.aws` folder-এর profile, তারপর container বা EC2-র role। তাই ভুলে থেকে যাওয়া `AWS_ACCESS_KEY_ID` variable আপনার নতুন login-কে ঢেকে দেয়।

## 5. IAM: কে কী করতে পারে

IAM-এর চারটা জিনিস:

| জিনিস | মানে | উদাহরণ |
|---|---|---|
| User | একজন মানুষের স্থায়ী identity | `admin` |
| Group | অনেক user-এর একসাথে policy পাওয়ার ঝুড়ি | `developers` |
| Role | স্থায়ী password ছাড়া identity, অল্প সময়ের জন্য কেউ "পরে" নেয় | ECS task, GitHub Actions |
| Policy | JSON দলিল: কোন কাজ, কোন জিনিসে, অনুমতি না নিষেধ | "এই bucket পড়তে পারবে" |

Role-কে ভাবুন গেটে রাখা ইউনিফর্মের মতো। যার পরার অনুমতি আছে সে কিছুক্ষণের জন্য পরে, তারপর ফেরত দেয়। Program-এর জন্য সবসময় role, কখনো user না।

### Policy পড়া

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ReadUploads",
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::my-app-uploads/*"
    },
    {
      "Sid": "ListBucket",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::my-app-uploads"
    }
  ]
}
```

- `Version` policy ভাষার version, তারিখ না। সবসময় `2012-10-17` লিখুন।
- `Action` হলো API-র নাম: `service:ApiName`।
- `Resource` হলো কোন জিনিস। খেয়াল করুন, bucket-এর ভেতরের object-এর ARN-এ `/*` আছে, bucket-এর নিজের ARN-এ নেই। এই দুটো গুলিয়ে ফেলা S3-র সবচেয়ে সাধারণ `AccessDenied`।
- `Condition` দিয়ে শর্ত জোড়া যায়, যেমন শুধু নির্দিষ্ট IP থেকে, বা শুধু MFA থাকলে।

Policy দুই জায়গায় বসে:

- **Identity-based**: user, group বা role-এর গায়ে। "এ কী করতে পারে।"
- **Resource-based**: জিনিসের গায়ে, যেমন S3 bucket policy, SQS queue policy, KMS key policy। "আমাকে কে ছুঁতে পারে।" এখানে `Principal` ঘর থাকে।

### সিদ্ধান্ত কীভাবে হয়

```text
request
  |
  v
any explicit Deny in any policy? ---- yes ---> DENY
  | no
  v
organization policy (SCP) allows? --- no ----> DENY
  | yes (or no organization)
  v
identity or resource policy allows? - no ----> DENY  (implicit deny)
  | yes
  v
permission boundary / session policy allows? - no --> DENY
  | yes (or none set)
  v
ALLOW
```

মনে রাখার তিনটা লাইন:

1. কেউ কিছু না বললে উত্তর "না"।
2. কোথাও একটা `Deny` থাকলে সব `Allow` হারে।
3. একই account-এ identity policy বা resource policy, যেকোনো একটার `Allow` যথেষ্ট। অন্য account থেকে এলে দুই দিকেরই `Allow` লাগে। KMS key আর role-এর trust policy এই নিয়মের ব্যতিক্রম: ওগুলোর নিজের policy-তে অনুমতি থাকতেই হয়।

### Role, trust policy আর STS

Role-এ দুটো আলাদা policy থাকে, আর দুটো আলাদা প্রশ্নের উত্তর দেয়:

| Policy | প্রশ্ন |
|---|---|
| Trust policy | এই role কে নিতে পারে? |
| Permission policy | নেওয়ার পরে কী করতে পারে? |

ECS task-এর role-এর trust policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": { "Service": "ecs-tasks.amazonaws.com" },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

Role নেওয়ার কাজটা করে **STS (Security Token Service)**। এর `AssumeRole` API তিনটা জিনিস ফেরত দেয়: access key, secret key, আর session token, যেগুলোর মেয়াদ কয়েক মিনিট থেকে কয়েক ঘণ্টা। চুরি হলেও একটু পরে অকেজো।

```text
ECS task            STS                          S3
   |  who am I? role "tasks-task"                 |
   |--------------->| trust policy ok?            |
   |<---------------| temporary keys (hours)      |
   |  GetObject signed with temporary keys        |
   |--------------------------------------------->| permission policy ok?
```

আপনার code-এ কিছু লিখতে হয় না। AWS SDK নিজেই container বা EC2-র role খুঁজে নেয় আর মেয়াদ শেষের আগে credential বদলায়। তাই `appsettings.json`-এ AWS key থাকা মানেই কোথাও ভুল হয়েছে।

আরেকটা শব্দ বারবার আসবে: **`iam:PassRole`**। কোনো service-কে একটা role ধরিয়ে দিতে এই permission লাগে। কারণ না থাকলে, যে শুধু ECS task চালাতে পারে সে একটা admin role লাগানো task চালিয়ে নিজেই admin হয়ে যেত। তাই CI-এর role-এ `PassRole` দিলে নির্দিষ্ট role-এর ARN লিখে দিন, `*` না।

### ল্যাব: নিজের policy নিজে পরীক্ষা

Bucket ছাড়াই IAM-এর উত্তর দেখা যায়:

```bash
cat > read-only-one-bucket.json <<'E'
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::demo-uploads/*" }
  ]
}
E

aws iam simulate-custom-policy \
  --policy-input-list file://read-only-one-bucket.json \
  --action-names s3:GetObject s3:DeleteObject \
  --resource-arns arn:aws:s3:::demo-uploads/a.png \
  --query 'EvaluationResults[].{action:EvalActionName,decision:EvalDecision}' \
  --output table
```

`s3:GetObject`-এর পাশে `allowed` আর `s3:DeleteObject`-এর পাশে `implicitDeny` দেখবেন। এবার policy-তে `"Effect": "Deny"` দিয়ে `s3:*`-এর একটা statement যোগ করে আবার চালান। দুটোই `explicitDeny` হবে।

### যা ভুল হয়

- `AccessDenied` message-টা পুরো পড়ুন। ওখানে কে (`User: arn:...`), কোন action, কোন resource, আর প্রায়ই কোন ধরনের policy আটকাল সেটাও লেখা থাকে।
- নতুন role বা policy সাথে সাথে সব জায়গায় পৌঁছায় না। Script-এ role বানিয়েই ব্যবহার করলে প্রথমবার fail করতে পারে, 10-20 সেকেন্ড পরে আবার চেষ্টা করলে চলে।
- "আপাতত `*` দিয়ে রাখি" আর ফেরত আসে না। IAM Access Analyzer CloudTrail দেখে আসলে ব্যবহার হওয়া action দিয়ে policy বানিয়ে দিতে পারে।

## 6. VPC: নিজের network

**VPC (Virtual Private Cloud)** হলো AWS-এর ভেতরে আপনার আলাদা network। IP range আর subnet-এর হিসাব ফাইল 03-এ আছে, এখানে তার AWS রূপ।

```text
Internet
   |
[Internet Gateway]
   |
VPC 10.0.0.0/16
+-------------------------------------------------------------------+
| AZ a                             | AZ b                           |
| +------------------------------+ | +----------------------------+ |
| | public subnet 10.0.0.0/24    | | | public subnet 10.0.1.0/24  | |
| | route 0.0.0.0/0 -> IGW       | | | route 0.0.0.0/0 -> IGW     | |
| | ALB node, NAT Gateway        | | | ALB node, NAT Gateway      | |
| +------------------------------+ | +----------------------------+ |
| +------------------------------+ | +----------------------------+ |
| | private subnet 10.0.10.0/24  | | | private subnet 10.0.11.0/24| |
| | route 0.0.0.0/0 -> NAT       | | | route 0.0.0.0/0 -> NAT     | |
| | app containers, RDS primary  | | | app containers, RDS standby| |
| +------------------------------+ | +----------------------------+ |
+-------------------------------------------------------------------+
```

### Subnet আর route table

Subnet একটা AZ-তে থাকে। **Public আর private subnet আলাদা কোনো জিনিস না।** পার্থক্য শুধু route table-এ: যে subnet-এর route table-এ `0.0.0.0/0` গেছে Internet Gateway-তে, সেটা public। Console-এ কোথাও "public subnet" নামের switch পাবেন না।

প্রতিটা subnet-এর 5টা IP AWS রেখে দেয় (প্রথম চারটা আর শেষটা)। তাই `/28`-এ 16টার মধ্যে 11টা পাবেন। ECS Fargate-এ প্রতিটা task একটা করে IP খায়, তাই ছোট subnet হঠাৎ ভরে যায়। `/24` দিয়ে শুরু করুন।

### Internet-এ যাওয়ার পথ

| পথ | কে ব্যবহার করে | দিক | খরচ |
|---|---|---|---|
| Internet Gateway (IGW) | Public IP আছে এমন জিনিস | দুই দিকে | Gateway free, public IPv4-র ভাড়া আছে |
| NAT Gateway | Private subnet-এর জিনিস | শুধু ভেতর থেকে বাইরে | ঘণ্টায় + প্রতি GB, এবং বেশ |
| VPC endpoint | AWS service-এ যেতে, internet ছাড়া | শুধু AWS service | নিচে |

IGW থাকা যথেষ্ট না। বাইরে থেকে পৌঁছাতে চারটাই লাগে: subnet-এর route IGW-তে, জিনিসটার public IP, security group-এর অনুমতি, আর NACL-এর অনুমতি।

NAT Gateway একটা AZ-তে থাকে। প্রতি AZ-তে একটা করে রাখলে নিরাপদ, কিন্তু খরচ দ্বিগুণ বা তিনগুণ। শেখার সময় NAT বানাবেন না। ফাইল 14-এর stack এই জন্যই task-কে public subnet-এ রাখে আর security group দিয়ে দরজা বন্ধ রাখে।

### VPC endpoint

Private subnet-এর container S3 বা ECR-এ যেতে চাইলে NAT দিয়ে বাইরে ঘুরে আসার দরকার নেই:

- **Gateway endpoint**: শুধু S3 আর DynamoDB-র জন্য, **বিনা খরচে**। Route table-এ একটা লাইন যোগ হয়। Private subnet থাকলে এটা সবসময় বসান, কারণ ECR image-এর layer আসলে S3 থেকে নামে।
- **Interface endpoint**: বাকি service-এর জন্য (ECR API, CloudWatch Logs, Secrets Manager)। Subnet-এ একটা private IP বসে। Mumbai-তে প্রতি endpoint প্রতি AZ-তে $0.013/ঘণ্টা, সাথে ডেটার খরচ।

### Security group আর NACL

| | Security group | Network ACL |
|---|---|---|
| কোথায় বসে | প্রতিটা network interface-এ (EC2, task, RDS, ALB) | Subnet-এ |
| Stateful? | হ্যাঁ, উত্তর নিজে নিজে ফেরে | না, ফেরার পথও খুলতে হয় (port 1024-65535) |
| Rule | শুধু allow | Allow আর deny |
| ক্রম | নেই, সব rule একসাথে দেখা হয় | নম্বর অনুযায়ী, প্রথম মিলটাই শেষ কথা |
| উৎস হিসেবে | CIDR বা **অন্য security group** | শুধু CIDR |
| কখন ছোঁবেন | সবসময় | প্রায় কখনো না, নির্দিষ্ট IP block করতে |

Security group-এর আসল শক্তি অন্য group-কে উৎস দেওয়া। "Database শুধু API group থেকে 5432 নেবে" লিখলে API-র container 2টা থেকে 20টা হলেও, IP বদলালেও rule বদলাতে হয় না:

```text
internet --443--> [sg-alb] --8080--> [sg-api] --5432--> [sg-db]
                  from 0.0.0.0/0     from sg-alb        from sg-api
```

### ল্যাব: default VPC পড়া

প্রতিটা region-এ AWS একটা default VPC দিয়ে রাখে, যার সব subnet public। এখান থেকেই ওপরের কথাগুলো মিলিয়ে দেখুন:

```bash
VPC=$(aws ec2 describe-vpcs --filters Name=is-default,Values=true \
  --query 'Vpcs[0].VpcId' --output text)

aws ec2 describe-subnets --filters Name=vpc-id,Values=$VPC \
  --query 'Subnets[].{az:AvailabilityZone,cidr:CidrBlock,free:AvailableIpAddressCount,autoPublicIp:MapPublicIpOnLaunch}' \
  --output table

aws ec2 describe-route-tables --filters Name=vpc-id,Values=$VPC \
  --query 'RouteTables[].Routes[].{to:DestinationCidrBlock,via:GatewayId}' \
  --output table
```

তিনটা AZ-তে তিনটা `/20` subnet দেখবেন। `free` ঘরে 4091 থাকবে, কারণ 4096 থেকে 5টা কাটা। Route table-এ দুটো লাইন: VPC-র নিজের CIDR যাচ্ছে `local`-এ, আর `0.0.0.0/0` যাচ্ছে `igw-...`-তে। দ্বিতীয় লাইনটা মুছলেই ওটা private subnet হয়ে যেত।

### Connection হচ্ছে না, কোথায় দেখবেন

**Timeout** মানে packet হারিয়ে গেছে, প্রায় সবসময় network। **Connection refused** মানে packet পৌঁছেছে কিন্তু ওই port-এ কেউ শুনছে না, মানে app-এর সমস্যা।

Timeout হলে এই ক্রমে দেখুন:

1. গন্তব্যের security group-এর inbound rule: ঠিক port, ঠিক উৎস?
2. উৎসের security group-এর outbound rule (CLI বা console-এ বানালে সব খোলা থাকে, Terraform বানালে থাকে না)।
3. উৎস subnet-এর route table: গন্তব্যে যাওয়ার লাইন আছে?
4. Public IP আছে কিনা, internet-এ গেলে।
5. NACL, যদি কেউ বদলে থাকে।
6. তবু না পেলে VPC **Reachability Analyzer** চালান। এটা config পড়ে বলে দেয় কোন জিনিসে পথ আটকাচ্ছে। প্রতি বিশ্লেষণে সামান্য খরচ আছে।

দুটো VPC জোড়া দেওয়ার দরকার হলে VPC peering (দুটোর মধ্যে) বা Transit Gateway (অনেকের মধ্যে), আর অফিসের network জুড়তে Site-to-Site VPN। এগুলোর শর্ত একটাই: IP range মিলে গেলে চলবে না। তাই সব VPC-তে `10.0.0.0/16` বসানোর আগে একবার ভাবুন।

## 7. EC2: ভাড়ার server

EC2 instance মানে একটা VM। Container চালাতে EC2 না-ও লাগতে পারে (Fargate), কিন্তু ধারণাগুলো সব জায়গায় ফিরে আসে।

**Instance type-এর নাম পড়া**: `t4g.small` মানে `t` family (burstable), `4` generation, `g` = Graviton মানে ARM CPU, `small` = 2 vCPU, 2 GB RAM।

| Family | কিসের জন্য |
|---|---|
| `t` | কম গড় চাপ, মাঝে মাঝে লাফ। শেখা, ছোট site |
| `m` | সাধারণ কাজ, CPU:RAM = 1:4 |
| `c` | CPU ভারী, 1:2 |
| `r` | RAM ভারী, 1:8। Database, cache |

`t` family CPU credit জমায় আর খরচ করে। `t3` আর `t4g` ডিফল্টে "unlimited" mode-এ চলে: credit শেষ হলে ধীর হয় না, বরং **বাড়তি টাকা কাটে**। সারাদিন CPU বেশি থাকলে `m` বা `c` নিন।

**AMI**: যে image থেকে server জন্মায়। Region-ভিত্তিক, আর সবসময় নতুন version আসে, তাই ID হাতে লিখে রাখবেন না। AWS সবচেয়ে নতুন ID-টা একটা public parameter-এ রাখে (ফাইল 13-এর ল্যাবে ব্যবহার করব)।

**User data**: প্রথম boot-এ root হিসেবে চলা script। Docker বসানোর মতো কাজ এখানে দেন। Log থাকে `/var/log/cloud-init-output.log`-এ, script কাজ না করলে আগে ওটা পড়ুন।

**Instance role আর IMDS**: Instance-এ role লাগালে তার credential পাওয়া যায় `169.254.169.254` ঠিকানায়, যার নাম Instance Metadata Service। আপনার app-এ যদি এমন ফাঁক থাকে যে ব্যবহারকারীর দেওয়া URL server fetch করে (SSRF), attacker এই ঠিকানা চাইয়ে credential চুরি করতে পারে। IMDSv2 একটা token চায় বলে এটা কঠিন হয়। সবসময় `HttpTokens=required` দিন।

**Stop আর terminate**: Stop করলে compute-এর ভাড়া বন্ধ, কিন্তু EBS disk আর Elastic IP-র ভাড়া চলে। Terminate করলে machine চলে যায়, root disk-ও সাধারণত মুছে যায়।

**কেনার ধরন**:

| ধরন | কখন |
|---|---|
| On-Demand | ডিফল্ট, কোনো প্রতিশ্রুতি নেই |
| Savings Plans | 1 বা 3 বছর ধরে নির্দিষ্ট খরচের কথা দিলে বড় ছাড় |
| Spot | AWS-এর ফাঁকা machine, অনেক সস্তা, কিন্তু 2 মিনিটের নোটিশে ফেরত নিতে পারে। CI runner, batch কাজ |

**Auto Scaling Group (ASG)**: একটা launch template থেকে N-টা একই রকম instance রাখে। একটা মরলে আরেকটা বানায়। এটা কাজ করার শর্ত হলো server-গুলো stateless হওয়া (ফাইল 01)।

## 8. Storage: EBS, EFS, S3

| | EBS | EFS | S3 |
|---|---|---|---|
| কী | একটা virtual disk | Network file system (NFS) | Object store, HTTP দিয়ে |
| কতজন একসাথে | সাধারণত একটা instance | অনেক, অনেক AZ থেকে | যত খুশি |
| কোথায় থাকে | এক AZ-তে | পুরো region | পুরো region, অন্তত 3 AZ |
| দাম দেন | যত বড় **বানিয়েছেন** | যতটুকু **ব্যবহার** | যতটুকু ব্যবহার + request |
| Mumbai-র দাম | gp3 $0.0912/GB-মাস | pricing page দেখুন | Standard $0.025/GB-মাস |
| কিসের জন্য | OS disk, database | পুরোনো app যার shared folder লাগবেই | Upload, backup, static file, log |

**EBS** AZ-তে আটকানো: `ap-south-1a`-এর disk `1b`-র instance-এ লাগানো যায় না। সরাতে হলে snapshot নিয়ে অন্য AZ-তে নতুন volume। Snapshot শুধু বদলানো অংশ রাখে।

**S3** নিয়ে যা জানতেই হবে:

- Folder বলে কিছু নেই। `uploads/2026/a.png` পুরোটাই একটা **key**। Rename মানে copy আর delete।
- Bucket-এর নাম পুরো AWS-এ অনন্য হতে হয়।
- নতুন bucket ডিফল্টে private, encrypted, আর Block Public Access চালু। Public করার দরকার হলে আসলে CloudFront দরকার, খোলা bucket না।
- **Versioning** চালু থাকলে ভুলে মোছা file ফেরত আসে। পুরোনো version-ও জায়গা খায়, তাই সাথে lifecycle rule দিন।
- **Lifecycle rule** পুরোনো object সস্তা class-এ সরায় বা মুছে দেয়।
- **Presigned URL** দিয়ে browser সরাসরি S3-তে upload বা download করে, আপনার server-এর RAM আর bandwidth খরচ হয় না।

### ল্যাব: S3 bucket, versioning, presigned URL

```bash
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
BUCKET=tasks-lab-$ACCOUNT

aws s3 mb s3://$BUCKET
aws s3api put-bucket-versioning --bucket $BUCKET \
  --versioning-configuration Status=Enabled

echo "first"  > note.txt && aws s3 cp note.txt s3://$BUCKET/note.txt
echo "second" > note.txt && aws s3 cp note.txt s3://$BUCKET/note.txt
aws s3 rm s3://$BUCKET/note.txt

# The file looks deleted, but both versions are still there under a delete marker.
aws s3api list-object-versions --bucket $BUCKET \
  --query '{versions:Versions[].VersionId,markers:DeleteMarkers[].VersionId}'
```

Delete marker-টা মুছলে file ফেরত আসে:

```bash
MARKER=$(aws s3api list-object-versions --bucket $BUCKET \
  --query 'DeleteMarkers[0].VersionId' --output text)
aws s3api delete-object --bucket $BUCKET --key note.txt --version-id "$MARKER"

URL=$(aws s3 presign s3://$BUCKET/note.txt --expires-in 60)
curl "$URL"
```

`curl` থেকে `second` আসবে। এক মিনিট পরে একই URL `AccessDenied` দেবে। শেষে পরিষ্কার করুন। Versioning চালু bucket খালি না করলে মোছা যায় না, তাই console-এর **Empty** button চাপুন, তারপর:

```bash
aws s3 rb s3://$BUCKET
```

## 9. RDS: managed database

RDS আপনার হয়ে PostgreSQL, MySQL, MariaDB, SQL Server, Oracle বা Db2 চালায়। OS-এ SSH নেই, superuser-ও না। বদলে পাবেন backup, patch, failover, monitoring।

| প্রশ্ন | উত্তর |
|---|---|
| Backup | Retention 0-35 দিন। 0 দিলে backup বন্ধ। সেই সময়ের মধ্যে যেকোনো মুহূর্তে ফেরা যায় (point-in-time), কিন্তু **নতুন** instance হিসেবে, পুরোনোটার ওপর না |
| Multi-AZ | অন্য AZ-তে একটা standby, synchronous copy। মূলটা মরলে DNS নাম standby-তে ঘোরে। App-কে শুধু আবার connect করতে জানতে হয়। এক-standby ধরনে standby থেকে পড়া যায় না |
| Read replica | Asynchronous copy, পড়ার চাপ ভাগ করতে। একটু পুরোনো ডেটা দিতে পারে |
| Multi-AZ কি backup? | না। ভুল `DELETE` সাথে সাথে standby-তেও চলে যায় |
| Password | Secrets Manager-এ রাখা যায়, অথবা IAM দিয়ে login |

PostgreSQL 15 থেকে RDS ডিফল্টে SSL ছাড়া connection ফিরিয়ে দেয় (`rds.force_ssl = 1`)। Npgsql নিজে থেকেই SSL চেষ্টা করে বলে চলে যায়, কিন্তু পুরোনো tool-এ `no pg_hba.conf entry ... no encryption` error দেখলে কারণ এটাই।

RDS কখনো public করবেন না। নিজের laptop থেকে দেখতে হলে SSM port forwarding দিয়ে tunnel করুন। একটা running EC2-র ভেতর দিয়ে:

```bash
aws ssm start-session --target i-0123456789abcdef0 \
  --document-name AWS-StartPortForwardingSessionToRemoteHost \
  --parameters '{"host":["mydb.abc.ap-south-1.rds.amazonaws.com"],"portNumber":["5432"],"localPortNumber":["15432"]}'
```

তারপর `localhost:15432`-এ connect করুন।

**Aurora** হলো AWS-এর নিজের engine, PostgreSQL আর MySQL-এর সাথে compatible। Storage তিন AZ-তে ছয় copy রাখে আর নিজে বাড়ে। ছোট app-এ সাধারণ RDS দিয়ে শুরু করা সহজ আর হিসাব পরিষ্কার।

একটা চমক: stop করা RDS **7 দিন পরে নিজে নিজে চালু হয়ে যায়**। "বন্ধ করে রেখেছিলাম" ভেবে বিল পাওয়ার সাধারণ কারণ।

## 10. Load balancer: ELB

| | ALB | NLB |
|---|---|---|
| Layer | 7, HTTP বোঝে | 4, TCP/UDP |
| Routing | Host, path, header দেখে | শুধু port |
| TLS | শেষ করে, ACM certificate | শেষ করতে পারে বা pass করে |
| স্থির IP | না, DNS নাম ব্যবহার করুন | হ্যাঁ, প্রতি AZ-তে একটা |
| কিসের জন্য | Web app, API | Database proxy, game, স্থির IP দরকার হলে |

ALB-র অংশগুলো:

```text
ALB
 +-- listener :80   -> rule: redirect to https
 +-- listener :443  -> certificate from ACM
      +-- rule: host = admin.example.com  -> target group "admin"
      +-- rule: path = /api/*             -> target group "api"
      +-- default                         -> target group "web"

target group "api"
 +-- health check: GET /health/ready every 15 s, expect 200
 +-- 10.0.0.15:8080  healthy
 +-- 10.0.1.42:8080  unhealthy  (gets no traffic)
```

- ALB-র জন্য অন্তত দুই AZ-র subnet লাগে।
- ALB-র IP বদলায়। A record-এ IP লিখবেন না, Route 53 alias বা CNAME দিন।
- App-এর কাছে client-এর IP আসে `X-Forwarded-For` header-এ, scheme আসে `X-Forwarded-Proto`-তে (ফাইল 03)।
- **502** মানে target উত্তর দেয়নি বা connection কেটেছে, **503** মানে কোনো healthy target নেই, **504** মানে target সময়মতো উত্তর দেয়নি। ALB-র idle timeout ডিফল্ট 60 সেকেন্ড।
- App-এর keep-alive timeout ALB-র চেয়ে বেশি হওয়া দরকার, নইলে মাঝে মাঝে ব্যাখ্যাহীন 502 আসে। Kestrel-এর ডিফল্ট 130 সেকেন্ড, তাই ঠিক আছে।

## 11. Route 53, ACM, CloudFront

**Route 53** হলো DNS service। একটা **hosted zone** মানে একটা domain-এর record-গুলোর ঘর। Domain অন্য কোথাও কেনা থাকলেও চলে: registrar-এ গিয়ে nameserver চারটা বদলে Route 53-এরগুলো দিন। **Alias record** AWS-এর নিজের জিনিস (ALB, CloudFront) দেখানোর জন্য। CNAME root domain-এ (`example.com`) চলে না, alias চলে।

**ACM** TLS certificate দেয়, ALB আর CloudFront-এর সাথে ব্যবহারে বিনা খরচে। প্রমাণ দিতে হয় domain আপনার: DNS-এ একটা CNAME বসান। ওই CNAME না মুছলে renew নিজে নিজে হয়। দুটো ফাঁদ:

- CloudFront-এর certificate **`us-east-1`** region-এ হতে হয়, ALB-রটা ALB-র নিজের region-এ।
- ALB-তে লাগানো ACM certificate EC2-র nginx-এ নামিয়ে ব্যবহার করা যায় না। একা server-এ Let's Encrypt ব্যবহার করুন (ফাইল 10)।

**CloudFront** হলো CDN। Static file ব্যবহারকারীর কাছের edge-এ জমা থাকে, আর origin হিসেবে S3 বা ALB থাকে পেছনে। S3-কে private রেখে শুধু CloudFront-কে পড়তে দেওয়ার ব্যবস্থার নাম Origin Access Control। নতুন version-এর file-এর নামে hash রাখুন (`app.3f2a.js`), তাহলে cache মোছার দরকার হয় না।

## 12. CloudWatch আর CloudTrail

দুটোর নাম কাছাকাছি, কাজ আলাদা। **CloudWatch** বলে system কেমন আছে, **CloudTrail** বলে কে কী করেছে।

**CloudWatch-এর অংশ**

- **Metrics**: সংখ্যা, সময় অনুযায়ী। EC2-র CPU আর network নিজে থেকে আসে, কিন্তু **RAM আর disk কতটা ভরা সেটা আসে না**। ওগুলোর জন্য instance-এ CloudWatch agent বসাতে হয়।
- **Logs**: log group (একটা app) আর log stream (একটা container বা instance)। নতুন log group-এর retention ডিফল্টে **চিরকাল**, তাই বানানোর সময়ই 7, 30 বা 90 দিন দিন।
- **Alarms**: metric সীমা পেরোলে SNS-এ খবর বা autoscaling।
- **Logs Insights**: log-এর ওপর query:

```text
fields @timestamp, @message
| filter @message like /ERROR/
| sort @timestamp desc
| limit 20
```

Terminal থেকে log দেখা:

```bash
aws logs tail /ecs/tasks-api --follow --since 10m
```

**CloudTrail** প্রতিটা management API call রাখে: কে, কখন, কোন IP থেকে, কোন parameter দিয়ে। শেষ 90 দিনের event history বিনা খরচে, আলাদা করে চালু করতে হয় না। বেশি দিন রাখতে একটা **trail** বানিয়ে S3-তে পাঠান। "Security group কে খুলল?" প্রশ্নের উত্তর:

```bash
aws cloudtrail lookup-events \
  --lookup-attributes AttributeKey=EventName,AttributeValue=AuthorizeSecurityGroupIngress \
  --query 'Events[].{when:EventTime,who:Username}' --output table
```

## 13. Secret কোথায় রাখবেন

| | Secrets Manager | SSM Parameter Store (SecureString) |
|---|---|---|
| দাম | $0.40 প্রতি secret প্রতি মাসে + প্রতি 10,000 call $0.05 | Standard parameter বিনা খরচে |
| Size | 64 KB | 4 KB (standard) |
| নিজে নিজে password বদলানো | আছে, RDS-এর সাথে জোড়া | নেই |
| অন্য account-এ ভাগ | সহজ | সীমিত |
| কিসের জন্য | Database password, যা rotate হবে | Config, feature flag, কম দামি secret |

দুটোই ভেতরে **KMS** (encryption key-র service) দিয়ে encrypt করে, আর দুটোই ECS task-এ environment variable হিসেবে ঢোকানো যায়।

Rotation নিয়ে সতর্ক থাকুন। ECS secret-এর মান পড়ে **শুধু task শুরু হওয়ার সময়**। Password বদলে গেলে চলমান container পুরোনোটা নিয়ে বসে থাকে, আর নতুন connection খুলতে গেলে fail করে। হয় rotation-এর পরে নতুন deployment চালান, নয় app নিজে Secrets Manager থেকে পড়ুক, নয় RDS-এ IAM authentication ব্যবহার করুন। RDS-কে password নিজে manage করতে দিলে ডিফল্টে 7 দিন পরপর বদলায়। এক সপ্তাহ ঠিক চলে হঠাৎ database login fail করার এটা চেনা কারণ।

## 14. SQS, SNS, EventBridge, Lambda

এই চারটা দিয়ে কাজ আলাদা করা হয়, যাতে web request-কে অপেক্ষা করতে না হয়।

| Service | এক লাইনে | উদাহরণ |
|---|---|---|
| SQS | Queue: একজন রাখে, একজন তুলে কাজ করে | "এই invoice-এর PDF বানাও" |
| SNS | Topic: একজন বলে, সব subscriber শোনে | Alarm থেকে email আর Slack একসাথে |
| EventBridge | Event-এর router, সাথে cron | "প্রতি রাত 2টায়", "ECS task মরলে" |
| Lambda | Server ছাড়া function, চলার সময়টুকুর দাম | S3-তে ছবি এলে thumbnail |

SQS-এর তিনটা শব্দ:

- **Visibility timeout**: message তুললে এই সময়টুকু অন্যরা দেখে না। কাজ শেষে delete না করলে আবার ফিরে আসে। কাজের সময়ের চেয়ে এটা বেশি রাখুন, নইলে একই কাজ দুবার চলবে।
- **At-least-once**: standard queue একই message দুবারও দিতে পারে। তাই কাজ **idempotent** হতে হবে, মানে দুবার চললেও ফল একই। "Payment কাটো" না লিখে "payment id X কাটো, আগে কাটা থাকলে কিছু করো না"।
- **Dead-letter queue (DLQ)**: কয়েকবার fail করা message আলাদা queue-তে যায়, যাতে একটা নষ্ট message পুরো লাইন আটকে না রাখে। DLQ-তে কিছু এলে alarm দিন।

Lambda সর্বোচ্চ 15 মিনিট চলে। প্রথম call-এ একটু দেরি হয় (**cold start**)। Container image থেকেও Lambda চালানো যায়।

.NET app-এর `BackgroundService` যখন দুই copy container-এ দুবার চলে, তখন সমাধান প্রায়ই এখানে: ঘড়ির কাজ EventBridge Scheduler দিয়ে একটা একক ECS task হিসেবে, আর ভারী কাজ SQS-এ।

## 15. দায়িত্ব ভাগ: shared responsibility

AWS দায়ী cloud-**এর** নিরাপত্তার জন্য (দালান, hardware, hypervisor), আপনি দায়ী cloud-এর **ভেতরের** নিরাপত্তার জন্য। কতটা আপনার ভাগে পড়ে সেটা service-ভেদে বদলায়:

| কাজ | EC2 | ECS Fargate | RDS | S3 |
|---|---|---|---|---|
| Hardware, দালান | AWS | AWS | AWS | AWS |
| Host OS-এর patch | **আপনি** | AWS | AWS | AWS |
| Container image-এর patch | **আপনি** | **আপনি** | নেই | নেই |
| Database engine-এর patch | **আপনি** | নেই | AWS, আপনার দেওয়া সময়ে | নেই |
| Network rule | **আপনি** | **আপনি** | **আপনি** | Bucket policy: **আপনি** |
| IAM, encryption বাছাই | **আপনি** | **আপনি** | **আপনি** | **আপনি** |
| Backup নেওয়া আর **ফেরানো পরীক্ষা** | **আপনি** | নেই | পরীক্ষা **আপনি** | Versioning: **আপনি** |

শেষ দুই সারি কোনো service-এই AWS-এর ঘাড়ে যায় না। খবরে আসা বেশির ভাগ "AWS থেকে ডেটা ফাঁস" আসলে খোলা bucket বা ফাঁস হওয়া key।

## 16. Well-Architected: ছয়টা প্রশ্ন

AWS-এর design যাচাইয়ের কাঠামো ছয়টা স্তম্ভে। মুখস্থ করার দরকার নেই, প্রতিটাকে একটা প্রশ্ন বানিয়ে নিজের design-কে জিজ্ঞেস করুন:

| Pillar | প্রশ্ন |
|---|---|
| Operational excellence | রাতে ভাঙলে কে জানবে, আর কীভাবে আগের version-এ ফিরবে? |
| Security | এই role-টা চুরি হলে কতদূর যেতে পারবে? |
| Reliability | এই মুহূর্তে একটা AZ বন্ধ হলে কী হবে? |
| Performance efficiency | সঠিক ধরনের জিনিস কি ব্যবহার করছি, মেপে দেখেছি? |
| Cost optimization | রাতে আর ছুটির দিনে এটা চলার দরকার আছে? |
| Sustainability | যা চলছে তার কতটা আসলে ব্যবহার হচ্ছে? |

## 17. বিলের ফাঁদ

Mumbai-র দাম, AWS-এর public price list থেকে (ডিসেম্বর 2026)। মাস ধরা হয়েছে 730 ঘণ্টা। দাম বদলায়, তাই সিদ্ধান্তের আগে pricing page দেখুন।

| ফাঁদ | হিসাব | কী করবেন |
|---|---|---|
| Public IPv4 | $0.005 x 730 = **$3.65/মাস প্রতিটা**, ব্যবহার হোক বা না হোক | ALB-র পেছনে private IP, অব্যবহৃত Elastic IP ছাড়ুন |
| খালি ALB | $0.0239 x 730 = **$17.45/মাস**, একটাও request ছাড়া | এক ALB-তে host rule দিয়ে অনেক app |
| NAT Gateway | ঘণ্টার ভাড়া + প্রতি GB + public IP, প্রতি AZ-তে | S3 gateway endpoint, dev-এ একটা NAT বা একটাও না |
| Interface endpoint | $0.013 x 730 = **$9.49/মাস, প্রতিটা, প্রতি AZ** | 4টা endpoint 2 AZ-তে = $75.92, NAT-এর চেয়ে বেশি হতে পারে |
| Internet-এ ডেটা যাওয়া | মাসে প্রথম 100 GB বিনা খরচে, তারপর $0.1093/GB | CloudFront, compression |
| AZ থেকে AZ-তে ডেটা | প্রতি GB-তে দুই দিকেই অল্প খরচ | কথা বলা জিনিস এক AZ-তে রাখার লোভে availability হারাবেন না |
| CloudWatch Logs | ঢোকাতে $0.67/GB, রাখতে $0.03/GB-মাস | Debug log production-এ বন্ধ, retention দিন |
| পড়ে থাকা EBS volume আর snapshot | $0.0912/GB-মাস, instance মুছলেও থাকতে পারে | মাসে একবার খুঁজুন |
| Stop করা RDS | 7 দিন পরে নিজে চালু | না লাগলে snapshot নিয়ে মুছুন |
| EKS cluster | $0.10 x 730 = **$73/মাস**, একটা pod ছাড়াই | শেখার জন্য local cluster (ফাইল 15) |

### ল্যাব: ভুলে ফেলে রাখা জিনিস খোঁজা

```bash
# Volumes that no instance uses
aws ec2 describe-volumes --filters Name=status,Values=available \
  --query 'Volumes[].{id:VolumeId,gb:Size}' --output table

# Elastic IPs that nothing uses
aws ec2 describe-addresses \
  --query 'Addresses[?AssociationId==null].PublicIp' --output table

# NAT gateways, load balancers and databases that cost money every hour
aws ec2 describe-nat-gateways --filter Name=state,Values=available \
  --query 'NatGateways[].NatGatewayId'
aws elbv2 describe-load-balancers --query 'LoadBalancers[].LoadBalancerName'
aws rds describe-db-instances --query 'DBInstances[].{id:DBInstanceIdentifier,state:DBInstanceStatus}'
```

এগুলো শুধু বর্তমান region দেখে। অন্য region-এ কিছু চলছে কিনা জানতে Cost Explorer-এ খরচ region দিয়ে ভাগ করুন।

খরচ কার সেটা বুঝতে সব জিনিসে **tag** দিন: `Project`, `Environment`, `Owner`। Billing console-এ tag-গুলোকে cost allocation tag হিসেবে চালু করলে Cost Explorer project ধরে ভাগ দেখাতে পারে। ফাইল 14-এর Terraform code সব জিনিসে নিজে থেকে tag বসায়।

## নিজেকে পরীক্ষা করুন

**1. একটা role-এ `s3:*`-এর Allow আছে, আর bucket policy-তে ওই role-এর জন্য `s3:DeleteObject`-এ Deny আছে। Role কি object মুছতে পারবে?**

<details><summary>উত্তর</summary>

না। যেকোনো জায়গার explicit Deny সব Allow-কে হারায়। বাকি S3 কাজ চলবে।

</details>

**2. Trust policy আর permission policy-র পার্থক্য কী?**

<details><summary>উত্তর</summary>

Trust policy বলে role-টা কে নিতে পারে। Permission policy বলে নেওয়ার পরে কী করা যায়। একটা ঠিক আর অন্যটা ভুল হলে error-ও আলাদা: প্রথম ক্ষেত্রে `sts:AssumeRole` fail করে, দ্বিতীয় ক্ষেত্রে role নেওয়া যায় কিন্তু API call `AccessDenied` হয়।

</details>

**3. একটা subnet public কিনা কীভাবে বলবেন?**

<details><summary>উত্তর</summary>

তার route table দেখে। `0.0.0.0/0` যদি Internet Gateway-তে যায়, তাহলে public। Subnet-এর নাম বা CIDR কিছু বলে না।

</details>

**4. EC2-র app RDS-এ connect করতে গিয়ে timeout পাচ্ছে। সবচেয়ে আগে কী দেখবেন?**

<details><summary>উত্তর</summary>

RDS-এর security group-এর inbound rule। সেখানে EC2-র security group থেকে 5432 (বা 1433) খোলা থাকতে হবে। Timeout মানে packet আটকাচ্ছে। Password ভুল হলে timeout না, login error আসত।

</details>

**5. Private subnet-এর container S3 থেকে মাসে 2 TB পড়ে, আর NAT-এর বিল অনেক। সস্তা উপায় কী?**

<details><summary>উত্তর</summary>

S3 gateway endpoint। এটা বিনা খরচে, route table-এ একটা লাইন, আর S3-র traffic আর NAT দিয়ে যায় না। Code বদলাতে হয় না।

</details>

**6. RDS Multi-AZ চালু। কেউ ভুলে `WHERE` ছাড়া `DELETE` চালিয়েছে। Standby থেকে ডেটা ফেরানো যাবে?**

<details><summary>উত্তর</summary>

না। Standby synchronous copy, তাই delete ওখানেও চলে গেছে। Point-in-time restore করতে হবে: ভুলের ঠিক আগের মুহূর্তে একটা নতুন instance বানিয়ে সেখান থেকে ডেটা আনতে হবে।

</details>

**7. App ঠিক এক সপ্তাহ চলার পরে database login fail করছে, অথচ কেউ কিছু বদলায়নি। সন্দেহ কী?**

<details><summary>উত্তর</summary>

Secrets Manager password rotate করেছে, আর চলমান ECS task শুরুর সময়ের পুরোনো password নিয়ে আছে। নতুন deployment দিলে ঠিক হবে। স্থায়ী সমাধান: rotation-এর সাথে deployment জোড়া, app থেকে secret আবার পড়া, বা IAM database authentication।

</details>

**8. CloudWatch-এ EC2-র CPU graph আছে, কিন্তু RAM-এর graph নেই কেন?**

<details><summary>উত্তর</summary>

Hypervisor বাইরে থেকে CPU, network আর disk I/O দেখে, কিন্তু guest OS-এর ভেতরের RAM ব্যবহার দেখতে পায় না। Instance-এ CloudWatch agent বসালে RAM আর disk কতটা ভরা সেটা আসে।

</details>
