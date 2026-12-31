# Docker 06: Image আর Dockerfile

এই ফাইল শেষে আপনি নিজের app-এর জন্য ছোট, দ্রুত build হওয়া, non-root image বানাতে পারবেন, আর কোন লাইন কেন আছে তা বলতে পারবেন। গাইডের sample app `tasks-api`-এর পুরো code আর Dockerfile এখানেই।

## 1. Image আসলে কী

Image দুটো জিনিসের জোড়া:

1. **Layer-এর তালিকা**: প্রতিটা layer হলো file-এর একটা স্তর, আগের স্তরের উপর কী যোগ, বদল বা মোছা হলো।
2. **Config**: একটা JSON, যেখানে লেখা কোন command চলবে, কোন user, কোন environment variable, কোন folder থেকে।

```text
 +--------------------------------------+
 | config: ENTRYPOINT, USER, ENV ...    |
 +--------------------------------------+
 | layer 4: /app (your code)     3 MB   |  changes every build
 | layer 3: ASP.NET Core runtime        |
 | layer 2: .NET runtime                |  shared by all your .NET images
 | layer 1: Ubuntu 24.04 files          |
 +--------------------------------------+
```

প্রতিটা layer-এর নাম তার content-এর hash। তাই দশটা .NET app একই base ব্যবহার করলে নিচের layer disk-এ একবারই থাকে, আর নতুন version push করলে শুধু বদলানো উপরের layer যায়। এই এক কথা থেকেই Dockerfile লেখার প্রায় সব নিয়ম আসে।

## 2. প্রথম চেষ্টা, আর কেন সেটা খারাপ

বেশির ভাগ মানুষ প্রথমে এটা লেখেন:

**`Tasks.Api/Dockerfile.naive`**

```dockerfile
FROM mcr.microsoft.com/dotnet/sdk:10.0
WORKDIR /src
COPY . .
RUN dotnet publish -c Release -o /app
WORKDIR /app
CMD dotnet Tasks.Api.dll
```

চলে। কিন্তু চারটা সমস্যা:

| সমস্যা | কারণ |
|---|---|
| Image 1.36 GB | পুরো SDK, compiler, source code সব ভেতরে |
| এক অক্ষর বদলালেও সব package আবার download | `COPY . .` restore-এর আগে |
| root হিসেবে চলে | `USER` নেই |
| বন্ধ করলে app ঠিকমতো গুছিয়ে থামে না | `CMD` shell form-এ লেখা |

বাকি ফাইল এই চারটা একে একে ঠিক করা।

## 3. Layer cache: একটাই নিয়ম

Docker প্রতিটা instruction-এর আগে দেখে: এই instruction আর এর input আগের বারের মতোই আছে? থাকলে আগের layer নেয়। **কোনো একটা layer বদলালে তার নিচে লেখা সব layer আবার তৈরি হয়।**

তাই নিয়ম: **যা কম বদলায় তা উপরে, যা বেশি বদলায় তা নিচে।**

`.csproj` মাসে একবার বদলায়, `.cs` file মিনিটে মিনিটে। তাই আগে শুধু `.csproj` copy করে restore, তারপর বাকি code:

```dockerfile
COPY Tasks.Api.csproj .
RUN dotnet restore
COPY . .
RUN dotnet publish --no-restore -o /app
```

`tasks-api`-এ একটা `.cs` file বদলে আবার build দিলে log এমন:

```text
#11 CACHED
#11 [build 3/6] COPY Tasks.Api.csproj .
#12 CACHED
#12 [build 4/6] RUN dotnet restore -a amd64
#13 [build 5/6] COPY . .
#14 [build 6/6] RUN dotnet publish -c Release -a amd64 --no-restore -o /app
```

প্রথম build ১৫৭ সেকেন্ড, code বদলের পর ৩৮ সেকেন্ড। Package যত বেশি, তফাত তত বড়।

Cache কখন ভাঙে:

