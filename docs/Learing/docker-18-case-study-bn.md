# Docker 18: Case study, পুরোনো বড় .NET app container-এ নেওয়া

নতুন ছোট app container-এ দেওয়া সহজ। আসল কাজে পাবেন উল্টোটা: বছরের পর বছর ধরে বেড়ে ওঠা, Windows Server আর IIS-এ চলা, অনেক project-এর একটা MVC app। এই ফাইল শেষে আপনি এমন একটা app দেখে বলতে পারবেন কোথায় কোথায় আটকাবে, কোন ক্রমে ঠিক করবেন, আর কখন ঝুঁকি না নিয়ে পুরোনোটায় ফিরে যাবেন।

উদাহরণের app বানানো, কিন্তু সমস্যাগুলো বাস্তব: ASP.NET Core MVC, আট-দশটা project, SQL Server, `wwwroot`-এ upload, কয়েকটা background job, IIS-এ এক server।

## 1. আগে প্রশ্ন: আদৌ কেন

Container-এ নেওয়া নিজে কোনো লক্ষ্য না। এই লাভগুলোর অন্তত দুটো আপনার দরকার কিনা দেখুন:

- নতুন server বা নতুন client-এ বসাতে এখন দিন লাগে, মিনিটে চাই
- "আমার machine-এ চলে" সমস্যায় সময় যাচ্ছে
- Deploy ভয়ের কাজ, rollback মানে folder copy
- Windows Server license বা একটাই server-এ আটকে থাকা

একটাও না হলে, আর app শান্তিতে চললে, শুধু CI আর backup ভালো করুন। সেটাও সৎ উত্তর।

## 2. পরিকল্পনা: এক লাফে না

```text
 phase 0  measure       what do we have, what will break
 phase 1  Linux-ready   fix the code, still running on IIS
 phase 2  image         runs in a container on a laptop, with real data copy
 phase 3  parallel      container on a new server, IIS still serves users
 phase 4  switch        move the proxy or DNS, keep IIS for two weeks
 phase 5  improve       CI/CD, a second replica, managed database
```

Phase 1-এর সুবিধা: code-এর প্রতিটা বদল চলতি app-এর সাধারণ release-এই যায়। Container না হলেও কাজগুলো নষ্ট হয় না, আর ভুল হলে কারণ একটাই, দশটা না।

**.NET 8 থেকে 10-এ আগে যাব, না container-এ আগে?** .NET 8-এর support ১০ নভেম্বর ২০২৬-এ শেষ, তাই যেতেই হবে। কিন্তু দুটো একসাথে করবেন না। সাধারণত আগে version upgrade, IIS-এই, কয়েক দিন চালিয়ে দেখে তারপর container।

## 3. Phase 0: কী কী ভাঙবে, আগে খুঁজুন

Code-এর root থেকে (Git Bash-এও চলে):

```bash
# Windows paths inside strings
grep -rnE '"[^"]*\\\\[^"]*"' --include=*.cs . | grep -iE 'path|upload|folder|wwwroot'
grep -rnE '"[A-Z]:\\\\' --include=*.cs --include=*.json .

# Windows-only APIs
grep -rnE 'System\.Drawing|Microsoft\.Win32|DllImport|Registry\.|EventLog' --include=*.cs .

# state on the local disk
grep -rnE 'WebRootPath|ContentRootPath|File\.(Write|Create|Copy|Append)' --include=*.cs .

# state in memory
grep -rnE 'AddSession|AddMemoryCache|static .*(Dictionary|List|ConcurrentDictionary)<' --include=*.cs .

# work that must not run twice
grep -rnE 'AddHostedService|BackgroundService|\.Migrate(Async)?\(' --include=*.cs .

# Windows login to the database
grep -rnE 'Integrated Security|Trusted_Connection' --include=*.json .
```

প্রতিটা ফলের পাশে লিখুন: ঠিক করব, এড়িয়ে যাব, না পরে। এই তালিকাই আপনার আসল কাজের হিসাব।

## 4. Phase 1: code ঠিক করা

### 4.1 `\` দিয়ে লেখা path

```csharp
// Windows only
var folder = Path.Combine(env.WebRootPath, "uploads\\images");

// everywhere
var folder = Path.Combine(env.WebRootPath, "uploads", "images");
```

