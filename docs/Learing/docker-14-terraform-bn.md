# Docker 14: Terraform আর Infrastructure as Code

এই ফাইল শেষে আপনি ফাইল 13-এ হাতে বানানো সবকিছু, সাথে database আর GitHub থেকে deploy করার role, একটা command-এ বানাতে আর একটা command-এ মুছতে পারবেন। সাথে জানবেন state file কেন সবচেয়ে সংবেদনশীল জিনিস, আর `plan`-এর কোন লাইন দেখলে থামতে হয়।

## 1. কেন code

ফাইল 13-এর ল্যাব B-তে প্রায় 25টা command ছিল, আর ক্রম ভুল হলে error। হাতে বানানো infrastructure-এর আসল সমস্যা তিনটা:

- **মনে থাকে না।** ছয় মাস পরে কেউ জানে না security group-এর ওই rule-টা কেন আছে, মোছা যাবে কিনা।
- **দ্বিতীয়বার একই হয় না।** Staging আর production আস্তে আস্তে আলাদা হয়ে যায়, আর bug শুধু production-এ ধরা পড়ে।
- **দুর্ঘটনার পরে ফেরা যায় না।** Account বা region হারালে নতুন করে বানাতে দিন লেগে যায়।

**Infrastructure as Code (IaC)** মানে infrastructure-এর বর্ণনা Git-এ থাকে। বদল হয় pull request দিয়ে, কে কেন করল history-তে থাকে।

Script-ও তো code, তাহলে Terraform কেন? Script বলে **কী কী করতে হবে** (imperative)। দ্বিতীয়বার চালালে "already exists" error। Terraform-এ লেখেন **শেষে কী থাকা চাই** (declarative)। Terraform নিজে মিলিয়ে দেখে কোনটা নেই, কোনটা বদলেছে, আর শুধু সেটুকু করে।

## 2. বসানো আর login

```bash
wget -O- https://apt.releases.hashicorp.com/gpg \
  | sudo gpg --dearmor -o /usr/share/keyrings/hashicorp-archive-keyring.gpg
echo "deb [signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(lsb_release -cs) main" \
  | sudo tee /etc/apt/sources.list.d/hashicorp.list
sudo apt update && sudo apt install -y terraform
terraform version
```

নিচের code-এর জন্য 1.11 বা তার পরের version লাগবে। Terraform AWS CLI-এর credential-ই ব্যবহার করে, তাই ফাইল 12-এর `aws login` যথেষ্ট। Terraform যদি `No valid credential sources found` বলে, মানে আপনার version ওই ধরনের login চেনে না। তখন credential variable হিসেবে দিন:

```bash
eval "$(aws configure export-credentials --format env)"
```

## 3. ভাষাটা: HCL

পুরো ভাষা ছয় রকম block-এ ধরে যায়:

| Block | কাজ |
|---|---|
| `terraform` | Terraform আর provider-এর version, state কোথায় থাকবে |
| `provider` | কোন cloud, কোন region |
| `resource` | যা বানাতে আর সামলাতে হবে |
| `data` | যা আগে থেকেই আছে, শুধু পড়তে হবে |
| `variable`, `locals` | বাইরে থেকে আসা মান, ভেতরের নাম দেওয়া মান |
| `output` | শেষে যা দেখাতে হবে |

```hcl
resource "aws_ecs_cluster" "main" {
#         ^ type            ^ your name for it, used only inside this code
  name = "tasks"
}

resource "aws_ecs_service" "api" {
  cluster = aws_ecs_cluster.main.id   # reference: type.name.attribute
  # ...
}
```

**Reference-ই ক্রম ঠিক করে।** Service cluster-এর `id` চায়, তাই Terraform বোঝে আগে cluster। File-এর ভেতরে কোনটা ওপরে লেখা তাতে কিছু যায় আসে না, আর folder-এর সব `.tf` file মিলে একটাই code। যাদের মধ্যে সম্পর্ক নেই সেগুলো একসাথে বানানো হয়। সম্পর্ক আছে কিন্তু reference নেই, এমন হলে `depends_on` লিখতে হয়।

**Provider** হলো plugin, যেটা একটা cloud-এর API জানে। `terraform init` এটা নামায় আর ঠিক কোন version নামল সেটা `.terraform.lock.hcl` file-এ লেখে। ওই file Git-এ রাখুন, `package-lock.json`-এর মতো।

**`count` আর `for_each`**: একই জিনিস অনেকগুলো বানাতে। `count` নম্বর দিয়ে চেনে (`subnet[0]`), `for_each` নাম দিয়ে (`rule["alb"]`)। তালিকার মাঝখান থেকে একটা সরালে `count`-এর বাকি সবার নম্বর সরে যায়, আর Terraform সেগুলো মুছে আবার বানাতে চায়। তাই যেখানে তালিকা বদলাতে পারে সেখানে `for_each`।

## 4. State: সবচেয়ে গুরুত্বপূর্ণ আর বিপজ্জনক অংশ

Terraform যা বানায় তার একটা হিসাব রাখে `terraform.tfstate` নামের JSON file-এ: "আমার code-এর `aws_ecs_cluster.main` মানে AWS-এর এই ARN-টা"।

```text
your .tf files          terraform.tfstate          real AWS
 (what you want)         (what I made before)       (what exists now)
        \                      |                        /
         \                     |  refresh: read AWS    /
          +-----------> terraform plan <--------------+
                               |
                               v
                     difference = the plan
```

State নিয়ে চারটা বিপদ:

1. **হারালে** Terraform ভাবে কিছুই নেই। আবার `apply` দিলে দ্বিতীয় copy বানাতে চায় বা "already exists" error দেয়। আসল জিনিসগুলো চলতে থাকে, শুধু মালিক হারায়।
2. **ভেতরে secret থাকে।** সাধারণভাবে দেওয়া password state-এ খোলা লেখা হয়, `sensitive = true` দিলেও। ওটা শুধু পর্দায় দেখানো বন্ধ করে।
3. **দুজন একসাথে `apply` দিলে** একজনের বদল আরেকজন মুছে দিতে পারে।
4. **হাতে edit করলে** ভেঙে যায়। দরকার হলে `terraform state` command ব্যবহার করুন।

