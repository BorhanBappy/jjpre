# Docker 16: Observability ও Reliability

এই ফাইল পড়ার পর আপনি app থেকে কাজের log, metric আর trace বের করতে পারবেন, এমন alert লিখতে পারবেন যেটা বাজলে সত্যিই কিছু করার থাকে, আর backup, restore ও incident সামলানোর একটা লিখিত নিয়ম দাঁড় করাতে পারবেন।

## 1. কেন দরকার

Production-এ debugger লাগানো যায় না। রাত ২টায় কেউ বলল "সাইট ধীর"। আপনার হাতে তখন থাকে শুধু সেই তথ্য যা app আগে থেকে বাইরে পাঠিয়ে রেখেছে।

- **Monitoring** মানে আগে থেকে জানা প্রশ্নের উত্তর: app চালু আছে? disk কত বাকি?
- **Observability** মানে নতুন প্রশ্নেরও উত্তর দেওয়া যায়, code না বদলে: "শুধু এই গ্রাহকের, শুধু সকাল ১০টার পর, শুধু POST কেন ধীর?"

তিন ধরনের তথ্য লাগে:

| | কী | কোন প্রশ্নের উত্তর | খরচ |
|---|---|---|---|
| **Metric** | সময়ের সঙ্গে বদলানো সংখ্যা | কিছু কি খারাপ? কতটা? কখন থেকে? | কম, traffic বাড়লেও প্রায় একই |
| **Trace** | একটা request-এর পুরো পথ, প্রতি ধাপে কত সময় | কোথায় সময় যাচ্ছে? | মাঝারি, sampling করা হয় |
| **Log** | একটা ঘটনার লেখা বিবরণ | ঠিক কী হয়েছিল? | বেশি, traffic-এর সঙ্গে বাড়ে |

কাজের স্বাভাবিক ক্রম: **metric** থেকে alert আসে, **trace** দেখায় কোন অংশ, **log** বলে কারণ।

## 2. Log

### Container-এর নিয়ম: stdout-এ লিখুন

Container-এর ভেতরে `Logs/log.txt` লিখলে তিনটা সমস্যা: container মুছলে log-ও যায়, disk ভরে যায়, আর non-root user-এর ওই folder-এ লেখার permission না-ও থাকতে পারে। App শুধু **stdout**-এ লিখবে। সেটা কোথায় যাবে, কতদিন থাকবে, তা ঠিক করবে platform (Docker-এর logging driver, ECS-এর `awslogs`, Kubernetes-এর log agent)।

### Structured log

`"Task 42 created in 18 ms"` মানুষের জন্য ভালো, কিন্তু "যে task-গুলোতে ১ সেকেন্ডের বেশি লেগেছে" খুঁজতে গেলে text কেটে সংখ্যা বের করতে হয়। **Structured log** মানে প্রতিটা মান আলাদা field।

```csharp
builder.Logging.ClearProviders();
builder.Logging.AddJsonConsole(o =>
{
    o.IncludeScopes = true;
    o.TimestampFormat = "yyyy-MM-ddTHH:mm:ss.fffZ";
    o.UseUtcTimestamp = true;
});
```

```csharp
logger.LogInformation("Task {TaskId} created in {ElapsedMs} ms", taskId, elapsedMs);
```

.NET 10-এ চালিয়ে পাওয়া output (এক লাইনের JSON, এখানে ভাঙা, আর scope-এর কিছু অংশ বাদ):

```json
{
  "Timestamp": "2026-12-30T13:37:49.415Z",
  "LogLevel": "Information",
  "Category": "Program",
  "Message": "Task 42 created in 18 ms",
  "State": {
    "TaskId": 42,
    "ElapsedMs": 18,
    "{OriginalFormat}": "Task {TaskId} created in {ElapsedMs} ms"
  },
  "Scopes": [
    { "TraceId": "6f714ca572bb69785cc1a88ec078beed", "SpanId": "19a96f931c57466b" },
    { "RequestId": "0HNR6F8C4TQVS:00000001", "RequestPath": "/tasks" }
  ]
}
```

`TraceId` ASP.NET Core নিজেই দেয়। একই request-এর সব log এক `TraceId` দিয়ে পাওয়া যায়, এক service থেকে আরেক service-এ গেলেও।

`$"Task {taskId} created"` এভাবে string interpolation করবেন না। তখন সব মিশে একটা text হয়ে যায়, field থাকে না। Serilog ব্যবহার করলে `Serilog.Formatting.Compact`-এর `RenderedCompactJsonFormatter` দিয়ে Console sink-এ একই কাজ হয়।

### কোন level কখন

| Level | কখন | রাত ৩টায় কাউকে জাগাবে? |
|---|---|---|
| `Error` | একটা কাজ ব্যর্থ, ঠিক করতে হবে | না, তবে হার বাড়লে alert |
| `Warning` | অস্বাভাবিক, কিন্তু সামলে নেওয়া গেছে (retry সফল) | না |
| `Information` | ব্যবসার ঘটনা: order তৈরি, payment সফল | না |
| `Debug` | খোঁজার সময় | production-এ বন্ধ |

ব্যবহারকারীর ভুল input `Error` না। এটাকে `Error` লিখলে আসল error হারিয়ে যায়।

### যা কখনো log করবেন না

Password, token, `Authorization` header, card number, connection string, স্বাস্থ্য বা পরিচয়পত্রের তথ্য। Log অনেক জায়গায় copy হয়, আর database-এর চেয়ে অনেক বেশি মানুষ সেটা দেখতে পায়।