- `COPY`/`ADD`: file-এর content বদলালে। শুধু তারিখ বদলালে ভাঙে না।
- `RUN`: লেখা command বদলালে। **ভেতরে কী download হলো তা দেখে না।** তাই `RUN apt-get update` আলাদা লাইনে রাখলে মাসখানেক পুরোনো তালিকা থেকে যায়। `update` আর `install` সবসময় এক `RUN`-এ।
- `ARG`-এর মান বদলালে, ওই `ARG` ব্যবহার করা প্রথম `RUN` থেকে। তাই `APP_VERSION`-এর মতো প্রতিবার বদলানো জিনিস একদম নিচে।

একাধিক project থাকলে সব `.csproj` আগে copy করতে হয়:

```dockerfile
COPY *.sln Directory.*.props ./
COPY Shop.Web/Shop.Web.csproj Shop.Web/
COPY Shop.Services/Shop.Services.csproj Shop.Services/
COPY Shop.Data/Shop.Data.csproj Shop.Data/
RUN dotnet restore Shop.Web/Shop.Web.csproj
COPY . .
```

নতুন project যোগ করে এখানে লিখতে ভুললে restore ব্যর্থ হয়, সবচেয়ে সাধারণ error এটাই।

## 4. Multi-stage: build করার জিনিস image-এ থাকবে না

Compile করতে SDK লাগে, চালাতে লাগে না। Multi-stage-এ এক Dockerfile-এ দুটো `FROM`: প্রথমটায় রান্না, দ্বিতীয়টায় শুধু পরিবেশন।

**`Tasks.Api/Dockerfile`**

```dockerfile
# syntax=docker/dockerfile:1

FROM --platform=$BUILDPLATFORM mcr.microsoft.com/dotnet/sdk:10.0 AS build
ARG TARGETARCH
WORKDIR /src

# Restore gets its own layer, so a code change does not download the packages again.
COPY Tasks.Api.csproj .
RUN dotnet restore -a $TARGETARCH

COPY . .
RUN dotnet publish -c Release -a $TARGETARCH --no-restore -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app .

ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION

USER $APP_UID
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=5s --start-period=15s --retries=3 \
    CMD ["dotnet", "Tasks.Api.dll", "--healthcheck"]
ENTRYPOINT ["dotnet", "Tasks.Api.dll"]
```

লাইন ধরে:

- **`# syntax=docker/dockerfile:1`**: Dockerfile-এর নতুন feature (`--mount`, `COPY --link`) পুরোনো Docker-এও চলে, কারণ parser নিজেই image হিসেবে আসে।
- **`FROM --platform=$BUILDPLATFORM ... AS build`**: build চলবে আপনার machine-এর নিজের CPU-তে, লক্ষ্য অন্য CPU হলেও। কেন, section 11-এ।
- **`ARG TARGETARCH`** আর **`-a $TARGETARCH`**: লক্ষ্য CPU, `amd64` বা `arm64`। Docker নিজে ভরে দেয়।
- **`FROM ...aspnet:10.0 AS final`**: নতুন, পরিষ্কার শুরু। আগের stage-এর কিছুই এখানে নেই, শুধু `COPY --from=build` দিয়ে যা আনবেন।
- **`USER $APP_UID`**: Microsoft-এর image-এ আগে থেকে `app` নামে uid 1654-এর user আছে। এর পরের সব আর চলার সময়ের process ওই user-এ। নাম না লিখে নম্বর কেন? Kubernetes-এর `runAsNonRoot` নাম দেখে বুঝতে পারে না সেটা root কিনা।
- **`EXPOSE 8080`**: শুধু লিখে রাখা, port খোলে না। খোলে `-p`। .NET 8 থেকে default port 8080, কারণ non-root user 1024-এর নিচের port সাধারণত নিতে পারে না।
- **`HEALTHCHECK`**: section 10।
- **`ENTRYPOINT [...]`**: section 6।

### ফল

| Image | Disk-এ | Registry-তে (compressed) |
|---|---|---|
| naive, SDK সহ | 1.36 GB | 378 MB |
| multi-stage, `aspnet:10.0` | 346 MB | 99 MB |
| multi-stage, `aspnet:10.0-noble-chiseled` | 186 MB | 58 MB |

`docker images`-এর 346 MB-র মধ্যে আমাদের code মাত্র 3.21 MB। বাকিটা base, যা সব app-এ ভাগ হয়। তাই ছোট image-এর আসল লাভ disk না। আসল লাভ: নতুন server-এ তাড়াতাড়ি চালু হওয়া, আর ভেতরে কম program মানে কম দুর্বলতা।