তাই নিয়ম: state কখনো Git-এ না। রাখুন **remote backend**-এ, যেখানে encryption, version আর lock আছে। S3 এর সবচেয়ে সাধারণ জায়গা।

```hcl
backend "s3" {
  bucket       = "my-company-tfstate"
  key          = "tasks/prod/terraform.tfstate"
  region       = "ap-south-1"
  encrypt      = true
  use_lockfile = true
}
```

`use_lockfile` থাকলে `apply` চলার সময় state-এর পাশে একটা `.tflock` file বসে, আর দ্বিতীয়জন error পায়। পুরোনো লেখায় দেখবেন lock-এর জন্য `dynamodb_table` লাগে। Terraform 1.11 থেকে ওটা deprecated।

Bucket-টা Terraform দিয়ে বানানো যায় না, কারণ state রাখার জায়গাটা আগে লাগে। একবার হাতে বানান:

```bash
STATE_BUCKET=tfstate-$(aws sts get-caller-identity --query Account --output text)
aws s3api create-bucket --bucket $STATE_BUCKET --region ap-south-1 \
  --create-bucket-configuration LocationConstraint=ap-south-1
aws s3api put-bucket-versioning --bucket $STATE_BUCKET \
  --versioning-configuration Status=Enabled
```

Versioning এখানে বাধ্যতামূলক ধরুন। State নষ্ট হলে আগের version-এ ফেরাই একমাত্র সহজ উপায়। কেউ মাঝপথে `Ctrl+C` দিয়ে lock ফেলে গেলে `terraform force-unlock LOCK_ID`, কিন্তু আগে নিশ্চিত হোন সত্যিই কেউ চালাচ্ছে না।

`.gitignore`-এ রাখুন:

```text
.terraform/
*.tfstate
*.tfstate.*
*.tfplan
*.tfvars
```

## 5. দৈনিক কাজের চক্র

```bash
terraform init                 # once per folder, and after a provider or backend change
terraform fmt                  # standard formatting
terraform validate             # syntax and types, does not ask AWS
terraform plan -out=app.tfplan
terraform apply app.tfplan     # does exactly what you read in the plan
```

`-out` ছাড়া `apply` দিলে নতুন plan হয়, আর সেটা আপনার পড়াটার সাথে না-ও মিলতে পারে। CI-তে সবসময় `-out` ব্যবহার করুন।

Plan পড়ার নিয়ম:

| চিহ্ন | মানে | কী করবেন |
|---|---|---|
| `+` | নতুন বানাবে | পড়ে এগোন |
| `~` | জায়গায় বদলাবে | কোন ঘর বদলাচ্ছে দেখুন |
| `-/+` | **মুছে আবার বানাবে** | থামুন। পাশে `# forces replacement` লেখা ঘরটা খুঁজুন |
| `-` | মুছবে | থামুন, এটাই চেয়েছিলেন? |

Database-এর পাশে `-/+` মানে **সব ডেটা চলে যাবে**। `identifier` বা `db_name` বদলানোর মতো ছোট কাজে এটা হয়। বাঁচার দুই স্তর: AWS-এর দিকে `deletion_protection = true`, Terraform-এর দিকে:

```hcl
lifecycle {
  prevent_destroy = true
}
```

শেষ লাইনের `Plan: X to add, Y to change, Z to destroy.` সবসময় পড়ুন। যেদিন শুধু একটা tag বদলেছেন সেদিন `Z` শূন্য না হলে কিছু একটা ভুল।

## 6. পুরো stack

এখন আসল code। একই folder `terraform/`-এ পাঁচটা file। যা তৈরি হবে:

```text
internet
   |
 [ALB]  public subnets, 2 AZ
   |  sg-alb -> sg-api : 8080
 [ECS service: 2 Fargate tasks]  public subnets, public IP only for outbound
   |  sg-api -> sg-db : 5432
 [RDS PostgreSQL]  private subnets, no route to the internet

 beside it: ECR, Secrets Manager, CloudWatch Logs, IAM roles, GitHub OIDC
```

### main.tf

**`terraform/main.tf`**

```hcl
terraform {
  required_version = ">= 1.11"
  required_providers {
    aws    = { source = "hashicorp/aws", version = "~> 6.0" }
    random = { source = "hashicorp/random", version = "~> 3.7" }
  }

  # Create this bucket once by hand, with versioning on. Then remove the comment marks.
  # backend "s3" {
  #   bucket       = "CHANGE-ME-tfstate"
  #   key          = "tasks/prod/terraform.tfstate"
  #   region       = "ap-south-1"
  #   encrypt      = true
  #   use_lockfile = true
  # }
}

variable "region" {
  type    = string
  default = "ap-south-1"
}

variable "github_repo" {
  type        = string
  description = "owner/name, or owner@OWNER_ID/name@REPO_ID for a repository created after 15 July 2026"
}

variable "image_tag" {
  type    = string
  default = "bootstrap"
}

locals {
  name = "tasks"
}

provider "aws" {
  region = var.region
  default_tags {
    tags = { Project = local.name, ManagedBy = "terraform" }
  }
}

data "aws_availability_zones" "available" {
  state = "available"
}

data "aws_caller_identity" "current" {}
```

- `~> 6.0` মানে 6-এর যেকোনো version, 7 না। বড় version-এ ভাঙা বদল আসে, তাই এই সীমা।
- `default_tags` এই provider-এর বানানো সব জিনিসে tag বসায়। কোন খরচ কোন project-এর, আর কোনটা Terraform-এর হাতে, দুটোই পরে লাগে।
- Backend-এর অংশটা comment করা। আপনার bucket-এর নাম বসিয়ে comment তুলে দিন। আগে local state দিয়ে শুরু করে থাকলে পরে `terraform init -migrate-state` দিলে সরে যাবে।
- `github_repo`-এর কোনো ডিফল্ট নেই, তাই না দিলে Terraform জিজ্ঞেস করবে।

### network.tf

**`terraform/network.tf`**

