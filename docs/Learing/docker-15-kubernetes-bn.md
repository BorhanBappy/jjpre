# Docker 15: Kubernetes

এই ফাইল পড়ার পর আপনি বলতে পারবেন আপনার প্রজেক্টে Kubernetes লাগবে কি না, নিজের কম্পিউটারে cluster চালিয়ে `tasks-api` deploy করতে পারবেন, এবং Pod না চললে কারণ খুঁজে বের করতে পারবেন।

YAML-গুলো Kubernetes 1.34 বা তার পরের version ধরে লেখা। ২০২৬-এর ডিসেম্বরে সর্বশেষ release 1.38। এখানকার manifest-গুলো cluster-এ চালিয়ে output নেওয়া হয়নি, তাই প্রথমবার apply করার আগে `kubectl apply --dry-run=server -f FILE` দিয়ে নিজের cluster-এর সঙ্গে মিলিয়ে নিন।

## 1. Kubernetes কী সমস্যার সমাধান

একটা server-এ Compose দিয়ে ৫টা container চালানো সহজ। সমস্যা শুরু হয় যখন server একাধিক:

- কোন container কোন server-এ যাবে? কোথায় RAM খালি আছে?
- রাত ৩টায় একটা server মরে গেলে তার container-গুলো অন্য server-এ কে তুলবে?
- ৩টা copy চললে request কোনটাতে যাবে? একটা অসুস্থ হলে কে তাকে বাদ দেবে?
- নতুন version একসাথে ১০টা server-এ কীভাবে যাবে, আর খারাপ হলে কীভাবে ফিরবে?

এই কাজগুলো যে software করে তাকে বলে **container orchestrator**। Kubernetes (সংক্ষেপে K8s) তার মধ্যে সবচেয়ে বেশি ব্যবহৃত। AWS ECS-ও একটা orchestrator (ফাইল 13)।

Kubernetes-এর মূল ধারণা একটাই: **আপনি বলেন কী চান, কীভাবে করতে হবে সেটা বলেন না।** "`tasks-api`-এর 2টা copy সবসময় চালু থাকবে" এটা একটা YAML-এ লিখে দেন। Kubernetes বারবার মিলিয়ে দেখে বাস্তবে 2টা আছে কি না, কম হলে বানায়, বেশি হলে মুছে।

### কখন লাগবে, কখন লাগবে না

| পরিস্থিতি | যা নেবেন |
|---|---|
| ১টা app, ১টা server, দিনে কিছুক্ষণ downtime সহ্য হয় | Compose (ফাইল 10) |
| ২-১০টা service, AWS-এই থাকবেন, ছোট team | ECS Fargate (ফাইল 13) |
| অনেক service, অনেক team, একই platform-এ সবাই deploy করে | Kubernetes |
| একই সিস্টেম AWS, অন্য cloud আর গ্রাহকের নিজের server-এ চলবে | Kubernetes |
| এমন tool দরকার যেটা শুধু Helm chart হিসেবে আসে | Kubernetes |
| একটা বড় monolith app, ৩ জনের team | Kubernetes না |

Kubernetes-এর আসল খরচ টাকা না, মানুষের সময়। বছরে প্রায় তিনটা minor release আসে, প্রতিটা প্রায় ১৪ মাস support পায়। মানে বছরে অন্তত একবার cluster upgrade করতেই হবে। সাথে networking, storage, certificate, monitoring, permission সব আলাদা করে শিখতে ও চালাতে হয়। এই কাজের জন্য কাউকে নিয়মিত সময় দিতে না পারলে ECS বা Compose-এ থাকাই ভালো সিদ্ধান্ত।

তবু শেখা দরকার, কারণ চাকরির বাজারে এটা চায়, আর বড় প্রতিষ্ঠানের বেশিরভাগ platform এর উপরেই দাঁড়ানো।

## 2. ভেতরে কী আছে

একটা **cluster** মানে কয়েকটা machine যারা একসাথে কাজ করে। machine-কে বলে **node**। দুই ধরনের কাজ আছে: সিদ্ধান্ত নেওয়া (control plane) আর container চালানো (worker node)।

```text
  you / CI                          CONTROL PLANE
 +---------+   HTTPS   +------------------------------------------+
 | kubectl | --------> | API server <------> etcd (all the state) |
 +---------+           |   ^      ^                               |
                       |   |      |                               |
                       | scheduler  controller manager            |
                       +---^--------------------------------------+
                           | watch and report
          +----------------+----------------+
          |                                 |
 +--------+-------------+        +----------+-----------+
 | NODE 1               |        | NODE 2               |
 |  kubelet             |        |  kubelet             |
 |  containerd          |        |  containerd          |
 |  kube-proxy + CNI    |        |  kube-proxy + CNI    |
 |  [Pod] [Pod]         |        |  [Pod] [Pod] [Pod]   |
 +----------------------+        +----------------------+
```

| অংশ | কাজ |
|---|---|
| **API server** | সবার একমাত্র দরজা। `kubectl`, scheduler, kubelet সবাই শুধু এর সঙ্গে কথা বলে |
| **etcd** | key-value database। পুরো cluster-এর অবস্থা এখানে। এটা হারালে cluster হারাবেন |
| **scheduler** | নতুন Pod কোন node-এ বসবে ঠিক করে (জায়গা, নিয়ম, zone দেখে) |
| **controller manager** | অনেকগুলো controller loop একসাথে |
| **kubelet** | প্রতি node-এর agent। containerd-কে container চালাতে বলে, probe চালায়, অবস্থা জানায় |
| **kube-proxy** | Service-এর virtual IP থেকে আসল Pod-এ traffic পাঠানোর নিয়ম বসায় |
| **CNI plugin** | প্রতিটা Pod-কে IP দেয়, node-এর মধ্যে network বানায় (Calico, Cilium, AWS VPC CNI) |

node-এ Docker Engine থাকে না, থাকে `containerd`। আপনার Docker দিয়ে বানানো image তবু চলে, কারণ image-টা OCI format-এর (ফাইল 04)।

### Controller loop

Kubernetes বুঝতে হলে এই loop-টা বুঝলেই চলে:

```text
   +--> read desired state (YAML in etcd)
   |          |
   |    read actual state (what really runs)
   |          |
   |    different?  -- yes --> do one step to close the gap
   |          |
   +----------+  repeat forever
```

এর ফল দুটো, আর দুটোই নতুনদের অবাক করে:

1. **হাতে Pod মুছলে আবার ফিরে আসে।** কারণ Deployment-এর চাওয়া এখনো 2টা। থামাতে হলে চাওয়াটা বদলাতে হবে (`replicas: 0`)।
2. **`kubectl apply` সফল মানে app চলছে না।** এর মানে শুধু "আপনার চাওয়া লিখে রাখা হয়েছে"। চালু হলো কি না সেটা দেখতে `kubectl rollout status` লাগে।

`kubectl apply` দিলে ধাপে ধাপে যা হয়: API server Deployment লিখে রাখে, deployment controller একটা ReplicaSet বানায়, ReplicaSet controller 2টা Pod object বানায়, scheduler প্রতিটার জন্য node বেছে দেয়, সেই node-এর kubelet image নামিয়ে container চালায়, readiness probe পাস করলে Pod-টা Service-এর তালিকায় ঢোকে।