## 5. সব instruction এক নজরে

| Instruction | কাজ | মনে রাখুন |
|---|---|---|
| `FROM` | base image, নতুন stage শুরু | tag নির্দিষ্ট দিন |
| `WORKDIR` | folder বানায় ও ঢোকে | `RUN cd` কাজে আসে না, পরের `RUN`-এ মুছে যায় |
| `COPY` | build context থেকে file | `--from=stage`, `--chown=user`, `--chmod=755` |
| `ADD` | `COPY` + URL + tar খোলা | লাগে না, `COPY` ব্যবহার করুন |
| `RUN` | build-এর সময় command | একটা `RUN` মানে একটা layer |
| `ENV` | build ও চলা, দুই সময়ের variable | গোপন কিছু না |
| `ARG` | শুধু build-এর সময়ের variable | গোপন কিছু না, history-তে থাকে |
| `USER` | এর পর থেকে কোন user | শেষ `USER` চলার সময় খাটে |
| `EXPOSE` | কোন port, শুধু তথ্য | |
| `VOLUME` | নাম ছাড়া volume বানায় | Dockerfile-এ দেবেন না, অজান্তে volume জমে |
| `HEALTHCHECK` | সুস্থ কিনা দেখার command | Kubernetes এটা দেখে না, নিজের probe চায় |
| `ENTRYPOINT` | যে program চলবে | exec form |
| `CMD` | default argument বা command | `docker run image X`-এ বদলে যায় |
| `STOPSIGNAL` | থামানোর signal | nginx-এর মতো app-এর জন্য |
| `LABEL` | তথ্য, যেমন source repo | GHCR এটা দেখে repo-র সাথে জোড়ে |

### `RUN` লেখার নিয়ম

```dockerfile
RUN apt-get update \
    && apt-get install -y --no-install-recommends fontconfig \
    && rm -rf /var/lib/apt/lists/*
```

এক `RUN`-এ download আর মোছা দুটোই। আলাদা `RUN`-এ মুছলে image ছোট হয় না, কারণ আগের layer-এ file থেকেই যায়, উপরের layer শুধু লুকিয়ে রাখে। একই কারণে **ভুল করে copy করা password পরের লাইনে মুছলেও image-এ থেকে যায়।**

## 6. ENTRYPOINT, CMD, exec form, shell form

| লেখা | Container-এ PID 1 |
|---|---|
| `ENTRYPOINT ["dotnet", "Tasks.Api.dll"]` (exec) | `dotnet Tasks.Api.dll` |
| `CMD dotnet Tasks.Api.dll` (shell) | `/bin/sh -c dotnet Tasks.Api.dll`, আর dotnet তার সন্তান |

`docker stop` শুধু PID 1-কে SIGTERM পাঠায়। Shell form-এ সেটা পায় `sh`, সে dotnet-কে জানায় না। সময় ফুরালে Docker সবাইকে SIGKILL দেয়। Naive image-এ ঠিক তাই হয়েছিল, exit code 137:

```text
1: /bin/sh -c dotnet Tasks.Api.dll
7: dotnet Tasks.Api.dll
stop: exit 137
```

মানে চলতে থাকা request মাঝপথে কাটা, log flush হয়নি, transaction ঝুলে। Exec form-এ একই app চলতে থাকা ৬ সেকেন্ডের request শেষ করে তারপর exit 0 দিয়ে থেমেছে।

**দুটো একসাথে:** `ENTRYPOINT` হলো program, `CMD` হলো তার default argument:

```dockerfile
ENTRYPOINT ["dotnet", "Tasks.Api.dll"]
CMD []
```

```bash
docker run tasks-api:dev              # dotnet Tasks.Api.dll
docker run tasks-api:dev --migrate    # dotnet Tasks.Api.dll --migrate
docker run --entrypoint sh -it tasks-api:dev   # replace the program, for debugging
```

এভাবেই একই image app-ও চালায়, migration-ও চালায়।

Variable লাগবে বলে shell form চাইলে শেষে `exec` দিন, তাতে shell নিজের জায়গায় program-কে বসিয়ে দেয়:

```dockerfile
ENTRYPOINT ["sh", "-c", "exec dotnet Tasks.Api.dll --urls http://+:${PORT}"]
```

## 7. `.dockerignore`

`docker build`-এর শেষের `.` হলো **build context**: এই folder Docker-এর কাছে যায়। `.git`, `bin`, `obj`, `node_modules` গেলে build ধীর হয়, cache অকারণে ভাঙে, আর `.env` চলে গেলে password image-এ ঢোকে।

**`Tasks.Api/.dockerignore`**

```text
**/bin
**/obj
**/node_modules
.git
.vs
.vscode
.env
*.user
Dockerfile*
compose*.yaml
secrets
```

`bin` আর `obj` বাদ দেওয়া .NET-এ বাধ্যতামূলক। Windows-এর `obj/project.assets.json`-এ Windows-এর path লেখা থাকে, Linux container-এর ভেতরে সেটা ঢুকলে অদ্ভুত NuGet error আসে।

`COPY . .`-এর বদলে শুধু যা লাগে তা copy করা আরও নিরাপদ, কিন্তু নতুন folder যোগ করলে মনে রাখতে হয়।

## 8. কোন base image

.NET-এর জন্য:

| Tag | ভেতরে | কখন |
|---|---|---|
| `sdk:10.0` | compiler সহ সব | শুধু build stage |
| `aspnet:10.0` | Ubuntu 24.04, shell আছে, `curl` নেই | শুরু এখান থেকে |
| `aspnet:10.0-noble-chiseled` | shell নেই, package manager নেই | public API, নিরাপত্তা বেশি দরকার |
| `aspnet:10.0-noble-chiseled-extra` | উপরেরটা + ICU + tzdata | culture, timezone বা SQL Server লাগলে |
| `aspnet:10.0-alpine` | musl libc, খুব ছোট | সব native library musl-এ চলে জানলে |
| `runtime:10.0` | ASP.NET ছাড়া | worker, console |
| `runtime-deps:10.0` | .NET-ও নেই | self-contained বা Native AOT |

দুটো ফাঁদ:

- **ICU না থাকলে** .NET "invariant mode"-এ চলে। তখন `bn-BD` culture কাজ করে না, আর SQL Server-এর client এই mode সমর্থন করে না। Alpine আর সাধারণ chiseled image-এ ICU নেই, তাই `-extra` নিন।
- **Alpine-এর musl:** কিছু native library, যেমন PDF বা ছবির, শুধু glibc-র জন্য তৈরি। চালু হওয়ার সময় `DllNotFoundException` পেলে এটাই প্রথম সন্দেহ।

### Tag না digest

`aspnet:10.0` মাসে মাসে নতুন patch নিয়ে বদলায়। ভালো: security fix আসে। খারাপ: আজকের build আর কালকের build এক না। কড়া দরকার হলে digest বাঁধুন, আর Renovate বা Dependabot দিয়ে digest নবায়ন করান:

```dockerfile
FROM mcr.microsoft.com/dotnet/aspnet:10.0@sha256:482bca7e7729e4a3231f67968b91a9ae167943e8d9f1c9b3e8f4ec0216c3afeb
```

.NET 8 আর 9-এর support ১০ নভেম্বর ২০২৬-এ শেষ। পুরোনো tag এখনো টানা যায়, কিন্তু আর security patch পায় না। নতুন কাজ .NET 10-এ করুন।

## 9. গোপন জিনিস build-এ কীভাবে দেবেন

`ARG` দিয়ে token দিলে যে কেউ image থেকে বের করতে পারে:

```bash
docker build --build-arg TOKEN=super-secret -t leaky .
docker history --no-trunc leaky
```

```text
RUN |1 TOKEN=super-secret /bin/sh -c echo "using a token" > /dev/null # buildkit
ARG TOKEN=super-secret
```

ঠিক পথ `--mount=type=secret`। File টা শুধু ওই একটা `RUN` চলার সময় থাকে, কোনো layer বা history-তে যায় না:

```dockerfile
COPY nuget.config *.csproj ./
RUN --mount=type=secret,id=nuget_token,env=NUGET_TOKEN dotnet restore
```