```hcl
resource "aws_vpc" "main" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  tags                 = { Name = local.name }
}

resource "aws_internet_gateway" "main" {
  vpc_id = aws_vpc.main.id
}

resource "aws_subnet" "public" {
  count                   = 2
  vpc_id                  = aws_vpc.main.id
  cidr_block              = cidrsubnet(aws_vpc.main.cidr_block, 8, count.index)
  availability_zone       = data.aws_availability_zones.available.names[count.index]
  map_public_ip_on_launch = true
  tags                    = { Name = "${local.name}-public-${count.index}" }
}

resource "aws_subnet" "private" {
  count             = 2
  vpc_id            = aws_vpc.main.id
  cidr_block        = cidrsubnet(aws_vpc.main.cidr_block, 8, count.index + 10)
  availability_zone = data.aws_availability_zones.available.names[count.index]
  tags              = { Name = "${local.name}-private-${count.index}" }
}

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.main.id
  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.main.id
  }
}

resource "aws_route_table_association" "public" {
  count          = 2
  subnet_id      = aws_subnet.public[count.index].id
  route_table_id = aws_route_table.public.id
}

# Internet -> ALB -> API -> database. Each group accepts traffic only from the one before it.
resource "aws_security_group" "alb" {
  name   = "${local.name}-alb"
  vpc_id = aws_vpc.main.id
}

resource "aws_security_group" "api" {
  name   = "${local.name}-api"
  vpc_id = aws_vpc.main.id
}

resource "aws_security_group" "db" {
  name   = "${local.name}-db"
  vpc_id = aws_vpc.main.id
}

resource "aws_vpc_security_group_ingress_rule" "alb_http" {
  security_group_id = aws_security_group.alb.id
  cidr_ipv4         = "0.0.0.0/0"
  from_port         = 80
  to_port           = 80
  ip_protocol       = "tcp"
}

resource "aws_vpc_security_group_ingress_rule" "api_from_alb" {
  security_group_id            = aws_security_group.api.id
  referenced_security_group_id = aws_security_group.alb.id
  from_port                    = 8080
  to_port                      = 8080
  ip_protocol                  = "tcp"
}

resource "aws_vpc_security_group_ingress_rule" "db_from_api" {
  security_group_id            = aws_security_group.db.id
  referenced_security_group_id = aws_security_group.api.id
  from_port                    = 5432
  to_port                      = 5432
  ip_protocol                  = "tcp"
}

resource "aws_vpc_security_group_egress_rule" "all" {
  for_each          = { alb = aws_security_group.alb.id, api = aws_security_group.api.id }
  security_group_id = each.value
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "-1"
}
```

- `cidrsubnet("10.0.0.0/16", 8, 0)` দেয় `10.0.0.0/24`, আর `count.index + 10` দেয় `10.0.10.0/24`, `10.0.11.0/24`। হাতে CIDR লেখার ভুল এতে কমে।
- Private subnet-এর জন্য কোনো route table নেই, তাই সেগুলো VPC-র মূল table পায়, যেটায় internet-এর কোনো পথ নেই। Database-এর জন্য ঠিক এটাই চাই।
- Security group তিনটা একটার পরে একটা জোড়া। খেয়াল করুন, database-এ কোনো egress rule নেই। **Terraform security group বানালে AWS-এর ডিফল্ট "বাইরে সব খোলা" rule-টা সরিয়ে দেয়**, console তা রাখে। এই পার্থক্য জানা না থাকলে "Terraform দিয়ে বানালে timeout" নিয়ে অনেক সময় যায়।

### data.tf

**`terraform/data.tf`**

```hcl
resource "aws_ecr_repository" "api" {
  name                 = "${local.name}-api"
  image_tag_mutability = "IMMUTABLE"
  force_delete         = true
  image_scanning_configuration {
    scan_on_push = true
  }
}

resource "aws_ecr_lifecycle_policy" "api" {
  repository = aws_ecr_repository.api.name
  policy = jsonencode({
    rules = [{
      rulePriority = 1
      description  = "Keep the last 20 images"
      selection    = { tagStatus = "any", countType = "imageCountMoreThan", countNumber = 20 }
      action       = { type = "expire" }
    }]
  })
}

# "ephemeral" and the "_wo" arguments keep the password out of the state file.
ephemeral "random_password" "db" {
  length  = 32
  special = false
}

resource "aws_secretsmanager_secret" "db" {
  name                    = "${local.name}/db-password"
  recovery_window_in_days = 0
}

resource "aws_secretsmanager_secret_version" "db" {
  secret_id                = aws_secretsmanager_secret.db.id
  secret_string_wo         = ephemeral.random_password.db.result
  secret_string_wo_version = 1
}

ephemeral "aws_secretsmanager_secret_version" "db" {
  secret_id = aws_secretsmanager_secret_version.db.secret_id
}

resource "aws_db_subnet_group" "main" {
  name       = local.name
  subnet_ids = aws_subnet.private[*].id
}

resource "aws_db_instance" "main" {
  identifier              = local.name
  engine                  = "postgres"
  engine_version          = "17"
  instance_class          = "db.t4g.micro"
  allocated_storage       = 20
  storage_type            = "gp3"
  storage_encrypted       = true
  db_name                 = "tasks"
  username                = "tasks"
  password_wo             = ephemeral.aws_secretsmanager_secret_version.db.secret_string
  password_wo_version     = 1
  db_subnet_group_name    = aws_db_subnet_group.main.name
  vpc_security_group_ids  = [aws_security_group.db.id]
  publicly_accessible     = false
  backup_retention_period = 1

  # Lab settings. For production: multi_az = true, deletion_protection = true, final snapshot on.
  multi_az            = false
  deletion_protection = false
  skip_final_snapshot = true
}
```

Password-এর অংশটা একটু ঘুরপথে, কারণটা state:

```text
ephemeral random_password      value exists only while terraform runs
        | secret_string_wo     write-only: sent to AWS, never saved in state
        v
Secrets Manager  <--- ephemeral read ---+
        |                               |
        |                          password_wo of RDS
        v
ECS execution role reads it when a task starts
```

