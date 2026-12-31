# Docker 13: AWS-এ container চালানো

এই ফাইল শেষে আপনি একটা image ECR-এ পাঠিয়ে সেটা প্রথমে একটা EC2-তে, তারপর load balancer-সহ ECS Fargate-এ চালাতে পারবেন, নতুন version ছাড়তে পারবেন, ইচ্ছা করে ভাঙা version দিয়ে দেখতে পারবেন ECS কীভাবে ফেরে, আর মাসে কত খরচ হবে নিজে হিসাব করতে পারবেন।

এখানে সব হাতে বানানো হয়, যাতে প্রতিটা জিনিসের কাজ চোখে দেখা যায়। আসল কাজে হাতে বানাবেন না। ফাইল 14-এ একই জিনিস database-সহ Terraform দিয়ে বানানো আছে।

**শুরুর আগে**: ফাইল 12-এর CLI আর login তৈরি থাকতে হবে। Region `ap-south-1`। সব command WSL Ubuntu-র bash-এ, `tasks-api` project-এর মূল folder থেকে (যেখানে `Tasks.Api/` আছে)। এই ল্যাবগুলো ঘণ্টা হিসেবে টাকা বা credit খরচ করে। শেষ করে cleanup অংশটা চালান।

## 1. কোনটা কখন

| উপায় | আপনি কী সামলান | ভালো দিক | খারাপ দিক | কখন নেবেন |
|---|---|---|---|---|
| EC2 + Docker Compose | OS, patch, backup, deploy, সব | সবচেয়ে সস্তা, জানা জিনিস | একটা machine মরলে সব বন্ধ | ভেতরের tool, ছোট site, শেখা |
| Lightsail containers | প্রায় কিছু না | মাসে স্থির দাম | নিয়ন্ত্রণ কম, বড় হলে সরতে হয় | খুব ছোট app |
| ECS Express Mode | Image আর দুটো IAM role | এক command-এ HTTPS URL, load balancer, autoscaling | ডিফল্টের বাইরে গেলে সেই ECS-ই শিখতে হয় | একটা web app দ্রুত চালু |
| **ECS Fargate** | Task definition, network, IAM | Server নেই, AWS-এর সাথে গভীর জোড়া | VM-এর চেয়ে CPU-প্রতি দাম বেশি | **বেশির ভাগ web app আর API** |
| ECS on EC2 | ওপরেরটা + instance | GPU, বিশেষ instance, বড় মাপে সস্তা | Instance-ও সামলাতে হয় | বড় আর স্থির চাপ |
| EKS | Kubernetes পুরোটা | Kubernetes-এর পুরো জগৎ, অন্য cloud-এও একই | শেখা আর চালানোর খরচ বেশি | দলে Kubernetes জানা লোক আছে, অনেক service |
| Lambda | শুধু code | না চললে খরচ নেই | 15 মিনিট সীমা, cold start | Event, মাঝে মাঝে চলা কাজ |

ইন্টারনেটের পুরোনো tutorial-এ **App Runner** পাবেন। 30 এপ্রিল 2026 থেকে নতুন customer-দের জন্য এটা বন্ধ, AWS বদলে ECS Express Mode দেখাতে বলে।

ECS on EC2-র একটা মাঝামাঝি রূপও আছে, **ECS Managed Instances**: instance আপনার account-এ, কিন্তু বাছাই আর patch AWS করে।

সিদ্ধান্তের সহজ পথ:

```text
one small internal app, downtime is acceptable?  -> EC2 + Compose (file 10 + lab A)
a normal web app or API?                         -> ECS Fargate
runs for seconds, a few times per hour?          -> Lambda
team already runs Kubernetes, 10+ services?      -> EKS
otherwise                                        -> ECS Fargate
```

## 2. ECR: AWS-এর registry

ECR-এ login চলে IAM দিয়ে, আলাদা password নেই। Token 12 ঘণ্টা চলে।

### ল্যাব: image পাঠানো

```bash
export AWS_REGION=ap-south-1
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
REGISTRY=$ACCOUNT.dkr.ecr.$AWS_REGION.amazonaws.com

aws ecr create-repository --repository-name tasks-lab \
  --image-tag-mutability IMMUTABLE \
  --image-scanning-configuration scanOnPush=true

aws ecr get-login-password \
  | docker login --username AWS --password-stdin $REGISTRY

docker build --build-arg APP_VERSION=v1 -t $REGISTRY/tasks-lab:v1 Tasks.Api
docker push $REGISTRY/tasks-lab:v1
```

Repository-র নাম `tasks-lab` দেওয়া হয়েছে, কারণ ফাইল 14-এর Terraform `tasks-api` নামে আরেকটা বানাবে।

`IMMUTABLE` মানে `v1` একবার push হলে ওই নামে অন্য image আর যাবে না। আবার push করলে `tag ... is immutable` error আসবে। এটা ঝামেলা না, সুরক্ষা: "production-এর `v1` আর আমার laptop-এর `v1` আলাদা" সমস্যাটা আর হয় না।

Scan-এর ফল:

```bash
aws ecr describe-image-scan-findings --repository-name tasks-lab \
  --image-id imageTag=v1 \
  --query 'imageScanFindings.findingSeverityCounts'
```

`ScanNotFoundException` এলে কারণ সাধারণত এই: Docker এখন image-এর সাথে build-এর তথ্য (provenance) জুড়ে দেয়, ফলে tag-টা একটা image না, একটা তালিকা (index) দেখায়। `docker build --provenance=false` দিয়ে build করলে tag সরাসরি image দেখাবে। Lambda-তে image দিতে গেলেও এটা লাগে।

