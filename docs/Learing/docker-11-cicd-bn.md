# Docker 11: CI/CD, GitHub Actions দিয়ে

`git push` করলে test চলবে, image তৈরি হবে, দুর্বলতা scan হবে, registry-তে যাবে, তারপর server বা AWS-এ উঠবে, আর খারাপ হলে নিজে আগের version-এ ফিরবে। এই ফাইল শেষে সেই পুরো পথ আপনি নিজে লিখতে আর debug করতে পারবেন।

## 1. CI, CD আর CD

| নাম | মানে | প্রশ্নটা |
|---|---|---|
| Continuous Integration | প্রতি push-এ build আর test | এই code কি ভাঙা? |
| Continuous Delivery | প্রতিটা ভালো build যেকোনো সময় deploy-যোগ্য, মানুষ button চাপে | এখন কি release করা যায়? |
| Continuous Deployment | ভালো build নিজেই production-এ যায় | মানুষের কি আদৌ থাকা দরকার? |

ছোট থেকে শুরু করুন: আগে CI, তারপর এক click-এর deploy, শেষে automatic। Test-এ ভরসা না জন্মানো পর্যন্ত পুরো automatic করবেন না।

### ভালো pipeline-এর চার নিয়ম

1. **একবার build, সব জায়গায় একই image।** Staging-এর জন্য এক build আর production-এর জন্য আরেক build মানে যা test করলেন তা চালালেন না। Environment বদলালে শুধু config বদলাবে।
2. **দ্রুত ব্যর্থ হও।** Lint আর unit test আগে, ধীর test পরে। ১০ মিনিটের বেশি লাগলে লোকে অপেক্ষা করা ছেড়ে দেয়।
3. **প্রতিটা release চেনা যায়।** Image tag হলো Git commit SHA। Production-এ কী চলছে তার উত্তর এক command-এ।
4. **Pipeline-ই একমাত্র রাস্তা।** হাতে SSH করে বদলানো জিনিস পরের deploy-তে হারায়, আর কেউ জানে না কী বদলেছিল।

## 2. Branch আর environment

```text
 feature branch --PR--> main --auto--> staging --approve--> production
                  |
                  +-- verify job must be green before merge
```

- ছোট branch, এক-দুই দিনের বেশি না। পুরোনো branch মানেই merge conflict।
- `main` সবসময় deploy-যোগ্য। GitHub-এ branch protection দিয়ে `verify` job সবুজ হওয়া বাধ্যতামূলক করুন।
- অর্ধেক হওয়া feature `main`-এ যেতে পারে feature flag-এর পেছনে, বন্ধ অবস্থায়।

## 3. GitHub Actions-এর শব্দগুলো

| শব্দ | মানে |
|---|---|
| Workflow | `.github/workflows/`-এর একটা YAML file |
| Event | কী ঘটলে চলবে: `push`, `pull_request`, `schedule`, `workflow_dispatch` (হাতে) |
| Job | এক machine-এ চলা ধাপের দল। Job-গুলো একসাথে চলে, `needs` দিলে ক্রমে |
| Step | একটা command (`run`) বা তৈরি action (`uses`) |
| Runner | যে machine-এ চলে। GitHub-এর দেওয়া বা নিজের (self-hosted) |
| Secret, variable | `secrets.X` গোপন ও log-এ ঢাকা, `vars.X` সাধারণ setting |
| Environment | `production`-এর মতো নাম, নিজের secret আর approval নিয়ম সহ |

প্রতিটা job নতুন, খালি machine পায়। এক job-এর file আরেক job-এ থাকে না। Image পাঠাতে হয় registry দিয়ে, file পাঠাতে হয় artifact দিয়ে।

> Public repo-তে self-hosted runner ব্যবহার করবেন না। বাইরের যে কেউ pull request পাঠিয়ে আপনার machine-এ code চালাতে পারে।

## 4. পথ ১: এক server-এ deploy

ফাইল 10-এর server-এর জন্য। Registry হিসেবে GitHub-এর নিজের GHCR, তাই আলাদা account লাগে না।

**`.github/workflows/deploy-server.yml`**