### খরচের হিসাব

সেকেন্ডে 200 request, প্রতিটায় 1 KB log: 200 × 1 KB × 86,400 সেকেন্ড = দিনে প্রায় 17 GB, মাসে প্রায় 520 GB। CloudWatch-এ Mumbai region-এ log ঢোকাতে প্রতি GB 0.67 USD, মানে মাসে প্রায় 350 USD শুধু log-এর জন্য। তাই:

- Health check-এর request log করবেন না
- প্রতি request-এ একটা সারাংশ লাইন, দশটা না
- Retention ঠিক করুন। CloudWatch log group-এ default হলো কখনো না মোছা

## 3. Metric

### চার ধরন

| ধরন | কেমন | উদাহরণ |
|---|---|---|
| **Counter** | শুধু বাড়ে, restart-এ 0 | মোট request, মোট error |
| **Gauge** | ওঠে-নামে | চলমান request, memory, queue-র দৈর্ঘ্য |
| **Histogram** | মানগুলো bucket-এ গোনে | request-এর সময় |
| **Summary** | app নিজেই percentile বানায় | কম ব্যবহার করুন, একাধিক replica-র মান যোগ করা যায় না |

`tasks-api`-তে `prometheus-net` package আছে। `app.UseHttpMetrics()` প্রতিটা request মাপে, `app.MapMetrics()` সেগুলো `/metrics`-এ দেখায়। নিজের একটা metric যোগ করা:

```csharp
var tasksCreated = Metrics.CreateCounter(
    "tasks_created_total", "Number of created tasks.", "source");

tasksCreated.WithLabels("web").Inc();
```

```text
# HELP tasks_created_total Number of created tasks.
# TYPE tasks_created_total counter
tasks_created_total{source="web"} 1
```

ব্যবসার metric-ই অনেক সময় সবচেয়ে কাজের। CPU, memory, error সব ঠিক, কিন্তু গত ৩০ মিনিটে একটাও order আসেনি: এটা একটা outage।

### Label-এর ফাঁদ: cardinality

প্রতিটা আলাদা label-মান মানে একটা আলাদা time series, আর সেটা Prometheus-এর RAM-এ থাকে। `user_id` বা `/tasks/8123`-এর মতো আসল URL label হিসেবে দিলে লক্ষ লক্ষ series হয় আর Prometheus মরে যায়।

Label হবে অল্প কিছু মানের জিনিস: method, status code, route-এর নকশা (`/tasks/{id}`)। কোন user, কোন id, সেটা log আর trace-এর কাজ।

### গড় মিথ্যা বলে

100টা request-এর 95টা 50 ms, 5টা 5,000 ms নিল। গড় প্রায় 300 ms, শুনতে ভালোই। কিন্তু প্রতি ২০ জনে ১ জন ৫ সেকেন্ড বসে ছিল। তাই **percentile** দেখুন: p50 (অর্ধেক মানুষ এর চেয়ে কম সময় পেয়েছে), p95, p99।

আরেকটা ভুল: দুই server-এর p95-এর গড় করলে সেটা p95 হয় না। আগে bucket যোগ করতে হয়, তারপর percentile। Histogram সেজন্যই দরকার।

### কোন metric দেখবেন

**RED**, প্রতিটা service-এর জন্য: **R**ate (সেকেন্ডে কত request), **E**rrors (কত ব্যর্থ), **D**uration (কত সময়)।

**USE**, প্রতিটা resource-এর জন্য (CPU, disk, connection pool): **U**tilization (কত ব্যস্ত), **S**aturation (কত অপেক্ষায়), **E**rrors।

Dashboard-এর উপরে RED রাখুন, কারণ ব্যবহারকারী সেটাই অনুভব করে। নিচে USE, কারণ খোঁজার জন্য।

## 4. Prometheus ও PromQL

Prometheus **টানে** (pull): প্রতি 15 সেকেন্ডে নিজে গিয়ে `/metrics` পড়ে আসে। তাই app মরে গেলেও সে জানে, `up` metric 0 হয়।

**`monitoring/prometheus.yml`**

```yaml
global:
  scrape_interval: 15s

rule_files:
  - alerts.yml

alerting:
  alertmanagers:
    - static_configs:
        - targets: ["alertmanager:9093"]

scrape_configs:
  - job_name: api
    static_configs:
      - targets: ["api:8080"]
  - job_name: host
    static_configs:
      - targets: ["node-exporter:9100"]
  - job_name: containers
    static_configs:
      - targets: ["cadvisor:8080"]
```

PromQL-এ সবচেয়ে দরকারি কয়েকটা query:

```promql
# Requests per second, per status code
sum by (code) (rate(http_request_duration_seconds_count{job="api"}[5m]))

# Share of requests that failed
sum(rate(http_request_duration_seconds_count{job="api",code=~"5.."}[5m]))
  / sum(rate(http_request_duration_seconds_count{job="api"}[5m]))

# p95 latency over all replicas
histogram_quantile(0.95,
  sum by (le) (rate(http_request_duration_seconds_bucket{job="api"}[5m])))

# At this speed, is the disk full within 24 hours?
predict_linear(node_filesystem_avail_bytes{mountpoint="/"}[6h], 24 * 3600) < 0
```

মনে রাখার নিয়ম:

- Counter-এর কাঁচা মান দেখে লাভ নেই। সবসময় `rate(...[5m])`, মানে গত ৫ মিনিটে সেকেন্ডে গড়ে কত বেড়েছে। Restart-এ 0 হওয়াটা `rate` নিজেই সামলায়।
- আগে `rate`, তারপর `sum`। উল্টো করলে restart-এর সময় ভুল মান আসে।
- `[5m]` অন্তত scrape interval-এর চার গুণ হোক।