ARM processor-এর Mac-এ build করলে `--platform linux/amd64` যোগ করুন। না দিলে image push হবে ঠিকই, কিন্তু চালাতে গেলে log-এ `exec format error` আসবে।

## 3. ল্যাব A: একটা EC2-তে Docker, SSH port ছাড়া

Port 22 internet-এ খোলা রাখলে প্রথম ঘণ্টা থেকেই bot password আন্দাজ করতে থাকে। **SSM Session Manager** দিয়ে port না খুলেই shell পাওয়া যায়। Instance-এর ভেতরের একটা agent নিজে AWS-এর সাথে **বাইরের দিকে** connection রাখে, আপনি AWS API দিয়ে ওটার সাথে কথা বলেন। কে ঢুকতে পারবে ঠিক করে IAM, আর কে কখন ঢুকল CloudTrail-এ থাকে।

CLI থেকে ব্যবহার করতে একটা plugin লাগে:

```bash
curl "https://s3.amazonaws.com/session-manager-downloads/plugin/latest/ubuntu_64bit/session-manager-plugin.deb" -o session-manager-plugin.deb
sudo dpkg -i session-manager-plugin.deb
```

### ধাপ ১: instance-এর role

দুটো অনুমতি লাগে: SSM-এর সাথে কথা বলা, আর ECR থেকে image নামানো।

```bash
cat > ec2-trust.json <<'E'
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Principal": { "Service": "ec2.amazonaws.com" }, "Action": "sts:AssumeRole" }
  ]
}
E

aws iam create-role --role-name tasks-lab-ec2 \
  --assume-role-policy-document file://ec2-trust.json
aws iam attach-role-policy --role-name tasks-lab-ec2 \
  --policy-arn arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore
aws iam attach-role-policy --role-name tasks-lab-ec2 \
  --policy-arn arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryPullOnly

aws iam create-instance-profile --instance-profile-name tasks-lab-ec2
aws iam add-role-to-instance-profile \
  --instance-profile-name tasks-lab-ec2 --role-name tasks-lab-ec2
```

**Instance profile** হলো role-কে EC2-র গায়ে লাগানোর খাপ। Console এটা চুপচাপ বানায়, CLI-তে নিজে বানাতে হয়।

### ধাপ ২: security group আর instance

```bash
VPC=$(aws ec2 describe-vpcs --filters Name=is-default,Values=true \
  --query 'Vpcs[0].VpcId' --output text)

SG_EC2=$(aws ec2 create-security-group --group-name tasks-lab-ec2 \
  --description "HTTP only, no SSH" --vpc-id $VPC --query GroupId --output text)
aws ec2 authorize-security-group-ingress --group-id $SG_EC2 \
  --protocol tcp --port 80 --cidr 0.0.0.0/0

# The credential helper logs in to ECR with the instance role, so no password is stored.
cat > user-data.sh <<E
#!/bin/bash
set -eux
dnf install -y docker amazon-ecr-credential-helper
systemctl enable --now docker
mkdir -p /root/.docker
echo '{"credHelpers":{"$REGISTRY":"ecr-login"}}' > /root/.docker/config.json
E

AMI=$(aws ssm get-parameter \
  --name /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64 \
  --query Parameter.Value --output text)

ID=$(aws ec2 run-instances --image-id $AMI --instance-type t3.small \
  --iam-instance-profile Name=tasks-lab-ec2 \
  --security-group-ids $SG_EC2 \
  --user-data file://user-data.sh \
  --metadata-options HttpTokens=required,HttpPutResponseHopLimit=1 \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=tasks-lab}]' \
  --query 'Instances[0].InstanceId' --output text)

aws ec2 wait instance-status-ok --instance-ids $ID
```

- Amazon Linux 2023-এ SSM agent আগে থেকেই থাকে।
- `HttpPutResponseHopLimit=1` মানে instance-এর credential container-এর ভেতর থেকে পাওয়া যাবে না, কারণ container-এর network-এ একটা বাড়তি hop আছে। App hack হলেও instance-এর role চুরি হবে না।
- Free plan-এ সব instance type খোলা নেই। Error এলে console-এ যেটার পাশে free tier লেখা আছে সেটা নিন।

### ধাপ ৩: ঢোকা আর চালানো

```bash
aws ssm start-session --target $ID
```

`TargetNotConnected` এলে এক মিনিট অপেক্ষা করে আবার দিন, agent তখনো নিবন্ধিত হয়নি। ভেতরে গিয়ে (`IMAGE`-এ আপনার account ID বসান):

```bash
sudo -i
IMAGE=123456789012.dkr.ecr.ap-south-1.amazonaws.com/tasks-lab:v1

docker network create tasks
docker run -d --name db --network tasks --restart unless-stopped \
  -e POSTGRES_DB=tasks -e POSTGRES_USER=tasks -e POSTGRES_PASSWORD=lab-only \
  -v db-data:/var/lib/postgresql/data postgres:17-alpine
until docker exec db pg_isready -h 127.0.0.1 -U tasks; do sleep 1; done

docker run --rm --network tasks -e Db__Host=db -e Db__Password=lab-only $IMAGE --migrate
docker run -d --name api --network tasks --restart unless-stopped -p 80:8080 \
  -e Db__Host=db -e Db__Password=lab-only $IMAGE

curl -s localhost/health/ready
exit
exit
```

`Healthy` দেখলে নিজের machine থেকে:

```bash
IP=$(aws ec2 describe-instances --instance-ids $ID \
  --query 'Reservations[0].Instances[0].PublicIpAddress' --output text)
curl -s http://$IP/
```

### এখানে কী কী নেই

এভাবে app চলে, কিন্তু তালিকাটা দেখুন, কারণ ECS ঠিক এগুলোই দেয়:

- Instance মরলে app মরে, database-ও সাথে যায়।
- নতুন version দিতে গেলে container থামে আর ওঠে, মাঝে request হারায়।
- চাপ বাড়লে নিজে থেকে কিছু বাড়ে না।
- OS patch আপনাকে করতে হয়।
- Log ওই machine-এর disk-এ, machine গেলে log-ও যায়।

একটা server-এই থাকতে চাইলে এগুলোর যতটা সামলানো যায় তা ফাইল 10-এ আছে।

### Cleanup

```bash
aws ec2 terminate-instances --instance-ids $ID
aws ec2 wait instance-terminated --instance-ids $ID
aws ec2 delete-security-group --group-id $SG_EC2
aws iam remove-role-from-instance-profile \
  --instance-profile-name tasks-lab-ec2 --role-name tasks-lab-ec2
aws iam delete-instance-profile --instance-profile-name tasks-lab-ec2
aws iam detach-role-policy --role-name tasks-lab-ec2 \
  --policy-arn arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore
aws iam detach-role-policy --role-name tasks-lab-ec2 \
  --policy-arn arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryPullOnly
aws iam delete-role --role-name tasks-lab-ec2
```

ECR-এর image রেখে দিন, পরের ল্যাবে লাগবে।

## 4. ECS-এর ধারণা

ECS হলো AWS-এর container orchestrator: "এই image-এর 2টা copy সবসময় চলুক" বললে সে সেটা ঘটায় আর ধরে রাখে।

| ECS-এর শব্দ | মানে | চেনা জিনিসের সাথে মিল |
|---|---|---|
| Cluster | নামের একটা ঘর, যেখানে service আর task থাকে | একটা Compose project |
| Task definition | কী চালাতে হবে তার version-ওয়ালা বর্ণনা | `compose.yaml`-এর service অংশ |
| Task | চলমান একটা copy, এক বা একাধিক container | `docker run`-এর ফল |
| Service | N-টা task ধরে রাখে, load balancer-এ জোড়ে, deploy করে | `restart` + `scale` + rolling update |
| Fargate | Task চালানোর জায়গা, যেখানে server আপনি দেখেন না | কেউ একজন host সামলাচ্ছে |

**Task definition কখনো বদলায় না।** প্রতি বদলে নতুন **revision** হয়: `tasks-lab:1`, `tasks-lab:2`। তাই আগের version-এ ফেরা মানে service-কে পুরোনো revision দেখানো।

### দুটো role, যা সবাই গুলিয়ে ফেলে

| | Execution role | Task role |
|---|---|---|
| কে ব্যবহার করে | ECS নিজে, আপনার code শুরুর **আগে** | আপনার code, চলার **সময়** |
| কিসের জন্য | ECR থেকে image, Secrets Manager থেকে secret, CloudWatch-এ log | S3, SQS, DynamoDB যা app ডাকে |
| ভুল হলে | Task শুরুই হয় না: `ResourceInitializationError`, `CannotPullContainerError` | App চলে, কিন্তু AWS call-এ `AccessDenied` |

Container শুরু না হলে execution role দেখুন, শুরু হয়ে error দিলে task role।

### Network: awsvpc

Fargate-এ প্রতিটা task নিজের network interface, নিজের private IP আর নিজের security group পায়। তাই host port-এর ঝামেলা নেই, সব task একই `8080`-এ শোনে। Load balancer IP ধরে পাঠায়, তাই target group-এর ধরন `ip`।

Task-কে image নামাতে ECR-এ পৌঁছাতে হয়। তিন উপায়: public subnet-এ public IP, private subnet-এ NAT, বা private subnet-এ VPC endpoint (ECR-এর দুটো, S3 gateway, CloudWatch Logs, আর secret থাকলে Secrets Manager)। একটাও না থাকলে task `PENDING`-এ আটকে থেকে image pull timeout দিয়ে মরে।

### Deployment কীভাবে চলে

ডিফল্ট হলো rolling: `minimumHealthyPercent=100`, `maximumPercent=200`। 2টা চললে প্রথমে 2টা নতুন ওঠে, health check পাস করে, তারপর পুরোনো 2টা নামে।

```text
old task                                 new task
  |                                        | image pull, start
  |                                        | ALB health check ok x2
  | removed from target group (draining)   | gets traffic
  | wait deregistration_delay              |
  | SIGTERM  -> app finishes requests      |
  | stopTimeout passes -> SIGKILL          |
  v
stopped
```

তিনটা সময় মিলতে হবে: app-এর নিজের shutdown timeout (আমাদের app-এ 20 সেকেন্ড) `stopTimeout`-এর (30) চেয়ে কম। আর `deregistration_delay` আপনার সবচেয়ে লম্বা স্বাভাবিক request-এর চেয়ে বেশি। ডিফল্ট delay 300 সেকেন্ড, যেটা ছোট API-তে প্রতিটা deploy-কে অকারণে 5 মিনিট লম্বা করে।

**Deployment circuit breaker**: নতুন task বারবার মরলে deployment-কে `FAILED` ধরে শেষ সফল version-এ ফিরিয়ে নেয়। ডিফল্টে অন্তত 3টা পরপর ব্যর্থতা লাগে। প্রথম deployment-এ ফেরার মতো কিছু থাকে না, তাই সেটা ব্যর্থ হলে শুধু থেমে থাকে।

আরও ধীরে ছাড়তে চাইলে ECS-এ এখন **blue/green, linear আর canary** built-in আছে, আলাদা CodeDeploy লাগে না। Canary মানে আগে অল্প traffic নতুন version-এ, ঠিক থাকলে বাকিটা।

