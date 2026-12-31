# Docker 09: Registry, tag আর security

Image কোথায় রাখবেন, কী নামে রাখবেন, আর এমনভাবে রাখবেন যাতে ভেতরে কী আছে জানা থাকে, কেউ মাঝপথে বদলাতে না পারে, আর container দখল হলেও ক্ষতি ছোট থাকে।

## 1. Image-এর নামের গঠন

```text
 ghcr.io / acme / tasks-api : 3f2a9c1 @ sha256:9d1c...
 -------   ----   ---------   -------   -------------
 registry  owner  repository  tag       digest
```

- Registry না লিখলে Docker Hub। `nginx` মানে আসলে `docker.io/library/nginx:latest`।
- **Tag** একটা চলমান label। আজ যেটা দেখায় কাল অন্যটা দেখাতে পারে।
- **Digest** content-এর hash। একই digest মানে একই byte, চিরদিন।

`latest`-এর কোনো বিশেষ ক্ষমতা নেই, শুধু tag না লিখলে যেটা ধরে নেওয়া হয়। "সবচেয়ে নতুন" এমন কোনো নিশ্চয়তা নেই।

## 2. কোন registry

| Registry | ভালো | খেয়াল রাখুন |
|---|---|---|
| Docker Hub | সবার চেনা, সব official image | pull-এর সীমা, নিচে |
| GHCR (`ghcr.io`) | GitHub Actions-এর সাথে জোড়া, আলাদা password লাগে না | package-এর visibility আলাদা করে দেখুন |
| Amazon ECR | IAM দিয়ে অধিকার, ECS-এর পাশেই | প্রতি GB-মাস দাম |
| Azure ACR, Google Artifact Registry | নিজ নিজ cloud-এ | |
| Harbor | নিজের server-এ | নিজেকেই চালাতে হবে |

**Docker Hub-এর সীমা:** login ছাড়া প্রতি IP-তে ৬ ঘণ্টায় ১০০ pull, free account-এ login করলে ২০০। অফিসের সবাই এক IP দিয়ে বের হলে সবার মিলিয়ে ১০০। CI-তে `429 Too Many Requests` পেলে `docker login` দিন, বা ECR-এর pull-through cache ব্যবহার করুন।

```bash
echo "$GHCR_TOKEN" | docker login ghcr.io -u USERNAME --password-stdin
docker tag tasks-api:dev ghcr.io/USERNAME/tasks-api:3f2a9c1
docker push ghcr.io/USERNAME/tasks-api:3f2a9c1
```

`--password-stdin` কেন? `-p` দিলে password shell history আর process list-এ থেকে যায়।

### নিজের registry, শেখার জন্য

```bash
docker run -d --name registry -p 127.0.0.1:5000:5000 registry:3
docker tag tasks-api:dev localhost:5000/tasks-api:v1
docker push localhost:5000/tasks-api:v1
curl localhost:5000/v2/tasks-api/tags/list
```

Registry যে শুধু একটা HTTP server, এটা দেখে নেওয়ার জন্য ভালো। Login বা TLS ছাড়া এটাকে network-এ খুলবেন না।

## 3. Tag-এর নিয়ম

| Tag | উদাহরণ | কাজ |
|---|---|---|
| Commit SHA | `3f2a9c1...` | deploy এটা দিয়েই। কোন code চলছে সরাসরি জানা যায় |
| Version | `2.4.1` | মানুষের জন্য, release note |
| Branch | `main` | development-এ, নড়ে |
| `latest` | | production-এ না |

- **একই tag-এ দুবার push করবেন না।** ECR-এ `IMMUTABLE` চালু করলে registry নিজেই আটকায়। এতে rollback মানে সত্যিই আগের জিনিস।
- **একবার build, তারপর একই image staging থেকে production।** নতুন tag দিতে আবার build লাগে না: `docker buildx imagetools create -t repo:2.4.1 repo:3f2a9c1`।
- **পুরোনোগুলো নিয়ম করে মুছুন।** ECR lifecycle policy, "শেষ ২০টা রাখো"। এখন চলছে আর rollback-এ লাগবে এমন image যেন না যায়।