```yaml
name: Deploy to one server

on:
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: production
  cancel-in-progress: false

jobs:
  image:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1

      - uses: docker/setup-buildx-action@f87e5991a6d7451dcb8d9637bfbc97413f497069 # v4.4.1

      - uses: docker/login-action@8aa5831fb8d48d8f76594c7ddde61ae58019f550 # v4.8.0
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - uses: docker/build-push-action@c3c9e263c25d99ce0380d002d59b67737d91b0dc # v7.4.0
        with:
          context: Tasks.Api
          push: true
          tags: ghcr.io/${{ github.repository_owner }}/tasks-api:${{ github.sha }}
          build-args: APP_VERSION=${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

  deploy:
    needs: image
    runs-on: ubuntu-latest
    environment: production
    steps:
      - name: Run deploy.sh on the server
        env:
          SSH_KEY: ${{ secrets.DEPLOY_SSH_KEY }}
          KNOWN_HOSTS: ${{ vars.DEPLOY_KNOWN_HOSTS }}
          TARGET: ${{ vars.DEPLOY_TARGET }}
          TAG: ${{ github.sha }}
        run: |
          install -m 700 -d ~/.ssh
          printf '%s\n' "$SSH_KEY" > ~/.ssh/id_ed25519
          printf '%s\n' "$KNOWN_HOSTS" > ~/.ssh/known_hosts
          chmod 600 ~/.ssh/id_ed25519
          # shellcheck disable=SC2029
          ssh "$TARGET" "/opt/tasks/deploy.sh $TAG"
```

### একবারের setup

Laptop-এ আলাদা একটা key বানান, নিজের key না:

```bash
ssh-keygen -t ed25519 -f deploy_key -N '' -C github-deploy
ssh-keyscan -t ed25519 SERVER_IP
```

Server-এ `deploy` user-এর `~/.ssh/authorized_keys`-এ public key বসান, সামনে সীমা দিয়ে:

```text
restrict,command="/opt/tasks/deploy-from-ci.sh" ssh-ed25519 AAAA... github-deploy
```

```bash
cat > /opt/tasks/deploy-from-ci.sh <<'EOF'
#!/usr/bin/env bash
# The only thing the CI key may do. The client's command arrives in SSH_ORIGINAL_COMMAND.
set -euo pipefail
tag="${SSH_ORIGINAL_COMMAND##* }"
[[ "$tag" =~ ^[0-9a-f]{40}$ ]] || { echo "bad tag" >&2; exit 1; }
exec /opt/tasks/deploy.sh "$tag"
EOF
chmod +x /opt/tasks/deploy-from-ci.sh
```

এতে key চুরি হলেও চোর shell পায় না, শুধু আগে থেকে তৈরি কোনো image deploy করতে পারে।

GitHub-এ Settings, তারপর Environments, তারপর `production`-এ দিন:

| নাম | ধরন | মান |
|---|---|---|
| `DEPLOY_SSH_KEY` | secret | `deploy_key` file-এর পুরো লেখা |
| `DEPLOY_KNOWN_HOSTS` | variable | `ssh-keyscan`-এর output |
| `DEPLOY_TARGET` | variable | `deploy@SERVER_IP` |

`known_hosts` বাদ দিয়ে `StrictHostKeyChecking=no` লেখা tutorial অনেক আছে। ওটা করলে মাঝপথে কেউ server সেজে বসলেও CI বুঝবে না।

Package private হলে server-কেও একবার login করতে হবে, শুধু `read:packages` অধিকারের token দিয়ে: `docker login ghcr.io`।

## 5. পথ ২: AWS ECS-এ deploy

এটা পূর্ণাঙ্গ pipeline। Pull request-এ শুধু `verify`, `main`-এ merge হলে `deploy`-ও।

**`.github/workflows/deploy.yml`**