### Dockerfile-এর HEALTHCHECK এখানে চলে না

ECS Dockerfile-এ লেখা `HEALTHCHECK` **পড়ে না**। শুধু task definition-এর `healthCheck` দেখে। Load balancer থাকলে তার HTTP check-ই যথেষ্ট, আর সস্তা। আমাদের app-এর `--healthcheck` প্রতিবার একটা নতুন .NET process চালায়, 0.25 vCPU-র task-এ সেটা চোখে পড়ার মতো চাপ। Load balancer ছাড়া worker-এর জন্য task definition-এ দিন, আর interval লম্বা রাখুন।

### Autoscaling

Service-এর task সংখ্যা Application Auto Scaling বদলায়। সবচেয়ে সহজ ধরন **target tracking**: "গড় CPU 60%-এ রাখো"। Web app-এ CPU-র বদলে `ALBRequestCountPerTarget` অনেক সময় ভালো, কারণ database-এর অপেক্ষায় বসে থাকা app-এর CPU কম দেখায়। নতুন task উঠতে এক মিনিটের মতো লাগে, তাই হঠাৎ লাফের জন্য minimum সংখ্যাটাই আসল ভরসা।

## 5. ল্যাব B: হাতে ECS Fargate আর ALB

এই ল্যাবে database নেই, তাই health check `/health/live`-এ যায় আর শুধু `/` আর `/slow` দেখি। Database-সহ পুরো stack ফাইল 14-এ।

### ধাপ ১: network আর security group

```bash
VPC=$(aws ec2 describe-vpcs --filters Name=is-default,Values=true \
  --query 'Vpcs[0].VpcId' --output text)
SUBNETS=$(aws ec2 describe-subnets \
  --filters Name=vpc-id,Values=$VPC Name=default-for-az,Values=true \
  --query 'Subnets[].SubnetId' --output text)
SUBNETS_CSV=$(echo $SUBNETS | tr ' ' ',')

SG_ALB=$(aws ec2 create-security-group --group-name tasks-lab-alb \
  --description "Internet to ALB" --vpc-id $VPC --query GroupId --output text)
SG_API=$(aws ec2 create-security-group --group-name tasks-lab-api \
  --description "ALB to API" --vpc-id $VPC --query GroupId --output text)

aws ec2 authorize-security-group-ingress --group-id $SG_ALB \
  --protocol tcp --port 80 --cidr 0.0.0.0/0
aws ec2 authorize-security-group-ingress --group-id $SG_API \
  --protocol tcp --port 8080 --source-group $SG_ALB
```

### ধাপ ২: role, log group, cluster

```bash
cat > ecs-trust.json <<'E'
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Principal": { "Service": "ecs-tasks.amazonaws.com" }, "Action": "sts:AssumeRole" }
  ]
}
E

aws iam create-role --role-name tasks-lab-execution \
  --assume-role-policy-document file://ecs-trust.json
aws iam attach-role-policy --role-name tasks-lab-execution \
  --policy-arn arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy

# The task role only gets what ECS Exec needs.
aws iam create-role --role-name tasks-lab-task \
  --assume-role-policy-document file://ecs-trust.json
aws iam put-role-policy --role-name tasks-lab-task --policy-name ecs-exec \
  --policy-document '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Action":["ssmmessages:CreateControlChannel","ssmmessages:CreateDataChannel","ssmmessages:OpenControlChannel","ssmmessages:OpenDataChannel"],"Resource":"*"}]}'

aws logs create-log-group --log-group-name /ecs/tasks-lab
aws logs put-retention-policy --log-group-name /ecs/tasks-lab --retention-in-days 3
aws ecs create-cluster --cluster-name tasks-lab
```

### ধাপ ৩: task definition

```bash
cat > task.json <<E
{
  "family": "tasks-lab",
  "requiresCompatibilities": ["FARGATE"],
  "networkMode": "awsvpc",
  "cpu": "256",
  "memory": "512",
  "executionRoleArn": "arn:aws:iam::$ACCOUNT:role/tasks-lab-execution",
  "taskRoleArn": "arn:aws:iam::$ACCOUNT:role/tasks-lab-task",
  "containerDefinitions": [
    {
      "name": "api",
      "image": "$REGISTRY/tasks-lab:v1",
      "essential": true,
      "portMappings": [{ "containerPort": 8080, "protocol": "tcp" }],
      "linuxParameters": { "initProcessEnabled": true },
      "stopTimeout": 30,
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/tasks-lab",
          "awslogs-region": "$AWS_REGION",
          "awslogs-stream-prefix": "api"
        }
      }
    }
  ]
}
E

aws ecs register-task-definition --cli-input-json file://task.json \
  --query 'taskDefinition.taskDefinitionArn'
```

- `cpu: 256` মানে 0.25 vCPU। Fargate-এ CPU আর memory-র জোড়া নির্দিষ্ট: 0.25 vCPU-র সাথে 0.5, 1 বা 2 GB।
- `essential: true` মানে এই container মরলে পুরো task মরবে, তারপর service নতুন task দেবে।
- `initProcessEnabled` একটা ছোট init process-কে PID 1 বানায়, যেটা ECS Exec-এর ফেলে যাওয়া zombie পরিষ্কার করে (PID 1-এর গল্প ফাইল 04-এ)।

### ধাপ ৪: load balancer