```xml
<!-- nuget.config: the value comes from the environment, so this file is safe in Git -->
<packageSourceCredentials>
  <company>
    <add key="Username" value="ci" />
    <add key="ClearTextPassword" value="%NUGET_TOKEN%" />
  </company>
</packageSourceCredentials>
```

```bash
docker build --secret id=nuget_token,env=NUGET_TOKEN .
```

App চলার সময়ের password কখনো image-এ না। সেটা দেবে Compose, ECS বা Kubernetes। এক image সব জায়গায় চলার শর্তই এটা।

### Cache mount

```dockerfile
RUN --mount=type=cache,target=/root/.nuget/packages dotnet restore
```

Package-গুলো build machine-এর আলাদা cache-এ থাকে, layer-এ না। `.csproj` বদলালেও সব আবার download হয় না। কিন্তু একটা ফাঁদ আছে: restore layer cache থেকে এলো, অথচ cache mount খালি (যেমন নতুন CI machine-এ)। তখন `--no-restore` দেওয়া publish package খুঁজে পায় না। তাই cache mount নিলে publish-এর `RUN`-এও একই mount দিন আর `--no-restore` বাদ দিন। Sample Dockerfile-এ সহজ আর নিশ্চিত পথটা, মানে শুধু layer cache, নেওয়া হয়েছে।

## 10. Health check, `curl` ছাড়া

Tutorial-এ লেখা থাকে `HEALTHCHECK CMD curl -f http://localhost/health`। কিন্তু `aspnet` image-এ `curl` বা `wget` কোনোটাই নেই, chiseled-এ shell-ও নেই। শুধু এর জন্য `curl` বসালে image বড় হয় আর আক্রমণকারীর হাতে একটা tool বাড়ে।

তাই app নিজেই নিজেকে দেখে: `dotnet Tasks.Api.dll --healthcheck` চালালে সে `/health/live`-এ request পাঠায়, ঠিক থাকলে 0, না হলে 1 ফেরত দেয়।

| মান | অর্থ |
|---|---|
| `--interval=10s` | কত পরপর |
| `--timeout=5s` | উত্তর না এলে ব্যর্থ |
| `--start-period=15s` | চালু হওয়ার সময়ের ব্যর্থতা গোনা হবে না |
| `--retries=3` | পরপর তিনবার ব্যর্থ হলে `unhealthy` |

## 11. একাধিক CPU: amd64 আর arm64

Apple Silicon Mac আর AWS Graviton হলো arm64, বেশির ভাগ server আর PC amd64। ভুল CPU-র image চালালে `exec format error`।

```bash
docker buildx build --platform linux/amd64,linux/arm64 -t ghcr.io/OWNER/tasks-api:1.0 --push .
```

এক tag-এর নিচে দুটো image থাকে, যে টানে সে নিজেরটা পায়। দুইভাবে হয়:

- **Emulation (QEMU):** সহজ, কিন্তু কয়েক গুণ ধীর, আর .NET SDK QEMU-তে officially supported না।
- **Cross-compile:** build stage নিজের CPU-তে চলে (`--platform=$BUILDPLATFORM`), শুধু output অন্য CPU-র (`-a $TARGETARCH`)। আমাদের Dockerfile এটাই করে। শর্ত: `final` stage-এ যেন `RUN` না থাকে, কারণ সেটা emulation চাইবে।

## 12. App-কে container-এর উপযোগী করা

ভালো Dockerfile খারাপভাবে লেখা app বাঁচাতে পারে না। `tasks-api`-এর পুরো code:

**`Tasks.Api/Program.cs`**