```yaml
name: Build and deploy

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: deploy-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

env:
  AWS_REGION: ap-south-1

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1

      - name: Lint the Dockerfile
        run: docker run --rm -i hadolint/hadolint hadolint --failure-threshold warning - < Tasks.Api/Dockerfile

      - uses: docker/setup-buildx-action@f87e5991a6d7451dcb8d9637bfbc97413f497069 # v4.4.1

      - name: Build the image
        uses: docker/build-push-action@c3c9e263c25d99ce0380d002d59b67737d91b0dc # v7.4.0
        with:
          context: Tasks.Api
          load: true
          tags: tasks-api:dev
          cache-from: type=gha
          cache-to: type=gha,mode=max

      - name: Smoke test the whole stack
        run: |
          mkdir -p secrets
          openssl rand -hex 16 > secrets/db_password.txt
          docker compose up -d --wait --wait-timeout 90
          curl --fail http://localhost:8080/health/ready
          curl --fail -X POST http://localhost:8080/tasks -H 'Content-Type: application/json' -d '{"title":"smoke"}'

      - name: Show logs on failure
        if: failure()
        run: docker compose logs --tail 100

      - name: Scan for known vulnerabilities
        uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          image-ref: tasks-api:dev
          severity: HIGH,CRITICAL
          ignore-unfixed: true
          exit-code: "1"

  deploy:
    needs: verify
    if: github.event_name == 'push'
    runs-on: ubuntu-latest
    environment: production
    permissions:
      contents: read
      id-token: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1

      - uses: aws-actions/configure-aws-credentials@789683517d297d8e6dae7a179e3ab5483a61a739 # v6.3.3
        with:
          role-to-assume: ${{ vars.AWS_DEPLOY_ROLE }}
          aws-region: ${{ env.AWS_REGION }}

      - id: ecr
        uses: aws-actions/amazon-ecr-login@4e2d8e39d7a39068ab482ed3757ebcfbe06f5e47 # v2.2.1

      - uses: docker/setup-buildx-action@f87e5991a6d7451dcb8d9637bfbc97413f497069 # v4.4.1

      # Tags in ECR are immutable, so a re-run of this job must not push the same tag again.
      - id: image
        name: Is this commit already in ECR?
        run: |
          found="$(aws ecr batch-get-image --repository-name tasks-api \
            --image-ids imageTag="$GITHUB_SHA" --query 'length(images)' --output text)"
          echo "exists=$([ "$found" = 1 ] && echo true || echo false)" >> "$GITHUB_OUTPUT"

      - name: Build and push
        if: steps.image.outputs.exists == 'false'
        uses: docker/build-push-action@c3c9e263c25d99ce0380d002d59b67737d91b0dc # v7.4.0
        with:
          context: Tasks.Api
          push: true
          tags: ${{ steps.ecr.outputs.registry }}/tasks-api:${{ github.sha }}
          build-args: APP_VERSION=${{ github.sha }}
          cache-from: type=gha

      - name: Get the live task definition
        run: aws ecs describe-task-definition --task-definition tasks-api --query taskDefinition > task.json

      - id: render
        uses: aws-actions/amazon-ecs-render-task-definition@312c0ac6c469114106a46ec75c89d84f232c0ddc # v1.9.2
        with:
          task-definition: task.json
          container-name: api
          image: ${{ steps.ecr.outputs.registry }}/tasks-api:${{ github.sha }}

      - name: Migrate first, then roll out
        uses: aws-actions/amazon-ecs-deploy-task-definition@9063232df05ea8445e5f7a43715a5e9b8a5cfa9f # v2.6.5
        with:
          task-definition: ${{ steps.render.outputs.task-definition }}
          cluster: tasks
          service: api
          wait-for-service-stability: true
          run-task: true
          run-task-launch-type: FARGATE
          run-task-assign-public-IP: ENABLED
          run-task-subnets: ${{ vars.PUBLIC_SUBNETS }}
          run-task-security-groups: ${{ vars.API_SECURITY_GROUP }}
          run-task-container-overrides: '[{"name":"api","command":["--migrate"]}]'
          wait-for-task-stopped: true
```

### ধাপে ধাপে কেন

**`concurrency`**: একই PR-এ নতুন push এলে পুরোনো run বাতিল হয়, সময় বাঁচে। কিন্তু `main`-এ বাতিল হয় না, কারণ অর্ধেক হওয়া deploy মাঝপথে থামানো বিপদ।