```bash
ALB=$(aws elbv2 create-load-balancer --name tasks-lab --type application \
  --subnets $SUBNETS --security-groups $SG_ALB \
  --query 'LoadBalancers[0].LoadBalancerArn' --output text)

TG=$(aws elbv2 create-target-group --name tasks-lab \
  --protocol HTTP --port 8080 --vpc-id $VPC --target-type ip \
  --health-check-path /health/live \
  --health-check-interval-seconds 15 --healthy-threshold-count 2 \
  --query 'TargetGroups[0].TargetGroupArn' --output text)
aws elbv2 modify-target-group-attributes --target-group-arn $TG \
  --attributes Key=deregistration_delay.timeout_seconds,Value=20

aws elbv2 create-listener --load-balancer-arn $ALB --protocol HTTP --port 80 \
  --default-actions Type=forward,TargetGroupArn=$TG

URL=http://$(aws elbv2 describe-load-balancers --load-balancer-arns $ALB \
  --query 'LoadBalancers[0].DNSName' --output text)
```

### ধাপ ৫: service

```bash
aws ecs create-service --cluster tasks-lab --service-name api \
  --task-definition tasks-lab --desired-count 2 --launch-type FARGATE \
  --enable-execute-command \
  --network-configuration "awsvpcConfiguration={subnets=[$SUBNETS_CSV],securityGroups=[$SG_API],assignPublicIp=ENABLED}" \
  --load-balancers "targetGroupArn=$TG,containerName=api,containerPort=8080" \
  --health-check-grace-period-seconds 60 \
  --deployment-configuration "deploymentCircuitBreaker={enable=true,rollback=true},minimumHealthyPercent=100,maximumPercent=200"

aws ecs wait services-stable --cluster tasks-lab --services api
for i in 1 2 3 4; do curl -s $URL/; echo; done
```

উত্তরে `host` দুই রকম আসবে, মানে load balancer দুই task-এ ভাগ করছে। `clientIp`-তে আপনার নিজের public IP থাকবে, কারণ app `X-Forwarded-For` পড়ে।

একদম নতুন account-এ `Unable to assume the service linked role` এলে এটা একবার চালিয়ে আবার চেষ্টা করুন:

```bash
aws iam create-service-linked-role --aws-service-name ecs.amazonaws.com
```

### ধাপ ৬: ইচ্ছা করে ভাঙা

**একটা task মেরে ফেলুন।** Service নিজে নতুন একটা তুলবে:

```bash
TASK=$(aws ecs list-tasks --cluster tasks-lab --service-name api \
  --query 'taskArns[0]' --output text)
aws ecs stop-task --cluster tasks-lab --task $TASK --query 'task.lastStatus'

aws ecs describe-services --cluster tasks-lab --services api \
  --query 'services[0].events[0:5].message' --output table
```

Service-এর **events** হলো ECS debug-এর প্রথম জায়গা। কী ঘটছে সেটা সেখানে সোজা ইংরেজিতে লেখা থাকে।

**নতুন version ছাড়ুন, downtime দেখুন।** অন্য একটা terminal-এ চালু রাখুন (`URL` ওখানেও বসান):

```bash
while true; do curl -s -o /dev/null -w '%{http_code} ' $URL/; sleep 0.5; done
```

মূল terminal-এ:

```bash
docker build --build-arg APP_VERSION=v2 -t $REGISTRY/tasks-lab:v2 Tasks.Api
docker push $REGISTRY/tasks-lab:v2

sed 's#tasks-lab:v1"#tasks-lab:v2"#' task.json > task-v2.json
aws ecs register-task-definition --cli-input-json file://task-v2.json \
  --query 'taskDefinition.revision'
aws ecs update-service --cluster tasks-lab --service api \
  --task-definition tasks-lab --query 'service.deployments[].taskDefinition'
aws ecs wait services-stable --cluster tasks-lab --services api
curl -s $URL/
```

পুরো সময় `200` থাকার কথা। অন্য কিছু এলে ওপরের তিনটা সময় (shutdown, `stopTimeout`, delay) মিলিয়ে দেখুন।

**ভাঙা version ছাড়ুন।** নেই এমন একটা tag দিন:

```bash
sed 's#tasks-lab:v1"#tasks-lab:does-not-exist"#' task.json > task-bad.json
aws ecs register-task-definition --cli-input-json file://task-bad.json \
  --query 'taskDefinition.revision'
aws ecs update-service --cluster tasks-lab --service api \
  --task-definition tasks-lab --query 'service.serviceName'

# Run this again every 30 seconds.
aws ecs describe-services --cluster tasks-lab --services api \
  --query 'services[0].deployments[].{task:taskDefinition,state:rolloutState,why:rolloutStateReason,failed:failedTasks}' \
  --output table
```

`failed` বাড়তে বাড়তে circuit breaker চালু হয়, আর service আবার `v2`-র revision-এ ফেরে। এর মধ্যে ব্যবহারকারী কিছুই টের পায় না, কারণ পুরোনো task নামানো হয়নি। CI-তে তাই শুধু "deploy command সফল" দেখলে চলবে না, stable হওয়া পর্যন্ত অপেক্ষা করতে হয়, আর শেষে **কোন** revision চলছে মেলাতে হয়।

### ধাপ ৭: ভেতরে ঢোকা, log দেখা

```bash
TASK=$(aws ecs list-tasks --cluster tasks-lab --service-name api \
  --query 'taskArns[0]' --output text)
aws ecs execute-command --cluster tasks-lab --task $TASK --container api \
  --interactive --command "/bin/bash"
```

এটা `docker exec`-এর ECS রূপ, ভেতরে SSM ব্যবহার করে। কাজ না করলে তিনটা জিনিস দেখুন: service-এ `--enable-execute-command` দেওয়া **আগের** task-এ এটা চলে না (নতুন deployment লাগে), task role-এ `ssmmessages` অনুমতি, আর container-এ shell আছে কিনা। Chiseled image-এ shell নেই। `readonlyRootFilesystem` চালু থাকলেও চলে না, কারণ SSM agent file লেখে।