এটা বিপজ্জনক কারণ **কোনো error আসে না**। Linux-এ `\` separator না, নামের সাধারণ অক্ষর। তাই `uploads\images` নামে একটা আজব folder তৈরি হয়, file সেখানে ঠিকঠাক জমে, আর browser `/uploads/images/a.jpg` চাইলে 404 পায়। Upload-এর পর ছবি না দেখালে প্রথমে এটাই দেখুন।

Database-এ জমা পুরোনো path-এও `\` থাকতে পারে। পড়ার সময় `Replace('\\', '/')`, বা একবারের script দিয়ে data ঠিক।

### 4.2 ছোট-বড় হাতের অক্ষর

Windows-এ `Views/home/index.cshtml` আর `return View("Index")` মিলে যায়, Linux-এ না। একই কথা `<script src="/js/Site.js">` আর `site.js`-এর বেলায়।

- Git-ও Windows-এ শুধু case বদলানো ধরে না: `git mv site.js tmp && git mv tmp Site.js`।
- খোঁজার সবচেয়ে সহজ উপায় container-এ চালিয়ে browser-এর Network tab-এ 404 দেখা, আর CI-কে Linux runner-এ নেওয়া।

### 4.3 Upload আর তৈরি হওয়া file

Container নতুন হলে ভেতরের file মুছে যায়। তাই ধাপে ধাপে:

1. **এখন:** upload-এর folder একটা volume-এ। Code বদলায় না।
2. **পরে:** একাধিক server হলে S3-এর মতো object storage। Code-এ একটা `IFileStorage` interface রেখে দুটো implementation।

`wwwroot/uploads`-এ রাখা মানে URL জানলে যে কেউ দেখতে পায়, login ছাড়াই, কারণ static file authorization-এর আগে চলে। গোপন file `wwwroot`-এর বাইরে রাখুন, controller দিয়ে দিন যেখানে অধিকার দেখা হয়।

### 4.4 Log

File-এ লেখা log container-এর সাথে যায়, আর non-root user `/app/Logs`-এ লিখতেও পারে না। Console-এ লিখুন, জমানোর দায়িত্ব বাইরের:

```csharp
Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Information()
    .Enrich.FromLogContext()
    .WriteTo.Console(new RenderedCompactJsonFormatter())
    .CreateLogger();
```

`Console`-এ শুধু সেই level-ই যায় যা `MinimumLevel` ছাড়ে। আগে file-এ শুধু error যেত বলে অভ্যস্ত থাকলে এবার অনেক বেশি লাইন দেখবেন, `Microsoft.*`-এর level `Warning`-এ তুলে দিন।

### 4.5 Proxy-র পেছনে থাকা

IIS নিজে scheme আর client IP ঠিক করে দিত। Container-এ সেটা আপনার কাজ, আর middleware-এর একদম শুরুতে:

```csharp
app.UseForwardedHeaders();   // before HTTPS redirection, authentication and logging
app.UseHttpsRedirection();
```

না দিলে login-এর redirect `http://`-এ যায়, cookie-র `Secure` নিয়ম মেলে না, আর audit log-এ সবার IP এক দেখায়। কোন setting লাগবে ফাইল 06-এর `Program.cs`-এ আছে।

App site-এর root-এ না থেকে `/shop`-এর নিচে চললে `UsePathBase("/shop")` লাগে। IIS-এ virtual application এটা নিজে করত।

### 4.6 Login যেন প্রতি deploy-তে না যায়

ASP.NET Core login cookie একটা key দিয়ে encrypt করে। Key না রাখলে নতুন container-এ নতুন key, আর সবাই logout। Key বাইরে রাখুন:

```csharp
services.AddDataProtection()
    .SetApplicationName("MyApp")
    .PersistKeysToDbContext<AppDbContext>();
```

একাধিক copy চালানোরও এটা শর্ত, নাহলে এক copy-র cookie আরেকজন পড়তে পারে না।

### 4.7 Background job দুবার চলা

`AddHostedService` করা কাজ app-এর **প্রতিটা copy-তে** চলে। এক server-এ সমস্যা ছিল না। দুই copy মানে দুটো mail, দুবার হিসাব।