- `ephemeral` মান plan বা state কোনোটাতেই লেখা হয় না।
- প্রতিবার চালালে `random_password` নতুন মান বানায়, কিন্তু `_wo` ঘর পাঠানো হয় **শুধু `_wo_version` বদলালে**। তাই password এমনি এমনি বদলায় না। বদলাতে চাইলে **দুটো** version-ই 2 করুন, তারপর নতুন ECS deployment দিন, কারণ চলমান task পুরোনো password নিয়ে আছে।
- `recovery_window_in_days = 0` ল্যাবের জন্য: মুছলে সাথে সাথে মোছে। না দিলে secret 30 দিন "মোছার অপেক্ষায়" থাকে, আর একই নামে আবার বানাতে গেলে error আসে।
- `skip_final_snapshot = true` আর `deletion_protection = false` থাকলে `destroy` database পুরো মুছে দেয়। Production-এ তিনটা setting-ই উল্টো করুন, comment-এ লেখা আছে।

### ecs.tf

**`terraform/ecs.tf`**

```hcl
resource "aws_cloudwatch_log_group" "api" {
  name              = "/ecs/${local.name}-api"
  retention_in_days = 7
}

resource "aws_ecs_cluster" "main" {
  name = local.name
}

data "aws_iam_policy_document" "ecs_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["ecs-tasks.amazonaws.com"]
    }
  }
}

# Execution role: used by ECS itself to pull the image, read the secret and write logs.
resource "aws_iam_role" "execution" {
  name               = "${local.name}-execution"
  assume_role_policy = data.aws_iam_policy_document.ecs_assume.json
}

resource "aws_iam_role_policy_attachment" "execution" {
  role       = aws_iam_role.execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

resource "aws_iam_role_policy" "read_secret" {
  name = "read-db-password"
  role = aws_iam_role.execution.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = "secretsmanager:GetSecretValue"
      Resource = aws_secretsmanager_secret.db.arn
    }]
  })
}

# Task role: used by your code when it calls AWS (S3, SQS ...). It has no permission yet.
resource "aws_iam_role" "task" {
  name               = "${local.name}-task"
  assume_role_policy = data.aws_iam_policy_document.ecs_assume.json
}

resource "aws_ecs_task_definition" "api" {
  family                   = "${local.name}-api"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = 256
  memory                   = 512
  execution_role_arn       = aws_iam_role.execution.arn
  task_role_arn            = aws_iam_role.task.arn

  runtime_platform {
    operating_system_family = "LINUX"
    cpu_architecture        = "X86_64"
  }

  container_definitions = jsonencode([{
    name         = "api"
    image        = "${aws_ecr_repository.api.repository_url}:${var.image_tag}"
    essential    = true
    portMappings = [{ containerPort = 8080, protocol = "tcp" }]
    environment = [
      { name = "Db__Host", value = aws_db_instance.main.address },
      { name = "Db__Name", value = "tasks" },
      { name = "Db__User", value = "tasks" }
    ]
    secrets = [
      { name = "Db__Password", valueFrom = aws_secretsmanager_secret.db.arn }
    ]
    stopTimeout = 30
    logConfiguration = {
      logDriver = "awslogs"
      options = {
        awslogs-group         = aws_cloudwatch_log_group.api.name
        awslogs-region        = var.region
        awslogs-stream-prefix = "api"
      }
    }
  }])
}

resource "aws_lb" "main" {
  name               = local.name
  load_balancer_type = "application"
  subnets            = aws_subnet.public[*].id
  security_groups    = [aws_security_group.alb.id]
}

resource "aws_lb_target_group" "api" {
  name                 = "${local.name}-api"
  port                 = 8080
  protocol             = "HTTP"
  target_type          = "ip"
  vpc_id               = aws_vpc.main.id
  deregistration_delay = 20

  health_check {
    path                = "/health/ready"
    interval            = 15
    healthy_threshold   = 2
    unhealthy_threshold = 3
    matcher             = "200"
  }
}

resource "aws_lb_listener" "http" {
  load_balancer_arn = aws_lb.main.arn
  port              = 80
  protocol          = "HTTP"
  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.api.arn
  }
}

resource "aws_ecs_service" "api" {
  name                              = "api"
  cluster                           = aws_ecs_cluster.main.id
  task_definition                   = aws_ecs_task_definition.api.arn
  desired_count                     = 2
  launch_type                       = "FARGATE"
  health_check_grace_period_seconds = 60

  # Public IP only so the lab needs no NAT Gateway. The security group still allows the ALB alone.
  network_configuration {
    subnets          = aws_subnet.public[*].id
    security_groups  = [aws_security_group.api.id]
    assign_public_ip = true
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.api.arn
    container_name   = "api"
    container_port   = 8080
  }

  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }

  # CI registers new task definitions and autoscaling changes the count. Terraform must not undo them.
  lifecycle {
    ignore_changes = [task_definition, desired_count]
  }

  depends_on = [aws_lb_listener.http]
}

resource "aws_appautoscaling_target" "api" {
  service_namespace  = "ecs"
  resource_id        = "service/${aws_ecs_cluster.main.name}/${aws_ecs_service.api.name}"
  scalable_dimension = "ecs:service:DesiredCount"
  min_capacity       = 2
  max_capacity       = 6
}

resource "aws_appautoscaling_policy" "cpu" {
  name               = "cpu-60"
  policy_type        = "TargetTrackingScaling"
  service_namespace  = aws_appautoscaling_target.api.service_namespace
  resource_id        = aws_appautoscaling_target.api.resource_id
  scalable_dimension = aws_appautoscaling_target.api.scalable_dimension
  target_tracking_scaling_policy_configuration {
    target_value = 60
    predefined_metric_specification {
      predefined_metric_type = "ECSServiceAverageCPUUtilization"
    }
  }
}

output "url" {
  value = "http://${aws_lb.main.dns_name}"
}
```

ফাইল 13-এর ল্যাব B-র সাথে মিলিয়ে পড়ুন, একই জিনিস। নতুন যা আছে:

- Execution role-এ **একটা** secret পড়ার অনুমতি, `*` না। Task role খালি, কারণ app এখনো AWS-এর কিছু ডাকে না।
- Health check এবার `/health/ready`, মানে database-সহ। `/health/ready` শুধু `SELECT 1` চালায়, table আছে কিনা দেখে না। প্রথমবার চালানোর ক্রমে এটা কাজে লাগবে।
- `ignore_changes = [task_definition, desired_count]`: এরপর থেকে নতুন version ছাড়বে CI, আর সংখ্যা বদলাবে autoscaling। এটা না থাকলে পরের `terraform apply` app-কে চুপচাপ পুরোনো version-এ ফিরিয়ে দিত। এর উল্টো দিকও আছে: Terraform-এ environment variable বা memory বদলালে নতুন revision হয়, কিন্তু **service সেটা পরের CI deploy-এর আগে নেয় না**।
- Redis নেই, তাই এখানে `/visits` 503 দেয়। দরকার হলে ElastiCache যোগ করে `Redis__Host` দিন।

### github-oidc.tf

**`terraform/github-oidc.tf`**

```hcl
# GitHub proves who it is with a short-lived token, so no AWS key is stored in GitHub.
resource "aws_iam_openid_connect_provider" "github" {
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}

resource "aws_iam_role" "deploy" {
  name = "${local.name}-github-deploy"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Action    = "sts:AssumeRoleWithWebIdentity"
      Principal = { Federated = aws_iam_openid_connect_provider.github.arn }
      Condition = {
        StringEquals = {
          "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com"
          "token.actions.githubusercontent.com:sub" = "repo:${var.github_repo}:environment:production"
        }
      }
    }]
  })
}

resource "aws_iam_role_policy" "deploy" {
  name = "deploy"
  role = aws_iam_role.deploy.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      { Effect = "Allow", Action = "ecr:GetAuthorizationToken", Resource = "*" },
      {
        Effect = "Allow"
        Action = [
          "ecr:BatchCheckLayerAvailability", "ecr:BatchGetImage", "ecr:CompleteLayerUpload",
          "ecr:GetDownloadUrlForLayer", "ecr:InitiateLayerUpload", "ecr:PutImage", "ecr:UploadLayerPart"
        ]
        Resource = aws_ecr_repository.api.arn
      },
      {
        Effect   = "Allow"
        Action   = ["ecs:DescribeTaskDefinition", "ecs:RegisterTaskDefinition"]
        Resource = "*"
      },
      {
        Effect   = "Allow"
        Action   = ["ecs:RunTask", "ecs:DescribeTasks", "ecs:UpdateService", "ecs:DescribeServices"]
        Resource = "arn:aws:ecs:${var.region}:${data.aws_caller_identity.current.account_id}:*"
      },
      {
        Effect    = "Allow"
        Action    = "iam:PassRole"
        Resource  = [aws_iam_role.execution.arn, aws_iam_role.task.arn]
        Condition = { StringEquals = { "iam:PassedToService" = "ecs-tasks.amazonaws.com" } }
      }
    ]
  })
}

output "deploy_role_arn" {
  value = aws_iam_role.deploy.arn
}

# CI needs these to run the migration as a one-off task in the same network.
output "public_subnets" {
  value = join(",", aws_subnet.public[*].id)
}

output "api_security_group" {
  value = aws_security_group.api.id
}
```

GitHub Actions কীভাবে password ছাড়া AWS-এ ঢোকে:

```text
GitHub job                     AWS STS
   | signed token: "I am repo X, environment production"
   |----------------------------->| signature ok? aud ok? sub matches trust policy?
   |<-----------------------------| temporary keys for role tasks-github-deploy
   | push image, run task, update service
```

`sub`-এর শর্তটাই পুরো নিরাপত্তা। এটা বাদ দিলে GitHub-এর **যেকোনো** repository আপনার account-এ ঢুকতে পারত। এখানে শর্ত হলো নির্দিষ্ট repo, আর সেই job যেটা `production` environment-এ চলে।

**`sub`-এর আকার repo-র বয়সের ওপর নির্ভর করে।** 15 জুলাই 2026-এর পরে বানানো, নাম বদলানো বা হাতবদল হওয়া repository-তে GitHub নামের সাথে স্থায়ী ID জুড়ে দেয়, যাতে কেউ মুছে ফেলা নাম আবার নিয়ে আপনার role না পায়:

| Repo | `github_repo`-এর মান |
|---|---|
| 15 জুলাই 2026-এর আগের | `octo-org/octo-repo` |
| পরের | `octo-org@123456/octo-repo@456789` |

ID দুটো বের করা (private repo হলে login করা `gh api repos/OWNER/REPO` দিয়ে):

```bash
curl -s https://api.github.com/repos/OWNER/REPO | jq '{owner: .owner.id, repo: .id}'
```

ভুল আকার দিলে workflow-তে `Not authorized to perform sts:AssumeRoleWithWebIdentity` আসে।

আরেকটা ফাঁদ: একটা AWS account-এ GitHub-এর OIDC provider **একটাই** থাকতে পারে। অন্য project আগে বানিয়ে থাকলে `EntityAlreadyExists` আসবে। তখন ওই `resource`-টা বদলে `data "aws_iam_openid_connect_provider"` ব্যবহার করুন।

## 7. প্রথমবার চালানোর ক্রম

এখানে একটা ডিম-মুরগির সমস্যা আছে। ECS service চালু হতে ECR-এ image চাই, কিন্তু ECR নিজেই এই code দিয়ে তৈরি হয়। একবারে সব `apply` দিলে service `tasks-api:bootstrap` image খুঁজবে, পাবে না, আর circuit breaker প্রথম deployment-কে ব্যর্থ ধরে থেমে যাবে। তাই প্রথমবার ধাপে ধাপে।

### ল্যাব: শূন্য থেকে চলমান app

**ধাপ ১: নিজের মান দিন।** `terraform/terraform.tfvars` file-এ:

```hcl
github_repo = "your-name/your-repo"
image_tag   = "v1"
```