```bash
aws logs tail /ecs/tasks-lab --since 15m
```

### Task কেন মরল

```bash
STOPPED=$(aws ecs list-tasks --cluster tasks-lab --desired-status STOPPED \
  --query 'taskArns' --output text)
aws ecs describe-tasks --cluster tasks-lab --tasks $STOPPED \
  --query 'tasks[].{why:stoppedReason,container:containers[0].reason,exit:containers[0].exitCode}' \
  --output table
```

মরা task-এর তথ্য অল্প সময় থাকে, তাই দেরি করবেন না।

| `stoppedReason` বা `reason` | মানে | সমাধান |
|---|---|---|
| `CannotPullContainerError` ... `not found` | Tag নেই | Tag আর repository মেলান |
| `CannotPullContainerError` ... `i/o timeout` | ECR-এ যাওয়ার network নেই | Public IP, NAT বা endpoint |
| `ResourceInitializationError` ... `secrets` | Secret পড়তে পারেনি | Execution role, secret-এর ARN, network |
| `Task failed ELB health checks` | App উঠেছে কিন্তু health path 200 দেয়নি | Path, port, security group, grace period |
| `OutOfMemoryError`, exit 137 | Memory-র সীমা ছাড়িয়েছে | Memory বাড়ান বা leak খুঁজুন |
| `Essential container in task exited`, exit 1 | App নিজে মরেছে | Log পড়ুন |

### Cleanup

ক্রম মেনে চলুন, নইলে "in use" error আসবে:

```bash
aws ecs delete-service --cluster tasks-lab --service api --force
aws ecs wait services-inactive --cluster tasks-lab --services api
aws elbv2 delete-load-balancer --load-balancer-arn $ALB
aws elbv2 wait load-balancers-deleted --load-balancer-arns $ALB
aws elbv2 delete-target-group --target-group-arn $TG
aws ecs delete-cluster --cluster tasks-lab

# Network interfaces of the stopped tasks need a moment to go away.
sleep 60
aws ec2 delete-security-group --group-id $SG_API
aws ec2 delete-security-group --group-id $SG_ALB

aws logs delete-log-group --log-group-name /ecs/tasks-lab
aws iam detach-role-policy --role-name tasks-lab-execution \
  --policy-arn arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy
aws iam delete-role --role-name tasks-lab-execution
aws iam delete-role-policy --role-name tasks-lab-task --policy-name ecs-exec
aws iam delete-role --role-name tasks-lab-task
```

Task definition-এর revision-এ খরচ নেই, রেখে দিলেও চলে। Express Mode-এর ল্যাব না করলে ECR-ও মুছুন: `aws ecr delete-repository --repository-name tasks-lab --force`।

## 6. ল্যাব C: একই জিনিস ECS Express Mode-এ

ওপরের ধাপ ১ থেকে ৫ যা করল, Express Mode তার পুরোটা এক command-এ করে, সাথে HTTPS আর autoscaling। Domain না থাকলেও HTTPS URL পাবেন।

```bash
aws iam create-role --role-name tasks-lab-execution \
  --assume-role-policy-document file://ecs-trust.json
aws iam attach-role-policy --role-name tasks-lab-execution \
  --policy-arn arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy

sed 's/ecs-tasks.amazonaws.com/ecs.amazonaws.com/' ecs-trust.json > express-trust.json
aws iam create-role --role-name tasks-lab-express \
  --assume-role-policy-document file://express-trust.json
aws iam attach-role-policy --role-name tasks-lab-express \
  --policy-arn arn:aws:iam::aws:policy/service-role/AmazonECSInfrastructureRoleforExpressGatewayServices

aws ecs create-express-gateway-service --service-name tasks-express \
  --execution-role-arn arn:aws:iam::$ACCOUNT:role/tasks-lab-execution \
  --infrastructure-role-arn arn:aws:iam::$ACCOUNT:role/tasks-lab-express \
  --primary-container "{\"image\":\"$REGISTRY/tasks-lab:v2\",\"containerPort\":8080}" \
  --health-check-path /health/live \
  --cpu 256 --memory 512 \
  --scaling-target '{"minTaskCount":1,"maxTaskCount":3}' \
  --monitor-resources
```

- **Infrastructure role** হলো তৃতীয় ধরনের role: ECS এটা দিয়ে আপনার account-এ ALB, certificate, security group বানায়।
- URL হয় `https://SERVICE.ecs.REGION.on.aws` আকারে।
- `--cpu` আর `--memory` নিজে লিখে দিন। AWS-এর নিজের দলিলেই ডিফল্ট দুই জায়গায় দুই রকম লেখা (0.25 vCPU আর 1 vCPU), আর তফাতটা চারগুণ বিলের।
- Express Mode-এর নিজের দাম নেই, কিন্তু ALB, Fargate আর IP-র দাম আছে। একই network-এর 25টা পর্যন্ত Express service একটা ALB ভাগ করে নেয়।
- Deployment সবসময় canary, এটা বদলানো যায় না।
- যা তৈরি হয় সব আপনার account-এ সাধারণ ECS resource হিসেবে দেখা যায়। পরে দরকার হলে ওগুলো সরাসরি বদলানো যায়।

মুছতে:

```bash
ARN=$(aws ecs list-services --cluster default \
  --query "serviceArns[?contains(@,'tasks-express')]|[0]" --output text)
aws ecs delete-express-gateway-service --service-arn $ARN --monitor-resources

aws iam detach-role-policy --role-name tasks-lab-express \
  --policy-arn arn:aws:iam::aws:policy/service-role/AmazonECSInfrastructureRoleforExpressGatewayServices
aws iam delete-role --role-name tasks-lab-express
aws iam detach-role-policy --role-name tasks-lab-execution \
  --policy-arn arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy
aws iam delete-role --role-name tasks-lab-execution
aws ecr delete-repository --repository-name tasks-lab --force
```