## 5. ল্যাব: monitoring stack

**`monitoring/compose.yaml`**

```yaml
name: monitoring

services:
  prometheus:
    image: prom/prometheus:v3.17.0
    command:
      - --config.file=/etc/prometheus/prometheus.yml
      - --storage.tsdb.retention.time=15d
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
      - ./alerts.yml:/etc/prometheus/alerts.yml:ro
      - prometheus-data:/prometheus
    ports: ["127.0.0.1:9090:9090"]
    networks: [monitoring, app]
    restart: unless-stopped

  alertmanager:
    image: prom/alertmanager:v0.35.1
    networks: [monitoring]
    restart: unless-stopped

  grafana:
    image: grafana/grafana:13.4.1
    environment:
      GF_SECURITY_ADMIN_PASSWORD__FILE: /run/secrets/grafana_admin
    secrets: [grafana_admin]
    volumes:
      - grafana-data:/var/lib/grafana
    ports: ["127.0.0.1:3000:3000"]
    networks: [monitoring]
    restart: unless-stopped

  node-exporter:
    image: prom/node-exporter:v1.13.1
    command: ["--path.rootfs=/host"]
    pid: host
    volumes: ["/:/host:ro,rslave"]
    networks: [monitoring]
    restart: unless-stopped

  cadvisor:
    image: ghcr.io/google/cadvisor:v0.62.0
    privileged: true
    volumes:
      - /:/rootfs:ro
      - /var/run:/var/run:ro
      - /sys:/sys:ro
      - /var/lib/docker/:/var/lib/docker:ro
    networks: [monitoring]
    restart: unless-stopped

networks:
  monitoring:
  app:
    external: true
    name: tasks_edge

volumes:
  prometheus-data:
  grafana-data:

secrets:
  grafana_admin:
    file: ./grafana_admin.txt
```

| Service | কাজ |
|---|---|
| `prometheus` | metric জমায়, alert-এর নিয়ম চালায় |
| `alertmanager` | alert একত্র করে, ঠিক মানুষের কাছে পাঠায় |
| `grafana` | dashboard |
| `node-exporter` | server-এর CPU, RAM, disk |
| `cadvisor` | প্রতিটা container-এর CPU, RAM |

### ল্যাব: চালানো

```bash
docker compose up -d --wait                          # the tasks-api stack from file 08
cd monitoring
openssl rand -hex 16 > grafana_admin.txt
docker compose up -d
```

- `tasks_edge` network-টা app-এর stack বানায়। App আগে চালু না থাকলে Compose বলবে external network পাওয়া যায়নি।
- Port-গুলো `127.0.0.1`-এ বাঁধা, তাই internet থেকে দেখা যায় না। Server-এ থাকলে SSH tunnel: `ssh -L 3000:localhost:3000 -L 9090:localhost:9090 user@server`।
- `node-exporter`-এর `rslave` mount Linux server-এর জন্য। Docker Desktop-এ mount নিয়ে error এলে `:ro,rslave`-এর জায়গায় `:ro` লিখুন।
- `cadvisor` `privileged` চলে, মানে host-এর উপর প্রায় পুরো ক্ষমতা। তাই এর port কখনো বাইরে দেবেন না।

তারপর:

1. `http://localhost:9090/targets` খুলুন। প্রতিটা target `UP` হওয়া চাই।
2. কিছু traffic দিন: `for i in $(seq 200); do curl -s http://localhost:8080/tasks > /dev/null; done`
3. Prometheus-এ উপরের query-গুলো চালান।
4. `http://localhost:3000`-তে Grafana খুলুন (user `admin`), data source হিসেবে `http://prometheus:9090` যোগ করুন।
5. `docker compose stop api` দিন (app-এর folder থেকে), ২ মিনিট পর `http://localhost:9090/alerts`-এ `ApiDown` লাল হবে।

Grafana.com-এ তৈরি dashboard আছে, id দিয়ে import করা যায়। Node Exporter-এর জন্য 1860 বহুল ব্যবহৃত।

**একটা কথা মনে রাখুন:** monitoring যদি একই server-এ থাকে, server মরলে alert-ও আসবে না। বাইরে থেকে অন্তত একটা uptime check রাখুন (Uptime Kuma অন্য server-এ, বা কোনো hosted service)।

## 6. Alert

**`monitoring/alerts.yml`**

```yaml
groups:
  - name: tasks
    rules:
      - alert: ApiDown
        expr: up{job="api"} == 0
        for: 2m
        labels: { severity: page }
        annotations:
          summary: "API does not answer Prometheus"

      - alert: HighErrorRate
        expr: |
          sum(rate(http_request_duration_seconds_count{job="api",code=~"5.."}[5m]))
            / sum(rate(http_request_duration_seconds_count{job="api"}[5m])) > 0.05
        for: 5m
        labels: { severity: page }
        annotations:
          summary: "More than 5% of requests fail"

      - alert: SlowRequests
        expr: |
          histogram_quantile(0.95,
            sum by (le) (rate(http_request_duration_seconds_bucket{job="api"}[5m]))) > 1
        for: 10m
        labels: { severity: ticket }
        annotations:
          summary: "p95 latency is above 1 second"

      - alert: DiskAlmostFull
        expr: |
          node_filesystem_avail_bytes{mountpoint="/"}
            / node_filesystem_size_bytes{mountpoint="/"} < 0.15
        for: 10m
        labels: { severity: ticket }
        annotations:
          summary: "Less than 15% disk space left"
```