```csharp
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Npgsql;
using Prometheus;
using StackExchange.Redis;

// "dotnet Tasks.Api.dll --healthcheck" lets Docker probe the app in an image without curl or a shell.
if (args is ["--healthcheck"])
{
    try
    {
        using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(3) };
        var response = await http.GetAsync("http://localhost:8080/health/live");
        return response.IsSuccessStatusCode ? 0 : 1;
    }
    catch { return 1; }
}

var builder = WebApplication.CreateBuilder(args);

// Every file in /run/secrets becomes a setting: the file Db__Password is read as Db:Password.
builder.Configuration.AddKeyPerFile("/run/secrets", optional: true);

var connectionString = new NpgsqlConnectionStringBuilder
{
    Host = builder.Configuration["Db:Host"] ?? "localhost",
    Database = builder.Configuration["Db:Name"] ?? "tasks",
    Username = builder.Configuration["Db:User"] ?? "tasks",
    Password = builder.Configuration["Db:Password"],
    MaxPoolSize = 20
}.ConnectionString;
var redisHost = builder.Configuration["Redis:Host"];

builder.Services.AddSingleton(NpgsqlDataSource.Create(connectionString));
if (!string.IsNullOrEmpty(redisHost))
    builder.Services.AddSingleton<IConnectionMultiplexer>(_ =>
        ConnectionMultiplexer.Connect($"{redisHost},abortConnect=false"));
builder.Services.AddHealthChecks().AddCheck<DbHealthCheck>("db", tags: ["ready"]);

// Give running requests time to finish after SIGTERM. Keep it below the orchestrator's kill timeout.
builder.Services.Configure<HostOptions>(o => o.ShutdownTimeout = TimeSpan.FromSeconds(20));

// The proxy ends TLS, so the real scheme and client IP arrive in headers.
// Safe only because nothing but the proxy can reach this container.
builder.Services.Configure<ForwardedHeadersOptions>(o =>
{
    o.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    o.KnownIPNetworks.Clear();
    o.KnownProxies.Clear();
});

var app = builder.Build();

app.UseForwardedHeaders();
app.UseHttpMetrics();

app.MapGet("/", (HttpContext ctx) => new
{
    app = "tasks-api",
    version = Environment.GetEnvironmentVariable("APP_VERSION") ?? "dev",
    host = Environment.MachineName,
    scheme = ctx.Request.Scheme,
    clientIp = ctx.Connection.RemoteIpAddress?.ToString()
});

app.MapGet("/tasks", async (NpgsqlDataSource db) =>
{
    var rows = new List<TaskItem>();
    await using var cmd = db.CreateCommand("SELECT id, title FROM tasks ORDER BY id");
    await using var reader = await cmd.ExecuteReaderAsync();
    while (await reader.ReadAsync()) rows.Add(new TaskItem(reader.GetInt32(0), reader.GetString(1)));
    return rows;
});

app.MapPost("/tasks", async (NewTask input, NpgsqlDataSource db) =>
{
    await using var cmd = db.CreateCommand("INSERT INTO tasks(title) VALUES ($1) RETURNING id");
    cmd.Parameters.AddWithValue(input.Title);
    var id = (int)(await cmd.ExecuteScalarAsync())!;
    return Results.Created($"/tasks/{id}", new TaskItem(id, input.Title));
});

app.MapGet("/visits", async (IServiceProvider services) =>
{
    var redis = services.GetService<IConnectionMultiplexer>();
    return redis is null
        ? Results.Problem("Redis is not configured.", statusCode: 503)
        : Results.Ok(new { visits = await redis.GetDatabase().StringIncrementAsync("visits") });
});

// Used by the graceful shutdown lab.
app.MapGet("/slow", async (int seconds = 5) => { await Task.Delay(TimeSpan.FromSeconds(seconds)); return "finished"; });

// live = the process answers. ready = it can also reach the database.
app.MapHealthChecks("/health/live", new HealthCheckOptions { Predicate = _ => false });
app.MapHealthChecks("/health/ready", new HealthCheckOptions { Predicate = c => c.Tags.Contains("ready") });
app.MapMetrics();

// A one-off job creates the table: "dotnet Tasks.Api.dll --migrate". Replicas never race for it.
if (args.Contains("--migrate"))
{
    await using var cmd = app.Services.GetRequiredService<NpgsqlDataSource>().CreateCommand(
        "CREATE TABLE IF NOT EXISTS tasks (id serial PRIMARY KEY, title text NOT NULL)");
    await cmd.ExecuteNonQueryAsync();
    Console.WriteLine("Migration finished.");
    return 0;
}

app.Run();
return 0;

record TaskItem(int Id, string Title);
record NewTask(string Title);

sealed class DbHealthCheck(NpgsqlDataSource db) : IHealthCheck
{
    public async Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext context, CancellationToken token = default)
    {
        try
        {
            await using var cmd = db.CreateCommand("SELECT 1");
            await cmd.ExecuteScalarAsync(token);
            return HealthCheckResult.Healthy();
        }
        catch (Exception ex) { return HealthCheckResult.Unhealthy("Database is not reachable.", ex); }
    }
}
```