`image_tag` এখানে লিখে রাখুন, command-এ `-var` দিয়ে না। পরের বার `-var` দিতে ভুলে গেলে task definition আবার `bootstrap` হয়ে যেত।

**ধাপ ২: শুধু registry বানান।**

```bash
cd terraform
terraform init
terraform apply -target=aws_ecr_repository.api
```

`-target` মানে "শুধু এটা আর এর যা লাগে"। Terraform একটা warning দেবে যে এটা নিয়মিত ব্যবহারের জিনিস না। ঠিকই বলে, এখানে একবারই লাগছে।

**ধাপ ৩: image পাঠান।**

```bash
cd ..
REGISTRY=$(aws sts get-caller-identity --query Account --output text).dkr.ecr.ap-south-1.amazonaws.com
aws ecr get-login-password | docker login --username AWS --password-stdin $REGISTRY
docker build --build-arg APP_VERSION=v1 -t $REGISTRY/tasks-api:v1 Tasks.Api
docker push $REGISTRY/tasks-api:v1
```

**ধাপ ৪: বাকি সব।**

```bash
cd terraform
terraform plan -out=app.tfplan
terraform apply app.tfplan
```

RDS তৈরি হতে সাধারণত কয়েক মিনিট লাগে, বাকিগুলো দ্রুত। শেষে `url` আর অন্য output দেখাবে। `apply` শেষ মানে service **তৈরি** হয়েছে, task উঠে healthy হয়েছে এমন না:

```bash
aws ecs wait services-stable --cluster tasks --services api
curl -s $(terraform output -raw url)/health/ready
```

`Healthy` আসবে, কারণ database-এ connect করা যাচ্ছে। কিন্তু `/tasks` এখনো 500 দেবে, কারণ table নেই।

**ধাপ ৫: migration চালান।** একই image, একই network, শুধু command আলাদা:

```bash
SUBNETS=$(terraform output -raw public_subnets)
SG=$(terraform output -raw api_security_group)

TASK=$(aws ecs run-task --cluster tasks --task-definition tasks-api \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[$SUBNETS],securityGroups=[$SG],assignPublicIp=ENABLED}" \
  --overrides '{"containerOverrides":[{"name":"api","command":["--migrate"]}]}' \
  --query 'tasks[0].taskArn' --output text)

aws ecs wait tasks-stopped --cluster tasks --tasks $TASK
aws ecs describe-tasks --cluster tasks --tasks $TASK \
  --query 'tasks[0].containers[0].exitCode'
```

`0` মানে সফল। অন্য কিছু হলে `aws logs tail /ecs/tasks-api --since 10m`।

**ধাপ ৬: পরীক্ষা।**

```bash
URL=$(terraform output -raw url)
curl -s -X POST $URL/tasks -H 'Content-Type: application/json' -d '{"title":"from AWS"}'
curl -s $URL/tasks
```

**ধাপ ৭: CI-কে চাবি দিন।** GitHub-এ repo-র Settings-এ `production` নামে একটা environment বানান, আর Variables-এ (secret না, এগুলো গোপন কিছু না):

| Variable | মান |
|---|---|
| `AWS_DEPLOY_ROLE` | `terraform output -raw deploy_role_arn` |
| `PUBLIC_SUBNETS` | `terraform output -raw public_subnets` |
| `API_SECURITY_GROUP` | `terraform output -raw api_security_group` |

এরপর থেকে `main`-এ push করলেই ফাইল 11-এর workflow image বানিয়ে, migration চালিয়ে, নতুন version ছাড়বে। হাতে ধাপ ৩ আর ৫ আর লাগবে না।

### সব মোছা

```bash
terraform destroy
```

`yes` লেখার আগে তালিকাটা পড়ুন। ECR-এর image, database আর secret সবই যাবে, ফেরত আনা যাবে না। State-এর bucket Terraform-এর বাইরে, ওটা আলাদা মুছতে হবে।

`destroy` মাঝপথে আটকালে কারণ সাধারণত হাতে যোগ করা কিছু, যেমন console থেকে VPC-তে বানানো একটা EC2। ওটা মুছে আবার চালান।

## 8. HTTPS যোগ করা

Domain থাকলে আরেকটা file, `https.tf`:

```hcl
variable "domain" {
  type        = string
  description = "Full name of the site, for example tasks.example.com"
}

variable "zone_name" {
  type        = string
  description = "Route 53 hosted zone that holds the name, for example example.com"
}

data "aws_route53_zone" "main" {
  name = var.zone_name
}

resource "aws_acm_certificate" "main" {
  domain_name       = var.domain
  validation_method = "DNS"
  lifecycle {
    create_before_destroy = true
  }
}

resource "aws_route53_record" "validation" {
  for_each = {
    for option in aws_acm_certificate.main.domain_validation_options : option.domain_name => option
  }
  zone_id = data.aws_route53_zone.main.zone_id
  name    = each.value.resource_record_name
  type    = each.value.resource_record_type
  records = [each.value.resource_record_value]
  ttl     = 60
}

# Waits until ACM has seen the DNS record and issued the certificate.
resource "aws_acm_certificate_validation" "main" {
  certificate_arn         = aws_acm_certificate.main.arn
  validation_record_fqdns = [for record in aws_route53_record.validation : record.fqdn]
}

resource "aws_vpc_security_group_ingress_rule" "alb_https" {
  security_group_id = aws_security_group.alb.id
  cidr_ipv4         = "0.0.0.0/0"
  from_port         = 443
  to_port           = 443
  ip_protocol       = "tcp"
}

resource "aws_lb_listener" "https" {
  load_balancer_arn = aws_lb.main.arn
  port              = 443
  protocol          = "HTTPS"
  ssl_policy        = "ELBSecurityPolicy-TLS13-1-2-2021-06"
  certificate_arn   = aws_acm_certificate_validation.main.certificate_arn
  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.api.arn
  }
}

resource "aws_route53_record" "app" {
  zone_id = data.aws_route53_zone.main.zone_id
  name    = var.domain
  type    = "A"
  alias {
    name                   = aws_lb.main.dns_name
    zone_id                = aws_lb.main.zone_id
    evaluate_target_health = true
  }
}
```