## 3. নিজের কম্পিউটারে cluster

দুটো সহজ পথ।

**Docker Desktop:** Settings, তারপর Kubernetes, তারপর Create cluster। দুটো ধরন আছে: `kubeadm` (এক node, version Docker Desktop ঠিক করে) আর `kind` (একাধিক node, version আপনি বাছেন)।

**kind** (Kubernetes in Docker): প্রতিটা node আসলে একটা Docker container।

```bash
winget install Kubernetes.kind Kubernetes.kubectl Helm.Helm

kind create cluster --name lab
kubectl cluster-info --context kind-lab
kubectl get nodes
```

RAM কম থাকলে এক node-ই রাখুন। 8 GB RAM-এর কম্পিউটারে Compose stack আর cluster একসাথে চালাবেন না।

### kubectl কোন cluster-এ কথা বলছে

`kubectl` ঠিকানা পড়ে `~/.kube/config` থেকে। একটা **context** মানে cluster + user + namespace। ভুল context-এ `kubectl delete` চালানো খুব পরিচিত দুর্ঘটনা।

```bash
kubectl config get-contexts
kubectl config use-context kind-lab
kubectl config set-context --current --namespace=tasks
```

production-এর context-এর নাম স্পষ্ট রাখুন (`prod-DANGER`), আর production-এ হাতে `apply` না করে GitOps ব্যবহার করুন (অংশ 16)।

## 4. মূল object-গুলো

Kubernetes-এ সবকিছু একটা **object**। প্রতিটা YAML-এ চারটা জিনিস থাকে: `apiVersion`, `kind`, `metadata` (নাম, namespace, label), `spec` (আপনি কী চান)। Kubernetes নিজে `status` যোগ করে (আসলে কী আছে)।

| Object | এক লাইনে |
|---|---|
| **Pod** | এক বা একাধিক container, একই IP আর একই `localhost`। চালানোর ক্ষুদ্রতম একক |
| **ReplicaSet** | নির্দিষ্ট সংখ্যক Pod চালু রাখে। আপনি সরাসরি বানান না |
| **Deployment** | ReplicaSet চালায়, version বদলায়, rollback করে। stateless app-এর জন্য |
| **StatefulSet** | স্থায়ী নাম আর নিজস্ব disk সহ Pod (database, queue) |
| **DaemonSet** | প্রতি node-এ একটা করে Pod (log agent, node-exporter) |
| **Job / CronJob** | একবার চলে শেষ হয় / সময় ধরে চলে |
| **Service** | কয়েকটা Pod-এর সামনে একটা স্থায়ী নাম ও IP |
| **ConfigMap / Secret** | সেটিং / গোপন সেটিং |
| **Gateway, HTTPRoute** | cluster-এর বাইরের HTTP traffic ভেতরে আনে |
| **PersistentVolumeClaim** | "আমার 20 GB disk লাগবে" এই চাওয়া |
| **Namespace** | object-এর folder। নাম, permission, quota আলাদা রাখে |
| **HorizontalPodAutoscaler** | চাপ দেখে Pod সংখ্যা বাড়ায়-কমায় |
| **PodDisruptionBudget** | node খালি করার সময়ও কমপক্ষে কয়টা Pod থাকবে |
| **NetworkPolicy** | কোন Pod কার সঙ্গে কথা বলতে পারবে |
| **ServiceAccount, Role, RoleBinding** | cluster-এর ভেতরে কে কী করতে পারবে |

**Label** হলো object-এর গায়ে লাগানো key-value (`app: api`)। Service আর Deployment তাদের Pod খুঁজে নেয় label দিয়ে, নাম দিয়ে না। তাই label না মিললে কোনো error আসে না, শুধু কিছু কাজ করে না।

**এক Pod-এ একাধিক container কখন?** যখন দুটোকে একই machine-এ, একই জীবনচক্রে থাকতেই হবে, যেমন app আর তার log পাঠানোর helper (**sidecar**)। API আর database এক Pod-এ রাখবেন না: তখন API scale করলে database-ও copy হবে।

Pod মরণশীল। নতুন Pod মানে নতুন নাম, নতুন IP, খালি disk। তাই Pod-এর IP কোথাও লিখে রাখবেন না, Service-এর নাম ব্যবহার করুন।

## 5. tasks-api-এর manifest

পুরো ফাইলটা আগে একবার দেখে নিন, তারপর নিচে টুকরো টুকরো ব্যাখ্যা।

**`k8s/app.yaml`**

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: tasks
  labels:
    pod-security.kubernetes.io/enforce: restricted
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: api-config
  namespace: tasks
data:
  Db__Host: db.example.internal
  Db__Name: tasks
  Db__User: tasks
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: tasks
spec:
  replicas: 2
  selector:
    matchLabels: { app: api }
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 0
      maxSurge: 1
  template:
    metadata:
      labels: { app: api }
    spec:
      terminationGracePeriodSeconds: 40
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 1654
        seccompProfile: { type: RuntimeDefault }
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: topology.kubernetes.io/zone
          whenUnsatisfiable: ScheduleAnyway
          labelSelector:
            matchLabels: { app: api }
      containers:
        - name: api
          image: registry.example.com/tasks-api:3f2a9c1
          ports:
            - { name: http, containerPort: 8080 }
          envFrom:
            - configMapRef: { name: api-config }
            - secretRef: { name: api-secret }
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }
          startupProbe:
            httpGet: { path: /health/live, port: http }
            periodSeconds: 2
            failureThreshold: 30
          livenessProbe:
            httpGet: { path: /health/live, port: http }
            periodSeconds: 10
          readinessProbe:
            httpGet: { path: /health/ready, port: http }
            periodSeconds: 5
          lifecycle:
            preStop:
              sleep: { seconds: 5 }
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities: { drop: [ALL] }
          volumeMounts:
            - { name: tmp, mountPath: /tmp }
      volumes:
        - name: tmp
          emptyDir: {}
---
apiVersion: v1
kind: Service
metadata:
  name: api
  namespace: tasks
spec:
  selector: { app: api }
  ports:
    - { name: http, port: 80, targetPort: http }
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api
  namespace: tasks
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: api }
  minReplicas: 2
  maxReplicas: 8
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 60 }
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api
  namespace: tasks
spec:
  minAvailable: 1
  selector:
    matchLabels: { app: api }