| সমাধান | কখন |
|---|---|
| আলাদা `worker` container, একই image, একটা setting দিয়ে job চালু | সহজ, বেশির ভাগ সময় এটাই |
| Database lock: SQL Server-এ `sp_getapplock`, PostgreSQL-এ advisory lock | আলাদা container চান না |
| Hangfire বা Quartz-এর clustered mode | অনেক job, dashboard চাই |

```csharp
if (configuration.GetValue("Jobs:Enabled", false))
{
    services.AddHostedService<ReminderJob>();
    services.AddHostedService<CleanupJob>();
}
```

Lock নিলেও কাজটাকে **idempotent** বানান: দুবার চললেও ফল এক। "এই invoice-এ reminder গেছে" database-এ লিখে রাখা, পাঠানোর আগে দেখা।

### 4.8 চালু হওয়ার সময় migration আর seed

`Migrate()` startup-এ থাকলে তিনটা সমস্যা: একাধিক copy একসাথে চেষ্টা করে, app-এর database user-এর table বদলানোর অধিকার লাগে, আর লম্বা migration-এ health check ব্যর্থ হয়ে orchestrator মাঝপথে container মেরে দেয়। আলাদা command বানান, যেমন `--migrate`, আর deploy-এর আগে চালান।

### 4.9 Windows-নির্ভর জিনিস

| জিনিস | Linux-এ কী হয় | বদলে |
|---|---|---|
| `System.Drawing` দিয়ে ছবি | .NET 7 থেকে `PlatformNotSupportedException` | ImageSharp, SkiaSharp, Magick.NET |
| `System.Drawing.Color` | চলে, এটা আলাদা অংশ | কিছু করতে হবে না |
| Windows login দিয়ে SQL Server | Kerberos সাজানো ছাড়া চলে না | SQL login, বা cloud-এর managed identity |
| PDF-এ বাংলা font | চারকোনা ঘর দেখায় | font file image-এ দিন |
| `C:\Reports` | এই নামের folder তৈরি হয় | config থেকে path |
| COM, Office automation | চলে না | OpenXML, EPPlus, ClosedXML |
| Crystal Reports | চলে না | অন্য report tool, বা ওই অংশ Windows-এ রেখে দিন |

শেষ সারির মতো কিছু থাকলে পুরো app আটকে রাখবেন না। শুধু ওই অংশ ছোট একটা Windows service হয়ে থাকুক, বাকিটা এগিয়ে যাক।

### 4.10 সময় আর culture

Server ছিল `Asia/Dhaka`-তে, container UTC-তে চলে। `DateTime.Now` হঠাৎ ৬ ঘণ্টা পিছিয়ে যায়, দিনের শেষের report-এ ভুল তারিখ আসে।

- তাড়াতাড়ি সমাধান: container-এ `TZ=Asia/Dhaka`।
- ঠিক সমাধান: জমা রাখুন UTC-তে, দেখানোর সময় বদলান। কিন্তু পুরোনো data local সময়ে থাকলে এটা আলাদা project, container-এর সাথে মেশাবেন না।

`TimeZoneInfo.FindSystemTimeZoneById("Bangladesh Standard Time")` .NET 6 থেকে Linux-এও চলে, যদি image-এ ICU আর tzdata থাকে। সাধারণ `aspnet` image-এ আছে।

### 4.11 SQL Server-এর connection

নতুন `Microsoft.Data.SqlClient` default-এ encryption চায় আর certificate যাচাই করে। পুরোনো server-এ নিজে সই করা certificate থাকলে আসে "certificate chain was issued by an authority that is not trusted"। ভেতরের network-এ আপাতত `TrustServerCertificate=True`, আসল সমাধান server-এ ঠিক certificate।

Container থেকে Windows host-এর SQL Server-এ যেতে: SQL Server Configuration Manager-এ TCP/IP চালু, port 1433 স্থির, SQL login চালু, আর server-এর নাম `host.docker.internal,1433`। `.\SQLEXPRESS` ধরনের নাম Linux container থেকে চলে না।

### 4.12 Razor runtime compilation

বড় MVC app-এ কখনো view publish-এর সময় compile না করে চলার সময় করা হয় (`AddRazorRuntimeCompilation`)। Container-এ তিনটা ফল: প্রথমবার প্রতিটা page ধীর, memory বেশি, আর view-এর ভুল ধরা পড়ে ব্যবহারকারীর সামনে। .NET 10-এ এই feature obsolete ঘোষিত। পারলে publish-এর সময় compile চালু করুন (`RazorCompileOnPublish`)। না পারলে publish-এর folder-এ `refs/` আছে কিনা দেখুন, ওটা ছাড়া চলার সময় compile হয় না।