### Image-এ পরিচয় লেখা

```dockerfile
LABEL org.opencontainers.image.source="https://github.com/OWNER/tasks-api"
LABEL org.opencontainers.image.revision="$GIT_SHA"
```

GitHub `source` দেখে package-কে repo-র সাথে জোড়ে। রাতে কোনো image দেখে বোঝা যায় কোন code থেকে এসেছে।

## 4. Container security: চারটা জায়গা

```text
 1. what is inside     base image, packages, secrets
 2. where it came from supply chain: pin, scan, sign
 3. how it runs        user, capabilities, read-only, limits
 4. the host           daemon, socket, kernel updates
```

মাথায় রাখার কথা একটাই: container VM না, host-এর kernel সবাই ভাগ করে। তাই ধরে নিন app একদিন দখল হবে, আর সাজান এমনভাবে যাতে চোর একটা প্রায় খালি ঘরে আটকে থাকে।

## 5. ভেতরে কী আছে

- **ছোট base নিন।** Chiseled বা distroless image-এ shell, package manager কিছু নেই। চোর ভেতরে ঢুকলেও হাতের কাছে tool নেই।
- **Docker Hardened Images:** ডিসেম্বর ২০২৫ থেকে Docker-এর শক্ত করা image-গুলো free, Debian আর Alpine ভিত্তিক। Login করে `dhi.io` থেকে টানতে হয়।
- **Secret image-এ না।** `ARG`, `ENV`, `COPY .env` সবই পড়া যায় (ফাইল 06)।
- **নিয়মিত নতুন build।** Code না বদলালেও মাসে অন্তত একবার। তিন মাস আগের image-এ তিন মাসের না-লাগানো patch।

### Scan

Scanner image-এর package তালিকা আর জানা দুর্বলতার (CVE) তালিকা মেলায়।

```bash
trivy image --severity HIGH,CRITICAL --ignore-unfixed tasks-api:dev
docker scout cves tasks-api:dev
```

ফল পড়ার নিয়ম, নাহলে শত শত লাইনে হারিয়ে যাবেন:

1. **Fixed version আছে?** না থাকলে এখন করার কিছু নেই, পরে আবার দেখুন।
2. **Base image-এর, না আপনার package?** Base হলে নতুন base নিয়ে build দিলেই যায়। আপনার হলে NuGet update: `dotnet list package --vulnerable --include-transitive`।
3. **আপনার app কি ওই অংশ ব্যবহার করে?** না করলে জরুরি কম, কিন্তু লিখে রাখুন কেন ছাড়লেন।
4. **আক্রমণ চলছে এমন তালিকায় আছে?** CISA-র KEV তালিকায় থাকলে আজই ঠিক করুন।

`.trivyignore`-এ কোনো CVE বাদ দিলে পাশে কারণ আর তারিখ লিখুন।

## 6. Supply chain: কোত্থেকে এলো

আপনার code-এর চেয়ে অন্যের code আপনার image-এ অনেক বেশি। আক্রমণকারীরা এখন সেই পথেই আসে।

**মার্চ ২০২৬-এর উদাহরণ।** Trivy নিজেই একটা security scanner। আক্রমণকারীরা চুরি করা অধিকার দিয়ে `trivy-action`-এর ৭৭টার মধ্যে ৭৬টা version tag ক্ষতিকর commit-এ ঘুরিয়ে দেয়, ক্ষতিকর Trivy release আর Docker Hub image-ও ছাড়ে (CVE-2026-33634)। যাঁরা tag দিয়ে action ব্যবহার করতেন তাঁদের CI-এর secret চুরি যায়, নিজেদের code-এ এক অক্ষরও না বদলে।

এখান থেকে শিক্ষা:

| করণীয় | কীভাবে |
|---|---|
| Action বাঁধুন commit SHA দিয়ে | `uses: owner/action@40-char-sha # v1.2.3` |
| জরুরি image বাঁধুন digest দিয়ে | `FROM image:tag@sha256:...` |
| Lock file ব্যবহার করুন | `packages.lock.json` আর `dotnet restore --locked-mode`, `npm ci` |
| CI-কে কম অধিকার দিন | `permissions: contents: read`, OIDC |
| নতুন version সাথে সাথে নেবেন না | Renovate-এর `minimumReleaseAge`, কয়েক দিন অপেক্ষা |