**`Tasks.Api/Tasks.Api.csproj`**

```xml
<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Npgsql" Version="10.0.0" />
    <PackageReference Include="prometheus-net.AspNetCore" Version="8.2.1" />
    <PackageReference Include="StackExchange.Redis" Version="2.10.1" />
  </ItemGroup>
</Project>
```

যে অভ্যাসগুলো এখানে আছে, আপনার app-এও আনুন:

| অভ্যাস | কোথায় | না করলে |
|---|---|---|
| Config বাইরে থেকে, environment variable বা file | `Db__Host`, `AddKeyPerFile` | প্রতি environment-এ আলাদা image |
| Log শুধু console-এ | default logger | log container-এর সাথে মুছে যায় |
| Disk-এ কিছু না রাখা | upload থাকলে volume বা S3 | restart-এ file উধাও |
| SIGTERM পেলে গুছিয়ে থামা | `ShutdownTimeout` | deploy-এ request কাটা পড়ে |
| live আর ready আলাদা | দুটো endpoint | database ধীর হলে সব copy একসাথে restart |
| Migration আলাদা command | `--migrate` | একাধিক copy একই table নিয়ে দৌড়ায় |
| Proxy-র header মানা | `UseForwardedHeaders` | ভুল redirect, সবার IP এক |

`Db__Host`-এর দুটো underscore কেন? .NET-এ config-এর স্তর `:` দিয়ে (`Db:Host`), কিন্তু Linux-এর environment variable-এর নামে `:` চলে না। .NET `__`-কে `:` ধরে।

এই তালিকার বড় অংশ "Twelve-Factor App" নামে পরিচিত, ২০১১ সালে লেখা, এখনো খাটে।

## 13. Image-এর ভেতরে তাকানো

```bash
docker history tasks-api:dev                    # size of each layer
docker image inspect tasks-api:dev              # config as JSON
docker run --rm --entrypoint sh tasks-api:dev -c 'ls -la /app'
docker build --target build -t debug-build .    # stop at the build stage and look around
docker build --progress=plain --no-cache .      # full log, no cache
docker build --check .                          # lint, builds nothing
```

`docker history`-তে:

```text
SIZE      CREATED BY
0B        ENTRYPOINT ["dotnet" "Tasks.Api.dll"]
0B        USER 1654
0B        ENV APP_VERSION=dev
3.21MB    COPY /app . # buildkit
8.19kB    WORKDIR /app
```

বড় layer খুঁজতে `dive` নামের tool ভালো, প্রতিটা layer-এ কোন file এলো দেখায়।

## 14. অন্য ধরনের app

### React বা Angular

Build-এর পর শুধু HTML, CSS, JS থাকে। তাই শেষ image-এ Node-ই নেই:

```dockerfile
# syntax=docker/dockerfile:1
FROM node:24-alpine AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/dist /usr/share/nginx/html
EXPOSE 8080
```

```nginx
server {
    listen 8080;
    root /usr/share/nginx/html;

    # Client-side routes such as /orders/5 have no file, so serve index.html.
    location / { try_files $uri $uri/ /index.html; }

    # File names contain a hash, so they can be cached for a year.
    location /assets/ { expires 1y; add_header Cache-Control "public, immutable"; }

    # The entry page must always be fresh.
    location = /index.html { add_header Cache-Control "no-cache"; }
}
```

ফাঁদ: `VITE_API_URL`-এর মতো variable **build-এর সময়** JS-এর ভেতরে বসে যায়। Container-এ environment variable বদলালে কিছু হয় না। সহজ সমাধান: API-কে একই domain-এর `/api`-তে রাখুন, তাহলে URL-ই লাগে না।

`npm install` না, `npm ci`: lock file-এ যা লেখা ঠিক তাই বসে, না মিললে ব্যর্থ হয়।

### .NET, Dockerfile ছাড়াই

```bash
dotnet publish -t:PublishContainer -p:ContainerRepository=tasks-api -p:ContainerImageTag=dev
```