## 5. Phase 2: image

```dockerfile
# syntax=docker/dockerfile:1
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY Directory.*.props *.sln ./
COPY Shop.Web/Shop.Web.csproj           Shop.Web/
COPY Shop.Services/Shop.Services.csproj Shop.Services/
COPY Shop.Data/Shop.Data.csproj         Shop.Data/
COPY Shop.Common/Shop.Common.csproj     Shop.Common/
RUN dotnet restore Shop.Web/Shop.Web.csproj

COPY . .
RUN dotnet publish Shop.Web/Shop.Web.csproj -c Release --no-restore -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

# Fonts for PDF output in Bangla.
COPY fonts/ /usr/local/share/fonts/

COPY --from=build /app .

# The volume mounted here takes its owner from this folder the first time.
RUN mkdir -p /app/wwwroot/uploads && chown -R $APP_UID /app/wwwroot/uploads

USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "Shop.Web.dll"]
```

`Directory.*.props` file না থাকলে ওই অংশ বাদ দিন। পুরো `.sln` restore না করে শুধু Web project restore করলে test project-এর package আসে না।

`.dockerignore` এখানে আরও জরুরি: `**/bin`, `**/obj`, `.git`, পুরোনো `Logs`, আর developer-এর নিজের `wwwroot/uploads`। শেষেরটা ভুলে গেলে test-এর ছবি, কখনো আসল মানুষের তথ্য, image-এ চলে যায়।

### Laptop-এ চালানো

```yaml
name: shop

services:
  web:
    build: { context: ., dockerfile: Shop.Web/Dockerfile }
    image: shop-web:dev
    ports: ["8080:8080"]
    environment: &app
      ConnectionStrings__Default: ${DB_CONNECTION:?set DB_CONNECTION in .env}
      TZ: Asia/Dhaka
    volumes:
      - uploads:/app/wwwroot/uploads
    deploy: { resources: { limits: { memory: 1g } } }

  worker:
    image: shop-web:dev
    environment:
      <<: *app
      Jobs__Enabled: "true"
    volumes:
      - uploads:/app/wwwroot/uploads
    depends_on: [web]

volumes:
  uploads:
```

`worker`-এ একই image, শুধু job চালু, আর কোনো port নেই। কখনো `--scale worker=2` দেবেন না।

`appsettings.json`-এর যেকোনো মান environment variable দিয়ে ঢেকে দেওয়া যায়, `:`-এর জায়গায় `__`। তাই file-এ production-এর password থাকার দরকার নেই। এখন থাকলে সরান, আর password **বদলান**, কারণ Git history-তে থেকে গেছে।

### পরীক্ষার তালিকা

সব page দেখা যায় না। যেগুলো container-এ ভাঙে সেগুলো দেখুন:

- [ ] Login, logout, container restart-এর পরও login আছে
- [ ] ছবি আর document upload, তারপর দেখা, restart-এর পর আবার দেখা
- [ ] PDF, Excel, barcode, বাংলা লেখা
- [ ] তারিখ আর সময়, বিশেষ করে রাত ১২টার আশেপাশের report
- [ ] Mail পাঠানো
- [ ] সব CSS, JS, icon, browser console-এ 404 নেই
- [ ] Background job একবারই চলে
- [ ] বড় file upload, proxy-র সীমায় আটকায় কিনা
- [ ] সবচেয়ে ভারী পাঁচটা page-এর সময়, IIS-এর সাথে তুলনা
- [ ] `docker stop` দিলে exit code 0

## 6. Phase 3 আর 4: পাশাপাশি চালানো, তারপর বদল

```text
             +--> IIS (old)  ----+
 users --> proxy                 +--> the same SQL Server
             +--> container (new) +
```