### SBOM, provenance আর সই

- **SBOM** হলো উপাদানের তালিকা, image-এ কী কী package আছে। কাল নতুন দুর্বলতা বেরোলে কোন কোন image আক্রান্ত তা মিনিটে বলা যায়।
- **Provenance** বলে কোন repo, কোন commit, কোন build machine থেকে image এলো।
- **Signature** প্রমাণ করে image আপনার pipeline থেকেই, মাঝে কেউ বদলায়নি।

```bash
docker buildx build --sbom=true --provenance=mode=max -t ghcr.io/OWNER/tasks-api:1.0 --push .
cosign sign ghcr.io/OWNER/tasks-api@sha256:DIGEST
cosign verify ghcr.io/OWNER/tasks-api@sha256:DIGEST \
  --certificate-identity-regexp '^https://github.com/OWNER/' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

GitHub Actions-এ cosign-এর কোনো key রাখতে হয় না, OIDC পরিচয় দিয়েই সই হয়। সই করে লাভ শুধু তখন, যখন deploy-এর সময় কেউ সেটা **যাচাই** করে। Kubernetes-এ Kyverno বা Sigstore policy controller এটা করে।

## 7. কীভাবে চালাবেন

একটা শক্ত করা `docker run`:

```bash
docker run -d --name api \
  --user 1654:1654 \
  --read-only --tmpfs /tmp \
  --cap-drop ALL \
  --security-opt no-new-privileges \
  --memory 256m --cpus 1 --pids-limit 200 \
  tasks-api:dev
```

| Setting | চোর ঢুকলে কী পারবে না |
|---|---|
| non-root user | container থেকে পালালেও host-এ root হয় না |
| `--read-only` | নিজের program রেখে যেতে |
| `--cap-drop ALL` | network, mount, অন্য process নিয়ে খেলতে |
| `no-new-privileges` | setuid program দিয়ে root হতে |
| `--memory`, `--pids-limit` | পুরো server আটকে দিতে |

ভেতরে দেখলে:

```text
$ id -u
1654
$ grep CapEff /proc/1/status
CapEff: 0000000000000000
```

সব শূন্য মানে একটাও বিশেষ অধিকার নেই। বেশির ভাগ web app এভাবেই চলে। কিছু লাগলে শুধু সেটাই ফেরত দিন, যেমন port 80 নিতে `--cap-add NET_BIND_SERVICE`।

### যা কখনো না

- **`--privileged`**: container আর host-এর মাঝের দেয়াল প্রায় তুলে দেওয়া। কোনো tutorial "permission error হলে এটা দিন" বললে সেটা বন্ধ করুন।
- **`-v /var/run/docker.sock:/var/run/docker.sock`**: এই socket-এ লিখতে পারা মানে host-এর root। Portainer বা Traefik-এর মতো কারও সত্যিই লাগলে মাঝে socket proxy দিন, শুধু পড়ার অনুমতি সহ।
- **`-v /:/host`**: পুরো disk।
- **Docker-এর TCP port (2375) খোলা রাখা**: bot কয়েক মিনিটে খুঁজে পায়, crypto miner বসায়। দূর থেকে চালাতে `docker context create server --docker host=ssh://deploy@SERVER`।

## 8. Host

- Kernel আর Docker patch করুন। Container থেকে পালানোর বেশির ভাগ পথ পুরোনো `runc` বা kernel-এর ভুল।
- `docker` group-এর সদস্য মানে root। তালিকা ছোট রাখুন।
- **Rootless Docker:** daemon নিজেই সাধারণ user হিসেবে চলে। বেশি নিরাপদ, তবে 1024-এর নিচের port আর কিছু network সুবিধায় বাড়তি setting লাগে।
- আলাদা গ্রাহকের বা অচেনা code এক host-এ চালালে container-এর দেয়াল যথেষ্ট না। আলাদা VM, gVisor বা Kata Containers নিন। AWS Fargate প্রতিটা task-কে আলাদা VM-এর মতো আলাদা রাখে।