**`permissions`**: উপরে সবার জন্য শুধু পড়ার অধিকার। যে job-এর বেশি লাগে সে নিজে চায়। চুরি হওয়া token দিয়ে তখন কম ক্ষতি হয়।

**`uses: ...@<40 অক্ষরের SHA>`**: Tag যে কেউ অন্য commit-এ সরিয়ে দিতে পারে। মার্চ ২০২৬-এ ঠিক এটাই হয়েছিল: আক্রমণকারী `aquasecurity/trivy-action`-এর ৭৭টার মধ্যে ৭৬টা version tag ক্ষতিকর commit-এ সরিয়ে দেয়, আর `@0.33.0`-এর মতো tag লেখা workflow-গুলো থেকে secret চুরি যায়। SHA বদলানো যায় না। পাশের comment-এ version রাখলে Dependabot বা Renovate নিজেই SHA নবায়নের PR দেয়।

**hadolint**: Dockerfile-এর সাধারণ ভুল ধরে। `--failure-threshold warning` না দিলে সামান্য info-level পরামর্শেও pipeline লাল হয়।

**একই commit আবার**: ECR-এ tag `IMMUTABLE`, তাই একই tag দুবার push করা যায় না। Push-এর পরের কোনো ধাপ ব্যর্থ হয়ে job আবার চালালে আগে দেখা হয় image আছে কিনা, থাকলে build বাদ।

**Smoke test**: আলাদা mock না বানিয়ে আসল compose stack চালানো হয়, database সহ। একটা task লিখে দেখা হয়। ছোট, কিন্তু migration, connection, secret আর proxy সব একসাথে পরীক্ষা হয়ে যায়।

**Trivy scan**: `ignore-unfixed: true` মানে যে দুর্বলতার সমাধান এখনো বেরোয়নি তা নিয়ে থামবে না, কারণ আপনার করার কিছু নেই।

**`environment: production`**: GitHub-এ এই environment-এ required reviewer দিলে deploy-এর আগে মানুষের অনুমতি লাগে। নিচের OIDC role-ও ঠিক এই নামের সাথে বাঁধা।

**Migration আগে**: `run-task` একই image দিয়ে আলাদা একটা task চালায় `--migrate` সহ, শেষ হওয়া পর্যন্ত অপেক্ষা করে, তারপর service update। App চালু হওয়ার সময় migration চালালে দুটো replica একসাথে একই table বানাতে গিয়ে ধাক্কা খেতে পারে।

**`wait-for-service-stability`**: না দিলে ECS নির্দেশ পেলেই job সবুজ, app উঠুক বা না উঠুক।

### OIDC: AWS key ছাড়া AWS

পুরোনো নিয়মে `AWS_ACCESS_KEY_ID` GitHub secret-এ রাখা হতো। সেই key স্থায়ী, একবার ফাঁস হলে যে কেউ যেকোনো জায়গা থেকে ব্যবহার করে। OIDC-তে কোনো key নেই:

```text
 GitHub job --(1) signed token: "I am repo X, environment production"--> AWS STS
 GitHub job <--(2) credentials valid for 1 hour------------------------- AWS STS
 GitHub job --(3) push image, update service---------------------------> ECR, ECS
```

AWS-এ বলা থাকে কোন repo আর কোন environment-এর token বিশ্বাস করবে। সেই Terraform ফাইল 14-তে (`github-oidc.tf`)। সবচেয়ে সাধারণ ভুল: `sub` condition-এ `repo:owner/*` লেখা, বা একেবারে না দেওয়া। তখন অন্য repo-ও আপনার role নিতে পারে।

১৫ জুলাই ২০২৬-এর পরে তৈরি repo-তে `sub`-এর নামের সাথে owner আর repo-র ID-ও থাকে। পুরো নিয়মটা ফাইল 14-তে।

Environment-এ তিনটা variable লাগে: `AWS_DEPLOY_ROLE`, `PUBLIC_SUBNETS`, `API_SECURITY_GROUP`। তিনটাই `terraform output` থেকে পাবেন।