`for: 5m` মানে শর্তটা টানা ৫ মিনিট সত্যি থাকতে হবে। এক সেকেন্ডের ঝাঁকুনিতে কেউ জাগবে না।

### ভালো alert-এর নিয়ম

1. **লক্ষণে alert, কারণে না।** "৫% request ব্যর্থ" ব্যবহারকারীর কষ্ট। "CPU 85%" হয়তো কিছুই না, server তো কাজ করার জন্যই।
2. **প্রতিটা alert-এ কিছু করার থাকতে হবে।** করার কিছু না থাকলে সেটা dashboard-এর জিনিস।
3. **দুই স্তর:** `page` = এখনই উঠুন, `ticket` = অফিসের সময়ে দেখুন।
4. **প্রতিটা alert-এর একটা runbook।** `annotations`-এ `runbook_url` দিন: প্রথমে কী দেখব, কোন command, কাকে ডাকব।
5. **মিথ্যা alert সাথে সাথে ঠিক করুন বা মুছুন।** দিনে ২০টা মিথ্যা alert এলে মানুষ ২১তম আসলটাও বন্ধ করে ঘুমাবে। এর নাম **alert fatigue**।

যেগুলো আগে থেকে জানা ভালো, সেগুলোতে সময় হাতে রেখে alert দিন: disk ১৫% বাকি, certificate-এর মেয়াদ ১৪ দিন বাকি, backup ২৬ ঘণ্টা ধরে হয়নি।

### Alertmanager কোথাও পাঠায় না, যতক্ষণ না বলছেন

উপরের Compose-এ `alertmanager` তার নিজের default config-এ চলে, যেটা কোনো মানুষের কাছে কিছু পাঠায় না। একটা `alertmanager.yml` লিখে `/etc/alertmanager/alertmanager.yml`-এ mount করুন:

```yaml
route:
  receiver: team
  group_by: [alertname]
  group_wait: 30s
  repeat_interval: 4h
  routes:
    - matchers:
        - severity="page"
      receiver: oncall

receivers:
  - name: team
    email_configs:
      - to: team@example.com
        from: alerts@example.com
        smarthost: smtp.example.com:587
        auth_username: alerts@example.com
        auth_password_file: /run/secrets/smtp_password
  - name: oncall
    webhook_configs:
      - url_file: /run/secrets/oncall_url
```

তারপর একটা alert ইচ্ছা করে বাজান আর নিজের ফোনে এলো কি না দেখুন। যে alert কখনো পরীক্ষা করা হয়নি, সেটা নেই ধরে নিন।

## 7. Loki, OpenTelemetry, trace

### Loki: log এক জায়গায়

১০টা container-এর log দেখতে ১০ বার `docker logs` চলে না। **Loki** log জমা রাখে, আর Grafana থেকেই খোঁজা যায়। Loki শুধু label-এর index রাখে, পুরো লেখার না, তাই সস্তা। Log পাঠায় **Grafana Alloy**। পুরোনো guide-এ যে **Promtail** দেখবেন, সেটা ২ মার্চ ২০২৬-এ end of life হয়েছে, নতুন করে বসাবেন না।

`monitoring/compose.yaml`-এ যোগ করার অংশ:

```yaml
  loki:
    image: grafana/loki:3.7.11
    volumes: [loki-data:/loki]
    networks: [monitoring]
    restart: unless-stopped

  alloy:
    image: grafana/alloy:v1.23.0
    command: ["run", "--storage.path=/var/lib/alloy/data", "/etc/alloy/config.alloy"]
    volumes:
      - ./config.alloy:/etc/alloy/config.alloy:ro
      - /var/run/docker.sock:/var/run/docker.sock:ro
    networks: [monitoring]
    restart: unless-stopped
```

(`volumes:` তালিকায় `loki-data:`-ও যোগ করতে হবে।)

`config.alloy`:

```text
discovery.docker "linux" {
  host = "unix:///var/run/docker.sock"
}

discovery.relabel "containers" {
  targets = []
  rule {
    source_labels = ["__meta_docker_container_name"]
    regex         = "/(.*)"
    target_label  = "container"
  }
}

loki.source.docker "default" {
  host          = "unix:///var/run/docker.sock"
  targets       = discovery.docker.linux.targets
  relabel_rules = discovery.relabel.containers.rules
  forward_to    = [loki.write.local.receiver]
}

loki.write "local" {
  endpoint {
    url = "http://loki:3100/loki/api/v1/push"
  }
}
```

`docker.sock` হাতে পাওয়া মানে host-এর root হাতে পাওয়া। `:ro` দিলেও Docker API-তে লেখা যায়, কারণ `:ro` শুধু socket ফাইলটাকে বাঁচায়। তাই এমন container শুধু বিশ্বস্ত image থেকে, আর বাইরের network ছাড়া।

Grafana-তে LogQL:

```text
{container="tasks-api-1"} | json | LogLevel="Error"
{container="tasks-api-1"} | json | State_ElapsedMs > 1000
```

### OpenTelemetry

**OpenTelemetry (OTel)** হলো trace, metric, log পাঠানোর খোলা মান। একবার app-এ বসালে পেছনের tool বদলানো যায় (Grafana Tempo, Jaeger, AWS X-Ray, Datadog), app-এর code না বদলে।

**Trace** মানে একটা request-এর পুরো পথ। প্রতিটা ধাপ একটা **span**:

```text
  POST /tasks                                        812 ms
  |- SELECT count(*) FROM tasks WHERE owner = $1      20 ms
  |- HTTP POST notification-service                  770 ms   <-- here
  |  `- SELECT ... (inside the other service)        745 ms
  `- INSERT INTO tasks ...                             9 ms
```

Metric বলত "p95 বেড়েছে"। Trace বলে দিল দোষটা অন্য service-এর একটা query-র। (ছবিটা বোঝানোর জন্য বানানো।)

```xml
<PackageReference Include="OpenTelemetry.Extensions.Hosting" Version="1.22.0" />
<PackageReference Include="OpenTelemetry.Exporter.OpenTelemetryProtocol" Version="1.22.0" />
<PackageReference Include="OpenTelemetry.Instrumentation.AspNetCore" Version="1.22.0" />
<PackageReference Include="OpenTelemetry.Instrumentation.Http" Version="1.22.0" />
<PackageReference Include="Npgsql.OpenTelemetry" Version="10.0.4" />
```

```csharp
builder.Services.AddOpenTelemetry()
    .ConfigureResource(r => r.AddService("tasks-api"))
    .WithTracing(t => t
        .AddAspNetCoreInstrumentation()
        .AddHttpClientInstrumentation()
        .AddNpgsql())
    .WithMetrics(m => m
        .AddAspNetCoreInstrumentation()
        .AddMeter("System.Runtime"))
    .UseOtlpExporter();
```

ঠিকানা code-এ না, environment variable-এ:

```text
OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4317
OTEL_TRACES_SAMPLER=parentbased_traceidratio
OTEL_TRACES_SAMPLER_ARG=0.1
```

`0.1` মানে 10% trace রাখা। এক service থেকে আরেক service-এ trace-এর id যায় `traceparent` HTTP header-এ, `HttpClient` সেটা নিজেই বসায়। হাতের কাছে সহজে দেখতে চাইলে Aspire Dashboard বা `jaegertracing/jaeger` image চালিয়ে OTLP endpoint সেদিকে দিন।

মাঝখানে **OTel Collector** রাখা ভালো: app শুধু collector চেনে, collector ঠিক করে কোথায় যাবে, কতটা রাখা হবে।

### AWS-এ একই জিনিস

| কাজ | নিজে চালালে | AWS-এ |
|---|---|---|
| Log | Loki + Alloy | CloudWatch Logs |
| Metric | Prometheus | CloudWatch Metrics, Container Insights |
| Alert | Alertmanager | CloudWatch Alarm + SNS |
| Trace | Tempo / Jaeger | X-Ray (OTel Collector দিয়ে) |
| Dashboard | Grafana | CloudWatch Dashboard, বা Grafana-তে CloudWatch data source |

```bash
aws logs tail /ecs/tasks-api --follow --since 10m --region ap-south-1
```

CloudWatch Logs Insights-এ JSON log-এর field সরাসরি ধরা যায়:

```text
fields @timestamp, Message, State.TaskId, State.ElapsedMs
| filter LogLevel = "Error" or State.ElapsedMs > 1000
| sort @timestamp desc
| limit 50
```

শুরুতে যে alarm-গুলো দেবেন:

| Metric | কেন |
|---|---|
| ALB `HTTPCode_Target_5XX_Count` | app error দিচ্ছে |
| ALB `HTTPCode_ELB_5XX_Count` | app পর্যন্ত পৌঁছাচ্ছেই না |
| ALB `TargetResponseTime` p95 | ধীর |
| ALB `UnHealthyHostCount` | task অসুস্থ |
| ECS `MemoryUtilization` | OOM আসছে |
| RDS `FreeStorageSpace`, `DatabaseConnections`, `CPUCreditBalance` | database-এর তিনটা সাধারণ মৃত্যু |
| Billing | ভুলের দাম আগে জানা |

## 8. SLI, SLO, error budget

"সাইট যেন সবসময় চলে" কোনো লক্ষ্য না, মাপা যায় না।

- **SLI** (indicator): যা মাপছেন। "সফল আর 500 ms-এর কমে শেষ হওয়া request-এর শতকরা হার"
- **SLO** (objective): নিজের লক্ষ্য। "৩০ দিনে 99.9%"
- **SLA** (agreement): গ্রাহকের সঙ্গে চুক্তি, না পারলে টাকা ফেরত। SLA সবসময় SLO-র চেয়ে ঢিলা রাখা হয়।
- **Error budget**: 100% থেকে SLO বাদ দিলে যা থাকে। এটুকু ব্যর্থ হওয়ার অনুমতি আছে।

৩০ দিন = 43,200 মিনিট:

| SLO | ৩০ দিনে কত মিনিট বন্ধ থাকতে পারে |
|---|---|
| 99% | 432 (৭ ঘণ্টা ১২ মিনিট) |
| 99.5% | 216 (৩ ঘণ্টা ৩৬ মিনিট) |
| 99.9% | 43.2 |
| 99.95% | 21.6 |
| 99.99% | 4.32 |

99.99%-এ মানুষ ঘুম থেকে উঠে laptop খোলার আগেই মাসের budget শেষ। মানে automatic failover ছাড়া এটা সম্ভব না, আর তার খরচ অনেক। প্রতিটা বাড়তি 9-এর দাম আগেরটার চেয়ে অনেক বেশি, তাই ব্যবসা সত্যিই কতটা চায় সেটা জিজ্ঞেস করুন।

**Request দিয়ে গোনা:** মাসে 1 কোটি request, SLO 99.9%, মানে 10,000টা ব্যর্থ হতে পারে। একটা খারাপ deploy যদি 4,000 request নষ্ট করে, budget-এর 40% শেষ।