```

### Namespace ও Pod Security

`pod-security.kubernetes.io/enforce: restricted` label-টা বলে: এই namespace-এ root হয়ে চলা, privilege বাড়ানো বা host-এর সঙ্গে মেশা কোনো Pod ঢুকবে না। API server নিজেই ফিরিয়ে দেয়। Deployment তৈরি হয়ে যায়, কিন্তু Pod আসে না। কারণ দেখতে হয় `kubectl describe rs` বা `kubectl get events` দিয়ে।

### selector আর label

`spec.selector.matchLabels`, `template.metadata.labels` আর Service-এর `selector` তিন জায়গাতেই `app: api`। Deployment-এর selector একবার তৈরি হলে আর বদলানো যায় না, তাই শুরুতেই সহজ আর স্থায়ী label দিন।

### replicas আর HPA একসাথে

ফাইলে `replicas: 2` আছে, আবার HPA-ও আছে। এটা শেখার জন্য ঠিক, কিন্তু production-এ একটা ফাঁদ: ধরুন চাপের কারণে HPA 7টা Pod চালাচ্ছে। তখন কেউ `kubectl apply` দিলে সংখ্যা সাথে সাথে 2 হয়ে যাবে, আর HPA আবার তুলতে তুলতে app ভুগবে। HPA থাকলে Deployment থেকে `replicas` লাইনটা বাদ দিন।

### strategy

`maxUnavailable: 0` আর `maxSurge: 1` মানে: আগে একটা নতুন Pod বানাও, সেটা ready হলে তবেই একটা পুরোনো মুছো। deploy-এর সময় capacity কমে না, তবে একটা বাড়তি Pod-এর জায়গা node-এ থাকতে হবে।

### securityContext

| লাইন | কেন |
|---|---|
| `runAsNonRoot`, `runAsUser: 1654` | .NET image-এ `$APP_UID`-এর মান 1654। root না |
| `seccompProfile: RuntimeDefault` | বিপজ্জনক system call বন্ধ |
| `allowPrivilegeEscalation: false` | `setuid` program দিয়ে root হওয়া বন্ধ |
| `readOnlyRootFilesystem: true` | আক্রমণকারী ফাইল লিখতে পারবে না। তাই `/tmp`-তে `emptyDir` লাগে |
| `capabilities: drop: [ALL]` | root-এর বিশেষ ক্ষমতার সবগুলো ফেলে দেওয়া |
| `automountServiceAccountToken: false` | app Kubernetes API ডাকে না, তাই token-ও দেওয়া হলো না |

### topologySpreadConstraints

Pod-গুলো যেন আলাদা availability zone-এ ছড়ায়। `ScheduleAnyway` মানে এটা পছন্দ, বাধ্যতা না। বাধ্যতা (`DoNotSchedule`) দিলে এক zone-এর local cluster-এ দ্বিতীয় Pod আটকে যেতে পারে।

### envFrom আর Secret

`api-config` ফাইলে আছে, কিন্তু `api-secret` নেই। এটা ইচ্ছা করে। Password কখনো manifest-এ রাখবেন না, আলাদা করে বানান:

```bash
kubectl create secret generic api-secret -n tasks \
  --from-literal=Db__Password='lab-only'
```

এটা না বানালে Pod-এর অবস্থা হবে `CreateContainerConfigError`।

### Service

`port: 80` হলো Service-এর port, `targetPort: http` হলো container-এর port-এর নাম (8080)। cluster-এর ভেতর থেকে ঠিকানা `http://api` (একই namespace) বা `http://api.tasks.svc.cluster.local` (অন্য namespace থেকে)।

| Service-এর ধরন | কোথা থেকে পৌঁছানো যায় |
|---|---|
| `ClusterIP` (default) | শুধু cluster-এর ভেতর |
| `NodePort` | প্রতি node-এর একটা উঁচু port (30000-32767) |
| `LoadBalancer` | cloud একটা আসল load balancer বানিয়ে দেয় |
| Headless (`clusterIP: None`) | load balance নেই, DNS সরাসরি Pod-এর IP দেয়। StatefulSet-এর জন্য |

### PodDisruptionBudget

Node upgrade বা scale-down-এর সময় Kubernetes নিজে থেকে Pod সরায়। PDB বলে "অন্তত 1টা চালু রাখো"। `replicas: 1` আর `minAvailable: 1` একসাথে দিলে node কোনোদিন খালি করা যাবে না, আর cluster upgrade আটকে থাকবে।

### ল্যাব: kind-এ tasks-api চালানো

local cluster-এ registry লাগে না, image সরাসরি node-এ ঢুকিয়ে দেওয়া যায়। `latest` ছাড়া অন্য tag-এ Kubernetes আগে local image খোঁজে (`imagePullPolicy: IfNotPresent`), তাই manifest-এর নামেই tag দিই।

```bash
docker build -t registry.example.com/tasks-api:3f2a9c1 Tasks.Api
kind load docker-image registry.example.com/tasks-api:3f2a9c1 --name lab

kubectl apply -f k8s/app.yaml
kubectl create secret generic api-secret -n tasks --from-literal=Db__Password='lab-only'
kubectl get pods -n tasks -w
```

Pod চালু হবে, কিন্তু `READY 0/1` থাকবে। কারণ `Db__Host`-এ একটা নকল নাম আছে, database নেই, তাই readiness probe ব্যর্থ। এটাই ঠিক আচরণ: process বেঁচে আছে, তাই restart হচ্ছে না, কিন্তু কাজের জন্য তৈরি না, তাই traffic-ও পাচ্ছে না। অংশ 10-এ database যোগ করলে এটা ready হবে।

## 6. Probe

Kubernetes তিন রকম প্রশ্ন করে। তিনটার কাজ আলাদা, আর গুলিয়ে ফেললে production পড়ে যায়।

| Probe | প্রশ্ন | ব্যর্থ হলে |
|---|---|---|
| **startup** | চালু হওয়া শেষ হয়েছে? | শেষ না হওয়া পর্যন্ত বাকি দুটো probe বন্ধ থাকে। সীমা পেরোলে restart |
| **liveness** | process কি আটকে গেছে? | container **restart** |
| **readiness** | এখন request নিতে পারবে? | Service থেকে **বাদ**, restart হয় না |

আমাদের manifest-এ startup probe 2 সেকেন্ড পরপর 30 বার চেষ্টা করে। মানে app চালু হতে 60 সেকেন্ড পর্যন্ত সময় পায়।

### খারাপ liveness probe কীভাবে outage বানায়

ধরুন কেউ liveness-এ `/health/ready` দিল, যেটা database-ও দেখে।

```text
  database is slow for 40 seconds
        |
  liveness fails 3 times on EVERY replica (they share one database)
        |
  kubelet restarts all replicas at the same time
        |
  all start cold, open new connections, hit the slow database together
        |
  database gets slower, liveness fails again, restarts again
        |
  CrashLoopBackOff: the wait between restarts grows up to 5 minutes
        |
  database is healthy again, but the app is still down
```

40 সেকেন্ডের ধীরগতি হয়ে গেল লম্বা outage। Restart করলে database ঠিক হয় না, তাই এখানে restart-এর কোনো যুক্তিই ছিল না।

নিয়ম:

1. **liveness শুধু নিজের process দেখবে।** Database, Redis, অন্য API কিছুই না। আমাদের `/health/live` কোনো check চালায় না, শুধু উত্তর দেয়।
2. **যা restart করলে ঠিক হয় না, তা liveness-এ দেবেন না।**
3. readiness-এ দরকারি dependency দেখতে পারেন। তবে মনে রাখুন, সব replica একসাথে not ready হলে Service-এর পেছনে কেউ থাকে না, ব্যবহারকারী 503 পায়। যে dependency ছাড়াও app আংশিক চলে (যেমন cache), সেটা readiness-এ রাখবেন না।
4. `timeoutSeconds` default 1 সেকেন্ড। ভারী চাপে GC বা CPU throttle-এর কারণে ১ সেকেন্ড পার হতে পারে। দরকারে বাড়ান।
5. সন্দেহ থাকলে liveness probe বাদ দিন। Process crash করলে Kubernetes এমনিতেই restart করে।

## 7. Resource: request, limit, OOMKilled

```yaml
resources:
  requests: { cpu: 100m, memory: 128Mi }
  limits: { memory: 256Mi }
```

- **request** = scheduler এই পরিমাণ জায়গা আপনার জন্য ধরে রাখে। এটা আসল ব্যবহার না, সংরক্ষণ। node-এর সব request যোগ করে যদি জায়গা না হয়, Pod `Pending` থাকে, node বাস্তবে 90% খালি হলেও।
- **limit** = এর বেশি ব্যবহার করতে দেওয়া হবে না। পেছনে কাজ করে cgroup (ফাইল 04)।
- `100m` মানে 100 millicore, এক CPU core-এর দশ ভাগের এক ভাগ। `Mi` মানে mebibyte (1024 × 1024 byte)।

CPU আর memory-র limit পেরোলে ফল আলাদা:

| | limit পেরোলে |
|---|---|
| CPU | **Throttle**: process ধীর হয়, মরে না |
| Memory | **OOMKilled**: kernel process মেরে ফেলে, exit code 137 |

এজন্য manifest-এ memory limit আছে, CPU limit নেই। CPU limit না থাকলে খালি CPU কাজে লাগানো যায়, আর request-এর কারণে প্রত্যেকে নিজের ন্যূনতম ভাগ তবু পায়। একই cluster-এ অপরিচিত team-এর কাজ চললে CPU limit দেওয়ার যুক্তি থাকে।

.NET-এর GC container-এর memory limit দেখে নিজের heap-এর সীমা ঠিক করে (default: limit-এর 75%)। বাকি 25% লাগে thread stack, JIT আর native library-র জন্য।

### QoS: node-এর memory ফুরালে কে আগে মরবে

| QoS class | কখন হয় | মরার ক্রম |
|---|---|---|
| `BestEffort` | কোনো request/limit নেই | সবার আগে |
| `Burstable` | request আছে, কিন্তু limit-এর সমান না | request-এর চেয়ে বেশি খেলে আগে |
| `Guaranteed` | প্রতি container-এ CPU ও memory দুটোরই request = limit | সবার শেষে |

Request কত দেবেন? আন্দাজে শুরু করুন, কয়েকদিন চালান, `kubectl top pods` বা Prometheus থেকে p95 ব্যবহার দেখে request ঠিক করুন, memory limit রাখুন সর্বোচ্চ ব্যবহারের 1.3-1.5 গুণ।

Kubernetes 1.35 থেকে চলন্ত Pod-এর CPU ও memory বদলানো যায় Pod না মেরে (in-place resize)।

## 8. Rollout, rollback, graceful shutdown

```bash
kubectl set image deployment/api api=registry.example.com/tasks-api:8c41d7e -n tasks
kubectl rollout status deployment/api -n tasks --timeout=180s
kubectl rollout history deployment/api -n tasks
kubectl rollout undo deployment/api -n tasks
```

নতুন version মানে নতুন ReplicaSet। পুরোনো ReplicaSet 0 replica নিয়ে থেকে যায়, তাই `undo` দ্রুত। নতুন Pod ready না হলে rollout আটকে থাকে, আর `maxUnavailable: 0`-এর কারণে পুরোনো Pod-গুলো চলতেই থাকে। মানে খারাপ version ব্যবহারকারীর কাছে পৌঁছায় না, যদি readiness probe সৎ হয়।

Kubernetes নিজে থেকে rollback **করে না**। 10 মিনিট পর (`progressDeadlineSeconds`) শুধু ব্যর্থ চিহ্ন দেয়। CI-তে `rollout status`-এর exit code দেখে `undo` চালান, অথবা Helm-এর `--rollback-on-failure` ব্যবহার করুন।

`rollout undo` শুধু Deployment ফেরায়। Database migration বা বদলানো ConfigMap ফেরে না।

### Pod বন্ধ হওয়ার সময় কী হয়

```text
  Pod marked "Terminating"
      |                                   |
      v                                   v
  preStop: sleep 5s                 endpoint removed from Service
      |                             (takes a moment to reach every node)
      v
  SIGTERM to PID 1 -> .NET stops taking new requests, finishes old ones (max 20s)
      |
      v
  40s after the start: SIGKILL
```

দুটো পথ একসাথে শুরু হয়। Endpoint সরানোর খবর সব node-এ পৌঁছাতে একটু সময় লাগে, ততক্ষণ নতুন request আসতে থাকে। তাই `preStop`-এ 5 সেকেন্ড ঘুম। এটা না থাকলে প্রতি deploy-তে কয়েকটা 502 দেখবেন।

হিসাব মিলতে হবে: `preStop` 5 + app-এর shutdown 20 = 25 সেকেন্ড, যা `terminationGracePeriodSeconds: 40`-এর চেয়ে কম।

## 9. ConfigMap ও Secret

দুটোই key-value, Pod-এ ঢোকে environment variable বা file হয়ে।

**Secret গোপন না, শুধু base64।** base64 হলো লেখার একটা ধরন, encryption না। যে কেউ উল্টে পড়তে পারে:

```bash
kubectl create secret generic api-secret -n tasks \
  --from-literal=Db__Password=lab-only --dry-run=client -o yaml
```

```yaml
apiVersion: v1
data:
  Db__Password: bGFiLW9ubHk=
kind: Secret
metadata:
  name: api-secret
  namespace: tasks
```

```bash
echo bGFiLW9ubHk= | base64 -d
# lab-only
```

তাই:

- Secret-এর YAML Git-এ দেবেন না।
- `get secrets` permission খুব কম মানুষকে দিন। যে কেউ namespace-এ Pod বানাতে পারে, সে ওই namespace-এর Secret mount করে পড়তেও পারে।
- etcd-তে encryption at rest চালু রাখুন (cloud provider-এর cluster-এ সাধারণত করা থাকে, যাচাই করে নিন)।
- আসল গোপন তথ্য রাখুন AWS Secrets Manager বা Vault-এ, আর **External Secrets Operator** দিয়ে cluster-এ টেনে আনুন। Git-এ থাকবে শুধু "কোন secret লাগবে" সেই নাম।

**ConfigMap বদলালে Pod নিজে থেকে restart হয় না।** environment variable শুধু শুরুতে পড়া হয়। হাতে `kubectl rollout restart deployment/api` দিন, অথবা Kustomize-এর `configMapGenerator` ব্যবহার করুন, যেটা ConfigMap-এর নামে hash জুড়ে দেয়, ফলে মান বদলালে নতুন rollout হয়।