### একটা ছাড়, জেনে নেওয়া ভালো

`verify` যে image পরীক্ষা করে, `deploy` ঠিক সেটা push করে না, একই commit থেকে আবার build করে। Cache থাকায় layer প্রায় সব একই, কিন্তু "একবার build"-এর নিয়ম কড়াভাবে মানা হলো না। কড়া হতে চাইলে `main`-এ আগে registry-তে push করুন, সেই digest-টাই test আর scan করুন, তারপর একই digest deploy। ছোট দলের জন্য উপরেরটা যথেষ্ট আর অনেক সোজা।

## 6. Test কতটা, কোথায়

```text
        /\        few      end-to-end: browser, slow, breaks easily
       /  \
      /----\      some     integration: real PostgreSQL in a container
     /------\
    /--------\    many     unit: business rules, milliseconds
```

.NET-এ integration test-এর জন্য Testcontainers দেখুন। Test নিজেই একটা PostgreSQL বা SQL Server container চালু করে, শেষে মুছে ফেলে। EF Core-এর InMemory provider-এ পাস করা query আসল SQL Server-এ ভাঙতে পারে, কারণ InMemory transaction, constraint বা SQL অনুবাদ কিছুই যাচাই করে না।

```csharp
await using var db = new PostgreSqlBuilder("postgres:17-alpine").Build();
await db.StartAsync();
var connectionString = db.GetConnectionString();
```

Linux runner-এ Docker আগে থেকেই থাকে, আলাদা কিছু লাগে না।

## 7. Build দ্রুত করা

| কৌশল | কেন কাজ করে |
|---|---|
| Dockerfile-এ restore আলাদা layer | Package না বদলালে restore আর চলে না |
| `cache-from/to: type=gha` | প্রতি run-এ নতুন machine, তাই cache বাইরে রাখতে হয় |
| `mode=max` | মাঝের stage-এর layer-ও রাখে। না দিলে শুধু শেষ stage থাকে, যেটা build-এ সবচেয়ে কম কাজে লাগে |
| `.dockerignore` | `bin`, `obj`, `.git` না গেলে cache অকারণে ভাঙে না |
| Job ভাগ করা | একে অন্যের উপর নির্ভর না করলে একসাথে চলে |
| ARM image ARM runner-এ | QEMU দিয়ে অন্য CPU-র build কয়েক গুণ ধীর |

## 8. Deploy-এর ধরন

| ধরন | কীভাবে | ভালো | খারাপ |
|---|---|---|---|
| Recreate | পুরোনো থামাও, নতুন চালাও | সোজা, দুই version একসাথে নেই | downtime |
| Rolling | একটা একটা করে বদলাও | downtime নেই, বাড়তি খরচ কম | কিছুক্ষণ দুই version একসাথে |
| Blue/green | নতুন পুরো set, তারপর traffic এক ঝটকায় | rollback এক সেকেন্ডে | দ্বিগুণ resource |
| Canary | ৫% ব্যবহারকারী নতুনে, ভালো হলে বাকিরা | ক্ষতি ছোট থাকে | ভালো metric না থাকলে অর্থহীন |

ECS আর Kubernetes-এর default হলো rolling। বেশির ভাগ দলের জন্য rolling আর ভালো health check যথেষ্ট।

## 9. Database বদলানো: expand/contract

Deploy-এর সবচেয়ে কঠিন অংশ code না, database। Rolling update-এ কয়েক মিনিট পুরোনো আর নতুন code একই database-এ চলে। আর rollback করলে পুরোনো code নতুন schema-তে চলে। তাই নিয়ম: **প্রতিটা schema পরিবর্তন আগের version-এর code-এর সাথেও চলতে হবে।**

`Name` column-কে `FullName` বানাতে চান? এক ধাপে rename করলে সেই মুহূর্তে পুরোনো code ভাঙে। বদলে:

| Release | Database | Code |
|---|---|---|
| 1 (expand) | nullable `FullName` যোগ | দুই column-এ লেখে, `Name` পড়ে |
| মাঝে | পুরোনো row-এর data copy, ছোট ছোট ভাগে | |
| 2 | | `FullName` পড়ে, দুটোতেই লেখে |
| 3 | `FullName` NOT NULL | শুধু `FullName` |
| 4 (contract) | `Name` মুছে ফেলা | |

চার release শুনতে বেশি, কিন্তু প্রতিটা ধাপে নিশ্চিন্তে rollback করা যায়।

| পরিবর্তন | এক ধাপে নিরাপদ? |
|---|---|
| নতুন table, nullable column | হ্যাঁ |
| Default সহ NOT NULL column | বেশির ভাগ সময় হ্যাঁ, বড় table-এ lock দেখে নিন |
| Column বা table মুছে ফেলা | না, আগে code থেকে সরান |
| Rename, type বদল | না, expand/contract |
| বড় table-এ index | lock ছাড়া বানান: PostgreSQL-এ `CREATE INDEX CONCURRENTLY`, SQL Server-এ `ONLINE = ON` (edition-এ থাকলে) |

### EF Core migration কীভাবে চালাবেন

- **App চালু হওয়ার সময় `Migrate()`:** এক replica হলে চলে। একাধিক হলে সবাই একসাথে চেষ্টা করে, আর app-এর database user-কে table বদলানোর অধিকার দিতে হয়। EF Core 9 থেকে migration-এর সময় lock নেয়, তাতে দৌড়ের ঝুঁকি কমে, কিন্তু অধিকারের সমস্যা থাকে।
- **Migration bundle:** `dotnet ef migrations bundle` একটা চালানোর মতো file বানায়, SDK লাগে না। Deploy-এর আগে আলাদা ধাপে চালান। Production-এর জন্য এটা ভালো।
- **SQL script:** `dotnet ef migrations script --idempotent`। DBA আগে দেখে অনুমতি দিলে এটা।

## 10. Rollback আর roll forward

- **Rollback** মানে আগের image আবার deploy। Image registry-তে আছে বলেই build ছাড়া কয়েক মিনিটে হয়। তাই registry-তে অন্তত শেষ ২০টা image রাখুন।
- **Roll forward** মানে ভুলটা ঠিক করে নতুন version। Database ফেরানো না গেলে এটাই একমাত্র পথ।
- রাতে সমস্যা হলে আগে rollback, পরে কারণ খোঁজা। ব্যবহারকারী বসে থাকতে debug করবেন না।

ECS-এ `deployment_circuit_breaker` থাকলে নতুন task সুস্থ না হলে নিজেই ফেরে। হাতে করতে:

```bash
aws ecs update-service --cluster tasks --service api --task-definition tasks-api:41
```

## 11. Secret কোথায় থাকবে

| Secret | জায়গা |
|---|---|
| CI-এর নিজের দরকার (deploy key) | GitHub environment secret |
| AWS-এ ঢোকা | কোথাও না, OIDC |
| App-এর database password | AWS Secrets Manager, বা server-এর secret file। CI-এর জানার দরকারই নেই |
| Build-এর সময় private NuGet token | `--mount=type=secret`, ফাইল 06 |

Git-এ একবার secret চলে গেলে commit মুছলেও চলে না, history আর fork-এ থেকে যায়। প্রথম কাজ secret-টা **বদলানো**, তারপর history পরিষ্কার। GitHub-এর push protection আর secret scanning চালু রাখুন, public repo-তে free।

## 12. কেমন চলছে মাপা: DORA

| Metric | প্রশ্ন | ভালো দলের অবস্থা |
|---|---|---|
| Deployment frequency | কত ঘন ঘন release? | দিনে একবার বা বেশি |
| Lead time for changes | commit থেকে production কতক্ষণ? | এক দিনের কম |
| Change failure rate | কত ভাগ deploy সমস্যা করে? | কম, আর কমছে |
| Failed deployment recovery time | খারাপ deploy থেকে ফিরতে কতক্ষণ? | এক ঘণ্টার কম |