**একটার পর একটা dependency থাকলে গুণ হয়:** app 99.9%, load balancer 99.95%, database 99.95%:

```text
  0.999 x 0.9995 x 0.9995 = 0.9980  ->  99.80%  ->  about 86 minutes in 30 days
```

প্রতিটা অংশ ভালো, তবু সব মিলিয়ে 99.9%-এর নিচে।

### Budget দিয়ে কী করবেন

- Budget বাকি: নিশ্চিন্তে নতুন feature দিন, ঝুঁকি নিন
- Budget শেষ: নতুন feature থামান, স্থিতিশীলতার কাজ করুন

এতে "developer দ্রুত চায়, ops ধীরে চায়" এই ঝগড়ার জায়গায় একটা সংখ্যা আসে।

### Burn rate alert

"এখন error হচ্ছে" না দেখে দেখুন "এই গতিতে budget কত দ্রুত ফুরাবে"। **Burn rate** 1 মানে ঠিক ৩০ দিনে শেষ। 14.4 মানে ১ ঘণ্টায় মাসের budget-এর 2% শেষ (14.4 × 1 / 720 ঘণ্টা)।

```yaml
- alert: ErrorBudgetBurnsFast
  expr: |
    (
      sum(rate(http_request_duration_seconds_count{job="api",code=~"5.."}[1h]))
        / sum(rate(http_request_duration_seconds_count{job="api"}[1h])) > 14.4 * 0.001
    ) and (
      sum(rate(http_request_duration_seconds_count{job="api",code=~"5.."}[5m]))
        / sum(rate(http_request_duration_seconds_count{job="api"}[5m])) > 14.4 * 0.001
    )
  labels: { severity: page }
```

১ ঘণ্টার জানালা বলে সমস্যাটা বড়, ৫ মিনিটের জানালা বলে সমস্যাটা এখনো চলছে।

## 9. Incident

### চলার সময়

ক্রমটা মনে রাখুন: **আগে রক্ত থামান, পরে কারণ খুঁজুন।**

1. **স্বীকার করুন।** "আমি দেখছি" লিখুন। এক জায়গায় (একটা chat channel) সব কথা।
2. **একজন নেতা।** Incident commander সিদ্ধান্ত নেন আর সমন্বয় করেন, নিজে code ঘাঁটেন না। ছোট team-এও অন্তত মুখে বলে নিন কে নেতা।
3. **শেষ কী বদলেছে?** Deploy, config, migration, traffic। বেশিরভাগ incident-এর উৎস সাম্প্রতিক কোনো বদল।
4. **কমান (mitigate)।** Rollback, feature flag বন্ধ, replica বাড়ানো, খারাপ অংশ আলাদা করা। কারণ না জেনেও rollback করা যায়।
5. **জানান।** ব্যবহারকারীকে ৩০ মিনিট পরপর, নতুন খবর না থাকলেও।
6. **লিখে রাখুন।** কয়টায় কী দেখলেন, কী করলেন। পরে মনে থাকবে না।

তাড়াহুড়োয় একসাথে তিনটা জিনিস বদলাবেন না। তখন জানা যায় না কোনটায় ঠিক হলো, বা কোনটা আরও খারাপ করল।

### পরে: postmortem

Blameless, মানে "কে করল" না, "সিস্টেম কেন এটা হতে দিল"। মানুষকে দোষ দিলে পরের বার কেউ সত্যি বলবে না।

```text
# Postmortem: <short title>
Date:            2026-12-01
Duration:        14:05 to 14:52 (47 minutes)
Impact:          38% of POST /tasks failed. About 4,200 users saw an error.
Error budget:    Used 61% of this month's budget.

## Timeline (UTC+6)
14:02  Deploy of 8c41d7e finished
14:05  First 5xx
14:16  Alert HighErrorRate fired           <- 11 minutes to detect
14:20  On-call engineer joined
14:31  Rollback started
14:52  Error rate normal again

## What happened
The new version opened a database connection per request instead of using the pool.

## Why it was possible (ask "why" until the answer is a process, not a person)
- The load test does not run before deploy.
- The pool is not a metric, so nobody saw it fill.
- The alert waits for 5 minutes on top of a 5 minute window.

## What went well
- Rollback worked on the first try.

## Actions
| Action                                  | Owner | Due        |
|-----------------------------------------|-------|------------|
| Export pool usage, alert at 80%         | ...   | 2026-12-08 |
| Run a 2 minute k6 test in the pipeline  | ...   | 2026-12-15 |
```

Action-এর মালিক আর তারিখ না থাকলে postmortem শুধু একটা গল্প।

## 10. Backup ও Disaster Recovery

### 3-2-1

- **3**টা copy (আসলটা সহ)
- **2** ধরনের আলাদা জায়গায়
- **1**টা অন্য জায়গায় (অন্য region বা অন্য account)

আজকের দিনে আরেকটা যোগ করুন: একটা copy যেন **মোছা না যায়**। Ransomware বা চুরি হওয়া admin credential আগে backup মুছে, তারপর data। S3 Object Lock বা আলাদা AWS account এজন্যই।

যা backup না:

- **Replica বা RAID না।** `DROP TABLE` এক সেকেন্ডে replica-তেও চলে যায়।
- **একই server-এর disk না।** Server গেলে দুটোই যায়।
- **চলন্ত database-এর volume copy না।** মাঝপথের অবস্থা copy হয়। `pg_dump` বা database-এর নিজের পদ্ধতি নিন।