Role মোছার আগে service মোছা শেষ হতে দিন। Infrastructure role আগে মুছে ফেললে ECS আর ALB মুছতে পারবে না, আর ওটা পড়ে থেকে বিল বাড়াবে। শেষে ফাইল 12-এর "ভুলে ফেলে রাখা জিনিস খোঁজা" command-গুলো চালিয়ে মিলিয়ে নিন।

## 7. নিজের domain আর HTTPS

ধাপ চারটা: certificate চাওয়া, DNS দিয়ে মালিকানা প্রমাণ, ALB-তে 443 listener, আর domain-কে ALB-র দিকে ঘোরানো। ধরা হলো domain-এর hosted zone Route 53-এ আছে।

```bash
DOMAIN=tasks.example.com
CERT=$(aws acm request-certificate --domain-name $DOMAIN \
  --validation-method DNS --query CertificateArn --output text)

# Shows the CNAME you must add to your DNS.
aws acm describe-certificate --certificate-arn $CERT \
  --query 'Certificate.DomainValidationOptions[0].ResourceRecord'
```

ওই CNAME Route 53-এ যোগ করুন (console-এর ACM পাতায় **Create records in Route 53** button একই কাজ করে)। তারপর:

```bash
aws acm wait certificate-validated --certificate-arn $CERT

aws ec2 authorize-security-group-ingress --group-id $SG_ALB \
  --protocol tcp --port 443 --cidr 0.0.0.0/0
aws elbv2 create-listener --load-balancer-arn $ALB --protocol HTTPS --port 443 \
  --certificates CertificateArn=$CERT \
  --ssl-policy ELBSecurityPolicy-TLS13-1-2-2021-06 \
  --default-actions Type=forward,TargetGroupArn=$TG

HTTP=$(aws elbv2 describe-listeners --load-balancer-arn $ALB \
  --query 'Listeners[?Port==`80`].ListenerArn' --output text)
aws elbv2 modify-listener --listener-arn $HTTP \
  --default-actions 'Type=redirect,RedirectConfig={Protocol=HTTPS,Port=443,StatusCode=HTTP_301}'
```

শেষে Route 53-এ `tasks.example.com` নামে একটা **A record, Alias = Yes**, target হিসেবে ALB। Domain অন্য DNS provider-এ থাকলে ALB-র DNS নামে একটা CNAME দিন।

TLS ALB-তে শেষ হয়, container-এর কাছে যায় সাধারণ HTTP। তাই app-কে `X-Forwarded-Proto` পড়তে হয়। না পড়লে app ভাবে request HTTP-তে এসেছে, আর `UseHttpsRedirection` থাকলে redirect-এর চক্র তৈরি হতে পারে, login cookie-ও ভুল হয় (ফাইল 03 আর 06)।

## 8. মাসে কত খরচ

Mumbai-র দাম, AWS-এর public price list থেকে (ডিসেম্বর 2026), মাস = 730 ঘণ্টা। হিসাবটা ফাইল 14-এর stack-এর: 2টা task (0.25 vCPU, 0.5 GB), একটা ALB, একটা `db.t4g.micro`।

| জিনিস | হিসাব | মাসে |
|---|---|---|
| Fargate CPU | 2 x 0.25 vCPU x $0.04256 x 730 | $15.53 |
| Fargate memory | 2 x 0.5 GB x $0.004655 x 730 | $3.40 |
| ALB | $0.0239 x 730 | $17.45 |
| Public IPv4 | (2 task + 2 ALB node) x $0.005 x 730 | $14.60 |
| RDS instance, Single-AZ | $0.021 x 730 | $15.33 |
| RDS disk, 20 GB gp3 | 20 x $0.131 | $2.62 |
| Secrets Manager | 1 secret | $0.40 |
| **মোট** | | **$69.33** |

এর বাইরে ব্যবহার অনুযায়ী: ALB-র LCU ($0.008 প্রতি LCU-ঘণ্টা, ছোট traffic-এ সামান্য), log ($0.67/GB), ECR ($0.10/GB-মাস), 100 GB-র বেশি data transfer। এক দিন চালালে খরচ প্রায় $2.30।

কমানোর উপায়, আর কী হারাবেন:

| উপায় | নতুন হিসাব | মূল্য |
|---|---|---|
| ARM (Graviton) task | 2 x 0.25 x 0.02383 x 730 + 2 x 0.5 x 0.00261 x 730 = $10.60, আগে $18.93 | Image `linux/arm64` build করতে হবে |
| Dev-এ 1টা task | Fargate অর্ধেক, একটা IPv4 কম | একটা মরলে কয়েক মিনিট বন্ধ |
| Fargate Spot | বড় ছাড়, দাম ওঠানামা করে | 2 মিনিটের নোটিশে task তুলে নিতে পারে |
| একটা EC2-তে সব | `t3.small` 16.35 + 20 GB disk 1.82 + IPv4 3.65 = $21.83 | Server সামলানো আর high availability হারানো |
| একই ALB-তে অনেক app | ALB-র $17.45 ভাগ হয় | একটার ভুল config অন্যগুলোকে ছুঁতে পারে |

আর যা খরচ বাড়াবে:

| জিনিস | হিসাব |
|---|---|
| EKS control plane | $0.10 x 730 = $73.00, একটা pod চালানোর আগেই |
| RDS Multi-AZ | Instance $0.042 x 730 = $30.66, disk $0.262/GB |
| NAT দিয়ে private subnet | ঘণ্টার ভাড়া + প্রতি GB, **প্রতি NAT**। Mumbai-র দাম VPC pricing page-এ দেখে নিন |
| NAT-এর বদলে 4টা interface endpoint, 2 AZ | 4 x 2 x $0.013 x 730 = $75.92 |