SDK নিজেই image বানায়, non-root সহ। ছোট service-এর জন্য দারুণ। `apt-get install` বা কয়েক stage লাগলে Dockerfile-এ ফিরতে হয়।

## 15. সাধারণ ভুল

| ভুল | ফল | ঠিক |
|---|---|---|
| `FROM ...:latest` | একদিন হঠাৎ build ভাঙে | `10.0`, দরকার হলে digest |
| `COPY . .` সবার আগে | প্রতিবার পুরো restore | আগে `.csproj` |
| SDK image production-এ | বড়, বেশি দুর্বলতা | multi-stage |
| Shell form `CMD` | exit 137, request কাটা | exec form |
| `ARG PASSWORD` | history-তে ফাঁস | `--mount=type=secret` |
| `chmod -R 777` | নিরাপত্তা শেষ | `COPY --chown` |
| আলাদা `RUN`-এ মোছা | size কমে না | এক `RUN`-এ |
| এক container-এ app + database | আলাদা করে restart, backup, scale করা যায় না | এক container-এ এক কাজ |
| `.dockerignore` নেই | ধীর, `.env` ফাঁস | প্রথম দিনেই লিখুন |

## নিজেকে পরীক্ষা করুন

**১. একটা `.cs` file বদলালেন। `COPY *.csproj`, `RUN restore`, `COPY . .`, `RUN publish`-এর কোনগুলো আবার চলবে?**

<details><summary>উত্তর</summary>

`COPY . .` আর `RUN publish`। প্রথম দুটোর input বদলায়নি, তাই cache থেকে আসে। যে layer বদলায় তার নিচের সব আবার চলে, উপরেরগুলো না।

</details>

**২. এক `RUN`-এ 200 MB-র file download, পরের `RUN`-এ সেটা `rm`। Image কত বাড়ল?**

<details><summary>উত্তর</summary>

200 MB। File প্রথম layer-এ থেকেই যায়, দ্বিতীয় layer শুধু "মোছা" চিহ্ন দেয়। Download, ব্যবহার আর মোছা এক `RUN`-এ করতে হবে।

</details>

**৩. `docker stop`-এর পর exit code 137 আসে, 0 বা 143 না। Dockerfile-এ কী দেখবেন?**

<details><summary>উত্তর</summary>

`CMD` বা `ENTRYPOINT` shell form-এ কিনা। তখন PID 1 হলো `sh`, সে SIGTERM app-কে দেয় না, সময় শেষে SIGKILL (128 + 9 = 137)। Exec form-এ লিখুন, বা shell-এর ভেতরে `exec`।

</details>

**৪. Chiseled image-এ app চালাতেই SQL Server-এ connect হয় না, বলে globalization invariant mode সমর্থিত না। সমাধান?**

<details><summary>উত্তর</summary>

ওই image-এ ICU নেই। `aspnet:10.0-noble-chiseled-extra` নিন, তাতে ICU আর timezone data আছে।

</details>

**৫. React app-এর container-এ `VITE_API_URL` বদলে restart দিলেন, app পুরোনো URL-ই ব্যবহার করছে। কেন?**

<details><summary>উত্তর</summary>

Vite build-এর সময় মানটা JS file-এ লিখে দেয়। চলার সময়ের variable browser পর্যন্ত পৌঁছায় না। একই domain-এ `/api` ব্যবহার করুন, বা nginx দিয়ে একটা runtime `config.js` দিন।

</details>

**৬. `EXPOSE 8080` লিখেছেন, তবু browser থেকে ঢোকা যায় না। কেন?**

<details><summary>উত্তর</summary>

`EXPOSE` শুধু তথ্য। Host-এর port খুলতে `docker run -p 8080:8080` বা Compose-এ `ports` লাগে।

</details>

**৭. Final stage-এ `RUN apt-get install` যোগ করার পর arm64 build খুব ধীর। কেন?**

<details><summary>উত্তর</summary>

আগে final stage-এ শুধু `COPY` ছিল, কিছু চালাতে হতো না। এখন arm64-এর `apt-get` amd64 machine-এ QEMU দিয়ে চলছে। ARM runner-এ build করুন, বা base image-এ আগে থেকে বসিয়ে রাখুন।

</details>