### RPO আর RTO

- **RPO** (Recovery Point Objective): সর্বোচ্চ কতটুকু data হারানো মেনে নেবেন। রাতে একবার backup মানে RPO ২৪ ঘণ্টা।
- **RTO** (Recovery Time Objective): কতক্ষণে আবার চালু হতে হবে।

```text
   last backup              failure                   service is back
  -----|-----------------------X--------------------------|------> time
       |<------- RPO --------->|<---------- RTO --------->|
          data you lose             time you are down
```

RPO ৫ মিনিট চাইলে রাতের dump যথেষ্ট না, লাগবে WAL archiving বা RDS-এর point-in-time recovery। এই দুটো সংখ্যা ব্যবসার মানুষ ঠিক করবে, আপনি দাম বলবেন।

### ল্যাব: restore পরীক্ষা

**যে backup কখনো restore করা হয়নি, সেটা backup না, আশা।** মাসে একবার:

```bash
docker run -d --name restore-test \
  -e POSTGRES_USER=tasks -e POSTGRES_DB=tasks -e POSTGRES_PASSWORD=throwaway \
  postgres:17-alpine

until docker exec restore-test pg_isready -h 127.0.0.1 -U tasks -d tasks; do sleep 1; done

time docker exec -i restore-test \
  pg_restore -U tasks -d tasks --no-owner --exit-on-error < tasks-latest.dump

docker exec restore-test psql -U tasks -d tasks -c 'SELECT count(*), max(id) FROM tasks'
docker rm -f -v restore-test
```

তিনটা জিনিস লিখে রাখুন: restore সফল হলো কি না, সংখ্যা মিলল কি না, আর **কত সময় লাগল**। ওই সময়টাই আপনার আসল RTO-র বড় অংশ।

`-h 127.0.0.1` দরকারি। প্রথমবার চালু হওয়ার সময় PostgreSQL image নিজেকে সাজাতে একটা অস্থায়ী server চালায়, যেটা শুধু Unix socket-এ শোনে। `-h` ছাড়া `pg_isready` সেই অস্থায়ী server-কেই "তৈরি" ভেবে বসে।

### চার স্তরের DR

| কৌশল | অন্য region-এ যা থাকে | RTO | খরচ |
|---|---|---|---|
| Backup & restore | শুধু backup | ঘণ্টা থেকে দিন | সবচেয়ে কম |
| Pilot light | চলমান database replica, app বন্ধ | দশ-বিশ মিনিট থেকে ঘণ্টা | কম |
| Warm standby | সব ছোট আকারে চালু | মিনিট | মাঝারি |
| Active-active | দুই জায়গাই traffic নেয় | প্রায় শূন্য | সবচেয়ে বেশি, code-ও জটিল |

বেশিরভাগ প্রতিষ্ঠানের জন্য শুরু: এক region-এ multi-AZ, অন্য region-এ backup copy, আর Terraform দিয়ে সব আবার বানানোর ক্ষমতা (ফাইল 14)। Infrastructure code-এ থাকলে "Backup & restore"-এর RTO দিন থেকে নেমে ঘণ্টায় আসে।

## 11. Load test ও capacity

### k6

```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 20 },
    { duration: '1m', target: 100 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
  },
};

const base = __ENV.BASE_URL || 'http://proxy';

export default function () {
  const list = http.get(`${base}/tasks`);
  check(list, { 'list is 200': (r) => r.status === 200 });

  const created = http.post(`${base}/tasks`, JSON.stringify({ title: 'load' }), {
    headers: { 'Content-Type': 'application/json' },
  });
  check(created, { 'create is 201': (r) => r.status === 201 });
  sleep(1);
}
```

```bash
docker run --rm -i --network tasks_edge grafana/k6 run - < load.js
```

`target` মানে কতজন virtual user একসাথে। Threshold না মিললে k6-এর exit code শূন্য হয় না, তাই CI-তে দেওয়া যায়।

| ধরন | কেমন | কী জানায় |
|---|---|---|
| Smoke | ১-৫ user, ১ মিনিট | script আর app চলে কি না |
| Load | প্রত্যাশিত চাপ | SLO মেলে কি না |
| Stress | ভাঙা পর্যন্ত বাড়ানো | সীমা কোথায়, কী আগে ভাঙে |
| Soak | মাঝারি চাপ, কয়েক ঘণ্টা | memory leak, connection leak |

অন্যের server-এ বা অনুমতি ছাড়া production-এ load test চালাবেন না। এটা DoS আক্রমণের মতোই দেখায়।

### Capacity-র হিসাব

**Little's Law:** একসাথে চলমান request = সেকেন্ডে request × প্রতিটার সময়।

```text
  200 requests/s x 0.05 s =  10 requests in flight
  200 requests/s x 0.50 s = 100 requests in flight   (same traffic, slow database)
```

Traffic এক বিন্দু না বাড়লেও database ১০ গুণ ধীর হলে ১০ গুণ connection, thread আর memory লাগে। এভাবেই একটা ধীর query পুরো app ফেলে দেয়।

**Connection-এর হিসাব আগে করুন।** `tasks-api`-তে `MaxPoolSize = 20`। Autoscaling 6টা replica পর্যন্ত গেলে 6 × 20 = 120 connection। PostgreSQL-এর default `max_connections` 100। RDS-এ default আসে memory থেকে (`DBInstanceClassMemory/9531392`), 1 GiB-র `db.t4g.micro`-তে বড়জোর 112। মানে সবচেয়ে ব্যস্ত মুহূর্তে, ঠিক যখন autoscaling কাজ করল, তখনই database নতুন connection ফিরিয়ে দেবে। সমাধান: pool ছোট করা, instance বড় করা, বা মাঝে **PgBouncer / RDS Proxy** রাখা।