প্রথম দুটো গতি, শেষ দুটো স্থিরতা। গবেষণায় বারবার দেখা গেছে দুটো একে অন্যের শত্রু না। ছোট ছোট deploy করলে গতিও বাড়ে, ভাঙেও কম, কারণ প্রতিবার বদলায় অল্প।

## 13. অন্য tool

ধারণা সব জায়গায় একই, শুধু file আলাদা:

| GitHub Actions | GitLab CI | Azure DevOps | Jenkins |
|---|---|---|---|
| `.github/workflows/*.yml` | `.gitlab-ci.yml` | `azure-pipelines.yml` | `Jenkinsfile` |
| job | job | job | stage |
| runner | runner | agent | agent |
| environment | environment | environment | input step |
| action | component, include | task | plugin |

## 14. Pipeline লাল হলে

1. কোন job, কোন step, প্রথম error কোনটা। শেষ error প্রায়ই প্রথমটার ফল।
2. Laptop-এ একই command চালান। Pipeline-এর বেশির ভাগ কাজ `docker build` আর `docker compose` বলে এটা সম্ভব।
3. Laptop-এ চলে, CI-তে না? সন্দেহ করুন: commit না করা file, Windows-এ `Foo.cs` আর `foo.cs` এক হলেও Linux-এ আলাদা, CRLF line ending, cache, পরিবেশের variable।
4. Shell script-এ `bad interpreter: /bin/bash^M` মানে CRLF। `.gitattributes`-এ লিখুন `*.sh text eol=lf`।
5. "Re-run jobs"-এ debug logging চালু করা যায়।
6. একবার লাল একবার সবুজ test-কে এড়িয়ে যাবেন না। তাতে সবাই লাল দেখেও merge করতে শেখে।

## নিজেকে পরীক্ষা করুন

**১. Staging আর production-এর জন্য আলাদা image build করলে সমস্যা কী?**

<details><summary>উত্তর</summary>

দুই build-এর মাঝে base image বা package বদলে যেতে পারে, তাই যা test করলেন production-এ ঠিক তা চলছে না। একবার build করে একই digest সব environment-এ দিন, পার্থক্য শুধু config-এ।

</details>

**২. `uses: some/action@v3` কেন ঝুঁকির?**

<details><summary>উত্তর</summary>

Tag যেকোনো সময় অন্য commit-এ সরানো যায়। Action-এর repo হ্যাক হলে আপনার workflow না বদলেই নতুন code আপনার secret নিয়ে চলবে। ৪০ অক্ষরের commit SHA বদলানো যায় না।

</details>

**৩. OIDC role-এর trust policy-তে `sub` condition না দিলে কী হয়?**

<details><summary>উত্তর</summary>

যেকোনো GitHub repo-র workflow GitHub-এর সই করা token নিয়ে আপনার role নিতে পারে। `sub`-এ নির্দিষ্ট repo আর environment বাঁধতে হবে।

</details>

**৪. নতুন version একটা column মুছে দিয়েছে, deploy-এর পর bug ধরা পড়ল। Rollback করলে কী হবে?**

<details><summary>উত্তর</summary>

আগের code ওই column চায়, তাই সে-ও ভাঙবে। Column মোছা (contract) আলাদা, পরের release-এ হওয়া উচিত ছিল, যখন কোনো চলন্ত বা rollback-যোগ্য version সেটা ব্যবহার করে না।

</details>

**৫. `main`-এর deploy job-এ `cancel-in-progress: true` দিলে কী ঝুঁকি?**

<details><summary>উত্তর</summary>

দ্রুত দুটো merge হলে প্রথম deploy মাঝপথে কাটা পড়তে পারে, migration অর্ধেক বা service অর্ধেক update অবস্থায়। Deploy-কে লাইনে দাঁড় করান, বাতিল না।

</details>

**৬. PR-এর test Windows laptop-এ পাস, Linux runner-এ `FileNotFoundException`। প্রথম সন্দেহ?**

<details><summary>উত্তর</summary>

File বা folder নামের ছোট-বড় হাতের অক্ষর, অথবা path-এ `\\`। Linux-এ `Views/home` আর `Views/Home` আলাদা, আর `\` কোনো separator না, নামের অংশ।

</details>