## 10. Storage, StatefulSet আর database

Pod মুছলে তার disk-ও যায়। টিকে থাকা disk-এর জন্য তিনটা ধাপ:

- **PersistentVolumeClaim (PVC):** "20 GB লাগবে, একজন লিখবে" এই আবেদন
- **StorageClass:** কোন ধরনের disk (AWS-এ যেমন gp3 EBS)
- **PersistentVolume (PV):** আসল disk, সাধারণত নিজে থেকে তৈরি হয়

`StatefulSet` প্রতিটা Pod-কে স্থায়ী নাম (`db-0`, `db-1`) আর নিজস্ব PVC দেয়। `db-0` মরে অন্য node-এ উঠলেও একই নাম আর একই disk ফিরে পায়।

### ল্যাব: শেখার জন্য cluster-এর ভেতরে PostgreSQL

```yaml
apiVersion: v1
kind: Service
metadata:
  name: db
  namespace: tasks
spec:
  clusterIP: None
  selector: { app: db }
  ports:
    - { name: postgres, port: 5432 }
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: db
  namespace: tasks
spec:
  serviceName: db
  replicas: 1
  selector:
    matchLabels: { app: db }
  template:
    metadata:
      labels: { app: db }
    spec:
      securityContext:
        runAsNonRoot: true
        runAsUser: 70
        fsGroup: 70
        seccompProfile: { type: RuntimeDefault }
      containers:
        - name: postgres
          image: postgres:17-alpine
          ports:
            - { name: postgres, containerPort: 5432 }
          env:
            - { name: POSTGRES_DB, value: tasks }
            - { name: POSTGRES_USER, value: tasks }
            - { name: PGDATA, value: /var/lib/postgresql/data/pgdata }
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef: { name: api-secret, key: Db__Password }
          readinessProbe:
            exec: { command: [pg_isready, -h, 127.0.0.1, -U, tasks, -d, tasks] }
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 512Mi }
          securityContext:
            allowPrivilegeEscalation: false
            capabilities: { drop: [ALL] }
          volumeMounts:
            - { name: data, mountPath: /var/lib/postgresql/data }
  volumeClaimTemplates:
    - metadata: { name: data }
      spec:
        accessModes: [ReadWriteOnce]
        resources: { requests: { storage: 1Gi } }
```

`runAsUser: 70` কারণ alpine image-এ `postgres` user-এর id 70। `PGDATA` একটা sub-folder, কারণ অনেক disk-এর গোড়ায় `lost+found` থাকে, আর PostgreSQL খালি folder ছাড়া শুরু করে না।

```bash
kubectl apply -f db.yaml
kubectl patch configmap api-config -n tasks -p '{"data":{"Db__Host":"db"}}'
```

এরপর অংশ 11-এর migration Job চালান, তারপর:

```bash
kubectl rollout restart deployment/api -n tasks
kubectl port-forward -n tasks service/api 8081:80
curl http://localhost:8081/tasks
```

### Production database কেন সাধারণত বাইরে থাকে

StatefulSet disk আর নাম দেয়, কিন্তু database চালানো দেয় না। Backup, point-in-time recovery, replication, failover, version upgrade, এগুলো আপনাকেই করতে হবে। `replicas: 3` দিলে তিনটা **আলাদা** PostgreSQL হয়, replica না। RDS এই সব কাজ করে দেয় (ফাইল 12)। cluster-এর ভেতরে database চালাতেই হলে **operator** নিন (যেমন PostgreSQL-এর জন্য CloudNativePG), খালি StatefulSet না।

## 11. Job: migration

Migration app-এর startup-এ চালালে 2টা replica একসাথে একই table বদলাতে যায়। তাই আলাদা Job, deploy-এর আগে, একবার:

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: api-migrate-3f2a9c1
  namespace: tasks
spec:
  backoffLimit: 2
  activeDeadlineSeconds: 600
  ttlSecondsAfterFinished: 86400
  template:
    spec:
      restartPolicy: Never
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 1654
        seccompProfile: { type: RuntimeDefault }
      containers:
        - name: migrate
          image: registry.example.com/tasks-api:3f2a9c1
          args: ["--migrate"]
          envFrom:
            - configMapRef: { name: api-config }
            - secretRef: { name: api-secret }
          securityContext:
            allowPrivilegeEscalation: false
            capabilities: { drop: [ALL] }
```

```bash
kubectl apply -f migrate.yaml
kubectl wait --for=condition=complete job/api-migrate-3f2a9c1 -n tasks --timeout=300s
```

Job-এর `template` বদলানো যায় না, তাই নামে image-এর tag আছে: প্রতি version-এ নতুন Job। `args` image-এর `ENTRYPOINT`-এর পরে বসে (Kubernetes-এর `command` মানে Docker-এর `ENTRYPOINT`, `args` মানে `CMD`)।

Migration সফল হলে তারপর Deployment বদলান। Migration অবশ্যই পুরোনো version-এর code-এর সঙ্গেও চলতে হবে, কারণ rollout চলার সময় দুই version একসাথে চলে (expand/contract, ফাইল 11)।

## 12. বাইরের traffic: Gateway API

আগে এই কাজে সবাই `Ingress` object ব্যবহার করত, আর তার পেছনে সবচেয়ে জনপ্রিয় controller ছিল community-র **Ingress NGINX**। তিনটা জিনিস আলাদা করে বুঝুন:

| জিনিস | অবস্থা |
|---|---|
| `Ingress` API (object-টা) | এখনো আছে, চলে। তবে নতুন feature আর যোগ হবে না |
| Ingress NGINX (`kubernetes/ingress-nginx` controller) | মার্চ ২০২৬-এ retired। security fix-ও আর আসে না |
| NGINX কোম্পানির (F5) নিজের Ingress Controller | আলাদা project, চালু আছে |

ইন্টারনেটের বেশিরভাগ পুরোনো tutorial `kubernetes/ingress-nginx` বসাতে বলে। নতুন কাজে সেটা বসাবেন না। পুরোনো cluster-এ থাকলে সরানোর পরিকল্পনা করুন।

নতুন মান হলো **Gateway API**। এখানে দায়িত্ব ভাগ করা:

```text
  GatewayClass   which controller does the work   (platform vendor)
       |
  Gateway        ports, hostnames, certificates   (platform team)
       |
  HTTPRoute      path and header rules -> Service (application team)
```

**`k8s/route.yaml`**

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: web
  namespace: tasks
spec:
  gatewayClassName: eg
  listeners:
    - name: https
      protocol: HTTPS
      port: 443
      hostname: tasks.example.com
      tls:
        certificateRefs:
          - name: tasks-tls
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: api
  namespace: tasks
spec:
  parentRefs:
    - name: web
  hostnames: [tasks.example.com]
  rules:
    - matches:
        - path: { type: PathPrefix, value: / }
      backendRefs:
        - { name: api, port: 80 }
```

`gatewayClassName: eg` এসেছে Envoy Gateway থেকে। Gateway API শুধু object-এর সংজ্ঞা, কাজ করার জন্য একটা controller লাগবেই:

```bash
helm install eg oci://docker.io/envoyproxy/gateway-helm --version v1.10.1 \
  -n envoy-gateway-system --create-namespace

kubectl wait --timeout=5m -n envoy-gateway-system \
  deployment/envoy-gateway --for=condition=Available
```

Chart-টা Gateway API-র CRD-ও বসায়। **CRD** (CustomResourceDefinition) মানে Kubernetes-কে নতুন ধরনের object শেখানো। তারপর একটা GatewayClass লাগবে:

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: GatewayClass
metadata:
  name: eg
spec:
  controllerName: gateway.envoyproxy.io/gatewayclass-controller
```

`tasks-tls` হলো `kubernetes.io/tls` ধরনের Secret, যেখানে certificate আর key আছে। হাতে না বানিয়ে **cert-manager** দিয়ে Let's Encrypt থেকে নিন, সে নিজেই renew করে।

`route.yaml`-এ শুধু 443 আছে। Production-এ port 80-র একটা listener আর HTTPS-এ redirect করা আরেকটা HTTPRoute যোগ করবেন।

Canary release-ও এখানেই হয়, `backendRefs`-এ `weight` দিয়ে:

```yaml
backendRefs:
  - { name: api, port: 80, weight: 95 }
  - { name: api-canary, port: 80, weight: 5 }
```

## 13. NetworkPolicy ও RBAC

### NetworkPolicy

শুরুতে cluster-এর **সব Pod সব Pod-এর সঙ্গে কথা বলতে পারে**, namespace আলাদা হলেও। একটা app hack হলে সেখান থেকে বাকি সব দেখা যায়। NetworkPolicy হলো Pod-এর firewall।

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api
  namespace: tasks
spec:
  podSelector:
    matchLabels: { app: api }
  policyTypes: [Ingress, Egress]
  ingress:
    - from:
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: envoy-gateway-system }
      ports:
        - { protocol: TCP, port: 8080 }
  egress:
    - to:
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: kube-system }
          podSelector:
            matchLabels: { k8s-app: kube-dns }
      ports:
        - { protocol: UDP, port: 53 }
        - { protocol: TCP, port: 53 }
    - to:
        - ipBlock: { cidr: 10.0.0.0/16 }
      ports:
        - { protocol: TCP, port: 5432 }
```

তিনটা ভুল প্রায় সবাই করে:

1. **DNS ভুলে যাওয়া।** Egress বন্ধ করলে port 53-ও বন্ধ হয়। তখন app বলে host খুঁজে পাচ্ছে না, আর সবাই database-কে দোষ দেয়।
2. **Monitoring ভুলে যাওয়া।** উপরের policy-তে Prometheus-ও ঢুকতে পারবে না। তার namespace-ও যোগ করতে হবে।
3. **CNI সমর্থন না করা।** সব CNI NetworkPolicy মানে না। না মানলে object তৈরি হয়, কিন্তু কিছুই আটকায় না, কোনো error-ও দেয় না। একবার পরীক্ষা করে দেখুন সত্যিই আটকাচ্ছে কি না।

### RBAC

RBAC (Role-Based Access Control) ঠিক করে কে API server-এ কী করতে পারবে। **Role** = কী কী করা যায় (এক namespace-এ), **RoleBinding** = কাকে দেওয়া হলো। পুরো cluster-এর জন্য `ClusterRole` আর `ClusterRoleBinding`।

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: log-reader
  namespace: tasks
rules:
  - apiGroups: [""]
    resources: [pods, pods/log]
    verbs: [get, list, watch]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: developers-read-logs
  namespace: tasks
subjects:
  - kind: Group
    name: developers
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: log-reader
  apiGroup: rbac.authorization.k8s.io
```

```bash
kubectl auth can-i delete pods -n tasks
kubectl auth can-i get secrets -n tasks --as=someone --as-group=developers
```

`cluster-admin` কাউকে "আপাতত" দেবেন না। CI-কে শুধু তার namespace-এর Deployment বদলানোর permission দিন।

## 14. Kustomize ও Helm

dev আর prod-এর manifest 95% এক। দুটো copy রাখলে একদিন তারা আলাদা হয়ে যাবে।

### Kustomize

`kubectl`-এর ভেতরেই আছে। template নেই। একটা base থাকে, উপরে ছোট patch।

```text
  base/      kustomization.yaml  app.yaml
  overlays/
    prod/    kustomization.yaml
```

`base/kustomization.yaml`:

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: tasks
resources:
  - app.yaml
```

`overlays/prod/kustomization.yaml`:

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - ../../base
images:
  - name: registry.example.com/tasks-api
    newTag: 8c41d7e
patches:
  - target: { kind: HorizontalPodAutoscaler, name: api }
    patch: |-
      - op: replace
        path: /spec/minReplicas
        value: 4
```

এটা দেখতে cluster লাগে না। আমাদের `app.yaml`-এর উপর চালিয়ে পাওয়া output থেকে দরকারি দুটো লাইন:

```bash
kubectl kustomize overlays/prod | grep -E 'image:|minReplicas'
```

```text
        image: registry.example.com/tasks-api:8c41d7e
  minReplicas: 4
```

Apply করতে `kubectl apply -k overlays/prod`।

### Helm

Helm হলো Kubernetes-এর package manager। একটা package-কে বলে **chart**: template + default মান (`values.yaml`)।

```yaml
# templates/deployment.yaml (excerpt)
spec:
  template:
    spec:
      containers:
        - name: api
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          resources:
            {{- toYaml .Values.resources | nindent 12 }}
```

```yaml
# values.yaml
image:
  repository: registry.example.com/tasks-api
  tag: 3f2a9c1
resources:
  requests: { cpu: 100m, memory: 128Mi }
  limits: { memory: 256Mi }
```

```bash
helm template tasks ./chart -f values-prod.yaml      # only render, touch nothing
helm upgrade --install tasks ./chart -n tasks -f values-prod.yaml --rollback-on-failure
helm history tasks -n tasks
helm rollback tasks 3 -n tasks
```

`--rollback-on-failure` Helm 4-এর নাম, Helm 3-এ এটা ছিল `--atomic`।

**কোনটা নেবেন:** অন্যের software বসাতে Helm (Prometheus, cert-manager সবই chart হিসেবে আসে)। নিজের app-এ শুরুতে Kustomize যথেষ্ট, কারণ YAML-ই YAML থাকে। একই app অনেক গ্রাহককে দিতে হলে নিজের Helm chart বানান।

## 15. Autoscaling ও EKS

### তিন স্তরের scaling

| স্তর | কে করে | কী বাড়ায় |
|---|---|---|
| Pod-এর সংখ্যা | HPA | replica |
| Pod-এর আকার | VPA | request |
| Node-এর সংখ্যা | Cluster Autoscaler বা Karpenter | machine |

HPA-র হিসাব:

```text
  wanted replicas = ceil( current replicas x current metric / target metric )

  2 replicas at 90% CPU, target 60%  ->  ceil(2 x 90 / 60) = 3