## 9. Secret চলার সময় কীভাবে পৌঁছাবে

| পথ | কতটা ভালো |
|---|---|
| Image-এর ভেতরে | কখনো না |
| Environment variable | চলে, কিন্তু `inspect`, crash dump আর child process দেখতে পায় |
| File, `/run/secrets` | ভালো |
| Secret manager থেকে app নিজে আনে | সবচেয়ে ভালো, বদলালে restart ছাড়াই নতুনটা নেওয়া যায় |
| কোনো secret-ই না: IAM role, managed identity | লক্ষ্য এটাই |

আর log-এ connection string লিখবেন না। EF Core-এ `EnableSensitiveDataLogging()` শুধু development-এ।

## 10. Checklist

- [ ] Base image-এর এখনো support আছে (.NET 8 আর 9-এর নেই)
- [ ] Multi-stage, SDK শেষ image-এ নেই
- [ ] `docker history --no-trunc`-এ কোনো secret নেই
- [ ] `USER` non-root, নম্বর দিয়ে
- [ ] `read_only`, `cap_drop: ALL`, `no-new-privileges`
- [ ] Memory আর pid limit
- [ ] CI-তে scan, HIGH আর CRITICAL-এ থামে
- [ ] Action SHA দিয়ে, জরুরি image digest দিয়ে বাঁধা
- [ ] Registry private, tag immutable, lifecycle rule আছে
- [ ] মাসে অন্তত একবার নতুন করে build ও deploy
- [ ] docker.sock কোনো container-এ নেই, থাকলে কারণ লেখা আছে

## নিজেকে পরীক্ষা করুন

**১. গতকাল `app:2.0` টেনে চলেছিল, আজ অন্য server-এ একই tag টেনে আলাদা আচরণ। কীভাবে সম্ভব?**

<details><summary>উত্তর</summary>

কেউ একই tag-এ নতুন image push করেছে। দুই server-এর digest মিলিয়ে দেখুন। Tag immutable করুন, deploy করুন commit SHA বা digest দিয়ে।

</details>

**২. Scanner ৩০টা HIGH দেখাচ্ছে, সব base image-এর। কী করবেন?**

<details><summary>উত্তর</summary>

আগে নতুন base image টেনে (`docker build --pull`) আবার build দিন, বেশির ভাগ চলে যায়। যা থাকে তার fixed version আছে কিনা দেখুন। বারবার হলে chiseled-এর মতো ছোট base নিন।

</details>

**৩. একটা monitoring tool docker.sock চায়। ঝুঁকিটা কী?**

<details><summary>উত্তর</summary>

ওই socket দিয়ে privileged container চালানো যায়, মানে host-এর root। Tool-টা দখল হলে পুরো server গেল। শুধু পড়ার অনুমতি দেয় এমন socket proxy মাঝে রাখুন, আর tool-এর image digest দিয়ে বাঁধুন।

</details>

**৪. Action-কে SHA দিয়ে বাঁধলে security update পাবেন কীভাবে?**

<details><summary>উত্তর</summary>

Dependabot বা Renovate SHA আর পাশের version comment দুটোই নবায়ন করে PR দেয়। আপনি দেখে merge করেন। মানে update আসে, কিন্তু আপনার অজান্তে না।

</details>

**৫. Image-এ সই করা আছে, তবু ক্ষতিকর image deploy হলো। কী বাদ পড়েছিল?**

<details><summary>উত্তর</summary>

যাচাই। সই করলেই কেউ থামায় না, deploy-এর সময় policy দিয়ে `cosign verify` করাতে হয় আর ব্যর্থ হলে আটকাতে হয়।

</details>

**৬. `docker run`-এ `--privileged` দিলে app চলে, না দিলে "operation not permitted"। কী করবেন?**

<details><summary>উত্তর</summary>

কোন কাজটা আটকাচ্ছে বের করুন, তারপর শুধু সেই capability বা device দিন, যেমন `--cap-add NET_ADMIN` বা `--device /dev/snd`। `--privileged` মানে সব দেয়াল একসাথে সরানো।

</details>