1. নতুন server-এ container চালান, **একই database**, কিন্তু `worker` বন্ধ। নাহলে job IIS-এও চলবে, এখানেও।
2. পুরোনো upload নতুন জায়গায় copy করুন (`rsync`), আর বদলের ঠিক আগে আবার, শুধু নতুনগুলো।
3. কয়েকজন নিজের লোককে নতুন ঠিকানায় দিন, এক সপ্তাহ।
4. কম ব্যবহারের সময়ে proxy বা DNS ঘোরান। IIS-এর job বন্ধ, `worker` চালু।
5. IIS দুই সপ্তাহ মুছবেন না।

**ফেরার শর্ত আগে লিখে রাখুন**, যেমন "১৫ মিনিটে error 2%-এর নিচে না নামলে ফিরব"। চাপের মধ্যে সিদ্ধান্ত নেওয়া কঠিন। ফেরার পথে দুটো কাঁটা: নতুন জায়গায় হওয়া upload IIS-এ copy করতে হবে, আর এর মধ্যে schema বদলালে পুরোনো code যেন চলে।

Database এই পুরো সময়ে নিজের জায়গায় থাকে। App আর database একসাথে সরানো মানে দুটো ঝুঁকি একসাথে।

## 7. যা পরে করবেন

| কাজ | কোন ফাইল |
|---|---|
| CI-তে Linux runner-এ build, image, scan | 11 |
| Server-এ deploy script, backup | 10 |
| `/health/live`, `/health/ready` | 06, 08 |
| Upload object storage-এ | 12 |
| দ্বিতীয় copy, load balancer | 13 |
| Metric আর alert | 16 |

দ্বিতীয় copy চালানোর আগে নিশ্চিত হোন: key বাইরে, session বাইরে, upload বাইরে, job আলাদা, migration আলাদা। এই পাঁচটা হলে app stateless, আর তখন copy বাড়ানো একটা সংখ্যা বদলানোর কাজ।

## নিজেকে পরীক্ষা করুন

**১. Container-এ ছবি upload সফল, কিন্তু দেখায় না, 404। Log-এ কোনো error নেই। প্রথম সন্দেহ?**

<details><summary>উত্তর</summary>

`Path.Combine(root, "uploads\\images")`-এর মতো path। Linux-এ `uploads\images` নামে একটা আলাদা folder হয়েছে। `docker compose exec web ls -la /app/wwwroot` দিলে দেখা যাবে। `Path.Combine(root, "uploads", "images")` লিখুন।

</details>

**২. প্রতি deploy-র পর সবাই logout হয়ে যাচ্ছে। কেন?**

<details><summary>উত্তর</summary>

Data Protection key container-এর ভেতরে, নতুন container-এ নতুন key হয়, পুরোনো cookie আর খোলা যায় না। Key database বা volume-এ রাখুন, আর `SetApplicationName` একই রাখুন।

</details>

**৩. দ্বিতীয় copy চালু করার পর গ্রাহকরা দুটো করে SMS পাচ্ছেন। সমাধান?**

<details><summary>উত্তর</summary>

`HostedService` দুই copy-তেই চলছে। Job আলাদা একটা `worker` container-এ নিন যার copy একটাই, আর পাঠানোর আগে database-এ "পাঠানো হয়েছে" দেখে নিন, যাতে দুবার চললেও একবারই যায়।

</details>

**৪. .NET upgrade আর container-এ নেওয়া একসাথে করলে সমস্যা কী?**

<details><summary>উত্তর</summary>

কিছু ভাঙলে কারণ বোঝা যায় না: নতুন .NET, Linux, না container। আলাদা করলে প্রতিটা ধাপে সন্দেহ একটাই, আর ফেরাও সহজ।

</details>

**৫. IIS আর container একই database-এ পাশাপাশি চলছে। কোন জিনিসটা অবশ্যই এক জায়গায় বন্ধ রাখতে হবে?**

<details><summary>উত্তর</summary>

Background job। দুই জায়গায় চললে কাজ দুবার হবে। বদলের মুহূর্তে একদিকে বন্ধ করে অন্যদিকে চালু করতে হয়।

</details>

**৬. App-এ Crystal Reports আছে। Container-এ যাওয়া কি অসম্ভব?**

<details><summary>উত্তর</summary>

না। ওই অংশ ছোট একটা আলাদা service হিসেবে Windows-এ রাখুন, HTTP দিয়ে ডাকুন, বাকি app Linux container-এ নিন। পরে সময় হলে report নতুন tool-এ লিখুন।

</details>