```

এই শতাংশ **request-এর** শতাংশ, limit বা node-এর না। request 100m আর ব্যবহার 90m হলে 90%। CPU request না দিলে CPU-ভিত্তিক HPA কাজই করে না (`<unknown>` দেখায়)। HPA-র মান আসে **metrics-server** থেকে, kind-এ সেটা আলাদা করে বসাতে হয়।

app যদি database-এর জন্য অপেক্ষা করে, CPU কম থাকে, তাই CPU-ভিত্তিক HPA কিছু করবে না। তখন queue-এর দৈর্ঘ্য বা request সংখ্যা দিয়ে scale করুন (KEDA)। আর replica বাড়ালে database connection-ও বাড়ে, সেটা মাথায় রাখুন (ফাইল 16-এর capacity অংশ)।

HPA নতুন Pod চাইল কিন্তু node-এ জায়গা নেই, তখন Pod `Pending`। **Karpenter** সেই Pending Pod দেখে ঠিক মাপের EC2 চালু করে, আর খালি হলে বন্ধ করে:

```yaml
apiVersion: karpenter.sh/v1
kind: NodePool
metadata:
  name: default
spec:
  template:
    spec:
      nodeClassRef: { group: karpenter.k8s.aws, kind: EC2NodeClass, name: default }
      requirements:
        - { key: karpenter.sh/capacity-type, operator: In, values: [spot, on-demand] }
        - { key: kubernetes.io/arch, operator: In, values: [amd64] }
  limits: { cpu: "32" }
  disruption:
    consolidationPolicy: WhenEmptyOrUnderutilized
    consolidateAfter: 1m
```

`limits` অবশ্যই দেবেন। না দিলে একটা ভুল HPA আপনার AWS bill বড় করে দিতে পারে।

### EKS

EKS মানে AWS control plane চালাবে (API server, etcd, তিন zone-এ), আপনি চালাবেন node আর app।

**খরচ:** control plane ঘণ্টায় 0.10 USD, মাসে (730 ঘণ্টা) প্রায় 73 USD, একটা Pod না চালিয়েও। Version পুরোনো হয়ে extended support-এ গেলে ঘণ্টায় 0.60 USD, মাসে প্রায় 438 USD। প্রতি version standard support পায় ১৪ মাস, তারপর ১২ মাস extended। Node, load balancer, NAT আলাদা। ECS-এ control plane-এর কোনো খরচ নেই।

EKS upstream-এর একটু পেছনে থাকে: ২০২৬-এর ডিসেম্বরে upstream 1.38, EKS-এ সর্বশেষ 1.37।

| দরকার | EKS-এ যা দিয়ে হয় |
|---|---|
| Node চালানো | Managed node group, Fargate, বা **EKS Auto Mode** (node, Karpenter, load balancer, disk driver AWS চালায়, বাড়তি দামে) |
| Pod থেকে AWS service (S3, SQS) | **EKS Pod Identity** |
| Load balancer | **AWS Load Balancer Controller**: `Ingress` থেকে ALB, `Service type=LoadBalancer` থেকে NLB |
| Disk | EBS CSI driver add-on |
| মানুষের প্রবেশ | IAM identity-কে EKS access entry দিয়ে যুক্ত করা |

**Pod Identity:** Pod-এ AWS access key কখনো রাখবেন না। একটা IAM role বানান যেটা `pods.eks.amazonaws.com`-কে বিশ্বাস করে, তারপর সেটা একটা ServiceAccount-এর সঙ্গে জুড়ে দিন:

```bash
aws eks create-addon --cluster-name my-cluster --addon-name eks-pod-identity-agent

aws eks create-pod-identity-association --cluster-name my-cluster \
  --namespace tasks --service-account api \
  --role-arn arn:aws:iam::111122223333:role/tasks-api
```

Pod-এ `serviceAccountName: api` দিলে AWS SDK নিজেই ক্ষণস্থায়ী credential পেয়ে যায়। এটা ECS-এর task role-এর সমান। পুরোনো পদ্ধতির নাম **IRSA**, অনেক জায়গায় এখনো দেখবেন।

## 16. GitOps ও Argo CD

CI থেকে `kubectl apply` চালালে দুটো সমস্যা: CI-র হাতে production cluster-এর চাবি থাকে, আর কেউ হাতে কিছু বদলালে Git আর cluster আলাদা হয়ে যায়, কেউ টের পায় না।

**GitOps** উল্টো পথে চলে: cluster-এর ভেতরে একটা agent Git দেখে, আর cluster-কে Git-এর সমান রাখে।

```text
  developer -> app repo -> CI: test, build, push image
                                |
                                v  commit the new tag
                          deploy repo (manifests only)
                                ^
                                |  watch and pull
                      Argo CD inside the cluster -> apply
```

```bash
kubectl create namespace argocd
kubectl apply -n argocd --server-side --force-conflicts \
  -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml

kubectl port-forward svc/argocd-server -n argocd 8080:443
argocd admin initial-password -n argocd
```

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: tasks
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/example/tasks-deploy.git
    targetRevision: main
    path: overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: tasks
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
```

- `selfHeal`: কেউ হাতে বদলালে Argo CD আবার Git-এর অবস্থায় ফেরায়।
- `prune`: Git থেকে ফাইল মুছলে cluster থেকেও মুছে।
- Rollback মানে `git revert`। কে, কখন, কেন সব Git history-তে।
- HPA থাকলে Git-এর Deployment-এ `replicas` রাখবেন না, নাহলে Argo CD আর HPA একে অন্যের কাজ উল্টাতে থাকবে।
- Migration Job-এ `argocd.argoproj.io/hook: PreSync` annotation দিলে সেটা deploy-এর আগে চলে।

## 17. সমস্যা খোঁজা

সবসময় এই ক্রমে যান। বেশিরভাগ উত্তর প্রথম তিনটাতেই থাকে।

```bash
kubectl get pods -n tasks -o wide                       # 1. what state?
kubectl describe pod POD -n tasks                       # 2. read Events at the bottom
kubectl logs POD -n tasks                               # 3. what does the app say?
kubectl logs POD -n tasks --previous                    #    the run that crashed
kubectl get events -n tasks --sort-by=.lastTimestamp    # 4. the namespace story
kubectl top pods -n tasks                               # 5. CPU and memory
```

| অবস্থা | মানে | প্রথমে দেখুন |
|---|---|---|
| `Pending` | কোনো node-এ বসানো যায়নি | `describe`-এর Events: `Insufficient cpu`/`memory` (request বেশি বা node কম), PVC bound হয়নি, taint, nodeSelector |
| `ContainerCreating`-এ আটকে | disk, network বা Secret mount হচ্ছে না | Events: `FailedMount`, CNI-র error |
| `ImagePullBackOff` / `ErrImagePull` | image নামানো যাচ্ছে না | নাম বা tag ভুল, private registry-র `imagePullSecrets` নেই, node-এর IAM permission নেই, Docker Hub-এর rate limit |
| `CreateContainerConfigError` | ConfigMap বা Secret নেই, বা key-র নাম ভুল | Events-এ নামটা লেখা থাকে |
| `CrashLoopBackOff` | container চালু হয়ে বারবার মরছে | `logs --previous`, exit code। সেটিং নেই, database নেই, বা liveness probe মারছে |
| `OOMKilled` (exit 137) | memory limit পেরিয়েছে | `describe`-এর `Last State`। limit কম, নাকি memory leak? |
| `Running` কিন্তু `READY 0/1` | readiness probe ব্যর্থ | Events: `Readiness probe failed`। `/health/ready` নিজে ডেকে দেখুন |
| `Evicted` | node-এর disk বা memory ফুরিয়েছে | `describe node`, log বা `emptyDir` কত বড় |
| `Terminating`-এ আটকে | finalizer, বা node মারা গেছে | `kubectl get pod POD -o yaml`-এ `finalizers` |