নিয়ম: স্বাভাবিক সর্বোচ্চ চাপে 60-70%-এর বেশি ব্যবহার না। বাকিটা একটা server মরার জন্য আর হঠাৎ চাপের জন্য।

## 12. ভাঙলেও আংশিক চলা

একটা অংশ মরলে পুরোটা মরবে কেন? একে বলে **graceful degradation**।

| কৌশল | মানে | .NET-এ |
|---|---|---|
| **Timeout** | অনন্ত অপেক্ষা না | প্রতিটা `HttpClient` ও SQL command-এ |
| **Retry + backoff + jitter** | আবার চেষ্টা, প্রতিবার বেশি বিরতিতে, একটু এলোমেলো সময়ে | `AddStandardResilienceHandler()` |
| **Circuit breaker** | বারবার ব্যর্থ হলে কিছুক্ষণ আর ডাকাই না | একই handler-এর ভেতরে |
| **Fallback** | cache-এর পুরোনো মান বা কম তথ্য দেখানো | নিজের code |
| **Rate limit** | একজন যেন সবাইকে না ডোবায় | `AddRateLimiter()` |
| **Load shedding** | সামলাতে না পারলে দ্রুত 503, ধীরে মরার চেয়ে ভালো | concurrency limiter |
| **Queue** | এখনই না করলেও চলে এমন কাজ পরে | SQS, RabbitMQ |

```csharp
// Package: Microsoft.Extensions.Http.Resilience
builder.Services.AddHttpClient<NotificationClient>()
    .AddStandardResilienceHandler();
```

দুটো সতর্কতা:

- **Retry আগুনে ঘি হতে পারে।** তিন স্তরের service, প্রতি স্তর মোট 3 বার চেষ্টা করলে শেষের database পায় 27 গুণ চাপ। Retry রাখুন এক স্তরে, সীমা আর jitter সহ।
- **শুধু idempotent কাজে retry।** Idempotent মানে দুইবার করলেও ফল এক। "টাকা কাটো" দুইবার করলে দুইবার কাটে, যদি না একটা idempotency key পাঠান।

## নিজেকে পরীক্ষা করুন

**1. App-এর CPU 90%, p95 আগের মতোই 80 ms, error 0%। কাউকে রাতে জাগাবেন?**

<details><summary>উত্তর</summary>

না। ব্যবহারকারী কোনো কষ্ট পাচ্ছে না। এটা `ticket`: দিনের বেলা দেখুন capacity বাড়ানো দরকার কি না। `page` হবে error rate বা latency-র মতো লক্ষণে।

</details>

**2. Metric-এ `user_id` label যোগ করতে চান, যাতে কোন user-এর error হচ্ছে বোঝা যায়। কী বলবেন?**

<details><summary>উত্তর</summary>

না। প্রতিটা user আলাদা time series বানাবে, Prometheus-এর memory ফুরাবে। `user_id` structured log আর trace-এ রাখুন, metric-এ রাখুন route আর status code।

</details>

**3. SLO 99.9%। এ মাসে 30 মিনিট outage হয়ে গেছে। আর কত মিনিট বাকি? শুক্রবার একটা বড় migration করতে চাইছে team, কী বলবেন?**

<details><summary>উত্তর</summary>

43.2 - 30 = 13.2 মিনিট বাকি। বড় ঝুঁকির কাজ পেছানো উচিত, অথবা এমনভাবে ভাগ করা উচিত যাতে দ্রুত ফেরানো যায়। Error budget-এর কাজই এই সিদ্ধান্তটা সংখ্যা দিয়ে নেওয়া।

</details>

**4. প্রতি রাতে backup হয়, দুপুর ৩টায় database নষ্ট হলো। কতটুকু data গেল? এটা RPO না RTO?**

<details><summary>উত্তর</summary>

গত রাতের backup থেকে দুপুর ৩টা পর্যন্ত সব data। এটা RPO। কমাতে হলে point-in-time recovery (WAL archiving, RDS automated backup) দরকার।

</details>

**5. "আমাদের database-এর replica আছে, তাই backup লাগবে না।" ভুলটা কোথায়?**

<details><summary>উত্তর</summary>

Replica hardware নষ্ট হওয়া থেকে বাঁচায়, ভুল থেকে না। ভুল `DELETE` বা নষ্ট করা data সাথে সাথে replica-তেও চলে যায়। পুরোনো সময়ে ফিরতে backup লাগে।

</details>

**6. Traffic একই, কিন্তু হঠাৎ connection pool শেষ হয়ে গেল। কী দেখবেন?**

<details><summary>উত্তর</summary>

Latency। Little's Law অনুযায়ী চলমান request = rate × সময়। কোনো query বা বাইরের service ধীর হলে একই traffic-এ অনেক বেশি connection আটকে থাকে। Trace দেখে ধীর span খুঁজুন, pool বাড়ানো শুধু সময় কেনে।

</details>

**7. Incident চলছে, কারণ জানেন না, তবে ২০ মিনিট আগে deploy হয়েছে। প্রথম কাজ?**

<details><summary>উত্তর</summary>

Rollback, যদি সেটা নিরাপদ হয় (migration পুরোনো code-এর সঙ্গে চলে)। কারণ পরে log আর trace থেকে খোঁজা যাবে। আগে রক্ত থামান।

</details>