শেষ দুই সারির শিক্ষা: "private subnet" বিনা খরচে আসে না। দুই task-এর ছোট app-এ network-এর দাম compute-এর চেয়ে বেশি হয়ে যায়। Production-এ তবু private subnet নিন, কারণ একটা ভুল security group rule-এ public IP-ওয়ালা container সরাসরি internet-এর সামনে পড়ে যায়।

## 9. Production-এর আগে

- **Task private subnet-এ, public IP ছাড়া।** সাথে NAT বা endpoint।
- **অন্তত 2 task, 2 AZ-তে।** Fargate নিজে থেকেই subnet-গুলোর AZ-তে ছড়ায়।
- **Migration আলাদা একক task হিসেবে**, app শুরুর সময় না। দুই task একসাথে উঠলে দুজনই migrate করতে যায়।
- **Session, upload, key কোনোটাই container-এ না।** ASP.NET Core-এর Data Protection key প্রতিটা task-এ আলাদা হলে এক task-এর দেওয়া login cookie অন্য task পড়তে পারে না, আর ব্যবহারকারী এলোমেলো logout হয়। Key রাখুন database, Redis বা S3-তে।
- **`BackgroundService` গুনে দেখুন।** 2টা task মানে 2 বার চলা। Schedule করা কাজ EventBridge Scheduler দিয়ে একটা একক task হিসেবে চালান।
- **Image tag হিসেবে git SHA**, `latest` না। তাহলে revision দেখেই বলা যায় কোন code চলছে।
- **Alarm দিন**: healthy target 2-এর নিচে, ALB-র 5xx, p95 latency, RDS-এর CPU আর খালি disk। কেন এগুলো, তা ফাইল 16-তে।
- **একবার নিজে ভেঙে দেখুন।** ল্যাব B-র ধাপ ৬ staging-এ নিয়মিত চালান।

## নিজেকে পরীক্ষা করুন

**1. Task শুরুই হচ্ছে না, লেখা আসছে `ResourceInitializationError: unable to pull secrets`। কোন role দেখবেন?**

<details><summary>উত্তর</summary>

Execution role। Secret পড়া, image নামানো আর log পাঠানো ECS করে, আপনার code শুরুর আগে। ওই role-এ secret-টার ARN-এ `secretsmanager:GetSecretValue` থাকতে হবে। Role ঠিক থাকলে network দেখুন: task-এর Secrets Manager-এ পৌঁছানোর পথ আছে কিনা।

</details>

**2. App S3-তে file রাখতে গিয়ে `AccessDenied` পাচ্ছে, কিন্তু task ঠিকমতো চলছে। কোথায় বদলাবেন?**

<details><summary>উত্তর</summary>

Task role-এ। App-এর নিজের AWS call সবসময় task role দিয়ে যায়।

</details>

**3. Dockerfile-এ `HEALTHCHECK` আছে, local-এ `docker ps` বলছে healthy। ECS-এ container আটকে গেলেও restart হয় না কেন?**

<details><summary>উত্তর</summary>

ECS Dockerfile-এর `HEALTHCHECK` পড়ে না। Task definition-এ `healthCheck` লিখতে হবে, অথবা load balancer-এর health check থাকতে হবে।

</details>

**4. প্রতিটা deploy ঠিক 5 মিনিট বেশি নিচ্ছে, অথচ নতুন task 30 সেকেন্ডে healthy। কারণ কী?**

<details><summary>উত্তর</summary>

Target group-এর `deregistration_delay` ডিফল্ট 300 সেকেন্ড। পুরোনো task নামানোর আগে ALB ততক্ষণ অপেক্ষা করে। আপনার সবচেয়ে লম্বা request 10 সেকেন্ডের হলে 20-30 সেকেন্ড যথেষ্ট।

</details>

**5. Circuit breaker চালু ছিল, তবু একদম প্রথম deployment ব্যর্থ হয়ে service-এ 0টা task। Rollback হলো না কেন?**

<details><summary>উত্তর</summary>

ফেরার জায়গা নেই। Circuit breaker শেষ `COMPLETED` deployment-এ ফেরে, আর প্রথমবার তেমন কিছু থাকে না। Image বা config ঠিক করে নতুন deployment দিতে হবে।

</details>

**6. 2টা task-এর app-এ ব্যবহারকারীরা মাঝে মাঝে নিজে থেকেই logout হয়ে যাচ্ছে, 1টা task-এ হয় না। কেন?**

<details><summary>উত্তর</summary>

প্রতিটা task নিজের Data Protection key বানিয়েছে। Task A-র encrypt করা cookie task B পড়তে পারে না, তাই login-ও চেনে না। Key এক জায়গায় (database, Redis, S3) রাখলে ঠিক হবে। Sticky session দিয়ে লুকানো যায়, কিন্তু deploy-এর সময় আবার ধরা পড়বে।

</details>

**7. দুজনের দল, একটা internal app, মাসে $25-এর বেশি দেওয়া যাবে না, দিনে আধা ঘণ্টা বন্ধ থাকলে সমস্যা নেই। কী নেবেন?**

<details><summary>উত্তর</summary>

একটা ছোট EC2-তে Docker Compose, সাথে নিয়মিত S3-তে database backup। ECS আর ALB-র স্থির খরচই বাজেট ছাড়িয়ে যাবে। App বড় হলে একই image ECS-এ তোলা যাবে, এটাই container-এর সুবিধা।

</details>