আর `ecs.tf`-এর port 80-র listener-এর `default_action` বদলে redirect দিন:

```hcl
default_action {
  type = "redirect"
  redirect {
    port        = "443"
    protocol    = "HTTPS"
    status_code = "HTTP_301"
  }
}
```

`aws_acm_certificate_validation` AWS-এর কোনো জিনিস না, একটা অপেক্ষা। এটা না থাকলে listener এমন certificate লাগাতে যেত যেটা তখনো issue হয়নি।

## 9. Drift, import, আর নাম বদলানো

**Drift** মানে কেউ console-এ গিয়ে কিছু বদলেছে, আর code-এর সাথে বাস্তব মিলছে না।

### ল্যাব: drift দেখা

Console বা CLI থেকে ALB-র security group-এ 81 port খুলুন, আর log group-এর retention 30 দিন করুন। তারপর:

```bash
terraform plan
```

Retention-এর পাশে `~` দেখবেন, `30 -> 7`। কিন্তু 81 port-এর rule-টা **দেখাবে না**। কারণ Terraform শুধু state-এ থাকা জিনিসের খবর রাখে, আর এই code-এ প্রতিটা rule আলাদা resource। হাতে যোগ করা নতুন জিনিস তার চোখে নেই। তাই production-এ console-এর লেখার অনুমতিই কমিয়ে রাখা হয়, আর CloudTrail-এ নজর রাখা হয়।

Drift পেলে দুটো সৎ উপায়: `apply` দিয়ে code-এ যা আছে তাতে ফেরানো, অথবা বদলটা ঠিক ছিল মনে হলে code-এ লেখা।

**আগে থেকে থাকা জিনিস Terraform-এর হাতে আনা**:

```hcl
import {
  to = aws_s3_bucket.uploads
  id = "my-old-bucket"
}
```

```bash
terraform plan -generate-config-out=generated.tf
```

Terraform বাস্তব থেকে code লিখে দেয়। ওটা খসড়া, পড়ে ছেঁটে নিন। লক্ষ্য হলো শেষে `plan`-এ `No changes` আসা।

**Code-এ নাম বদলানো**: `aws_ecs_cluster.main`-কে `aws_ecs_cluster.tasks` লিখলে Terraform ভাবে পুরোনোটা মুছে নতুন বানাতে হবে। বলে দিন যে এটা একই জিনিস:

```hcl
moved {
  from = aws_ecs_cluster.main
  to   = aws_ecs_cluster.tasks
}
```

**Terraform-এর হাত থেকে ছাড়া, কিন্তু না মোছা**:

```hcl
removed {
  from = aws_s3_bucket.uploads
  lifecycle {
    destroy = false
  }
}
```

## 10. Module আর একাধিক environment

**Module** মানে `.tf` file-এর একটা folder, যাকে function-এর মতো ডাকা যায়: `variable` হলো parameter, `output` হলো return।

```hcl
module "app" {
  source = "../../modules/fargate-app"

  name          = "tasks"
  environment   = "staging"
  desired_count = 1
  db_class      = "db.t4g.micro"
}
```

Staging আর production আলাদা রাখার সবচেয়ে সোজা গঠন হলো আলাদা folder, আলাদা state:

```text
infra/
  modules/fargate-app/     main.tf  variables.tf  outputs.tf
  envs/
    staging/               main.tf  (calls the module, small sizes)
    production/            main.tf  (calls the module, multi_az = true)
```

- আলাদা state মানে staging-এর ভুল production ছুঁতে পারে না। আরও ভালো হলো আলাদা AWS account।
- `terraform workspace` একই code-এ অনেক state দেয়, কিন্তু পর্দায় বোঝা যায় না আপনি কোনটায় আছেন। Production আলাদা করার জন্য এর ওপর ভরসা না করাই ভালো।
- Module তখনই বানান যখন দ্বিতীয়বার লাগছে। একবার ব্যবহারের module শুধু পড়া কঠিন করে।
- বাইরের module (যেমন Terraform Registry-র VPC module) নিলে `version` নির্দিষ্ট করুন।

**বড় project-এ state ভাগ করুন**: network, database আর app আলাদা state-এ। প্রতিদিন বদলানো app-এর `plan` দ্রুত হয়, আর ভুল `destroy` database পর্যন্ত যায় না।

## 11. Team-এ আর CI-তে

Infrastructure বদলানোর স্বাভাবিক পথ:

1. Branch-এ `.tf` বদলান, pull request খুলুন।
2. CI চালায় `terraform fmt -check`, `terraform validate`, `terraform plan`, আর plan-টা PR-এ দেখায়।
3. আরেকজন **code না, plan** পড়ে approve করে।
4. Merge-এর পরে CI সেই plan-ই `apply` করে।
5. রোজ রাতে একবার `terraform plan -detailed-exitcode`। Exit code 2 মানে drift, খবর পাঠান।

Plan চালানোর role-এর শুধু পড়ার অনুমতি থাকুক, আর `apply`-এর role শুধু `main` branch-এর জন্য। PR থেকে `apply`-এর role নেওয়া গেলে যে কেউ PR খুলে আপনার account চালাতে পারবে। Plan file-এর ভেতরেও গোপন মান থাকতে পারে, তাই public repo-তে artifact হিসেবে রাখবেন না।

Code-এ নিরাপত্তার ভুল ধরতে (খোলা S3 bucket, `0.0.0.0/0`-তে SSH) Trivy-র একটা mode আছে: `trivy config terraform/`।

## 12. অন্য tool-এর সাথে তুলনা

| Tool | ভাষা | State কোথায় | কখন |
|---|---|---|---|
| Terraform | HCL | আপনি রাখেন | অনেক cloud বা service একসাথে, চাকরির বাজারে সবচেয়ে চেনা |
| OpenTofu | HCL, Terraform-এর open source fork | আপনি রাখেন, state encryption built-in | Terraform-এর licence (BSL) নিয়ে আপত্তি থাকলে |
| CloudFormation | YAML/JSON | AWS রাখে | শুধু AWS, বাইরের tool চাই না |
| AWS CDK | C#, TypeScript, Python | CloudFormation-এর মাধ্যমে AWS | শুধু AWS, আর দল HCL-এর বদলে programming language চায় |
| Ansible | YAML | নেই | Server-এর **ভেতরের** কাজ: package, config file, user |