### Pod ঠিক আছে, তবু Service কাজ করে না

```bash
kubectl get endpointslices -n tasks -l kubernetes.io/service-name=api
```

তালিকা খালি? কারণ দুটোর একটা: Service-এর `selector` কোনো Pod-এর label-এর সঙ্গে মেলে না, অথবা Pod মেলে কিন্তু ready না। তালিকায় IP আছে তবু কাজ করছে না? তাহলে `targetPort` ভুল, app `localhost`-এ শুনছে (`0.0.0.0`-তে না), অথবা NetworkPolicy আটকাচ্ছে।

```bash
kubectl get pods -n tasks --show-labels
kubectl port-forward -n tasks pod/POD 8081:8080      # skips the Service
```

`port-forward` Pod-এ কাজ করে কিন্তু Service-এর মাধ্যমে করে না, মানে সমস্যা Service বা policy-তে, app-এ না।

### Shell ছাড়া image debug করা

Chiseled বা distroless image-এ `kubectl exec ... sh` চলে না। একটা debug container জুড়ে দিন:

```bash
kubectl debug -n tasks -it POD --image=nicolaka/netshoot --target=api --profile=restricted
```

`--target=api` দিলে app-এর process আর network দুটোই দেখা যায়। `--profile=restricted` না দিলে আমাদের `restricted` namespace debug container-টা ফিরিয়ে দিতে পারে। এই image নিজে root হয়ে চললে সেখানেও আটকাবে, তখন অন্য namespace থেকে একটা অস্থায়ী Pod চালিয়ে network পরীক্ষা করুন।

## 18. Production-এ যাওয়ার আগে

- [ ] প্রতি container-এ request আর memory limit আছে
- [ ] liveness কোনো বাইরের dependency দেখে না, readiness আছে
- [ ] replica অন্তত 2, আলাদা zone-এ ছড়ানো, PDB আছে
- [ ] image tag Git SHA বা digest, `latest` না
- [ ] namespace-এ Pod Security `restricted`
- [ ] NetworkPolicy আছে, আর সত্যিই আটকায় কি না পরীক্ষা করা হয়েছে
- [ ] Secret Git-এ নেই
- [ ] migration আলাদা Job-এ, পুরোনো code-এর সঙ্গে চলে এমন
- [ ] log ও metric cluster-এর বাইরে যায় (cluster মরলে কারণ দেখবেন কোথায়?)
- [ ] node upgrade একবার চালিয়ে দেখা হয়েছে, app বন্ধ হয়নি
- [ ] cluster হারালে Git আর backup থেকে নতুন cluster বানানো যায়, এবং সেটা চেষ্টা করে দেখা হয়েছে

## নিজেকে পরীক্ষা করুন

**1. `kubectl delete pod api-xyz` দিলেন, একটু পর একই app-এর নতুন Pod দেখলেন। কেন?**

<details><summary>উত্তর</summary>

Deployment-এর চাওয়া অবস্থা বদলায়নি। ReplicaSet controller দেখল একটা Pod কম, তাই নতুন বানাল। থামাতে হলে `kubectl scale deployment/api --replicas=0` দিন বা Deployment মুছুন।

</details>

**2. Database 1 মিনিট ধীর ছিল, কিন্তু app 15 মিনিট বন্ধ থাকল। কোথায় ভুল ছিল?**

<details><summary>উত্তর</summary>

খুব সম্ভবত liveness probe database দেখছিল। সব replica একসাথে restart হয়েছে, তারপর `CrashLoopBackOff`-এর অপেক্ষার সময় বেড়েছে, তাই database ঠিক হওয়ার পরও app ওঠেনি। liveness শুধু process দেখবে, database যাবে readiness-এ।

</details>

**3. Node-এর CPU ব্যবহার 15%, তবু নতুন Pod `Pending`, কারণ `Insufficient cpu`। কীভাবে সম্ভব?**

<details><summary>উত্তর</summary>

Scheduler আসল ব্যবহার দেখে না, request-এর যোগফল দেখে। Pod-গুলো যতটা ব্যবহার করে তার চেয়ে অনেক বেশি request করে রেখেছে। আসল ব্যবহার মেপে request কমান, অথবা node যোগ করুন।

</details>

**4. Kubernetes Secret Git-এ রাখলে সমস্যা কী? মান তো পড়া যায় না।**

<details><summary>উত্তর</summary>

পড়া যায়। মানটা base64, encryption না। `base64 -d` দিলেই আসল password বেরিয়ে আসে। Git history থেকে মোছাও কঠিন। External Secrets Operator দিয়ে Secrets Manager থেকে আনুন।

</details>

**5. একজন বলল "Ingress বন্ধ হয়ে গেছে, তাই Ingress object আর চলবে না"। ঠিক?**

<details><summary>উত্তর</summary>

না। মার্চ ২০২৬-এ retired হয়েছে একটা controller, community-র Ingress NGINX। `Ingress` API এখনো আছে, অন্য controller (যেমন AWS Load Balancer Controller) সেটা চালায়। তবে নতুন feature আসে Gateway API-তে, তাই নতুন কাজ সেখানে শুরু করা ভালো।

</details>

**6. Service বানিয়েছেন, Pod `Running` আর `1/1`, তবু `http://api` কাজ করে না। প্রথম command কোনটা?**

<details><summary>উত্তর</summary>

`kubectl get endpointslices -l kubernetes.io/service-name=api`। খালি হলে selector আর label মিলছে না। খালি না হলে `targetPort`, app-এর listen address আর NetworkPolicy দেখুন।

</details>

**7. HPA-র target 60%, এখন 3টা replica, গড় CPU 120%। কয়টা চাইবে? কোন অবস্থায় replica বাড়িয়েও লাভ হবে না?**

<details><summary>উত্তর</summary>

ceil(3 × 120 / 60) = 6টা। Bottleneck যদি database হয়, replica বাড়ালে database-এ connection আর চাপ আরও বাড়ে, অবস্থা খারাপ হয়।

</details>

**8. ৪ জনের team, ৩টা service, সব AWS-এ। EKS নাকি ECS Fargate?**

<details><summary>উত্তর</summary>

ECS Fargate। Control plane-এর খরচ নেই, version upgrade নেই, node নেই, আর এই আকারে Kubernetes-এর বাড়তি সুবিধাগুলো কাজে লাগে না। পরে দরকার হলে একই image EKS-এ চলবে।

</details>