- CDK-র C# রূপ আছে, .NET developer-এর জন্য লোভনীয়। তবে শেষে CloudFormation-ই চলে, তাই আটকালে CloudFormation-এর error পড়তে হয়। "CDK for Terraform" আলাদা জিনিস ছিল, HashiCorp সেটা ডিসেম্বর 2025-এ বন্ধ করেছে।
- Terraform আর Ansible প্রতিদ্বন্দ্বী না। Terraform server **বানায়**, Ansible server-এর **ভেতরে** সাজায়। Container আর Fargate নিলে ভেতরে সাজানোর কাজটা Dockerfile করে ফেলে, তাই Ansible-এর দরকার কমে। ফাইল 10-এর একা server-এর জন্য Ansible ভালো মানায়।

## 13. যা যা ভুল হয়

| লক্ষণ | কারণ | সমাধান |
|---|---|---|
| `Error acquiring the state lock` | আরেকজন চালাচ্ছে, বা আগেরটা মাঝপথে থেমেছে | নিশ্চিত হয়ে `force-unlock` |
| `EntityAlreadyExists`, `already exists` | জিনিসটা আছে, state-এ নেই | `import` block |
| Plan প্রতিবার একই বদল দেখায় | AWS মানটা অন্যভাবে ফেরত দেয়, বা অন্য কেউ (autoscaling) বদলায় | AWS-এর মতো করে লিখুন, বা `ignore_changes` |
| `DependencyViolation` মোছার সময় | হাতে বানানো কিছু ওই VPC বা security group ধরে আছে | ওটা খুঁজে মুছুন |
| `Provider produced inconsistent result` | Provider-এর bug, প্রায়ই আবার চালালে যায় | আবার `apply`, provider update |
| এক জায়গায় ছোট বদল, plan-এ অনেক `-/+` | `count`-এর নম্বর সরে গেছে, বা নাম বদলেছে | `for_each`, `moved` |
| `apply` মাঝপথে থেমে গেছে | যা হয়েছে তা state-এ আছে | কারণ ঠিক করে আবার `apply`, শুরু থেকে না |

শেষ সারিটা মনে রাখুন। Terraform rollback করে না। অর্ধেক হয়ে থামলে সামনে এগিয়ে ঠিক করতে হয়।

## নিজেকে পরীক্ষা করুন

**1. `variable`-এ `sensitive = true` দিয়ে password দিলেন। State file কি নিরাপদ?**

<details><summary>উত্তর</summary>

না। `sensitive` শুধু পর্দায় আর log-এ দেখানো বন্ধ করে, state-এ মানটা খোলাই থাকে। State-এ না রাখতে হলে `ephemeral` মান আর `_wo` (write-only) ঘর লাগে।

</details>

**2. `terraform.tfstate` মুছে গেছে, backup-ও নেই। চলমান app-এর কী হবে, আর আপনি কী করবেন?**

<details><summary>উত্তর</summary>

App চলতে থাকবে, state শুধু Terraform-এর খাতা। কিন্তু Terraform আর কিছু চিনবে না, `apply` দিলে আবার বানাতে যাবে। প্রতিটা জিনিস `import` block দিয়ে ফেরত আনতে হবে, যতক্ষণ না `plan` বলে `No changes`। এই কষ্ট এড়াতেই S3 backend-এ versioning।

</details>

**3. Plan-এ `aws_db_instance.main` এর পাশে `-/+`। কী করবেন?**

<details><summary>উত্তর</summary>

থামুন। এর মানে database মুছে নতুন, খালি database হবে। `# forces replacement` লেখা ঘরটা খুঁজে বদলটা ফেরান। বদলটা সত্যিই দরকার হলে আগে snapshot নিয়ে ডেটা সরানোর পরিকল্পনা করুন।

</details>

**4. `ignore_changes`-এ `task_definition` না থাকলে কী হতো?**

<details><summary>উত্তর</summary>

CI নতুন version ছাড়ার পরে কেউ অন্য কারণে `terraform apply` দিলে Terraform দেখত service তার জানা revision-এ নেই, আর সেটাকে পুরোনো revision-এ ফিরিয়ে দিত। মানে কেউ একটা tag বদলাতে গিয়ে production-কে পুরোনো version-এ নামিয়ে দিত।

</details>

**5. কেউ console থেকে security group-এ একটা নতুন rule যোগ করেছে, কিন্তু `terraform plan` বলছে `No changes`। কেন?**

<details><summary>উত্তর</summary>

এই code-এ প্রতিটা rule আলাদা resource, আর Terraform শুধু state-এ থাকা resource মিলিয়ে দেখে। হাতে বানানো rule state-এ নেই, তাই সে জানেই না। CloudTrail বা AWS Config দিয়ে এগুলো ধরতে হয়।

</details>

**6. নতুন repo, workflow বলছে `Not authorized to perform sts:AssumeRoleWithWebIdentity`। কোথায় দেখবেন?**

<details><summary>উত্তর</summary>

Role-এর trust policy-র `sub` শর্ত আর token-এর আসল `sub` মিলছে কিনা। তিনটা চেনা কারণ: 15 জুলাই 2026-এর পরের repo-তে `sub`-এ ID থাকে কিন্তু policy-তে নেই, job-এ `environment: production` লেখা নেই, বা workflow-তে `id-token: write` permission নেই।

</details>

**7. প্রথমবার একবারে পুরো `apply` দিলে ECS service চালু হয় না কেন?**

<details><summary>উত্তর</summary>

ECR তখনই তৈরি হলো, ভেতরে image নেই। Task `CannotPullContainerError` দিয়ে মরে, আর প্রথম deployment বলে circuit breaker-এর ফেরার জায়গাও নেই। তাই আগে শুধু ECR, তারপর image push, তারপর বাকিটা।

</details>
