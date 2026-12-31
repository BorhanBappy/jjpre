# HMS Code শেখার গাইড: একদম basic থেকে শেষ পর্যন্ত

এই গাইড একটাই কাজ করে: HMS project-এর code তোমাকে এমনভাবে বোঝায়, যাতে পড়া শেষে যেকোনো file খুলে বলতে পারো এটা কী করছে, কে একে ডাকে, আর data কোথায় যায়।

C#, .NET, LINQ, Entity Framework, RBAC, JavaScript, jQuery সবই আছে। তবে আলাদা করে নয়, HMS-এর আসল code ধরে ধরে। প্রতিটা `**ফাইল:**` লেখা block সরাসরি project থেকে নেওয়া। যেখানে নিজের বানানো ছোট উদাহরণ আছে, সেখানে file-এর নাম নেই।

লেখা হয়েছে ৩০ ডিসেম্বর ২০২৬ তারিখের code দেখে। Code বদলাবে, তাই লাইন নম্বর দিইনি। Class বা method-এর নাম ধরে খুঁজবে।

## সূচিপত্র

**ভাগ ১: শুরু**

- [অধ্যায় ১: এই গাইড কীভাবে পড়বে](#ch-howto)
- [অধ্যায় ২: HMS-এর মানচিত্র](#ch-map)
- [অধ্যায় ৩: একটা click থেকে database পর্যন্ত](#ch-request)

**ভাগ ২: C#, HMS-এর code দিয়ে**

- [অধ্যায় ৪: Class, property, method, constructor](#ch-csbasic)
- [অধ্যায় ৫: null: HMS-এ সবচেয়ে বেশি যা ভাঙে](#ch-nulls)
- [অধ্যায় ৬: enum, const, static, readonly](#ch-enums)
- [অধ্যায় ৭: OOP: inheritance, interface, abstract, override](#ch-oop)
- [অধ্যায় ৮: Generics আর collection](#ch-generics)
- [অধ্যায় ৯: Lambda, Func, Expression, extension method](#ch-lambdas)
- [অধ্যায় ১০: Record, tuple, pattern matching আর নতুন ধাঁচের C#](#ch-moderncs)
- [অধ্যায় ১১: Exception, try/catch, using](#ch-exceptions)
- [অধ্যায় ১২: async আর await](#ch-asyncs)
- [অধ্যায় ১৩: LINQ: তালিকা থেকে যা চাই](#ch-linq)

**ভাগ ৩: ASP.NET Core-এর ভিত্তি**

- [অধ্যায় ১৪: App চালু হয় কোথা থেকে: Program আর config](#ch-program)
- [অধ্যায় ১৫: Dependency Injection: কে কাকে বানায়](#ch-di)
- [অধ্যায় ১৬: Middleware: request-এর পথে চেকপোস্ট](#ch-middleware)
- [অধ্যায় ১৭: Routing, area, controller, action](#ch-routing)
- [অধ্যায় ১৮: Form থেকে object: binding, validation, CSRF, PRG](#ch-binding)

**ভাগ ৪: Database আর Entity Framework Core**

- [অধ্যায় ১৯: DbContext, entity, table](#ch-efbasic)
- [অধ্যায় ২০: Fluent configuration আর index](#ch-fluent)
- [অধ্যায় ২১: Migration: table বদলানোর ইতিহাস](#ch-migrations)
- [অধ্যায় ২২: Change tracking, SaveChanges, soft delete](#ch-tracking)
- [অধ্যায় ২৩: একসঙ্গে দুজন: transaction, lock, atomic update](#ch-concurrency)

**ভাগ ৫: HMS-এর স্তরগুলো**

- [অধ্যায় ২৪: Repository: database-এর সঙ্গে কথা বলে](#ch-repo)
- [অধ্যায় ২৫: Unit of Work: একসঙ্গে save](#ch-uow)
- [অধ্যায় ২৬: Service আর Model: নিয়ম কোথায় থাকে](#ch-service)
- [অধ্যায় ২৭: Bank module: এক মাথা থেকে আরেক মাথা](#ch-bank)
- [অধ্যায় ২৮: একই table-এ অনেক ছোট তালিকা: GeneralConfig](#ch-lookup)

**ভাগ ৬: Razor, মানে পাতা আঁকা**

- [অধ্যায় ২৯: Razor view: HTML-এর ভেতরে C#](#ch-razor)

**ভাগ ৭: নিরাপত্তা, Identity আর RBAC**

- [অধ্যায় ৩০: তুমি কে: login, cookie, claim](#ch-identity)
- [অধ্যায় ৩১: RBAC: ধারণা আর table](#ch-rbacidea)
- [অধ্যায় ৩২: RBAC: একটা request কীভাবে আটকায় বা ছাড়ে](#ch-rbacflow)
- [অধ্যায় ৩৩: RBAC: menu, button, আর কে কী পায়](#ch-rbacui)

**ভাগ ৮: Frontend, JavaScript আর jQuery**

- [অধ্যায় ৩৪: JavaScript-এর ভিত্তি](#ch-jsbasic)
- [অধ্যায় ৩৫: DOM, event, fetch, Promise](#ch-dom)
- [অধ্যায় ৩৬: jQuery](#ch-jquery)
- [অধ্যায় ৩৭: AJAX: পাতা না বদলে server-এর সঙ্গে কথা](#ch-ajax)
- [অধ্যায় ৩৮: বাড়তে-কমতে থাকা row: invoice আর split payment](#ch-rows)

**ভাগ ৯: আসল কাজগুলো code-এ কীভাবে হয়**

- [অধ্যায় ৩৯: Patient registration: নম্বর, save, login](#ch-registration)
- [অধ্যায় ৪০: Appointment আর serial-এর হিসাব](#ch-serial)
- [অধ্যায় ৪১: Invoice: টাকা নেওয়ার মুহূর্তে যা যা হয়](#ch-invoice)
- [অধ্যায় ৪২: হিসাবের খাতা: debit, credit, journal](#ch-journal)
- [অধ্যায় ৪৩: অনুমোদনের যন্ত্র: state machine](#ch-approval)
- [অধ্যায় ৪৪: Stock: এক দরজা দিয়ে ঢোকা-বেরোনো](#ch-stock)
- [অধ্যায় ৪৫: পেছনের জিনিস: event, hosted service, config, notification](#ch-infra)
- [অধ্যায় ৪৬: নতুন ধাঁচের module: Maternity (MNC)](#ch-mnc)
- [অধ্যায় ৪৭: Seed Center: শুরুর data](#ch-seed)

**ভাগ ১০: নিজে কাজ করা**

- [অধ্যায় ৪৮: ৪৮টা module-এর মানচিত্র](#ch-modules)
- [অধ্যায় ৪৯: Test: ভাঙলে আগে জানা](#ch-tests)
- [অধ্যায় ৫০: নিজে একটা পাতা বানাও: শুরু থেকে শেষ](#ch-newpage)
- [অধ্যায় ৫১: কিছু ভাঙলে কোথায় দেখবে](#ch-debugging)
- [অধ্যায় ৫২: HMS-এ যা দেখে চমকাবে](#ch-quirks)
- [অধ্যায় ৫৩: শব্দকোষ](#ch-glossary)
- [অধ্যায় ৫৪: অনুশীলন আর উত্তর](#ch-practice)

---

# ভাগ ১: শুরু

<a id="ch-howto"></a>

## অধ্যায় ১: এই গাইড কীভাবে পড়বে

**পড়ার ক্রম।** একদম নতুন হলে প্রথম থেকে শেষ পর্যন্ত সোজা পড়ো। C# জানা থাকলে [অধ্যায় ২](#ch-map) আর [অধ্যায় ৩](#ch-request) পড়ে সরাসরি [অধ্যায় ১৪](#ch-program)-এ যাও। একটা নির্দিষ্ট জিনিস আটকে গেলে সূচি থেকে সেই অধ্যায় খোলো।

**প্রতিটা অধ্যায়ের ধরন এক।** আগে ধারণাটা সহজ কথায়, তারপর HMS-এর আসল code, তারপর লাইন ধরে ব্যাখ্যা। শেষে থাকে "ফাঁদ" (যেখানে মানুষ ভুল করে) আর "নিজে করো"।

**শুধু পড়লে হবে না।** Visual Studio-তে HMS খুলে পাশে রাখো। এই পাঁচটা shortcut সবচেয়ে বেশি লাগবে:

| কাজ | Shortcut | কখন |
|---|---|---|
| যেকোনো class বা file খোঁজা | `Ctrl+T` | নাম জানো, কোথায় আছে জানো না |
| Definition-এ যাওয়া | `F12` | এই method আসলে কী করে? |
| Interface থেকে আসল code | `Ctrl+F12` | `F12` চাপলে শুধু interface আসে, তখন |
| কে কে ডাকে | `Shift+F12` | এটা বদলালে কী কী ভাঙবে? |
| পুরো project-এ লেখা খোঁজা | `Ctrl+Shift+F` | পর্দার একটা লেখা কোন file-এ আছে? |

HMS-এ `Ctrl+F12` খুব দরকারি। কারণ বেশির ভাগ জায়গায় code একটা interface ডাকে (`IBankService`), আর আসল কাজ থাকে class-এ (`BankService`)।

**নিজে করো:** `Ctrl+T` চেপে `BankController` লেখো। File-টা খোলো। এই controller দিয়েই [অধ্যায় ২৭](#ch-bank)-এ পুরো পথ হাঁটব।

<a id="ch-map"></a>

## অধ্যায় ২: HMS-এর মানচিত্র

HMS একটা হাসপাতাল চালানোর web application। Patient registration, appointment, bill, ভর্তি, ওয়ার্ড, lab, radiology, OT, pharmacy, store, হিসাব, HR সব একটাই app-এ।

### Solution মানে কয়েকটা project

`HMS.sln` খুললে নয়টা project দেখা যায়। প্রতিটা project build হলে একটা `.dll` হয়। ভাগ করার কারণ একটাই: প্রতিটা অংশের দায়িত্ব আলাদা রাখা।

| Project | কী থাকে | কার ওপর নির্ভর করে |
|---|---|---|
| `HMS.Common` | enum, constant, ছোট helper | কারও ওপর না |
| `HMS.Entities` | database table-এর C# রূপ (entity) আর DTO | Common |
| `HMS.Repository` | `ApplicationDbContext`, query, migration | Entities |
| `HMS.Services` | business-এর নিয়ম | Common, Entities, Repository |
| `HMS.Rbac` | কে কোন পাতা খুলতে পারবে | কারও ওপর না |
| `HMS.Web` | controller, model, view, JavaScript | Services, Rbac |
| `HMS.Tests` | unit আর integration test | দরকারি project-গুলো |
| `HMS.E2ETests` | browser চালিয়ে test (Playwright) | চলন্ত app |
| `BenchmarkSuite1` | গতি মাপার code | |

নির্ভরতা শুধু এক দিকে যায়:

```text
HMS.Web ──► HMS.Services ──► HMS.Repository ──► HMS.Entities ──► HMS.Common
   │
   └─────► HMS.Rbac
```

`HMS.Entities` কখনো `HMS.Web`-কে চেনে না। এই নিয়ম ভাঙলে circular reference হয়, project build-ই হবে না। কোনো class কোথায় রাখবে ভেবে না পেলে এই ছবিটা দেখো: যে জিনিস সবার দরকার সেটা ডান দিকে, যে জিনিস শুধু পর্দার জন্য সেটা `HMS.Web`-এ।

### Area মানে এক একটা module

`HMS.Web/Areas` folder-এ ৪৮টা area। প্রতিটা area একটা বিভাগ: `ACARE` (OPD), `PAMS` (ভর্তি রোগী), `LIS` (lab), `ACC` (হিসাব)। পুরো তালিকা [অধ্যায় ৪৮](#ch-modules)-এ।

যে area-তে নিজের table আর নিয়ম আছে, সাধারণত তার নাম সব layer-এ একই। (শুধু পর্দা আছে এমন area নিচের layer-এ থাকে না।) LIS-এর code খুঁজতে হলে:

```text
HMS.Entities/Areas/LIS/        → table
HMS.Repository/Areas/LIS/      → query
HMS.Services/Areas/LIS/        → নিয়ম
HMS.Web/Areas/LIS/Controllers/ → URL
HMS.Web/Areas/LIS/Models/      → পাতার মাথা
HMS.Web/Areas/LIS/Views/       → HTML
```

যেগুলো area-র বাইরে (`Bank`, `User`, `Menu`), সেগুলো `HMS.Web/Controllers`, `HMS.Web/Models`, `HMS.Web/Views`-এ।

### URL দেখে file খুঁজে পাওয়া

এটাই সবচেয়ে কাজের কৌশল। Browser-এ যা দেখো, সেখান থেকে code-এ যাওয়ার নিয়ম সোজা:

```text
/ACARE/Invoice/Add
  │      │      │
  │      │      └── action  → method Add()
  │      └───────── controller → InvoiceController
  └──────────────── area    → HMS.Web/Areas/ACARE
```

তাহলে file হলো `HMS.Web/Areas/ACARE/Controllers/InvoiceController.cs`, আর view `HMS.Web/Areas/ACARE/Views/Invoice/Add.cshtml`। Area না থাকলে (`/Bank/Index`) `HMS.Web/Controllers/BankController.cs`।

**নিজে করো:** `/PAMS/NurseStation/Index` পাতার controller আর view কোন file, খুঁজে বের করো।

<a id="ch-request"></a>

## অধ্যায় ৩: একটা click থেকে database পর্যন্ত

খুঁটিনাটিতে যাওয়ার আগে পুরো ছবিটা একবার দেখো। কেউ Bank-এর form পূরণ করে Save চাপল। এরপর:

```text
Browser
  │  POST /Bank/Add   (form-এর data)
  ▼
Middleware সারি ........ HTTPS? static file?
  │                      Routing: এই URL মানে BankController.Add
  │                      কে login করেছে? এই পাতা খোলার অনুমতি আছে?
  ▼
Model binding .......... form-এর লেখা → BankModel object
  ▼
Controller ............. data ঠিক আছে? থাকলে model-কে বলো save করতে
  ▼
Model (BankModel) ...... company বসাও, service ডাকো
  ▼
Service (BankService) .. নতুন BankSetting বানাও, repository-কে দাও
  ▼
Repository ............. DbContext-এ যোগ করো (এখনো database-এ যায়নি)
  ▼
Unit of Work ........... CompleteAsync() → SaveChangesAsync() → INSERT
  ▼
SQL Server
  │
  ▼  ফেরার পথ
Controller ............. RedirectToAction("Index")
  ▼
Browser নতুন করে GET /Bank চায় (Index-ই default) → list-এর HTML পায়
```

একটা রেস্টুরেন্টের সঙ্গে মেলাও। Middleware হলো দারোয়ান। Controller হলো ওয়েটার, যে order নেয় কিন্তু রান্না করে না। Model হলো সেই ওয়েটারের খাতা। Service হলো বাবুর্চি, আসল নিয়ম সে জানে। Repository হলো ভাঁড়ার থেকে জিনিস আনার লোক। Database হলো ভাঁড়ার।

বাকি পুরো গাইড এই ছবির এক একটা বাক্স খুলে দেখানো। কোথাও হারিয়ে গেলে এই ছবিতে ফিরে এসে দেখো কোন বাক্সে আছ।

---

# ভাগ ২: C#, HMS-এর code দিয়ে

<a id="ch-csbasic"></a>

## অধ্যায় ৪: Class, property, method, constructor

### একটা entity দিয়ে শুরু

HMS-এর প্রায় সব table-এর গোড়ায় এই class:

**ফাইল:** `HMS.Entities/Core/Entity.cs`

```csharp
using System;

namespace HMS.Entities.Core
{
    public class Entity
    {
        public Guid Id { get; set; }
        public bool IsDeleted { get; set; }
        public bool IsActive { get; set; }

        public Entity()
        {
            this.Id = Guid.NewGuid();
            this.IsDeleted = false;
            this.IsActive = true;
        }
    }
}
```

এক লাইন এক লাইন করে:

- `using System;` মানে `System` namespace-এর জিনিস (যেমন `Guid`) পুরো নাম না লিখে ব্যবহার করব।
- `namespace HMS.Entities.Core` হলো class-এর ঠিকানা। একই নামের দুটো class আলাদা ঠিকানায় থাকতে পারে। ACARE আর LIS দুই area-তেই `SeedController` আছে, namespace আলাদা বলে ঝগড়া হয় না।
- `public class Entity`: class হলো নকশা। `public` মানে অন্য project থেকেও দেখা যায়।
- `public Guid Id { get; set; }` হলো **property**। `get` মানে পড়া যায়, `set` মানে বসানো যায়।
- `public Entity()` হলো **constructor**। Class-এর নামেই নাম, return type নেই। `new Entity()` লিখলেই এটা চলে।
- `this.Id` মানে "এই object-টার Id"।

ফল কী? যেকোনো entity বানালেই তার একটা নতুন Id আছে, মোছা হয়নি, আর সচল। কাউকে মনে করে বসাতে হয় না।

### যে type-গুলো বারবার দেখবে

| Type | কী রাখে | HMS-এ কোথায় |
|---|---|---|
| `Guid` | প্রায়-অনন্য ১২৮-bit ID, যেমন `3f2504e0-4f89-...` | সব table-এর `Id` |
| `string` | লেখা | নাম, mobile |
| `int` | পূর্ণ সংখ্যা | `SerialNo`, `Quantity` |
| `decimal` | টাকা, যেখানে পয়সা এদিক-ওদিক চলবে না | `ServiceFee`, `Total` |
| `double` | ভাসমান সংখ্যা, সামান্য ভুল সহ্য হয় | stock-এর পরিমাণ |
| `bool` | true বা false | `IsDeleted` |
| `DateTime` | তারিখ ও সময় | `Created` |
| `TimeSpan` | দিনের একটা সময়, অথবা সময়ের দৈর্ঘ্য | `AppointmentStartTime` |

**টাকায় কেন `decimal`?** `double` দশমিক সংখ্যা binary-তে রাখে, তাই `0.1 + 0.2` ঠিক `0.3` হয় না। হাজার হাজার bill যোগ করলে পয়সা মেলে না। `decimal`-এ মেলে। `0.075m`-এর `m` মানে এটা `decimal`।

**ID কেন `int` না হয়ে `Guid`?** `Guid` app-এর ভেতরেই বানানো যায়, database-কে জিজ্ঞেস করতে হয় না। তাই save-এর আগেই `Id` জানা থাকে, আর সেই `Id` দিয়ে সন্তান row বানানো যায়।

### Object বানানো আর মান বসানো

```csharp
var bank = new BankSetting          // object বানালাম
{
    BankName = "Sonali Bank",       // object initializer
    BranchName = "Dhanmondi"
};
bank.AccNo = "0123456789";          // পরে বসানো
```

`var` মানে "type-টা তুমি ডান দিক দেখে বুঝে নাও"। এটা JavaScript-এর `var`-এর মতো নয়। Type একবার ঠিক হলে আর বদলায় না।

### Method

**ফাইল:** `HMS.Services/Areas/CAFE/CafeCalculations.cs`

```csharp
// Net payable after discount + subsidy (VAT-inclusive prices).
public static decimal NetPayable(decimal subTotal, decimal discount, decimal subsidy)
{
    var net = subTotal - discount - subsidy;
    return net < 0 ? 0 : Math.Round(net, 2);
}

// Embedded VAT component inside a VAT-inclusive amount.
public static decimal VatComponent(decimal vatInclusiveAmount)
    => Math.Round(vatInclusiveAmount * VatRate / (1m + VatRate), 2);
```

প্রথমটার গঠন: `public` (কে ডাকতে পারবে), `static` (object ছাড়াই ডাকা যায়), `decimal` (কী ফেরত দেয়), `NetPayable` (নাম), তারপর parameter। ভেতরে: ছাড় বাদ দাও, ঋণাত্মক হলে শূন্য, নইলে দুই ঘর পর্যন্ত round।

`net < 0 ? 0 : Math.Round(net, 2)` হলো ternary: শর্ত সত্যি হলে `?`-এর পরেরটা, না হলে `:`-এর পরেরটা।

দ্বিতীয়টায় `{ }` নেই, আছে `=>`। একটাই expression ফেরত দিলে এভাবে লেখা যায়। নাম **expression-bodied method**। এটা শুধু লেখার আরেক ধরন, `{ return ...; }` লিখলেও একই হতো।

### Overloading: এক নাম, আলাদা parameter

`Repository`-তে `GetAllAsync` নামে চারটা method আছে। C# parameter দেখে ঠিক করে কোনটা চলবে। `F12` চাপলে যেটা খোলে, সেটাই এই ডাকে চলছে।

### String-এর ভেতরে মান

```csharp
$"Batch '{batchNo}' was not found"     // $ দিলে { } -এর ভেতরে C# চলে
$"{date:yyyyMMdd}"                     // : -এর পরে format
$"Approved amount cannot exceed {ceiling:N2}."   // N2 = কমা আর দুই দশমিক
```

**নিজে করো:** `HMS.Entities/BankSetting.cs` খোলো। কোন property-গুলো `BankSetting`-এর নিজের, আর কোনগুলো ওপর থেকে এসেছে? উত্তর [অধ্যায় ৭](#ch-oop) পড়ে মেলাও।

<a id="ch-nulls"></a>

## অধ্যায় ৫: null: HMS-এ সবচেয়ে বেশি যা ভাঙে

`null` মানে "কিছু নেই"। শূন্য নয়, ফাঁকা লেখাও নয়, অস্তিত্বই নেই। `null` জিনিসের ভেতরে হাত দিলে `NullReferenceException`।

### `?` লাগানো type

`Guid`, `int`, `DateTime`, `bool` এগুলো value type, নিজে থেকে `null` হতে পারে না। `?` দিলে পারে:

**ফাইল:** `HMS.Entities/Core/AuditableEntity.cs`

```csharp
public class AuditableEntity : Entity
{
    public Guid? CreatedBy { get; set; }

    public DateTime Created { get; set; }

    public Guid? LastModifiedBy { get; set; }

    public DateTime? LastModified { get; set; }

    public AuditableEntity()
    {
        Created = DateTime.Now;
    }
}
```

`Created` সবসময় আছে, কারণ row বানানোর সময় একটা থাকবেই। `LastModified` নাও থাকতে পারে, কারণ row হয়তো কখনো বদলানোই হয়নি। তাই একটায় `?` আছে, আরেকটায় নেই। **Type দেখেই গল্পটা পড়া যায়।**

`Appointment`-এর `SerialNo` একটা ভালো উদাহরণ:

**ফাইল:** `HMS.Entities/Areas/ACARE/Appointment.cs`

```csharp
// The patient's number in the doctor's day. Given when the bill is paid, never at booking. Null = not confirmed yet, no
// doctor on the visit, or booked before serials existed.
[Display(Name = "Serial")]
public int? SerialNo { get; set; }
// The patient asked for this exact time; otherwise the time is only an estimate.
public bool IsExactTime { get; set; }

[NotMapped]
public string SerialText => SerialNo?.ToString();
```

`null` মানে "এখনো serial পায়নি"। টাকা না দেওয়া পর্যন্ত serial নেই। এখানে `0` বসালে মিথ্যা বলা হতো।

### যে চিহ্নগুলো চিনতে হবে

| চিহ্ন | মানে | HMS-এর উদাহরণ |
|---|---|---|
| `a?.B` | `a` null হলে থেমে `null` দাও | `SerialNo?.ToString()` |
| `a ?? b` | `a` null হলে `b` | `mediService.ServiceFee ?? 0` |
| `a ??= b` | `a` null হলে তাতে `b` বসাও | `_roots ??= ...` |
| `x.HasValue` | মান আছে কি না | `if (userId.HasValue)` |
| `x.Value` | আসল মান (null হলে exception) | `visit.DoctorId.Value` |
| `a ?? throw ...` | না থাকলে থামো | `?? throw new InvalidOperationException("Appointment not found.")` |
| `x!` | "compiler, চিন্তা কোরো না, এটা null না" | `user.Identity!.IsAuthenticated` |

`?.` শিকলের মতো চলে:

```csharp
_contextAccessor.HttpContext?.User?.Identity?.Name ?? ""
```

পড়ো এভাবে: HttpContext আছে? তার User আছে? তার Identity আছে? নাম দাও। কোথাও একটা না থাকলে ফাঁকা লেখা।

### ফাঁদ: `??` আর `-` একসঙ্গে

`??`-এর জোর যোগ-বিয়োগের চেয়ে কম। তাই:

```csharp
fee ?? 0 - discount        // আসলে: fee ?? (0 - discount)
(fee ?? 0) - discount      // যা চেয়েছিলে
```

`fee` ৫০০ আর `discount` ৫০ হলে প্রথমটা দেয় ৫০০, দ্বিতীয়টা ৪৫০। HMS-এর `InvoiceModel.CreateBillingItem`-এ `Total` হিসাবের লাইনে ঠিক এই রূপটা আছে। সন্দেহ হলে bracket দাও, খরচ কিছুই না।

### Nullable reference type

`HMS.Rbac` project-এ `<Nullable>enable</Nullable>` চালু। সেখানে `string` মানে null হবে না, `string?` মানে হতে পারে, আর ভুল করলে compiler আগেই সতর্ক করে। `HMS.Entities`, `HMS.Repository`, `HMS.Services`, `HMS.Web`, `HMS.Common`-এ এটা বন্ধ (কয়েকটা file নিজে `#nullable enable` লিখে চালু করে), তাই `string` null হতেই পারে, compiler কিছু বলবে না। সেখানে নিজে পরীক্ষা করতে হবে: `string.IsNullOrWhiteSpace(name)`।

**নিজে করো:** `visit?.Patient?.FullName ?? "Unknown"` কখন `"Unknown"` দেবে? তিনটা অবস্থা বলো।

<a id="ch-enums"></a>

## অধ্যায় ৬: enum, const, static, readonly

### enum: নামওয়ালা সংখ্যা

**ফাইল:** `HMS.Common/Enums/EnumAppointmentStatus.cs`

```csharp
namespace HMS.Common.Enums
{
    public enum EnumAppointmentStatus
    {
        Pending,
        Confirmed,
        Ongoing,
        Completed,
        Cancelled
    }
}
```

মান না দিলে শূন্য থেকে গোনে: `Pending` = 0, `Confirmed` = 1, `Ongoing` = 2, `Completed` = 3, `Cancelled` = 4। Database-এ সংখ্যাটাই জমা হয়, code-এ আমরা নাম পড়ি।

এ কারণেই index-এর শর্তে `[Status] <> 4` লেখা দেখলে বুঝবে "বাতিল ছাড়া"। SQL নাম চেনে না, সংখ্যা চেনে।

**ফাঁদ:** enum-এর মাঝখানে নতুন মান ঢোকাবে না। `Confirmed`-এর আগে `Waiting` ঢোকালে পুরোনো সব `Confirmed` row হঠাৎ `Waiting` হয়ে যাবে, কারণ database-এ আছে `1`। নতুন মান সবার শেষে দাও, অথবা নিজে সংখ্যা লিখে দাও। `EnumGeneralConfigKey`-তে তাই `AddressType = 20` এভাবে হাতে লেখা।

### const আর static readonly

```csharp
private const int DefaultSlotMinutes = 15;                       // compile-এর সময়েই স্থির
private static readonly TimeSpan Interval = TimeSpan.FromHours(1); // class প্রথম ব্যবহারের আগে একবার হিসাব
private readonly IBankUnitOfWork _unitOfWork;                    // constructor-এর পরে আর বদলায় না
```

- `const` শুধু সরল মানের জন্য (সংখ্যা, লেখা)।
- `TimeSpan.FromHours(1)` হিসাব করতে হয়, তাই `const` হয় না, `static readonly` হয়।
- `readonly` field প্রতিটা object-এ আলাদা, কিন্তু একবারই বসে।

নামগুলো এক জায়গায় রাখার জন্য HMS-এ constant class আছে:

**ফাইল:** `HMS.Common/Values/HospitalConfigKeys.cs`

```csharp
public static class HospitalConfigKeys
{
    // on = block incision until checklists complete (corporate default);
    // soft = show + warn only; off = hide the safety gate entirely.
    public const string OtmHardGate = "Otm.HardGate";

    // Theatres on the schedule board (FACILITY "OT" rooms). Integer.
    public const string OtmTheatreCount = "Otm.TheatreCount";
```

পুরো project-এ `"Otm.HardGate"` হাতে না লিখে `HospitalConfigKeys.OtmHardGate` লেখা হয়। বানান ভুল হলে compiler ধরবে, আর `Shift+F12` চাপলে সব ব্যবহার পাওয়া যাবে। Code-এর ভেতরে ছড়ানো হাতে লেখা লেখাকে বলে magic string। এগুলো এড়াবে।

### static: object ছাড়া

`static` method বা field কোনো একটা object-এর নয়, class-এর নিজের। পুরো app-এ একটাই কপি। `AppointmentSerialPlanner.BuildDay(...)` ডাকতে `new` লাগে না।

**ফাঁদ:** static field-এ কোনো user-এর data রাখবে না। একজনের data আরেকজন দেখে ফেলবে, কারণ সবাই একই কপি ব্যবহার করে।

<a id="ch-oop"></a>

## অধ্যায় ৭: OOP: inheritance, interface, abstract, override

### Inheritance: "এটা একধরনের ওটা"

```text
Entity                Id, IsDeleted, IsActive
  └── AuditableEntity     + CreatedBy, Created, LastModifiedBy, LastModified
        ├── BankSetting       + BankName, BranchName ...
        ├── Appointment       + DoctorId, PatientId ...
        └── (আরও শত শত entity)
```

`public class BankSetting : AuditableEntity` লিখলেই ওপরের সব property সে পেয়ে যায়। তাই `BankSetting.cs`-এ `Id` খুঁজে পাবে না, সেটা `Entity`-তে।

`new BankSetting()` করলে constructor ওপর থেকে নিচে চলে: আগে `Entity()` (Id বসে), তারপর `AuditableEntity()` (`Created` বসে), তারপর `BankSetting()`।

লাভটা বড়। `Repository<TEntity>` জানে যে প্রতিটা entity-র `IsDeleted` আছে। তাই soft delete একবারই লেখা হয়েছে, সবাই পায়।

### base আর this

**ফাইল:** `HMS.Repository/BankRepository.cs`

```csharp
public class BankRepository : Repository<BankSetting>, IBankRepository
{
    private readonly ApplicationDbContext _dbContext;
    public BankRepository(ApplicationDbContext dbContext) : base(dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IList<BankSetting>> GetAllBankListAsync()
    {
        return await _dbContext.BankSettings.AsQueryable().Where(x => !x.IsDeleted && x.IsActive).ToListAsync();
    }
}
```

- `: base(dbContext)` মানে বাবার constructor-কে এই মানটা দাও। `Repository<BankSetting>`-এর নিজের `dbContext` লাগে।
- `: this()` মানে নিজেরই আরেকটা constructor আগে চালাও। `BankModel(Guid id) : this()` আগে service-গুলো বসায়, তারপর data আনে।

### Interface: চুক্তি

Interface বলে **কী কী পারতে হবে**, কীভাবে সেটা বলে না।

```csharp
public interface ICurrentUserService
{
    Guid UserId { get; }          // যে এই interface মানবে, তার এটা থাকতে হবে
}

public class CurrentUserService : ICurrentUserService { ... }   // আসল কাজ
```

HMS-এ `IBankRepository`, `IBankUnitOfWork`, `IBankService` এভাবে প্রায় প্রতিটা class-এর একটা interface আছে। তিনটা লাভ:

1. যে ডাকছে, সে আসল class চেনে না। ভেতরটা বদলালে তার কিছু বদলাতে হয় না।
2. Test-এর সময় আসল জিনিসের জায়গায় নকল (mock) বসানো যায়।
3. এক class অনেক interface মানতে পারে, কিন্তু বাবা একটাই হয়।

C# project-এ interface-এর নাম `I` দিয়ে শুরু হয়। HMS-এ একটা ব্যতিক্রম আছে যেটায় ধোঁকা খাবে:

**ফাইল:** `HMS.Entities/NotMapped/IQueryObject.cs`

```csharp
public abstract class IQueryObject
{
    public string SortBy { get; set; }
    public bool IsSortAscending { get; set; }
    public int Page { get; set; }
    public byte PageSize { get; set; }
    public IList<Guid> PatientTypes { get; set; }
    public string ModuleType { get; set; }
    public IQueryObject()
    {
        Page = 1;
        PageSize = 50;
    }
}
```

নাম `IQueryObject`, কিন্তু এটা interface নয়, **abstract class**। Constructor আছে দেখেই বোঝা যায়, interface-এ constructor হয় না।

### Abstract class

`abstract class` থেকে সরাসরি `new` করা যায় না, শুধু সন্তান বানানো যায়। এখানে এটা paging-এর সাধারণ জিনিসগুলো রাখে। প্রায় প্রতিটা list পাতার query তার সন্তান:

**ফাইল:** `HMS.Entities/NotMapped/BankQuery.cs`

```csharp
namespace HMS.Entities.NotMapped
{
    public class BankQuery : IQueryObject
    {
        public string SName { get; set; }
    }
}
```

`BankQuery`-তে মাত্র এক লাইন, কিন্তু ব্যবহার করার সময় `Page`, `PageSize`, `SortBy` সবই আছে। আর constructor থেকে `Page = 1`, `PageSize = 50` আপনাআপনি বসা।

### virtual, override, new

- `virtual`: "সন্তান চাইলে এটা বদলাতে পারে।" `Repository`-র প্রায় সব method `virtual`।
- `override`: "আমি বদলালাম।"
- `new` (method বা property-র সামনে): "বাবারটা আড়াল করে আমার নিজেরটা দিলাম।"

`override`-এর ভালো উদাহরণ `ApplicationDbContext`-এ, যেখানে save-এর আগে একটা পরীক্ষা ঢোকানো হয়েছে:

**ফাইল:** `HMS.Repository/ApplicationDbContext.cs`

```csharp
// A record joined into another one takes no new entries, whichever module writes them.
public override async Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
{
    var patientIds = PatientColumns.OfAddedRows(this);
    if (patientIds.Count > 0)
        PatientColumns.ThrowIfMerged(await PatientColumns.MergedAmong(this, patientIds).ToListAsync(cancellationToken));
    return await base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
}
```

EF-এর নিজের `SaveChangesAsync`-কে `override` করে আগে দেখা হচ্ছে, নতুন row কোনো merge-হয়ে-যাওয়া patient-এর নামে লেখা হচ্ছে কি না। হলে exception। না হলে `base.SaveChangesAsync(...)`, মানে আসল save। পুরো app-এর যেকোনো জায়গা থেকে save হলেই এই পরীক্ষা চলে।

`new`-এর উদাহরণ `BankModel`-এ:

**ফাইল:** `HMS.Web/Models/BankModel.cs`

```csharp
public class BankModel : BankSetting
{
    [Remote("IsNameExists", "Bank", ErrorMessage = "Name Already Exists", AdditionalFields = "InitialBankName")]
    public new string BankName
    {
        get { return base.BankName; }
        set { base.BankName = value; }
    }
```

`BankSetting`-এ `BankName` আছেই। কিন্তু এখানে সেটার ওপর `[Remote]` validation বসানো দরকার, আর entity class-এ web-এর জিনিস ঢোকানো উচিত নয়। তাই একই নামের property আবার বানিয়ে ভেতরে `base.BankName`-ই ব্যবহার করা হয়েছে।

### Access modifier

| শব্দ | কে দেখে |
|---|---|
| `public` | সবাই |
| `private` | শুধু এই class |
| `protected` | এই class আর তার সন্তান |
| `internal` | শুধু এই project (`.dll`) |

`RbacPermissionService.MatchPath` হলো `internal`, কিন্তু test project তাকে ডাকে। কীভাবে? `HMS.Rbac/Properties/AssemblyInfo.cs`-এ `InternalsVisibleTo` দিয়ে test project-কে অনুমতি দেওয়া।

`sealed class` মানে এর সন্তান বানানো যাবে না।

**নিজে করো:** `JournalEntry` class-এর বাবা কে? তার বাবা কে? `F12` চেপে চেপে `Entity` পর্যন্ত যাও।

<a id="ch-generics"></a>

## অধ্যায় ৮: Generics আর collection

### Generics: type-টাও parameter

`Repository` class একটাই, কিন্তু Bank, Patient, Invoice সবার জন্য চলে:

**ফাইল:** `HMS.Repository/Core/Repository.cs`

```csharp
public class Repository<TEntity> : IRepository<TEntity> where TEntity : Entity
{
    private readonly ApplicationDbContext dbContext;

    public Repository(ApplicationDbContext dbContext)
    {
        this.dbContext = dbContext;
    }
```

`<TEntity>` হলো একটা ফাঁকা ঘর। `Repository<BankSetting>` লিখলে সব `TEntity`-র জায়গায় `BankSetting` বসে।

`where TEntity : Entity` হলো শর্ত: "যা-ই বসাও, সেটা `Entity` হতে হবে।" এই শর্তের কারণেই ভেতরে `x.IsDeleted` বা `x.Id` লেখা যায়। শর্ত না থাকলে compiler বলত, "`TEntity`-র `IsDeleted` আছে কে বলল?"

ছোট আরেকটা:

**ফাইল:** `HMS.Entities/NotMapped/QueryResult.cs`

```csharp
public class QueryResult<T>
{
    public int TotalItems { get; set; }
    public IList<T> Items { get; set; }
}
```

`QueryResult<BankSetting>` মানে এক পাতার bank আর মোট কতগুলো আছে। `T`-তে যা দেবে, `Items` তারই তালিকা।

### কোন collection কখন

| Type | কী | কখন |
|---|---|---|
| `List<T>` | ক্রম আছে, যোগ-বিয়োগ হয় | সাধারণ তালিকা |
| `T[]` | নির্দিষ্ট মাপের | স্থির তালিকা |
| `Dictionary<K,V>` | key দিয়ে সঙ্গে সঙ্গে খোঁজা | id → নাম |
| `HashSet<T>` | একই জিনিস দুবার থাকে না, "আছে কি না" খুব দ্রুত | permission slug-এর সেট |
| `IEnumerable<T>` | একটা একটা করে পড়া যায়, এটুকুই | method-এর parameter |
| `IList<T>` | তালিকা, interface রূপে | return type |
| `IQueryable<T>` | **এখনো চালানো হয়নি এমন database query** | repository-র ভেতরে |

**Dictionary কেন এত দেখা যায়?** ধরো ২০০ জন patient-এর নাম লাগবে। Loop-এর ভেতরে প্রতিবার list খুঁজলে ২০০ × ২০০ = ৪০,০০০ তুলনা। Dictionary-তে ২০০ বার সরাসরি পাওয়া:

**ফাইল:** `HMS.Repository/Areas/PAMS/AdmissionLabRequestRepository.cs`

```csharp
var labTestIds = tests.Where(t => t.LabTestId.HasValue).Select(t => t.LabTestId.Value)
    .Concat(pendingImaging.Where(i => i.LabTestId.HasValue).Select(i => i.LabTestId.Value))
    .Distinct().ToList();
var prices = await _db.MedicalServices.AsNoTracking()
    .Where(m => !m.IsDeleted && m.IsActive && m.LabTestId.HasValue && labTestIds.Contains(m.LabTestId.Value))
    .Select(m => new { LabTestId = m.LabTestId.Value, m.Id, Fee = m.ServiceFee ?? 0m })
    .ToListAsync();
var priceByTest = prices.GroupBy(p => p.LabTestId).ToDictionary(g => g.Key, g => g.First());
```

শেষ লাইনে দাম-গুলো `LabTestId` ধরে dictionary করা হলো। পরে `priceByTest[testId].Fee` লিখলেই দাম।

Dictionary থেকে নিরাপদে নেওয়া:

```csharp
if (map.TryGetValue(id, out var glId))   // আছে কি? থাকলে glId-তে দাও
{
    // glId এখানে ব্যবহার করো
}
// map[id] লিখলে না থাকলে KeyNotFoundException
```

`out var glId` মানে method-টা তার উত্তরের পাশাপাশি এই variable-ও ভরে দেয়।

### Case না মেনে তুলনা

```csharp
new HashSet<string>(slugs, StringComparer.OrdinalIgnoreCase)
```

এতে `"Acare"` আর `"ACARE"` একই। RBAC-এ path মেলানোর জায়গায় এটা দেখবে, কারণ URL-এ বড়-ছোট হাতের পার্থক্য থাকা উচিত নয়।

<a id="ch-lambdas"></a>

## অধ্যায় ৯: Lambda, Func, Expression, extension method

### Method-কেও মানের মতো পাঠানো যায়

```csharp
x => x.Age > 60
```

পড়ো: "একটা `x` দাও, আমি বলব তার বয়স ৬০-এর বেশি কি না।" এটা **lambda**, নামহীন ছোট method।

| Type | মানে |
|---|---|
| `Func<int, bool>` | একটা `int` নেয়, `bool` দেয় |
| `Func<Task<Guid>>` | কিছু নেয় না, পরে একটা `Guid` দেবে |
| `Action<string>` | একটা `string` নেয়, কিছু ফেরত দেয় না |

### আসল উদাহরণ: "আগে-পরে" কাজ জুড়ে দেওয়া

`InvoiceModel`-এ bill save করার আগে serial ধরতে হয়, আর save ব্যর্থ হলে ছাড়তে হয়। কিন্তু "bill save" মানে কখনো নতুন bill, কখনো পুরোনো draft। তাই সেই অংশটুকু parameter হিসেবে নেওয়া হয়েছে:

**ফাইল:** `HMS.Web/Areas/ACARE/Models/InvoiceModel.cs`

```csharp
// Who pays first, goes first. The serial is taken BEFORE the bill is saved, so money
// is never recorded for a place somebody else already has; if the bill then fails to
// save, the serial is given back. A free or fully waived bill counts as paid.
private async Task<Guid> SaveWithSerialAsync(Func<Task<Guid>> saveBill)
{
    var settled = Status == EnumInvoiceStatus.Paid
        || (TotalAmount <= 0 && DueAmount <= 0
            && Status != EnumInvoiceStatus.Draft
            && Status != EnumInvoiceStatus.Cancelled
            && Status != EnumInvoiceStatus.Refunded);
    var confirmed = settled && AppointmentId.HasValue && await SerialService.ReserveAsync(AppointmentId.Value);

    Guid id;
    try
    {
        id = await saveBill();
    }
    catch
    {
        if (confirmed) await SerialService.ReleaseAsync(AppointmentId.Value);
        throw;
    }

    if (confirmed)
    {
        var visit = await _doctorAppointmentService.GetByIdAsync(AppointmentId.Value);
        Startup.AutofacContainer.Resolve<HMS.Web.Core.IPatientMailer>().SendAppointmentConfirmedMail(visit);
    }
    return id;
}
```

আর ডাকার সময়:

**ফাইল:** `HMS.Web/Areas/ACARE/Models/InvoiceModel.cs`

```csharp
var invoiceId = await SaveWithSerialAsync(async () =>
{
    Id = await CreateInvoiceAsync();
    await CreateBillingItemsAsync(Id);
    return Id;
});
```

`async () => { ... }` হলো সেই `saveBill`। `SaveWithSerialAsync` নিজে জানে না bill কীভাবে save হয়, সে শুধু জানে আগে কী আর পরে কী করতে হবে।

একই কৌশল `MotherRecordController`-এও। বারোটা action-এর সাধারণ অংশ একটা `SaveAsync`-এ, আর যেটুকু আলাদা সেটুকু lambda হয়ে আসে ([অধ্যায় ৪৬](#ch-mnc))।

### Expression: চালানো নয়, পড়ার জন্য lambda

এই দুটো দেখতে একই, কিন্তু আলাদা জিনিস:

```csharp
Func<BankSetting, bool> f             = x => x.BankName == "Sonali";  // compile হওয়া code, চালানো যায়
Expression<Func<BankSetting, bool>> e = x => x.BankName == "Sonali";  // code-এর নকশা, পড়া যায়
```

`Expression` হলে Entity Framework ভেতরটা পড়ে দেখে: "আচ্ছা, `BankName` column-এর সঙ্গে `Sonali` তুলনা" আর SQL বানায়: `WHERE BankName = 'Sonali'`। `Func` দিলে EF ভেতরে কী আছে জানে না, তখন সব row তুলে এনে memory-তে ছাঁকতে হতো।

তাই `Repository`-র প্রতিটা predicate `Expression<Func<TEntity, bool>>`।

এর একটা ফল: ওই lambda-র ভেতরে নিজের বানানো C# method ডাকলে EF বুঝবে না, `could not be translated` error দেবে।

### Extension method: অন্যের type-এ নিজের method

**ফাইল:** `HMS.Repository/Extensions/IQueryableExtensions.cs`

```csharp
public static IQueryable<TEntity> ApplyPaging<TEntity>(this IQueryable<TEntity> query, IQueryObject queryObj)
{
    if (queryObj == null)
        return query;

    if (queryObj.Page <= 0)
        queryObj.Page = 1;

    if (queryObj.PageSize <= 0)
        queryObj.PageSize = 10;

    return query.Skip((queryObj.Page - 1) * queryObj.PageSize).Take(queryObj.PageSize);
}
```

প্রথম parameter-এর সামনে `this` আছে। এর মানে `IQueryable`-এ যেন নতুন একটা method যোগ হলো:

```csharp
query.ApplyPaging(queryObj)                        // এভাবে লেখা যায়
IQueryableExtensions.ApplyPaging(query, queryObj)  // আসলে এটাই চলে
```

শর্ত: `static class`-এর ভেতরে `static` method হতে হবে, আর ব্যবহারের file-এ সেই namespace-এর `using` থাকতে হবে। Method দেখা যাচ্ছে না মানে প্রায়ই `using` নেই।

`Skip((Page - 1) * PageSize).Take(PageSize)` হলো paging-এর সূত্র। ৩ নম্বর পাতা, ৫০ করে: প্রথম ১০০টা বাদ, পরের ৫০টা নাও।

LINQ-এর `Where`, `Select`, `OrderBy` সবই extension method। `User.Identity.Id()` ও তা-ই, সেটা HMS-এর নিজের (`IdentityExtensions`)।

<a id="ch-moderncs"></a>

## অধ্যায় ১০: Record, tuple, pattern matching আর নতুন ধাঁচের C#

HMS-এর পুরোনো code আর নতুন code-এর চেহারা আলাদা। নতুন অংশে (Appointment serial, MNC, RBAC) এই জিনিসগুলো বেশি।

### record: শুধু data রাখার ছোট class

**ফাইল:** `HMS.Services/Areas/ACARE/AppointmentSerialPlanner.cs`

```csharp
/// <summary>One slot of the doctor's day. The serial is its position, so a lower serial is always an earlier time.</summary>
public sealed record SerialCell(int Serial, TimeSpan Start, TimeSpan End, bool IsExtra);

/// <summary>A paid visit already holding part of the day.</summary>
public sealed record TakenPlace(TimeSpan? Start, TimeSpan? End, int? Serial);

/// <summary>The place given to a visit: its first serial and the whole time it covers.</summary>
public sealed record SerialPlace(int Serial, TimeSpan Start, TimeSpan End, bool IsExtra);
```

এক লাইনেই constructor, property আর তুলনা সব তৈরি। দুটো record-এর সব মান সমান হলে `==` সত্যি হয়। সাধারণ class-এ `==` দেখে একই object কি না।

বানানোর পরে মান বদলানো যায় না। হিসাবের ফল রাখতে এটা আদর্শ, কেউ ভুল করে বদলে দিতে পারবে না।

### Tuple: একসঙ্গে কয়েকটা মান ফেরত

```csharp
var (ok, message) = await new EdLabRequestPageModel().PlaceAsync(input);
TempData[ok ? "Success" : "Error"] = message;
```

Method-টার return type `Task<(bool, string)>`। দুটো মানের জন্য আলাদা class বানাতে হলো না। `var (request, _, currentStage) = ...`-এ `_` মানে "এটা আমার লাগবে না"।

### Pattern matching: পরীক্ষা আর ধরা একসঙ্গে

```csharp
if (visit.AppointmentStartTime is TimeSpan time)     // null না হলে time-এ আসল মান
if (user.GetUserId() is { } userId)                  // { } মানে "null নয় এমন যেকোনো কিছু"
if (context.Items[ItemKey] is not Rules rules)       // Rules type না হলে
if (roles is ["Patient"])                            // ঠিক একটা item, আর সেটা "Patient"
```

শেষেরটা login-এ আছে: যার একমাত্র role `Patient`, তাকে patient portal-এ পাঠাও।

**ফাইল:** `HMS.Web/Controllers/AccountController.cs`

```csharp
var user = await _userManager.FindByNameAsync(model.UserName);
// A login that is only a patient lands in the self-service portal.
if (user != null && await _userManager.GetRolesAsync(user) is ["Patient"])
    return LocalRedirect("/PP/MyHealth");

// Pharmacists land on the Pharmacy dashboard.
if (user != null && await _userManager.IsInRoleAsync(user, "Pharmacist"))
    return LocalRedirect("/PHAR/PharDashboard");

return LocalRedirect(returnUrl);
```

### switch expression

**ফাইল:** `HMS.Services/Areas/CAFE/CafeCalculations.cs`

```csharp
public static decimal SubsidyRate(EnumCafeCustomerType customerType)
    => customerType switch
    {
        EnumCafeCustomerType.Doctor => DoctorSubsidyRate,
        EnumCafeCustomerType.Staff => StaffSubsidyRate,
        _ => 0m
    };
```

পুরোনো `switch`-এ `case`, `break` লাগত। এখানে প্রতিটা `=>`-এর বাঁয়ে শর্ত, ডানে ফল। `_` মানে "বাকি সব"।

### Target-typed new আর ছোট লেখা

```csharp
private static readonly List<TakenPlace> Nobody = new();   // ডান দিকে type আবার লিখতে হলো না
var line = "GET:/acare";
line[..3]      // "GET"      শুরু থেকে ৩টা
line[4..]      // "/acare"   ৪ নম্বর থেকে শেষ
cells[^1]      // শেষ জিনিসটা
```

### Local function: method-এর ভেতরে method

`AppointmentSerialPlanner.BuildDay`-এ `Fill` নামে একটা ছোট function ভেতরেই লেখা। সে বাইরের `cells` আর `free` সরাসরি দেখতে পায়। [অধ্যায় ৪০](#ch-serial)-এ লাইন ধরে দেখব।

**নিজে করো:** `CafeCalculations.SubsidyRate`-কে পুরোনো `switch (…) { case …: return …; }` রূপে লেখো।

<a id="ch-exceptions"></a>

## অধ্যায় ১১: Exception, try/catch, using

### নিয়ম ভাঙলে থামো

HMS-এ service যখন দেখে কাজটা করা উচিত নয়, সে exception ছোড়ে:

**ফাইল:** `HMS.Services/ApprovalRequestService.cs`

```csharp
if (recordId == Guid.Empty)
    throw new InvalidOperationException("Save the document before requesting approval.");
if (amount <= 0)
    throw new InvalidOperationException("Requested amount must be greater than zero.");
if (string.IsNullOrWhiteSpace(reason))
    throw new InvalidOperationException("A reason is required.");
```

`throw` হলে method সেখানেই শেষ। যে ডেকেছে তার কাছে exception যায়, সে না ধরলে তার ওপরের জনের কাছে, এভাবে।

HMS-এর নিজের একটা type আছে:

**ফাইল:** `HMS.Services/Exceptions/BusinessRuleException.cs`

```csharp
public class BusinessRuleException : InvalidOperationException
{
    public BusinessRuleException(string message) : base(message)
    {
    }

    public BusinessRuleException(string message, Exception innerException)
        : base(message, innerException)
    {
    }
}
```

`BusinessRuleException` হলো `InvalidOperationException`-এর সন্তান। তাই পুরোনো code, যেটা `catch (InvalidOperationException)` লেখে, সেটা নতুনটাও ধরতে পারে।

### ধরা হয় controller-এ

**ফাইল:** `HMS.Web/Areas/ACARE/Controllers/InvoiceController.cs`

```csharp
try
{
    var id = await InvoiceModel.AddInvoiceAsync();
    _logger.LogInformation("Invoice Entry: " + id.ToString());
    TempData["SuccessNotify"] = id != Guid.Empty ? "Invoice Successful" : null;

    // Generate Invoice lands on the printable invoice (all callers).
    return RedirectToAction("Print", new { id = id, returnUrl = Url.IsLocalUrl(returnUrl) ? returnUrl : null });
}
catch (Exception ex)
{
    _logger.LogError(ex, "Invoice generate failed");
    TempData["ErrorNotify"] = ex.Message;
}
```

তিনটা কাজ একসঙ্গে: পুরো error log-এ রাখো (`LogError(ex, ...)`), user-কে সহজ বার্তা দেখাও (`TempData`), আর app চালু রাখো। `TempData["ErrorNotify"]` পাতায় গিয়ে লাল toast হয়ে ওঠে।

### throw আর throw ex এক নয়

```csharp
catch
{
    await ReleaseAsync();   // গুছিয়ে নাও
    throw;                  // আসল exception-ই আবার ওপরে পাঠাও
}
```

`throw;` লিখলে কোথায় error হয়েছিল সেই ঠিকানা (stack trace) অক্ষত থাকে। `throw ex;` লিখলে মুছে গিয়ে এই লাইনটাই ঠিকানা হয়ে যায়।

### Registration-এর "ফেরত নেওয়া"

**ফাইল:** `HMS.Services/Areas/ACARE/RegistrationService.cs`

```csharp
// The ApplicationUser is created through Identity's own UserManager, which
// resolves its own DbContext instance — so it can't share the DB transaction
// the Patient row was just saved in (ApplicationDbContext is Transient). If
// login provisioning fails for any reason, the whole registration must fail
// too, so compensate by hard-deleting the just-inserted Patient row (nothing
// else references it yet) and let the error propagate to the caller.
try
{
    await CreatePatientLoginAsync(RegistrationEntry);
}
catch
{
    await _unitOfWork.RegistrationRepository.DeleteFromDBAsync(RegistrationEntry);
    await _unitOfWork.CompleteAsync();
    throw;
}
```

Patient save হয়ে গেছে, তারপর login বানাতে গিয়ে ব্যর্থ হলো। দুটো আলাদা `DbContext`-এ, তাই এক transaction-এ বাঁধা যায়নি। সমাধান: আগের কাজটা উল্টে দাও, তারপর error ওপরে পাঠাও। একে বলে **compensation**। Comment-টা পড়ো, কারণটা সুন্দর করে লেখা।

### using: কাজ শেষে বন্ধ করা

```csharp
using var writer = new StringWriter();                 // method শেষে Dispose()
await using var tx = await LockDayAsync(...);          // async Dispose
```

File, database connection, transaction এগুলো খোলা রাখলে সমস্যা। `using` নিশ্চিত করে যে exception হলেও বন্ধ হবে। Transaction-এর বেলায়: `CommitAsync()` না হয়ে বেরিয়ে গেলে সব rollback।

**ফাঁদ:** ফাঁকা `catch { }` লিখলে error গিলে ফেলা হয়, পরে কেউ খুঁজে পায় না। অন্তত log করো।

<a id="ch-asyncs"></a>

## অধ্যায় ১২: async আর await

### কেন লাগে

Database উত্তর দিতে ধরো ৫০ millisecond নেয়। এই সময় server-এর thread দাঁড়িয়ে থাকলে সে আর কারও কাজ করতে পারে না। `await` বলে: "উত্তর আসা পর্যন্ত এই thread অন্য request দেখুক, উত্তর এলে এখান থেকেই চালিয়ে যাব।"

ওয়েটারের উদাহরণ: order রান্নাঘরে দিয়ে সে সেখানে দাঁড়িয়ে থাকে না, আরেক টেবিলে যায়।

### লেখার নিয়ম

```csharp
public async Task<BankSetting> GetByIdAsync(Guid id)
//     ^^^^^ ^^^^^^^^^^^^^^^^^
//     await ব্যবহার করব     পরে একটা BankSetting দেব
{
    return await _unitOfWork.BankRepository.GetByIdAsync(id, false);
}
```

- `Task` = "কাজ চলছে, শেষ হলে জানাব, কোনো মান নেই।"
- `Task<T>` = "শেষ হলে একটা `T` দেব।"
- `await` = "শেষ হওয়া পর্যন্ত অপেক্ষা, তারপর ভেতরের মানটা দাও।"
- নামের শেষে `Async` দেওয়া রীতি।

শুধু একটা `Task` পাস করলে `async`/`await` না লিখলেও চলে:

```csharp
public Task<bool> CanOpenAsync(Guid id, MncScope scope) => _uow.MaternityRepository.CanOpenAsync(id, scope);
```

### ফাঁদ ১: await ভুলে যাওয়া

```csharp
_service.SaveAsync(x);           // ভুল: শুরু হলো, শেষ হলো কি না কেউ দেখল না
await _service.SaveAsync(x);     // ঠিক
```

প্রথমটায় error হলেও জানতে পারবে না। Compiler `CS4014` warning দেয়। সেটা উপেক্ষা কোরো না।

### ফাঁদ ২: `.Result`

**ফাইল:** `HMS.Web/Models/BankModel.cs`

```csharp
public BankModel(Guid id) : this()
{
    var BankResult = GetBankByIdAsync(id);
    var BankEntry = BankResult.Result;
```

Constructor `async` হতে পারে না, তাই এখানে `.Result` দিয়ে thread আটকে অপেক্ষা করা হয়েছে। ASP.NET Core-এ এতে সাধারণত deadlock হয় না, কিন্তু thread আটকে থাকে। একসঙ্গে অনেক user হলে app ধীর হয়।

নতুন code-এ এভাবে করা হয় না। আলাদা method রাখা হয়:

```csharp
var model = new MotherRecordModel();
var problem = await model.LoadAsync(admissionId, tab);   // constructor নয়, method
```

### ফাঁদ ৩: এক DbContext-এ একসঙ্গে দুই query

```csharp
var a = repo.GetAAsync();
var b = repo.GetBAsync();
await Task.WhenAll(a, b);   // একই DbContext হলে exception
```

`DbContext` একসঙ্গে একটাই কাজ পারে। একটার পর একটা `await` করো।

<a id="ch-linq"></a>

## অধ্যায় ১৩: LINQ: তালিকা থেকে যা চাই

LINQ মানে collection বা table-এর ওপর প্রশ্ন করা। SQL জানলে অর্ধেক জানো।

### এক নজরে

| LINQ | SQL | কাজ |
|---|---|---|
| `Where(x => ...)` | `WHERE` | ছাঁকা |
| `Select(x => ...)` | `SELECT` | রূপ বদলানো |
| `OrderBy`, `ThenBy` | `ORDER BY a, b` | সাজানো |
| `GroupBy(x => x.K)` | `GROUP BY` | দলে ভাগ |
| `Any(x => ...)` | `EXISTS` | একটাও আছে? |
| `All(x => ...)` | | সবাই কি এমন? |
| `Count`, `Sum`, `Max` | একই | গোনা, যোগ, সবচেয়ে বড় |
| `FirstOrDefault` | `TOP 1` | প্রথমটা, না থাকলে null |
| `Distinct` | `DISTINCT` | একই জিনিস একবার |
| `Skip`, `Take` | `OFFSET/FETCH` | paging |
| `Include` | `JOIN` | সঙ্গে সম্পর্কিত table |
| `ToListAsync` | | **এখন চালাও** |

### একটা আসল query, লাইন ধরে

**ফাইল:** `HMS.Services/Areas/ACARE/AppointmentSerialService.cs`

```csharp
var booked = await _db.Appointments.AsNoTracking()
    .Include(a => a.Patient)
    .Where(a => !a.IsDeleted && a.DoctorId == doctorId
        && a.AppointmentDate >= from && a.AppointmentDate < to
        && a.Status != EnumAppointmentStatus.Pending
        && a.Status != EnumAppointmentStatus.Cancelled
        && (ignoreAppointmentId == null || a.Id != ignoreAppointmentId))
    .ToListAsync();
```

বাংলায়: appointment থেকে, শুধু পড়ব (`AsNoTracking`), patient-ও আনো (`Include`), যেগুলো মোছা নয়, এই doctor-এর, এই দিনের, টাকা দেওয়া (Pending নয়, Cancelled নয়), আর `ignoreAppointmentId` দেওয়া থাকলে সেটা বাদে। এবার চালাও।

EF এর থেকে এমন SQL বানায়:

```sql
SELECT ... FROM acare_appointments a
LEFT JOIN acare_patients p ON p.Id = a.PatientId
WHERE a.IsDeleted = 0 AND a.DoctorId = @doctorId
  AND a.AppointmentDate >= @from AND a.AppointmentDate < @to
  AND a.Status <> 0 AND a.Status <> 4
  -- ignoreAppointmentId দেওয়া থাকলে সঙ্গে যোগ হয়: AND a.Id <> @ignoreAppointmentId
```

`AppointmentDate >= from && < to` কেন, `AppointmentDate.Value.Date == date` কেন নয়? কারণ প্রথমটায় index সরাসরি কাজে লাগে।

### সবচেয়ে জরুরি কথা: কখন চলে

```csharp
var q = _db.Patients.Where(p => p.IsActive);   // এখনো database-এ যায়নি
q = q.Where(p => p.Gender == gender);          // শুধু প্রশ্নটা বড় হলো
var list = await q.ToListAsync();              // এইবার SQL গেল
```

একে বলে **deferred execution**। `ToListAsync`, `FirstOrDefaultAsync`, `CountAsync`, `AnyAsync`, `foreach` এগুলোতে গিয়ে আসলে চলে। তাই শর্ত ধাপে ধাপে যোগ করা যায়, যেমন `ApplyOrdering`, `ApplyPaging` করে।

### Database-এ আর memory-তে

`ToListAsync()`-এর আগে সব SQL। তার পরে সব C#, memory-তে। এই কোড দুটোই করে:

**ফাইল:** `HMS.Services/Areas/ACARE/AppointmentSerialService.cs`

```csharp
var weekday = (EnumDaysOfWeek)(int)date.DayOfWeek;
var schedules = (await _db.DoctorSchedules.AsNoTracking()
        .Where(s => !s.IsDeleted && s.IsActive && s.DoctorId == doctorId && s.DayofWeek == weekday
            && s.Status == EnumScheduleStatus.Active)
        .ToListAsync())
    .Where(s => s.StartTime.HasValue && s.EndTime.HasValue && s.EndTime > s.StartTime)
    .OrderBy(s => s.StartTime)
    .ToList();
```

`await (...ToListAsync())` পর্যন্ত database। তারপরের `.Where(...)` আর `.OrderBy(...)` memory-তে, কারণ ততক্ষণে তালিকা হাতে। একজন doctor-এর দিনে দু-তিনটা schedule, তাই ক্ষতি নেই। কিন্তু লাখ row-এর table-এ `ToListAsync()`-এর পরে `Where` লেখা মানে লাখ row তুলে আনা।

### Memory-র LINQ, একটু লম্বা

একই মানুষ দুবার registration হচ্ছে কি না, সেটা ধরার code:

**ফাইল:** `HMS.Services/Areas/ACARE/RegistrationService.cs`

```csharp
var name = string.IsNullOrWhiteSpace(firstName) ? null : firstName.Trim();
var mobileTail = MobileTail(mobile);
var numbers = (identityNumbers ?? Enumerable.Empty<string>())
    .Select(NormalizeIdentityNumber)
    .Where(n => n.Length > 0)
    .Distinct(StringComparer.OrdinalIgnoreCase)
    .ToList();

var candidates = await _unitOfWork.RegistrationRepository.GetPossibleDuplicatesAsync(mobileTail, dob, name, numbers);
// ...
    // Strongest first: a shared ID number, then the number of matching details.
    .OrderByDescending(d => d.MatchedOn.Contains("ID number"))
    .ThenByDescending(d => d.MatchedOn.Count)
    .Take(5)
    .ToList();
```

- `Select(NormalizeIdentityNumber)`: lambda না লিখে সরাসরি method-এর নাম দেওয়া যায়।
- `OrderByDescending(d => d.MatchedOn.Contains("ID number"))`: `bool` দিয়েও সাজানো যায়। `true` বড়, তাই ID মেলা মানুষ আগে।
- `ThenByDescending`: সমান হলে পরের নিয়ম। কতগুলো তথ্য মিলেছে।
- `Take(5)`: সবচেয়ে সন্দেহজনক পাঁচজন।

### GroupBy, ToDictionary

```csharp
var countByDoctor = visits
    .GroupBy(v => v.DoctorId)                    // doctor ধরে দল
    .ToDictionary(g => g.Key, g => g.Count());   // doctor → কতজন
```

`g.Key` হলো যেটা ধরে দল করা হয়েছে, আর `g` নিজে সেই দলের তালিকা।

### SelectMany: তালিকার ভেতরের তালিকা চ্যাপ্টা করা

```csharp
wards.Select(w => w.Beds)       // তালিকার তালিকা
wards.SelectMany(w => w.Beds)   // সব bed একটাই তালিকায়
```

### ফাঁদ: N+1

```csharp
var visits = await _db.Appointments.ToListAsync();          // ১টা query
foreach (var v in visits)
    v.Patient = await _db.Patients.FindAsync(v.PatientId);  // প্রতিটার জন্য আরও ১টা
```

২০০ visit হলে ২০১টা query। ঠিক উপায়: `Include(a => a.Patient)`, অথবা সব id একবারে নিয়ে `Where(p => ids.Contains(p.Id))`। দ্বিতীয়টা HMS-এ খুব চলে, `labTestIds.Contains(...)` তারই রূপ।

**ফাঁদ:** `First()` কিছু না পেলে exception। `FirstOrDefault()` null দেয়। কোনটা চাও ভেবে লেখো।

**নিজে করো:** তোমার হাতে `List<BillingItem> items` আছে (`Quantity`, `ServicePrice`, `DiscountAmount`)। এক লাইনে মোট টাকা বের করো, যেখানে ছাড় প্রতি একক দামে। উত্তর [অধ্যায় ৫৪](#ch-practice)-এ।

---

# ভাগ ৩: ASP.NET Core-এর ভিত্তি

<a id="ch-program"></a>

## অধ্যায় ১৪: App চালু হয় কোথা থেকে: Program আর config

সব C# app-এর শুরু `Main` method। HMS-এ:

**ফাইল:** `HMS.Web/Program.cs`

```csharp
public static void Main(string[] args)
{
    Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Information()
    .WriteTo.Console()
    .WriteTo.File("Logs/log.txt", rollingInterval: RollingInterval.Day,
     restrictedToMinimumLevel: Serilog.Events.LogEventLevel.Error)
    .CreateLogger();

    try
    {
        new DicomSetupBuilder()
            .RegisterServices(s => s
                .AddFellowOakDicom()
                .AddImageManager<ImageSharpImageManager>())
            .Build();

        CreateHostBuilder(args).Build().Run();
    }
    catch (Exception ex)
    {

        Log.Fatal(ex, "Application start-up failed");
    }
    finally
    {
        Log.CloseAndFlush();
    }

}

public static IHostBuilder CreateHostBuilder(string[] args) =>
    Host.CreateDefaultBuilder(args)
    .UseSerilog()
     .UseServiceProviderFactory(new AutofacServiceProviderFactory())
        .ConfigureWebHostDefaults(webBuilder =>
        {
            webBuilder.UseStartup<Startup>();
        });
```

ধাপে ধাপে:

1. **Log তৈরি।** Console-এ `Information` থেকে ওপরের সব, আর `Logs` folder-এর file-এ শুধু `Error` আর তার ওপরের (`Fatal`)। `rollingInterval: Day` মানে প্রতিদিন নতুন file, নামের শেষে তারিখ।
2. **DICOM প্রস্তুত।** X-ray, CT-র ছবির format। RIS module-এর জন্য।
3. **`CreateHostBuilder(args).Build().Run()`।** Web server চালু হয়, আর `Run()` বন্ধ হওয়া পর্যন্ত আটকে থাকে।
4. **`catch`:** চালুই না হতে পারলে কারণটা log-এ।
5. **`finally`:** যা-ই হোক, log-এর শেষ লেখাটুকু file-এ নামাও।

`UseServiceProviderFactory(new AutofacServiceProviderFactory())` মানে Dependency Injection-এর যন্ত্রটা Autofac হবে ([অধ্যায় ১৫](#ch-di))।

`UseStartup<Startup>()` মানে বাকি সাজানো `Startup.cs`-এ। সেখানে দুটো বড় method:

| Method | প্রশ্ন | কখন চলে |
|---|---|---|
| `ConfigureServices` | কোন কোন জিনিস বানানো যাবে? | চালুর সময় একবার |
| `Configure` | প্রতিটা request কোন কোন ধাপ পেরোবে? | চালুর সময় একবার সাজানো হয়, তারপর প্রতি request-এ সেই পথ |

### Configuration

`appsettings.json`-এ database-এর ঠিকানা, ছবির সর্বোচ্চ মাপ আর কোন ধরনের ছবি চলবে এমন মান থাকে। (Mail server-এর setting এখানে নয়, database-এ, পর্দা থেকে বদলানো যায়।) App `Development` পরিবেশে চললে `appsettings.Development.json`-ও পড়া হয়, আর একই নামের মান ওপরে বসে।

**ফাইল:** `HMS.Web/Startup.cs`

```csharp
services.Configure<AppSettings>(Configuration.GetSection("AppSettings"));
services.Configure<PhotoSettings>(Configuration.GetSection("PhotoSettings"));
```

এর মানে JSON-এর `AppSettings` অংশটা `AppSettings` class-এর property-তে ভরে দাও। এরপর যে constructor-এ `IOptions<AppSettings>` চাইবে, সে পাবে। একে বলে **options pattern**।

Connection string পড়া হয় `Configuration.GetConnectionString("HMSConnStr")` দিয়ে।

**ফাঁদ:** password বা secret কখনো code বা git-এ রেখো না। নিজের machine-এ user-secrets, server-এ environment variable।

### App চালু হলে আরও যা হয়

`Startup`-এ `AddHostedService<...>` দিয়ে কিছু পেছনের কাজ যোগ করা। `ApplicationSeederHostedService` চালুর সময় `MigrateAsync` ডেকে বাকি থাকা migration database-এ চালায়, তারপর role, user, permission বসায়। তাই নতুন migration এলে app চালু করলেই table তৈরি হয়ে যায় ([অধ্যায় ২১](#ch-migrations))।

<a id="ch-di"></a>

## অধ্যায় ১৫: Dependency Injection: কে কাকে বানায়

### সমস্যাটা

`BankService`-এর `BankUnitOfWork` লাগে, তার লাগে `ApplicationDbContext`, তার লাগে connection string। নিজে `new` করলে:

```csharp
var service = new BankService(new BankUnitOfWork(new ApplicationDbContext(options)));
```

শত শত জায়গায় এটা লিখলে একটা বদলে সব ভাঙবে।

### সমাধান

একবার তালিকা করে দাও: "কেউ `IBankService` চাইলে `BankService` দেবে।"

**ফাইল:** `HMS.Web/Startup.cs`

```csharp
services.AddTransient<IBankRepository, BankRepository>();
services.AddTransient<IBankUnitOfWork, BankUnitOfWork>();
services.AddTransient<IBankService, BankService>();
```

তারপর class শুধু constructor-এ বলে কী লাগবে:

**ফাইল:** `HMS.Services/BankService.cs`

```csharp
public class BankService : IBankService
{
    private readonly IBankUnitOfWork _unitOfWork;
    public BankService(IBankUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }
```

কেউ `IBankService` চাইলে container দেখে `BankService`-এর constructor-এ `IBankUnitOfWork` লাগে। সেটা বানাতে গিয়ে দেখে `ApplicationDbContext` লাগে। এভাবে নিচ থেকে ওপরে নিজেই বানিয়ে দেয়।

### তিনটা আয়ু

| নিবন্ধন | নতুন কপি কখন | HMS-এ কোথায় |
|---|---|---|
| `AddTransient` | যতবার চাও, ততবার নতুন | repository, unit of work, service, `ApplicationDbContext` |
| `AddScoped` | এক request-এ একটাই | RBAC service, `ICurrentUserService`, অল্প কিছু service যেমন `IStockOutService` |
| `AddSingleton` | পুরো app-এ একটাই | `IPatientMailer`, `RbacPolicyProvider` |

### HMS-এর বিশেষ ব্যাপার: model নিজে গিয়ে চেয়ে আনে

সাধারণ নিয়মে controller-এর constructor-এ service আসে। HMS-এ controller শুধু logger নেয়, আর model class নিজে container-এর কাছে চায়:

**ফাইল:** `HMS.Web/Models/BankModel.cs`

```csharp
public BankModel()
{
    _BankService = Startup.AutofacContainer.Resolve<IBankService>();
    _currentUserService = Startup.AutofacContainer.Resolve<ICurrentUserService>();
    _companyService = Startup.AutofacContainer.Resolve<ICompanyService>();
}
```

এই `Startup.AutofacContainer` বসে `Configure`-এর প্রথম লাইনে:

**ফাইল:** `HMS.Web/Startup.cs`

```csharp
public void Configure(IApplicationBuilder app, IWebHostEnvironment env)
{
    AutofacContainer = app.ApplicationServices.GetAutofacRoot();

```

একে বলে **service locator**। কেন এমন? Model binding যখন form থেকে `BankModel` বানায়, তখন খালি constructor লাগে, সেখানে service দেওয়ার সুযোগ নেই। তাই constructor নিজেই চেয়ে নেয়।

এর দুটো ফল মাথায় রাখতেই হবে:

**ফল ১: Scoped জিনিস Singleton-এর মতো আচরণ করে।** `AutofacContainer` হলো root container, কোনো request-এর নয়। এখান থেকে Scoped কিছু নিলে প্রথমবার বানানো কপিটাই app বন্ধ হওয়া পর্যন্ত থেকে যায়। তাই `CurrentUserService` constructor-এ user ধরে রাখে না, প্রতিবার পড়ে:

**ফাইল:** `HMS.Web/Services/CurrentUserService.cs`

```csharp
// Read from the current HttpContext on every access: this service is
// resolved from the root container (Startup.AutofacContainer) by the
// model classes, so a value captured in the constructor would stay
// frozen on the first user who logged in after app start.
public Guid UserId
{
    get
    {
        Guid.TryParse(_contextAccessor.HttpContext?.User?.FindFirstValue(ClaimTypes.NameIdentifier), out Guid value);
        return value;
    }
}
public string Name => _contextAccessor.HttpContext?.User?.Identity?.Name ?? "";
public bool IsAuthenticated => _contextAccessor.HttpContext?.User?.Identity?.IsAuthenticated ?? false;
```

Comment-টা বলছে: constructor-এ ধরে রাখলে app চালুর পরে প্রথম যে login করেছে, সবার জন্য সে-ই "বর্তমান user" হয়ে থাকত।

**ফল ২: DbContext Transient।** Scoped হলে root থেকে নেওয়া একটাই `DbContext` সবাই ভাগ করত, আর সেটা একসঙ্গে দুই কাজ পারে না। তাই:

**ফাইল:** `HMS.Web/Startup.cs`

```csharp
services.AddDbContext<ApplicationDbContext>(options =>
   options.UseSqlServer(Configuration.GetConnectionString("HMSConnStr"),
       b => b.MigrationsAssembly(typeof(ApplicationDbContext).Assembly.FullName)).EnableSensitiveDataLogging(false), ServiceLifetime.Transient, ServiceLifetime.Transient);
```

এর উল্টো পিঠ: এক request-এ দুটো service দুটো আলাদা `DbContext` পায়, মানে আলাদা connection, আলাদা transaction। একসঙ্গে সফল বা একসঙ্গে ব্যর্থ হওয়া দরকার হলে একই unit of work ব্যবহার করতে হবে ([অধ্যায় ২৫](#ch-uow))।

### নতুন code-এ কোনটা

- Controller: শুধু `ILogger`। Service ঢোকাবে না, model বানাও।
- Service: constructor injection।
- যা প্রতি পাতায় চলে (sidebar, tag helper, home page): `HttpContext.RequestServices` থেকে নাও, root থেকে নয়। `RoleHomeNav`-এর মাথার comment-এ কারণ লেখা।

**ফাঁদ:** নতুন service লিখে `Startup`-এ নিবন্ধন ভুলে গেলে চালানোর সময় error আসে: `The requested service '...' has not been registered`। Build-এ ধরা পড়ে না।

**নিজে করো:** `ICurrentUserService` কোন আয়ুতে নিবন্ধিত? `Startup.cs`-এ খুঁজে দেখো।

<a id="ch-middleware"></a>

## অধ্যায় ১৬: Middleware: request-এর পথে চেকপোস্ট

প্রতিটা request একটা সারি ধরে যায়। প্রত্যেকে তিনটার একটা করে: পরের জনের কাছে পাঠায় (`next`), কিছু করে তারপর পাঠায়, অথবা এখানেই থামিয়ে উত্তর দেয়।

**ফাইল:** `HMS.Web/Startup.cs`

```csharp
if (env.IsDevelopment())
{
    app.UseDeveloperExceptionPage();
}
else
{
    app.UseExceptionHandler("/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();

var dicomContentTypeProvider = new Microsoft.AspNetCore.StaticFiles.FileExtensionContentTypeProvider();
dicomContentTypeProvider.Mappings[".dcm"] = "application/dicom";
dicomContentTypeProvider.Mappings[".dicom"] = "application/dicom";
app.UseStaticFiles(new StaticFileOptions
{
    ContentTypeProvider = dicomContentTypeProvider
});
app.UseRouting();

app.UseAuthentication();
app.UseAuthorization();
// A patient login has no staff dashboard; "/" is their portal. This has to sit
// before the RBAC check, which would answer 403.
app.Use(async (context, next) =>
{
    var roles = context.User.FindAll(System.Security.Claims.ClaimTypes.Role).Select(c => c.Value).ToList();
    if (context.Request.Path == "/" && roles.Count == 1 && roles[0] == "Patient")
    {
        context.Response.Redirect("/PP/MyHealth");
        return;
    }
    await next();
});
app.UseHmsRbac();

app.UseEndpoints(endpoints =>
{
    endpoints.MapRazorPages();
    endpoints.MapControllerRoute(
        name: "areaRoute",
        pattern: "{area:exists}/{controller=Home}/{action=Index}/{id?}");
    endpoints.MapControllerRoute(
        name: "default",
        pattern: "{controller=Home}/{action=Index}/{id?}");
});
```

ক্রমটা গল্পের মতো:

| ধাপ | প্রশ্ন |
|---|---|
| `UseDeveloperExceptionPage` / `UseExceptionHandler` | ভেতরে কোথাও error হলে কী দেখাব? সবার আগে, তাই সবারটা ধরে |
| `UseHttpsRedirection` | HTTP এলে HTTPS-এ পাঠাও |
| `UseStaticFiles` | CSS, JS, ছবি হলে এখান থেকেই দিয়ে দাও, আর এগোতে হবে না |
| `UseRouting` | এই URL কোন action-এর? |
| `UseAuthentication` | তুমি কে? Cookie পড়ে `HttpContext.User` ভরে |
| `UseAuthorization` | `[Authorize]` মানা হচ্ছে? |
| নিজের লেখা অংশ | শুধু patient হলে "/" থেকে portal-এ পাঠাও |
| `UseHmsRbac` | এই পাতা খোলার permission আছে? |
| `UseEndpoints` | এবার action চালাও |

**ক্রম বদলালে ভাঙে।** `UseHmsRbac` যদি `UseAuthentication`-এর আগে থাকত, সে জানতই না user কে। "Patient হলে portal-এ পাঠাও" অংশটা RBAC-এর আগে, কারণ RBAC আগে এলে patient `/`-এ 403 পেত। Comment-এ সেটাই লেখা।

### নিজের middleware দেখতে কেমন

**ফাইল:** `HMS.Rbac/Middleware/RbacPermissionMiddleware.cs`

```csharp
public RbacPermissionMiddleware(RequestDelegate next, IOptions<RbacOptions> options)
{
    _next = next;
    _options = options.Value;
}

public async Task InvokeAsync(HttpContext context, IRbacUserContext userContext, IRbacPermissionService permissionService)
{
    if (!_options.CheckRoutePermission)
    {
        await _next(context);
        return;
    }

    var identity = context.User.Identity;
    if (identity == null || !identity.IsAuthenticated)
    {
        await _next(context);
        return;
    }

    var requestPath = context.Request.Path.Value ?? "/";

    if (RbacPermissionService.IsExempt(_options.ExemptPaths, requestPath))
    {
        await _next(context);
        return;
    }

    if (await userContext.IsAdministratorAsync())
    {
        await _next(context);
        return;
    }

    var roleIds = await userContext.GetUserRoleIdsAsync();
    var requestMethod = context.Request.Method;
    var userId = userContext.GetUserId();

    var hasPermission = await permissionService.HasPermissionAsync(roleIds, requestPath, requestMethod, userId);
    if (!hasPermission)
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        return;
    }

    await _next(context);
}
```

- Constructor-এ `RequestDelegate next`: পরের ধাপ। App চালুর সময় একবারই বানানো হয়।
- `InvokeAsync`: প্রতি request-এ চলে। এর parameter-এ service চাইলে সেই request-এর কপি আসে। Scoped service তাই constructor-এ নয়, এখানে নেওয়া হয়।
- `await _next(context); return;` মানে "আমার আপত্তি নেই, এগোও"।
- শেষে `_next` না ডেকে `StatusCode = 403` দিয়ে `return` মানে "এখানেই শেষ"। Controller পর্যন্ত request পৌঁছায়ই না। প্রতিটা প্রশ্নের মানে [অধ্যায় ৩২](#ch-rbacflow)-এ।

Middleware সারিতে ঢোকে extension method দিয়ে:

**ফাইল:** `HMS.Rbac/Extensions/RbacApplicationBuilderExtensions.cs`

```csharp
public static IApplicationBuilder UseHmsRbac(this IApplicationBuilder app)
{
    app.UseMiddleware<RbacOperationLogMiddleware>();
    app.UseMiddleware<RbacPermissionMiddleware>();
    return app;
}
```

**নিজে করো:** `/js/site.js` চাইলে কি RBAC middleware চলে? কেন?

<a id="ch-routing"></a>

## অধ্যায় ১৭: Routing, area, controller, action

### URL থেকে method

**ফাইল:** `HMS.Web/Startup.cs`

```csharp
app.UseEndpoints(endpoints =>
{
    endpoints.MapRazorPages();
    endpoints.MapControllerRoute(
        name: "areaRoute",
        pattern: "{area:exists}/{controller=Home}/{action=Index}/{id?}");
    endpoints.MapControllerRoute(
        name: "default",
        pattern: "{controller=Home}/{action=Index}/{id?}");
});
```

দুটো নিয়ম, ওপর থেকে মেলানো হয়:

- `{area:exists}/{controller=Home}/{action=Index}/{id?}`: প্রথম অংশটা যদি সত্যিই একটা area হয়।
- `{controller=Home}/{action=Index}/{id?}`: না হলে।

`=Index` মানে না লিখলে `Index` ধরো। `{id?}` মানে থাকতেও পারে, নাও পারে।

| URL | চলে |
|---|---|
| `/` | `HomeController.Index` |
| `/Bank` | `BankController.Index` |
| `/ACARE/Invoice/Details/3f25...` | `Areas/ACARE` → `InvoiceController.Details(id)` |

Area-র controller-এ `[Area("ACARE")]` **লিখতেই হবে**। ভুলে গেলে 404।

### Controller

**ফাইল:** `HMS.Web/Controllers/BankController.cs`

```csharp
[Authorize]
public class BankController : Controller
{
    private readonly ILogger<BankController> _logger;
    public BankController(ILogger<BankController> logger)
    {
        _logger = logger;
    }
    [Authorize(Permissions.Settings.BankConfiguration)]
    public async Task<IActionResult> Index(BankQuery model)
    {
        model.SortBy = "created";
        var BankResult = await new BankModel().GetAllBankAsync(model);
        var BanksAsIPagedList = new StaticPagedList<BankSetting>(BankResult.Items, model.Page, model.PageSize, BankResult.TotalItems);
        ViewData["PagedListData"] = BanksAsIPagedList;
        _logger.LogInformation("Bank Data List Found");
        return View(model);
    }
    [Authorize(Permissions.Settings.BankConfiguration)]
    public async Task<IActionResult> Add()
    {
        var model = await Task.Run(() => new BankModel());
        _logger.LogInformation("Bank Entry Initial");
        return View(model);
    }
```

- `[Authorize]`: login ছাড়া ঢোকা যাবে না।
- `Controller` থেকে জন্ম, তাই `View()`, `Json()`, `RedirectToAction()`, `TempData` পাওয়া যায়।
- `Task<IActionResult>`: নানা রকম উত্তর দেওয়া যাবে।
- একই নামে দুটো `Add`: একটা GET (form দেখাও), একটা `[HttpPost]` (form জমা নাও)।

### কী কী ফেরত দেওয়া যায়

| লেখো | Browser পায় |
|---|---|
| `View(model)` | পুরো পাতা |
| `PartialView("_LabRequest", model)` | পাতার একটা টুকরো, layout ছাড়া |
| `Json(obj)` | JSON, JavaScript-এর জন্য |
| `RedirectToAction("Index")` | 302, "ওখানে যাও" |
| `NotFound()` | 404 |
| `File(bytes, type)` | file download |

`Json(new { success = true, patientId = x })` লিখলে JavaScript-এ `res.success`, `res.patientId`। C#-এর `PatientId` JSON-এ ছোট হাতে শুরু হয়ে যায় (`patientId`), এটা ASP.NET Core-এর default।

### HMS-এর controller কেন এত ছোট

**ফাইল:** `HMS.Web/Areas/MNC/Controllers/WorkListController.cs`

```csharp
[CustomAuthorize]
[Area("MNC")]
public class WorkListController : Controller
{
    public async Task<IActionResult> Index(string view, string search, bool all)
    {
        var model = new WorkListModel();
        await model.LoadAsync(view, search, all);
        return View(model);
    }
}
```

নিয়ম তিনটা: controller constructor-এ বড়জোর logger নেয়, `new XxxModel()` বানায়, আর ফল দেখে ঠিক করে কোন পাতা। হিসাব, query, শর্ত এখানে থাকার কথা নয়। পুরোনো কিছু controller-এ ব্যতিক্রম দেখবে, নতুন code-এ সেটা নকল কোরো না। কারণ একই কাজ অন্য জায়গা থেকেও লাগতে পারে, আর controller test করা কষ্টের।

**ফাঁদ:** যে action কিছু বদলায় বা মোছে, সেটা `[HttpPost]` হওয়া উচিত। GET শুধু পড়ার জন্য।

<a id="ch-binding"></a>

## অধ্যায় ১৮: Form থেকে object: binding, validation, CSRF, PRG

### Model binding

Form-এর input-এর `name` আর class-এর property-র নাম মিললে মান আপনাআপনি বসে:

```html
<input name="BankName" value="Sonali Bank">
```

```csharp
public async Task<IActionResult> Add(BankModel BankModel)   // BankModel.BankName == "Sonali Bank"
```

তালিকার জন্য নামে index লাগে:

```html
<input name="BillingItems[0].Quantity" value="2">
<input name="BillingItems[1].Quantity" value="1">
```

এতে `List<BillingItem>` ভরে যায়। **Index-এ ফাঁক থাকলে (০, ২) ফাঁকের জায়গায় পড়া থেমে যায়: শুধু ০ আসে, ২ হারিয়ে যায়।** তাই JavaScript-এ row মুছলে নম্বর আবার সাজাতে হয় ([অধ্যায় ৩৮](#ch-rows))।

### Validation দুই জায়গায়

Entity বা model-এ নিয়ম লেখা:

```csharp
[Required(ErrorMessage = "Username is required.")]
[Display(Name = "Username")]
public string UserName { get; set; }
```

1. **Browser-এ:** `asp-for` tag helper এই নিয়ম HTML-এর `data-val-*` attribute-এ লিখে দেয়, `jquery.validate` সেটা পড়ে আটকায়।
2. **Server-এ:** `ModelState.IsValid`।

**ফাইল:** `HMS.Web/Controllers/BankController.cs`

```csharp
[HttpPost]
[ValidateAntiForgeryToken]
public async Task<IActionResult> Add(BankModel BankModel)
{
    if (ModelState.IsValid)
    {
        var resultId = await BankModel.AddBankAsync();
        _logger.LogInformation("Bank Entry: " + resultId.ToString());
        return RedirectToAction("Index");
    }
    return View();
}
```

Browser-এর পরীক্ষা শুধু সুবিধার জন্য। যে কেউ browser ছাড়াই request পাঠাতে পারে, তাই server-এর পরীক্ষাই আসল।

`[Remote]` মাঝামাঝি একটা জিনিস: লেখার সময়ই server-কে জিজ্ঞেস করে "এই নাম কি আছে?" `BankModel`-এ `[Remote("IsNameExists", "Bank", AdditionalFields = "InitialBankName")]`। `InitialBankName` লাগে edit-এর সময়, যাতে নিজের পুরোনো নামটাকেই "আছে" না বলে।

### CSRF token

অন্য একটা website যদি তোমার browser দিয়ে HMS-এ form জমা দেওয়ায়, cookie তো সঙ্গে যাবে। ঠেকানোর উপায়: form-এ একটা গোপন token, যেটা অন্য site জানে না।

- View-তে `@Html.AntiForgeryToken()`, অথবা `asp-action` দেওয়া form-এ আপনাআপনি।
- Controller-এ `[ValidateAntiForgeryToken]`।
- JavaScript দিয়ে পাঠালে token নিজে জুড়তে হয়: form-এর data হলে একটা field হিসেবে, JSON হলে header-এ ([অধ্যায় ৩৫](#ch-dom))।

Token না মিললে 400 Bad Request। AJAX POST-এ হঠাৎ 400 পেলে আগে এটাই দেখো।

### PRG: Post, Redirect, Get

Save-এর পরে `return View()` না দিয়ে `RedirectToAction("Index")`। না হলে user F5 চাপলে form আবার জমা পড়বে, দুটো bill হয়ে যাবে।

### এক request থেকে পরেরটায় বার্তা

| জিনিস | কতক্ষণ থাকে | ব্যবহার |
|---|---|---|
| `ViewData["X"]` / `ViewBag.X` | এই request | controller থেকে view |
| `TempData["X"]` | যতক্ষণ না পড়া হয়, একবার পড়লেই শেষ | redirect-এর পরে বার্তা |
| `HttpContext.Items["X"]` | এই request | একই হিসাব বারবার না করা |

**ফাইল:** `HMS.Web/Areas/MNC/Controllers/LabourRoomController.cs`

```csharp
private IActionResult Back(MaternityResult result)
{
    TempData[result.Succeeded ? "SuccessNotify" : "FailNotify"] = result.Message;
    return RedirectToAction(nameof(Index));
}
```

`TempData["SuccessNotify"]` বা `["ErrorNotify"]` বসালে `_Layout.cshtml` সেটা পড়ে toast দেখায়।

**ফাঁদ:** `_Layout.cshtml` চেনে `ErrorNotify`, `SuccessNotify`, `InfoNotify`। অন্য কোনো key (`FailNotify`, `Success`, `Error`) দিলে সেই পাতার নিজের view-তে দেখানোর code থাকতে হবে, না হলে বার্তা হারিয়ে যাবে।

---

# ভাগ ৪: Database আর Entity Framework Core

<a id="ch-efbasic"></a>

## অধ্যায় ১৯: DbContext, entity, table

### Entity Framework কী করে

তুমি C# object নিয়ে কাজ করো, EF সেটাকে SQL-এ বদলায়। এক class = এক table, এক property = এক column, এক object = এক row।

```text
class BankSetting            →  table  acc_bank_settings
property BankName (string)   →  column BankName nvarchar(max)
property CompanyId (Guid?)   →  column CompanyId uniqueidentifier NULL
new BankSetting { ... }      →  একটা row
```

### ApplicationDbContext

**ফাইল:** `HMS.Repository/ApplicationDbContext.cs`

```csharp
protected override void OnModelCreating(ModelBuilder builder)
{
    base.OnModelCreating(builder);
    builder.ApplyConfigurationsFromAssembly(Assembly.GetExecutingAssembly());

    builder.Entity<ApplicationUser>().ToTable("rbac_users");
    builder.Entity<ApplicationRole>().ToTable("rbac_roles");
    builder.Entity<ApplicationUserRole>().ToTable("rbac_user_roles");
    builder.Entity<IdentityUserClaim<Guid>>().ToTable("rbac_user_claims");
    builder.Entity<IdentityUserLogin<Guid>>().ToTable("rbac_user_logins");
    builder.Entity<IdentityUserToken<Guid>>().ToTable("rbac_user_tokens");
    builder.Entity<IdentityRoleClaim<Guid>>().ToTable("rbac_role_claims");
```

এর দায়িত্ব তিনটা:

1. **`DbSet<T>`**: কোন কোন table আছে। HMS-এ পাঁচশোর মতো।
2. **`OnModelCreating`**: table-এর নাম, সম্পর্ক, index।
3. **Change tracking**: কোন object বদলেছে মনে রাখা ([অধ্যায় ২২](#ch-tracking))।

`base.OnModelCreating(builder)` আগে ডাকা জরুরি, কারণ login-এর table-গুলো Identity নিজে সাজায়। তারপর HMS সেগুলোর নাম বদলে `rbac_users`, `rbac_roles` করেছে।

### Table-এর নামে module

`builder.Entity<Appointment>().ToTable("acare_appointments")`। নামের শুরু দেখেই বোঝা যায় কার: `acare_`, `pams_`, `lis_`, `hrm_`, `phar_`, `rbac_`। Database খুলে module ধরে খোঁজা সহজ।

### সম্পর্ক (relationship)

**ফাইল:** `HMS.Entities/Areas/ACARE/Appointment.cs`

```csharp
public Guid? DoctorId { get; set; }
public Doctor Doctor { get; set; }
[Display(Name = "Patient ID")]
public Guid? PatientId { get; set; }
public Patient Patient { get; set; }
public Guid? MedicalServiceId { get; set; }
public MedicalService MedicalService { get; set; }
```

দুটো property-র জোড়া:

- `DoctorId` হলো **foreign key**, table-এর আসল column।
- `Doctor` হলো **navigation property**, কোনো column নয়। `Include(a => a.Doctor)` বললে EF ভরে দেয়, না বললে `null`।

**ফাঁদ:** `visit.Doctor.FullName`-এ `NullReferenceException` মানে প্রায় সবসময় `Include` ভুলে গেছ। Id আছে, কিন্তু object আনা হয়নি।

এক-থেকে-অনেক হলে উল্টো পাশে collection থাকে: একটা `Invoice`-এর `IList<BillingItem> BillingCollections`।

### [NotMapped]

**ফাইল:** `HMS.Entities/Areas/ACARE/Appointment.cs`

```csharp
[NotMapped]
public string AppointmentTime
{
    get
    {
        if (AppointmentStartTime == null || AppointmentEndTime == null)
            return string.Empty;

        var startTime = DateTime.Today.Add(AppointmentStartTime.Value);
        var endTime = DateTime.Today.Add(AppointmentEndTime.Value);
        return $"{startTime.ToString("h:mm tt")} - {endTime.ToString("h:mm tt")}";
    }
}
```

`[NotMapped]` মানে table-এ column নেই, শুধু C#-এ হিসাব করা মান। এটা দিয়ে `Where` লেখা যাবে না, কারণ SQL এটা চেনে না।

যে class-এর কোনো table-ই নেই (query, DTO, print-এর data), সেগুলো `NotMapped` নামের folder-এ থাকে। যেমন `HMS.Entities/Areas/ACARE/NotMapped/`।

<a id="ch-fluent"></a>

## অধ্যায় ২০: Fluent configuration আর index

Attribute দিয়ে সব বলা যায় না। বাকিটা configuration class-এ:

**ফাইল:** `HMS.Repository/Configurations/BillingItemConfiguration.cs`

```csharp
public class BillingItemConfiguration : IEntityTypeConfiguration<BillingItem>
{
    public void Configure(EntityTypeBuilder<BillingItem> builder)
    {
        // The entity's [Required] data annotation on MedicalServiceId (a Guid?)
        // forces EF to mark the column non-nullable, so the materializer reads it
        // without a null-check and throws SqlNullValueException on lines that have
        // no MedicalService (e.g. ER doctor-fee and free-text manual lines written
        // by the Emergency invoice flow). Override the annotation here so EF treats
        // the column as optional. The attribute stays on the entity for MVC validation.
        builder.Property(x => x.MedicalServiceId).IsRequired(false);

        builder.HasOne(x => x.MedicalService)
            .WithMany()
            .HasForeignKey(x => x.MedicalServiceId)
            .OnDelete(DeleteBehavior.Restrict)
            .IsRequired(false);
```

- `IEntityTypeConfiguration<T>` মানা class হলে `ApplyConfigurationsFromAssembly` নিজেই খুঁজে নেয়।
- `HasOne(...).WithMany().HasForeignKey(...)`: এক service অনেক billing line-এ থাকতে পারে।
- `OnDelete(DeleteBehavior.Restrict)`: service মুছতে গেলে, তার নামে bill থাকলে database আটকাবে। HMS-এ প্রায় সব জায়গায় এটা, কারণ চিকিৎসা আর টাকার তথ্য শিকল ধরে মুছে যাওয়া চলবে না।

**Comment-টা একটা আসল bug-এর গল্প।** `[Required]` attribute দুই কাজ করে: form-এ বাধ্যতামূলক, আর database-এ `NOT NULL`। কিন্তু কিছু line-এ service নেই (হাতে লেখা charge)। EF ভাবল null হবে না, পরীক্ষা ছাড়া পড়ল, আর crash। সমাধান: form-এর নিয়ম থাকুক, database-এর নিয়ম `IsRequired(false)` দিয়ে উল্টে দাও। **Fluent configuration attribute-এর ওপরে জেতে।**

### Index: খোঁজা দ্রুত করা, আর ভুল ঠেকানো

**ফাইল:** `HMS.Repository/ApplicationDbContext.cs`

```csharp
// ACARE (Ambulatory Care) — module-prefixed table names
builder.Entity<Appointment>().ToTable("acare_appointments");
// One serial per doctor per day. A cancelled (4) visit gives its serial back.
builder.Entity<Appointment>()
    .HasIndex(a => new { a.AppointmentDate, a.DoctorId, a.SerialNo })
    .IsUnique()
    .HasFilter("[SerialNo] IS NOT NULL AND [DoctorId] IS NOT NULL AND [IsDeleted] = 0 AND [Status] <> 4")
    .HasDatabaseName("UX_acare_appointments_day_doctor_serial");
```

এটা **filtered unique index**। বাংলায়: "একই দিনে, একই doctor-এর, একই serial দুবার হতে পারবে না। তবে এই নিয়ম শুধু সেই row-এ, যেখানে serial আছে, মোছা হয়নি, আর বাতিল নয়।"

`HasFilter` না দিলে কী হতো? বাতিল হওয়া visit তার serial আটকে রাখত, নতুন কেউ সেটা পেত না।

C#-এ যত পরীক্ষাই থাক, একই মুহূর্তে দুজন এলে ফাঁক থাকে। Database-এর unique index শেষ পাহারাদার, তাকে ফাঁকি দেওয়া যায় না।

MNC-তে একই কৌশল: `builder.HasIndex(d => d.PatientAdmissionId).IsUnique().HasFilter("[IsDeleted] = 0")`, মানে এক ভর্তিতে একটাই delivery record।

<a id="ch-migrations"></a>

## অধ্যায় ২১: Migration: table বদলানোর ইতিহাস

Entity-তে property যোগ করলেই table বদলায় না। Migration হলো "এই বদলটা করো" লেখা একটা file।

**ফাইল:** `HMS.Repository/Migrations/20261228125757_AddAppointmentHistory.cs`

```csharp
public partial class AddAppointmentHistory : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "acare_appointment_histories",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                AppointmentId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                OldDate = table.Column<DateTime>(type: "datetime2", nullable: true),
// ...
            constraints: table =>
            {
                table.PrimaryKey("PK_acare_appointment_histories", x => x.Id);
            });

        migrationBuilder.CreateIndex(
            name: "IX_acare_appointment_histories_AppointmentId",
            table: "acare_appointment_histories",
            column: "AppointmentId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "acare_appointment_histories");
    }
```

- `Up`: সামনে যাওয়া। Table বানাও, index বানাও।
- `Down`: ফিরে আসা।
- নামের সামনের সংখ্যা সময়। এই ক্রমেই চলে।
- `ApplicationDbContextModelSnapshot.cs` হলো "এখন পর্যন্ত পুরো database দেখতে কেমন"। নতুন migration বানানোর সময় EF এটার সঙ্গে মিলিয়ে তফাতটা লেখে।

### বানানোর নিয়ম

```bash
dotnet ef migrations add AddAppointmentHistory --project HMS.Repository --startup-project HMS.Web
```

- `--project`: migration কোথায় থাকবে।
- `--startup-project`: connection string কোথা থেকে পড়বে।

App চালু হলে `MigrateAsync` বাকিগুলো চালিয়ে দেয়। Database মনে রাখে কোনটা চলেছে, `__EFMigrationsHistory` table-এ।

### চারটা নিয়ম

1. **হাতে migration লিখো না।** Snapshot-এর সঙ্গে অমিল হয়ে পরের migration-এ আজব জিনিস আসবে।
2. **পুরোনো table-এ নতুন column nullable রাখো।** আগের row-গুলোতে কী বসবে? `NOT NULL` হলে হয় ব্যর্থ, নয়তো মিথ্যা `0` বা `0001-01-01`।
3. **বানানোর পরে file খুলে পড়ো।** `DropColumn` বা `DropTable` দেখলে থামো। নাম বদলালে EF অনেক সময় "মুছে নতুন বানাও" লেখে, data চলে যায়।
4. **Migration-এ data ঢোকাবে না।** Data-র জন্য Seed Center ([অধ্যায় ৪৭](#ch-seed))।

<a id="ch-tracking"></a>

## অধ্যায় ২২: Change tracking, SaveChanges, soft delete

### EF মনে রাখে

`DbContext` থেকে object আনলে EF তার একটা ছবি রেখে দেয়। `SaveChangesAsync`-এর সময় ছবির সঙ্গে মিলিয়ে দেখে কী বদলেছে, শুধু সেটুকুর `UPDATE` পাঠায়।

| State | মানে | SaveChanges-এ |
|---|---|---|
| `Added` | নতুন | `INSERT` |
| `Modified` | বদলেছে | `UPDATE` |
| `Deleted` | মুছতে হবে | `DELETE` |
| `Unchanged` | যেমন ছিল | কিছু না |
| `Detached` | EF চেনে না | কিছু না |

```csharp
var visit = await _db.Appointments.FirstOrDefaultAsync(a => a.Id == id);  // tracked
visit.Status = EnumAppointmentStatus.Confirmed;                           // EF জানল
await _db.SaveChangesAsync();                                            // UPDATE ... SET Status = 1
```

`Update()` ডাকতেই হলো না।

### AsNoTracking

শুধু দেখানোর জন্য আনলে ছবি রাখার খরচ অপচয়। `AsNoTracking()` দিলে EF মনে রাখে না, দ্রুত হয়। কিন্তু তখন object বদলে save করলে কিছুই হবে না, যতক্ষণ না `Update(entity)` বলে জানাও।

HMS-এর `Repository`-র বেশির ভাগ পড়ার method `AsNoTracking` (সব নয়, যেমন `GetSingleItemAsync` track করে)। তাই ধরনটা এমন: আনো, বদলাও, `UpdateAsync` ডাকো, `CompleteAsync` ডাকো।

### UpdateAsync-এর ভেতরের চালাকি

**ফাইল:** `HMS.Repository/Core/Repository.cs`

```csharp
public virtual async Task UpdateAsync(TEntity entity)
{
    // If a different instance with the same Id is already being tracked
    // in this DbContext (common in seed flows that Add then Update in
    // the same request), Set<T>.Update would throw. Copy scalar values
    // onto the tracked instance instead.
    var tracked = this.dbContext.ChangeTracker
        .Entries<TEntity>()
        .FirstOrDefault(e => e.Entity.Id == entity.Id);

    if (tracked != null && !ReferenceEquals(tracked.Entity, entity))
    {
        tracked.CurrentValues.SetValues(entity);
    }
    else
    {
        this.dbContext.Set<TEntity>().Update(entity);
    }
}
```

একই Id-র দুটো object একসঙ্গে track করা যায় না, EF exception দেয়। তাই আগে দেখে: "এই Id আগে থেকেই ধরা আছে? থাকলে নতুন মানগুলো সেটার ওপর বসাও। না থাকলে `Update`।"

`Update(entity)` সব column-কে `Modified` ধরে। তাই form থেকে আসা আধা-ভরা object সরাসরি `Update` করলে বাকি column ফাঁকা হয়ে যাবে। এজন্যই `BankService.UpdateAsync` আগে database থেকে আনে, তারপর শুধু যেগুলো বদলানো যায় সেগুলো কপি করে।

### Soft delete

**ফাইল:** `HMS.Repository/Core/Repository.cs`

```csharp
public virtual async Task DeleteAsync(Guid id)
{
    var entity = await GetByIdAsync(id);
    await this.DeleteAsync(entity);
}

public virtual async Task DeleteAsync(TEntity entity)
{
    entity.IsDeleted = true;
    await this.UpdateAsync(entity);

}

public virtual async Task DeleteFromDBAsync(Guid id)
{
    var entity = await this.dbContext.Set<TEntity>().FirstOrDefaultAsync(x => x.Id == id);
    await Task.Run(() =>
    {
        this.dbContext.Set<TEntity>().Remove(entity);
    });
}
```

`DeleteAsync` আসলে মোছে না, `IsDeleted = true` করে। হাসপাতালের তথ্য হারানো চলে না, আর হিসাবের সূত্র থাকতে হয়। সত্যিই মুছতে `DeleteFromDBAsync`, যেটা মূলত বাড়তি line বা জোড়ার row সরাতে লাগে।

**ফাঁদ:** নিজে query লিখলে `!x.IsDeleted` শর্ত ভুলবে না। `GetAllAsync` নিজে থেকে দেয়, কিন্তু `IsExistsAsync(predicate)` আর `GetByIdAsync` দেয় না। তাই এভাবে লেখা:

**ফাইল:** `HMS.Services/BankService.cs`

```csharp
public async Task<bool> IsNameExistsAsync(string name, string initialName)
{
    var result = await _unitOfWork.BankRepository.IsExistsAsync(x => x.BankName.ToLower() == name.ToLower() && !x.IsDeleted);
    return result ? (!string.IsNullOrEmpty(initialName) && name.ToLower() == initialName.ToLower() ? false : true) : false;
}
```

### ActiveInactive আর Delete আলাদা

`IsActive = false` মানে "আপাতত ব্যবহার বন্ধ, কিন্তু আছে"। পুরোনো bill-এ নাম দেখাবে, নতুন bill-এর dropdown-এ আসবে না। `IsDeleted = true` মানে "নেই ধরে নাও"।

<a id="ch-concurrency"></a>

## অধ্যায় ২৩: একসঙ্গে দুজন: transaction, lock, atomic update

হাসপাতালে একই মুহূর্তে কয়েকজন cashier কাজ করে। এই অধ্যায় সেই ভিড় সামলানোর।

### Transaction: সব হবে, নয়তো কিছুই না

```csharp
await using var tx = await _unitOfWork.BeginTransaction();
await DecreaseStock();      // ১
await SaveSale();           // ২
await tx.CommitAsync();     // দুটোই পাকা
```

২ নম্বরে exception হলে `CommitAsync` পর্যন্ত পৌঁছায় না, `using` শেষে সব rollback। Stock কমল কিন্তু বিক্রি নেই, এমন হবে না।

একটা মাত্র `SaveChangesAsync()` নিজেই একটা transaction। আলাদা transaction লাগে যখন কয়েকবার save করতে হয়।

**শর্ত:** সব কাজ একই `DbContext`-এ হতে হবে। দুটো আলাদা service দুটো আলাদা context নিয়ে কাজ করলে transaction ভাগ হয় না।

### সমস্যা: পড়ো, হিসাব করো, লেখো

Stock আছে ১০। দুজন একসঙ্গে ৮টা করে নিতে চায়:

```text
A পড়ল: ১০          B পড়ল: ১০
A ভাবল: ১০ ≥ ৮ ঠিক   B ভাবল: ১০ ≥ ৮ ঠিক
A লিখল: ২           B লিখল: ২      ← ১৬টা বেরিয়ে গেল, stock বলছে ২
```

একে বলে **race condition**।

### সমাধান ১: একটাই SQL-এ পরীক্ষা আর কাজ

**ফাইল:** `HMS.Repository/ItemStockRepository.cs`

```csharp
public async Task<int> DecreaseQuantityAsync(Expression<Func<ItemStock, bool>> matchPredicate, double qty)
    => await _dbContext.ItemStock.Where(x => !x.IsDeleted).Where(matchPredicate)
        .Where(x => (x.QuantityStock ?? 0) >= qty)
        .ExecuteUpdateAsync(s => s.SetProperty(x => x.QuantityStock, x => (x.QuantityStock ?? 0) - qty));
```

```sql
UPDATE scm_item_stocks SET QuantityStock = QuantityStock - 8
WHERE ... AND QuantityStock >= 8
```

`ExecuteUpdateAsync` object না এনে সরাসরি `UPDATE` চালায়, আর কতগুলো row বদলাল সেটা ফেরত দেয়। শূন্য মানে কোনো row শর্তে মেলেনি: হয় stock যথেষ্ট নয়, নয় এই batch-ই নেই। পরীক্ষা আর কমানো একই statement-এ, মাঝখানে কেউ ঢুকতে পারে না। [অধ্যায় ৪৪](#ch-stock)-এ এর পুরো ব্যবহার।

### সমাধান ২: লাইনে দাঁড় করানো (lock)

Serial দেওয়ার হিসাবটা এক লাইনের SQL-এ হয় না। তাই একই doctor আর একই দিনের জন্য একজন করে:

**ফাইল:** `HMS.Services/Areas/ACARE/AppointmentSerialService.cs`

```csharp
        // Two cashiers paying for the same doctor and day wait for each other here, so they
        // cannot be given the same serial. The unique index is the second line of defence.
        private async Task<IDbContextTransaction> LockDayAsync(Guid? doctorId, DateTime? date)
        {
            if (!_db.Database.IsRelational() || !doctorId.HasValue || !date.HasValue) return null;

            var tx = await _db.Database.BeginTransactionAsync();
            var key = $"appointment-serial:{doctorId:N}:{date:yyyyMMdd}";
            await _db.Database.ExecuteSqlInterpolatedAsync($@"
DECLARE @result int;
EXEC @result = sp_getapplock @Resource = {key}, @LockMode = 'Exclusive', @LockOwner = 'Transaction', @LockTimeout = 15000;
IF @result < 0 THROW 50001, 'The appointment desk is busy. Please try again.', 1;");
            return tx;
        }
```

- `sp_getapplock` হলো SQL Server-এর নামওয়ালা তালা। নামটা `appointment-serial:<doctor>:<date>`।
- `Exclusive`: একজনই নিতে পারবে।
- `LockOwner = Transaction`: transaction শেষ হলেই তালা খুলবে, ভুলে আটকে থাকবে না।
- `LockTimeout = 15000`: ১৫ সেকেন্ডে না পেলে ভদ্র বার্তা।
- অন্য doctor বা অন্য দিনের কাজ আটকায় না, কারণ নাম আলাদা।

`ExecuteSqlInterpolatedAsync($"... {key} ...")` দেখতে string জোড়ার মতো হলেও `{key}` parameter হয়ে যায়, তাই SQL injection হয় না। `ExecuteSqlRawAsync`-এর ভেতরে user-এর লেখা কখনো জুড়বে না।

### সমাধান ৩: unique index

তালা ভুলে গেলেও [অধ্যায় ২০](#ch-fluent)-এর filtered unique index দ্বিতীয় serial ঢুকতে দেবে না।

### সমাধান ৪: insert-এর দৌড়

নতুন বছরের প্রথম নম্বর দুজন একসঙ্গে চাইলে দুজনেই দেখবে row নেই, দুজনেই insert করতে যাবে:

**ফাইল:** `HMS.Repository/DocumentSequenceRepository.cs`

```csharp
private async Task<bool> TryCreateFirstRowAsync(int formCode, int year)
{
    var row = new DocumentSequence { FormCode = formCode, Year = year, LastNumber = 1 };
    _dbContext.DocumentSequences.Add(row);
    try
    {
        await _dbContext.SaveChangesAsync();
        return true;
    }
    catch (DbUpdateException)
    {
        // Lost the insert race. Detach so the failed row is not retried on the next
        // SaveChanges anywhere else in this context's lifetime.
        _dbContext.Entry(row).State = EntityState.Detached;
        return false;
    }
}
```

একজনের insert সফল, অন্যজন unique index-এ আটকে `DbUpdateException` পায়। সে `false` ফেরত দেয়, আর যে ডেকেছে সে আবার চেষ্টা করে, এবার আগের জনের row-তে।

`EntityState.Detached` লাইনটা বাদ দিলে চলবে না। ব্যর্থ row-টা না ছাড়লে `DbContext` সেটাকে `Added` ধরে রাখে, আর পরের `SaveChanges` আবার সেই insert চালিয়ে আবার আটকায়।

**মনে রাখো:** "আগে দেখো আছে কি না, তারপর লেখো" ধরনের যেকোনো code-এ ভাবো, মাঝখানে আরেকজন ঢুকলে কী হবে?

---

# ভাগ ৫: HMS-এর স্তরগুলো

<a id="ch-repo"></a>

## অধ্যায় ২৪: Repository: database-এর সঙ্গে কথা বলে

সাধারণ কাজগুলো একবারই লেখা, `Repository<TEntity>`-তে। তালিকা আনার method-টা পড়ো:

**ফাইল:** `HMS.Repository/Core/Repository.cs`

```csharp
public virtual async Task<QueryResult<TEntity>> GetAllAsync(
    Expression<Func<TEntity, bool>> predicate,
    IQueryObject queryObj = null,
    Dictionary<string, Expression<Func<TEntity, object>>> columnsMap = null,
    params Expression<Func<TEntity, object>>[] properties)
{
    var query = this.dbContext.Set<TEntity>().Where(x => !x.IsDeleted).AsQueryable();
    var result = new QueryResult<TEntity>();
    query = query.Where(predicate);
    result.TotalItems = await query.CountAsync();
    query = query.ApplyOrdering(queryObj, columnsMap);
    query = query.ApplyPaging(queryObj);
    if (properties.Any())
        query = properties.Aggregate(query, (current, property) => current.Include(property));
    result.Items = await query.AsNoTracking().ToListAsync();
    return result;
}
```

1. মোছা-নয় এমন row থেকে শুরু।
2. তোমার শর্ত যোগ।
3. **Paging-এর আগে** মোট গোনা। এটা না করলে pager জানত না কয় পাতা।
4. সাজানো, তারপর paging।
5. `properties.Aggregate(...)`: প্রতিটা navigation-এর জন্য একটা করে `Include`। `Aggregate` মানে প্রথম মান নিয়ে শুরু করে তালিকার প্রতিটা দিয়ে সেটাকে বাড়াতে থাকা।
6. চালাও।

`params Expression<...>[] properties` থাকায় ডাকার সময় যতগুলো খুশি দেওয়া যায়:

```csharp
GetAllAsync(x => x.IsActive, query, columnsMap, x => x.Institution, x => x.Specialization)
```

### নিজের query লাগলে

সাধারণটায় না হলে সন্তান class-এ নতুন method:

**ফাইল:** `HMS.Repository/BankRepository.cs`

```csharp
public async Task<IList<BankSetting>> GetAllBankListAsync()
{
    return await _dbContext.BankSettings.AsQueryable().Where(x => !x.IsDeleted && x.IsActive).ToListAsync();
}
```

নিয়ম: LINQ-to-database query repository-তে থাকবে। Service-এ থাকবে সিদ্ধান্ত। তবে বাস্তবে HMS-এর কিছু service (যেমন `AppointmentSerialService`) সরাসরি `ApplicationDbContext` ব্যবহার করে, যেখানে lock, reload আর save এক জায়গায় রাখা দরকার ছিল।

### ApplyOrdering আর columnsMap

**ফাইল:** `HMS.Repository/Extensions/IQueryableExtensions.cs`

```csharp
public static IQueryable<TEntity> ApplyOrdering<TEntity>(this IQueryable<TEntity> query, IQueryObject queryObj, Dictionary<string, Expression<Func<TEntity, object>>> columnsMap)
{
    if (queryObj == null || columnsMap == null)
        return query;

    if (String.IsNullOrWhiteSpace(queryObj.SortBy) || !columnsMap.ContainsKey(queryObj.SortBy))
        return query;

    if (queryObj.IsSortAscending)
        return query.OrderBy(columnsMap[queryObj.SortBy]);
    else
        return query.OrderByDescending(columnsMap[queryObj.SortBy]);
}
```

Browser থেকে আসে `SortBy=name`, একটা লেখা। সেটা সরাসরি SQL-এ বসানো বিপজ্জনক। তাই একটা অভিধান: "name" মানে `v => v.BankName`। অভিধানে না থাকলে সাজানোই হয় না।

**ফাঁদ:** `SortBy` অভিধানে না থাকলে চুপচাপ সাজানো বাদ যায়, error দেয় না। `BankController` পাঠায় `"created"`, কিন্তু `BankService`-এর অভিধানে আছে শুধু `"name"`। তাই Bank list কোনো নির্দিষ্ট ক্রমে আসে না। `OrderBy` ছাড়া `Skip/Take` করলে পাতা বদলালে একই row দুবার আসতে পারে। নতুন list বানালে অভিধানে `["created"] = v => v.Created` দিতে ভুলো না।

<a id="ch-uow"></a>

## অধ্যায় ২৫: Unit of Work: একসঙ্গে save

**ফাইল:** `HMS.Repository/Core/UnitOfWork.cs`

```csharp
public class UnitOfWork : IUnitOfWork
{
    protected readonly ApplicationDbContext _dbContext;

    public UnitOfWork(ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<bool> CompleteAsync()
    {

        return await _dbContext.SaveChangesAsync() > 0;
    }
    public virtual async Task<IDbContextTransaction> BeginTransaction()
    {
        return await _dbContext.Database.BeginTransactionAsync();
    }
}
```

Repository-র `AddAsync` শুধু `DbContext`-কে জানায়, database-এ কিছু যায় না। `CompleteAsync()` ডাকলে জমা হওয়া সব বদল একসঙ্গে যায়। বাজারের ঝুড়ির মতো: জিনিস তোলা আলাদা, দাম দেওয়া একবার।

`> 0` মানে অন্তত একটা row বদলালে `true`। কিছুই না বদলালে `false`, সেটা error নয়।

### প্রতিটা module-এর নিজের unit of work

**ফাইল:** `HMS.Repository/BankUnitOfWork.cs`

```csharp
public class BankUnitOfWork : UnitOfWork, IBankUnitOfWork
{
    private ApplicationDbContext _context;
    public BankUnitOfWork(ApplicationDbContext context) : base(context)
    {
        this._context = context;
    }
    public IBankRepository BankRepository
    {
        get
        {
            return new BankRepository(_context);
        }
    }

}
```

`BankRepository` চাইলে প্রতিবার `new BankRepository(_context)`। খেয়াল করো, **একই `_context`**। এটাই আসল কথা।

`ApplicationDbContext` Transient, তাই repository-গুলো আলাদা করে container থেকে নিলে প্রত্যেকে আলাদা context পেত। তখন একটায় `AddAsync` করে আরেকটার `CompleteAsync` ডাকলে কিছুই save হতো না। Unit of work নিজে সবাইকে একই context দিয়ে বানায় বলে এক `CompleteAsync`-এ সব যায়।

একসঙ্গে কয়েকটা table-এ লিখতে হলে তাদের repository একই unit of work-এ রাখো।

### সব স্তর একসঙ্গে

```text
IBankRepository   ← BankRepository   : Repository<BankSetting>
IBankUnitOfWork   ← BankUnitOfWork   : UnitOfWork
IBankService      ← BankService
```

`Startup.ConfigureServices`-এ unit of work আর service নিবন্ধন করতেই হয়। Repository-টা `BankUnitOfWork` নিজেই `new` করে, তাই ওটার নিবন্ধন লাগে শুধু কেউ সরাসরি `IBankRepository` চাইলে। HMS-এ তিনটাই লেখা থাকে।

<a id="ch-service"></a>

## অধ্যায় ২৬: Service আর Model: নিয়ম কোথায় থাকে

| প্রশ্ন | জায়গা |
|---|---|
| কোন পাতা দেখাব? | Controller |
| এই পাতায় কী কী data লাগবে? কে login করেছে? | Model (`HMS.Web/.../Models`) |
| কাজটা করা কি ঠিক? কী কী বদলাবে? | Service |
| Row কীভাবে আনব? | Repository |

### Service

**ফাইল:** `HMS.Services/BankService.cs`

```csharp
public virtual async Task<Guid> UpdateAsync(BankSetting entity)
{
    var BankEntry = await _unitOfWork.BankRepository.GetByIdAsync(entity.Id, false);
    if (BankEntry != null)
    {
        BankEntry.BankName = entity.BankName;
        BankEntry.BranchName = entity.BranchName;
        BankEntry.BranchCode = entity.BranchCode;
        BankEntry.Address = entity.Address;
        BankEntry.AccName = entity.AccName;
        BankEntry.AccNo = entity.AccNo;
        BankEntry.SwiftCode = entity.SwiftCode;
        BankEntry.Url = entity.Url;
        BankEntry.LastModified = entity.LastModified;
        BankEntry.LastModifiedBy = entity.LastModifiedBy;

        await _unitOfWork.BankRepository.UpdateAsync(BankEntry);
        await _unitOfWork.CompleteAsync();
    }
    return entity.Id;
}
```

`UpdateAsync`-এর ধরন মুখস্থ রাখো: **আনো → বদলানো যায় এমনগুলো কপি করো → Update → Complete**। `CreatedBy` কপি হয়নি, কারণ কে বানিয়েছে সেটা edit-এ বদলানোর কথা নয়।

### নিয়মওয়ালা service

Appointment বদলানোর service-এ আসল সিদ্ধান্তগুলো দেখো:

**ফাইল:** `HMS.Services/Areas/ACARE/DoctorAppointmentService.cs`

```csharp
var moved = before.DoctorId != entity.DoctorId
    || before.AppointmentDate?.Date != entity.AppointmentDate?.Date
    || before.AppointmentStartTime != entity.AppointmentStartTime
    || before.MedicalServiceId != entity.MedicalServiceId;

if (newStatus == EnumAppointmentStatus.Cancelled && before.Status != EnumAppointmentStatus.Cancelled)
    RequireReason(reason, "cancelling");
else if (moved && newStatus != EnumAppointmentStatus.Cancelled)
    RequireReason(reason, "rescheduling");

if (moved && newStatus != EnumAppointmentStatus.Cancelled)
{
    if (before.Status == EnumAppointmentStatus.Completed)
        throw new InvalidOperationException("A completed appointment cannot be moved.");

    if (wasActive)
        await _serials.MoveConfirmedAsync(entity);
    else
        await _serials.PrepareRequestAsync(entity);
}
```

পড়ো বাংলায়: doctor, তারিখ, সময় বা service বদলেছে? বাতিল হলে কারণ দাও। সরানো হলেও কারণ দাও। শেষ হয়ে যাওয়া visit সরানো যাবে না।

এই নিয়ম controller-এ থাকলে, অন্য পাতা থেকে appointment বদলালে ফাঁক গলে যেত। Service-এ থাকায় যে-ই ডাকুক, নিয়ম মানতে হবে।

### Model

HMS-এ "model" মানে শুধু data-র class নয়, পাতার মাথা:

- Service জোগাড় করে।
- Controller-এর জন্য `LoadAsync`, `AddBankAsync` এমন method রাখে।
- `Created`, `CompanyId`, বর্তমান user এগুলো বসায়।
- View-র যা লাগে property হিসেবে রাখে।

পুরোনো model entity থেকে জন্ম নেয় (`BankModel : BankSetting`), তাই একই object form-ও, save করার জিনিসও। নতুন model (`WorkListModel`, `MotherRecordModel`) কারও সন্তান নয়, ভেতরে entity রাখে। নতুন ধরনটা পরিষ্কার, কারণ form থেকে entity-র যেকোনো property বসে যাওয়ার ভয় কম।

<a id="ch-bank"></a>

## অধ্যায় ২৭: Bank module: এক মাথা থেকে আরেক মাথা

এবার সব এক করো। Bank HMS-এর সবচেয়ে সরল পুরো module। File-গুলো পাশে খুলে হাঁটো।

```text
HMS.Entities/BankSetting.cs                       table
HMS.Entities/NotMapped/BankQuery.cs               search-এর শর্ত
HMS.Repository/Contracts/IBankRepository.cs       চুক্তি
HMS.Repository/BankRepository.cs                  query
HMS.Repository/BankUnitOfWork.cs                  save
HMS.Services/Contracts/IBankService.cs            চুক্তি
HMS.Services/BankService.cs                       নিয়ম
HMS.Web/Models/BankModel.cs                       পাতার মাথা
HMS.Web/Controllers/BankController.cs             URL
HMS.Web/Views/Bank/Index.cshtml, Add.cshtml ...   HTML
HMS.Web/Startup.cs                                নিবন্ধন
```

### যাত্রা ১: list দেখা, `GET /Bank/Index?SName=sonali&Page=2`

**১. Binding।** `Index(BankQuery model)`-এ `SName = "sonali"`, `Page = 2` বসে। `PageSize` আসেনি, তাই constructor-এর ৫০।

**২. Controller → Model → Service।**

**ফাইল:** `HMS.Services/BankService.cs`

```csharp
public async Task<QueryResult<BankSetting>> GetAllAsync(BankQuery query)
{
    var columnsMap = new Dictionary<string, Expression<Func<BankSetting, object>>>()
    {
        ["name"] = v => v.BankName,
    };

    return await _unitOfWork.BankRepository.GetAllAsync(x =>
       !x.IsDeleted
       && (string.IsNullOrWhiteSpace(query.SName) || x.BankName.Contains(query.SName)),
        query, columnsMap);
}
```

`string.IsNullOrWhiteSpace(query.SName) || x.BankName.Contains(query.SName)`: search ফাঁকা হলে সবাই, না হলে যাদের নামে এটা আছে। এই ধরনটা HMS-এর প্রায় সব list-এ আছে।

**৩. Repository** মোট গোনে, ৫১ থেকে ১০০ নম্বর আনে, `QueryResult` ফেরত দেয়।

**৪. Controller** সেটাকে `StaticPagedList`-এ ভরে:

**ফাইল:** `HMS.Web/Controllers/BankController.cs`

```csharp
model.SortBy = "created";
var BankResult = await new BankModel().GetAllBankAsync(model);
var BanksAsIPagedList = new StaticPagedList<BankSetting>(BankResult.Items, model.Page, model.PageSize, BankResult.TotalItems);
ViewData["PagedListData"] = BanksAsIPagedList;
_logger.LogInformation("Bank Data List Found");
return View(model);
```

`StaticPagedList` মানে "এই এক পাতার data আমি আগেই এনেছি, মোট এতগুলো, তুমি শুধু pager আঁকো"।

**৫. View** row আঁকে:

**ফাইল:** `HMS.Web/Views/Bank/Index.cshtml`

```html
@foreach (var item in pagedListData)
{
    <tr>
        <td class="serial">@(sl++)</td>
        <td>@Html.DisplayFor(modelItem => item.BankName)</td>
        <td>@Html.DisplayFor(modelItem => item.BranchName)</td>
        <td>@Html.DisplayFor(modelItem => item.AccName)</td>
        <td>@Html.DisplayFor(modelItem => item.AccNo)</td>
        <td>@Html.DisplayFor(modelItem => item.SwiftCode)</td>
        <td class="action">
            <div class="d-flex">
                <a asp-action="Details" asp-controller="Bank" asp-route-id="@item.Id" class="text-info" title="Details"><i class="fa fa-eye"></i></a>
                &nbsp;&nbsp;
                <a asp-action="Edit" asp-controller="Bank" asp-route-id="@item.Id" class="text-primary" title="Edit"><i class="fa fa-pencil"></i></a>
                &nbsp;&nbsp;
                <a href="#" onclick="delete_Data('@item.Id')" class="text-danger" title="Delete"><i class="fa fa-trash"></i></a>
            </div>
        </td>
    </tr>
}
```

ক্রমিক নম্বর কোথা থেকে শুরু, সেটা মাথায়: `(Page - 1) * PageSize + 1`।

### যাত্রা ২: নতুন bank, `POST /Bank/Add`

**১.** সবার আগে `[ValidateAntiForgeryToken]` token দেখে। না মিললে এখানেই 400, form পড়াই হয় না।

**২.** `new BankModel()` হয়। খালি constructor চলে, service-গুলো আসে। তারপর form-এর data property-তে বসে, আর `ModelState.IsValid` নিয়ম দেখে।

**৩.** Model বাকিটুকু বসায়:

**ফাইল:** `HMS.Web/Models/BankModel.cs`

```csharp
public async Task<Guid> AddBankAsync()
{
    var companyId = (await _companyService.GetDefaultCompanyIdAsync());
    base.CompanyId = companyId;
    base.Created = DateTime.Now;
    return await _BankService.AddAsync(this);
}
```

`AddAsync(this)`: `BankModel` নিজেই একটা `BankSetting`, তাই নিজেকেই দিয়ে দেয়।

**৪.** Service নতুন করে `BankSetting` বানায়, `this`-কে সরাসরি save করে না। কেন? তাতে ঠিক কোন কোন ঘর save হবে সেটা service-এর হাতে থাকে, form থেকে বাড়তি কিছু এলেও ঢোকে না।

**৫.** `AddAsync`, `CompleteAsync` → `INSERT INTO ...`।

**৬.** `RedirectToAction("Index")`।

### যাত্রা ৩: মোছা

Trash icon → `delete_Data(id)` → SweetAlert "নিশ্চিত?" → AJAX → `BankController.Delete` → `IsDeleted = true` → `Json(true)` → "Deleted!" → পাতা reload। JavaScript-এর অংশটা [অধ্যায় ৩৭](#ch-ajax)-এ।

### এই module থেকে কী শিখবে, কী নকল করবে না

| জিনিস | নকল করবে? | কেন |
|---|---|---|
| স্তর ভাগ, নামকরণ | হ্যাঁ | পুরো project এভাবেই |
| PRG, antiforgery | হ্যাঁ | |
| Constructor-এ `.Result` | না | আলাদা `LoadAsync` লেখো |
| `await Task.Run(() => new BankModel())` | না | কোনো লাভ নেই, সোজা `new` |
| `new BankModel(id) == null` পরীক্ষা | না | `new` কখনো null দেয় না। Row আছে কি না আলাদা দেখো |
| `SortBy = "created"` অথচ অভিধানে নেই | না | [অধ্যায় ২৪](#ch-repo)-এর ফাঁদ |

**নিজে করো:** `BankService.UpdateAsync`-এ breakpoint দিয়ে app চালাও, একটা bank edit করো, আর call stack দেখো। এই অধ্যায়ের ছবিটা সেখানে দেখতে পাবে।

<a id="ch-lookup"></a>

## অধ্যায় ২৮: একই table-এ অনেক ছোট তালিকা: GeneralConfig

হাসপাতালে শত শত ছোট তালিকা: ঠিকানার ধরন, রং, মাপ, পদবি। প্রতিটার জন্য table না বানিয়ে HMS অনেকগুলো একটা table-এ রাখে:

**ফাইল:** `HMS.Entities/GeneralConfig.cs`

```csharp
public class GeneralConfig : AuditableEntity
{
    public string ConfigKey { get; set; }
    public string ConfigValue { get; set; }
    public int? StatusFlag { get; set; }
    public Guid? CompanyId { get; set; }
    public Company Company { get; set; }
    public ICollection<City> Cities { get; set; }
    public ICollection<CustomerVendor> CustomerVendors { get; set; }
    public ICollection<PurchaseOrder> PurchaseOrders { get; set; }
}
```

`ConfigKey` বলে কোন তালিকা, `ConfigValue` বলে মান:

| ConfigKey | ConfigValue |
|---|---|
| AddressType | Present |
| AddressType | Permanent |
| Color | Red |

Key আসে `EnumGeneralConfigKey` থেকে, হাতে লেখা নয়:

**ফাইল:** `HMS.Web/Areas/ACARE/Models/AddressTypeModel.cs`

```csharp
public async Task<Guid> AddAddressTypeAsync()
{
    var companyId = await _companyService.GetDefaultCompanyIdAsync();

    var AddressTypeEntry = new GeneralConfig()
    {
        CompanyId = companyId,
        ConfigKey = EnumGeneralConfigKey.AddressType.ToString(),
        ConfigValue = ConfigValue,
        CreatedBy = _currentUserService.UserId,
        Created = DateTime.Now,
    };
    return await _generalConfigService.AddAsync(AddressTypeEntry);
}
```

এই module-গুলোর পাতা আলাদা ধরনের। বাঁয়ে list, ডানে form, দুটো একই পাতায়। Edit চাপলে পাতা বদলায় না, AJAX-এ data এনে ওই form-ই ভরে, আর form-এর `action` বদলে `Edit` করে দেয়। JavaScript [অধ্যায় ৩৭](#ch-ajax)-এ।

**গুলিয়ে ফেলো না:** `GeneralConfig` হলো তালিকা। `HospitalConfig` হলো feature-এর on/off ([অধ্যায় ৪৫](#ch-infra))।

---

# ভাগ ৬: Razor, মানে পাতা আঁকা

<a id="ch-razor"></a>

## অধ্যায় ২৯: Razor view: HTML-এর ভেতরে C#

`.cshtml` file server-এ চলে, ফল হিসেবে সাধারণ HTML browser-এ যায়। Browser কখনো C# দেখে না।

### চিহ্নগুলো

| লেখো | মানে |
|---|---|
| `@model BankQuery` | এই পাতায় কোন type-এর data আসবে |
| `Model.Page` | সেই data |
| `@item.BankName` | মান ছাপাও (HTML encode হয়ে) |
| `@{ ... }` | C# block, কিছু ছাপে না |
| `@foreach`, `@if` | loop, শর্ত |
| `@(sl++)` | expression-এর সীমা বোঝাতে bracket |
| `@* ... *@` | comment, browser-এ যায় না |
| `@@` | আসল `@` চিহ্ন |
| `@Html.Raw(x)` | encode ছাড়া ছাপো, বিপজ্জনক |

**ফাইল:** `HMS.Web/Views/Bank/Index.cshtml`

```html
@{
    ViewData["Title"] = "Index";
    var sl = Model.Page == 1 ? 1 : ((Model.Page - 1) * (Model.PageSize) + 1);
    var pagedListData = (IPagedList<BankSetting>)ViewData["PagedListData"];
    var currentUser = User.Identity;
}
```

`ViewData["PagedListData"]`-এর type compiler জানে না, তাই `(IPagedList<BankSetting>)` লিখে বলে দেওয়া হয়েছে। একে বলে cast।

### কেন `@` নিরাপদ

কেউ নামের ঘরে `<script>...</script>` লিখলে `@item.Name` সেটাকে লেখা হিসেবেই দেখায়, চালায় না। একে বলে HTML encoding, আর যে আক্রমণ এতে ঠেকে তার নাম XSS। `Html.Raw` এই সুরক্ষা বন্ধ করে। User-এর লেখা কোনো কিছুতে `Html.Raw` দিও না।

### Layout: সব পাতার কাঠামো

`_ViewStart.cshtml` বলে দেয় সব view-র layout `_Layout.cshtml`। সেটার মূল অংশ:

**ফাইল:** `HMS.Web/Views/Shared/_Layout.cshtml`

```html
<partial name="_HeaderPartial" model="currentUser" />
<partial name="_SidebarPartial" model="currentUser" />

@RenderBody()

<partial name="_FooterPartial" />

<!-- ── Core JS ── -->
<!-- jQuery 3.7.1 (kept for domain JS files; BS5 does not require it) -->
<script src="~/js/jquery-3.7.1.min.js"></script>

<!-- ── Bootstrap 5 bundle (includes Popper.js) ── -->
<script src="~/lib/bootstrap5/js/bootstrap.bundle.min.js"></script>

<!-- ── Component JS ── -->
<script src="~/themeJS/vendors/js/forms/select/select2.js"></script>
<script src="~/js/bootstrap-datepicker.js"></script>
<script src="~/themeJS/toastr.min.js"></script>

<!-- ── HMS custom JS ── -->
<script src="~/js/site.js" asp-append-version="true"></script>
<script src="~/js/notifications.js" asp-append-version="true"></script>
<script src="~/js/hms-sidebar.js" asp-append-version="true"></script>

@RenderSection("Scripts", required: false)
```

`@RenderBody()`-র জায়গায় তোমার পাতা বসে। `RenderSection("Scripts")`-এর জায়গায় বসে তোমার পাতার `@section Scripts { ... }`।

**ক্রমটা গুরুত্বপূর্ণ।** jQuery load হয় `RenderBody()`-র **পরে**। তাই পাতার মাঝখানে `<script>`-এ সরাসরি `$('#x')` লিখলে `$ is not defined`। `$` ব্যবহার করা script `@section Scripts`-এ রাখো।

### Partial: পাতার টুকরো

```html
<partial name="_AddressTypeAddOrEdit" model="AddressTypeModel" />
<partial name="~/Views/Shared/_ValidationScriptsPartial.cshtml" />
```

নামের শুরুতে `_` মানে এটা একা দেখানোর জন্য নয়। Partial দুভাবে লাগে: অন্য view-র ভেতরে, অথবা controller থেকে `PartialView(...)` দিয়ে AJAX-এর উত্তরে।

### Partial নিজেকে ডাকলে

Sidebar-এর menu কত স্তর গভীর হবে আগে থেকে জানা নেই। তাই:

**ফাইল:** `HMS.Web/Views/Shared/_RbacMenuChildren.cshtml`

```html
@foreach (var node in Model)
{
    if (node.Children.Any())
    {
        <li class="nav-item">
            <a href="#"><i class="@node.Icon"></i><span class="menu-title">@node.Title</span></a>
            <ul class="menu-content">
                @await Html.PartialAsync("_RbacMenuChildren", node.Children)
            </ul>
        </li>
    }
    else
    {
        <li>
            <a class="menu-item" href="@(node.Uri ?? "#")">
                @if (!string.IsNullOrEmpty(node.Icon))
                {
                    <i class="@node.Icon"></i>
                }
                @node.Title
            </a>
        </li>
    }
}
```

Menu-র সন্তান থাকলে একই partial আবার ডাকে, সন্তানদের নিয়ে। সন্তান না থাকলে থামে। একে বলে **recursion**। যেকোনো গাছের মতো data আঁকার এটাই সোজা উপায়।

### Tag helper: HTML-এর মতো দেখতে, আসলে C#

```html
<form asp-action="Index" method="get">
<a asp-action="Edit" asp-controller="Bank" asp-route-id="@item.Id">
<input asp-for="BankName" class="form-control">
<span asp-validation-for="BankName"></span>
<script src="~/js/site.js" asp-append-version="true"></script>
```

- `asp-action`, `asp-route-id`: ঠিক URL বানায়। Route বদলালেও ভাঙে না।
- `asp-for`: `id`, `name`, `value`, type আর validation একসঙ্গে বসায়।
- `asp-append-version`: file বদলালে URL-এর শেষে নতুন hash বসে, browser পুরোনো cache ধরে থাকে না।

`_ViewImports.cshtml`-এ `@addTagHelper` থাকলে তবেই এগুলো কাজ করে। HMS-এর নিজের দুটো আছে, `HMS.Web/_ViewImports.cshtml`-এ যোগ করা:

- `PermittedLinkTagHelper`: যে link চাপলে 403 আসত, সেটা লুকিয়ে ফেলে ([অধ্যায় ৩৩](#ch-rbacui))।
- `PatientEmrLinkTagHelper`: `<a emr-patient="@w.PatientId">@w.PatientName</a>` লিখলে patient-এর medical record-এর link হয়ে যায়।

দ্বিতীয়টার কাজটুকু ছোট, পুরো পড়া যায়:

**ফাইল:** `HMS.Web/TagHelpers/PatientEmrLinkTagHelper.cs`

```csharp
public override async Task ProcessAsync(TagHelperContext context, TagHelperOutput output)
{
    if (!await CanOpenAsync(ViewContext.HttpContext, PatientId))
    {
        output.TagName = null;
        return;
    }

    output.Attributes.SetAttribute("href", Address(PatientId));
    output.Attributes.SetAttribute("class", CssClass);
    if (!NewTab) return;
    output.Attributes.SetAttribute("target", "_blank");
    output.Attributes.SetAttribute("rel", "noopener");
}
```

Permission না থাকলে `output.TagName = null`, মানে `<a>` মুছে শুধু নামটা থাকে।

### Service সরাসরি view-তে

`@inject IRbacMenuService _rbacMenuService;` লিখলে view-তে service পাওয়া যায়। Sidebar, header এমন জায়গায় ঠিক আছে, কারণ তাদের কোনো controller নেই। সাধারণ পাতায় data আনবে model দিয়ে।

### ফাঁদ: build সবুজ, পাতা ভাঙা

HMS-এ `AddRazorRuntimeCompilation()` চালু। View-র ভুল অনেক সময় পাতা খোলার সময় ধরা পড়ে। তাই `.cshtml` বদলালে build পাস হওয়া যথেষ্ট নয়, browser-এ পাতাটা একবার খোলো।

**নিজে করো:** `Views/Bank/Add.cshtml` browser-এ খুলে "View page source" দেখো। `asp-for="BankName"` কী হয়ে গেছে?

---

# ভাগ ৭: নিরাপত্তা, Identity আর RBAC

<a id="ch-identity"></a>

## অধ্যায় ৩০: তুমি কে: login, cookie, claim

দুটো প্রশ্ন আলাদা রাখো:

- **Authentication:** তুমি কে? (Identity)
- **Authorization:** তুমি এটা করতে পারো? (RBAC)

### Login-এর পথ

**ফাইল:** `HMS.Web/Controllers/AccountController.cs`

```csharp
[HttpPost]
[ValidateAntiForgeryToken]
public async Task<IActionResult> Login(LoginInputModel model, string returnUrl = null)
{
    returnUrl = "/" + _appSettings.SubDomain;

    if (!ModelState.IsValid)
        return View(model);
// ...
    if (result.Succeeded)
    {
        _logger.LogInformation("User logged in.");

// ...
        return LocalRedirect(returnUrl);
    }
// ...
    ModelState.AddModelError(string.Empty, "Invalid username or password.");
    return View(model);
}
```

মাঝখানে `_signInManager.PasswordSignInAsync(...)` ডাকা হয়, `result` তার ফল। এটা নিজেই অনেক কিছু করে: user খোঁজে, দেওয়া password-কে hash করে জমা রাখা hash-এর সঙ্গে মেলায়, মিললে cookie বানায়। Password কোথাও সরাসরি জমা থাকে না।

ভুল হলে বার্তা `"Invalid username or password."`। কোনটা ভুল সেটা বলা হয় না, যাতে কেউ user-এর নাম আন্দাজ করতে না পারে।

### Cookie-র ভেতরে কী: claim

Claim মানে "এই user সম্পর্কে একটা তথ্য"। Login-এর সময় তালিকা তৈরি হয়:

**ফাইল:** `HMS.Web/Models/IdentityModels/ApplicationClaimsPrincipalFactory.cs`

```csharp
public async override Task<ClaimsPrincipal> CreateAsync(ApplicationUser user)
{
    var principal = await base.CreateAsync(user);

    ((ClaimsIdentity)principal.Identity).AddClaims(new[] {
        new Claim("FullName", user.FullName ?? string.Empty),
        new Claim("ImageUrl", user.ImageUrl ?? string.Empty)
    });

    var doctorId = await _doctorLookup.GetDoctorIdForUserAsync(user.Id);
    if (doctorId.HasValue)
        ((ClaimsIdentity)principal.Identity).AddClaim(new Claim("DoctorId", doctorId.Value.ToString()));

    return principal;
}
```

`base.CreateAsync(user)` Id, নাম আর role বসায়। HMS তার সঙ্গে `FullName`, `ImageUrl`, আর doctor হলে `DoctorId` যোগ করে। সব মিলে encrypt হয়ে cookie-তে যায়। পরের প্রতিটা request-এ `UseAuthentication` সেটা খুলে `HttpContext.User` বানায়, database-এ না গিয়ে।

**ফল:** user-এর নাম বা role বদলালে তার cookie-তে কিছুক্ষণ পুরোনোটাই থাকে। Logout করে আবার login করলে সঙ্গে সঙ্গে ঠিক হয়। না করলেও Identity কিছুক্ষণ পরপর (default ৩০ মিনিট) database-এর সঙ্গে মিলিয়ে নতুন করে নেয়।

### Code থেকে বর্তমান user

| কোথায় | কীভাবে |
|---|---|
| View | `User.Identity.Id()`, `User.Identity.FullName()` |
| Model, service | `ICurrentUserService.UserId`, `.DoctorId` |
| RBAC | `IRbacUserContext.GetUserId()` |

`Id()`, `FullName()` HMS-এর নিজের extension method:

**ফাইল:** `HMS.Web/Models/IdentityModels/IdentityExtensions.cs`

```csharp
public static string FullName(this IIdentity identity)
{
    var value = ((ClaimsIdentity)identity)?.FindFirst("FullName")?.Value;
    return value ?? string.Empty;
}
```

### Cookie-র নিয়ম

**ফাইল:** `HMS.Web/Startup.cs`

```csharp
services.ConfigureApplicationCookie(options =>
{
    options.LoginPath          = "/Account/Login";
    options.LogoutPath         = "/Account/Logout";
    options.AccessDeniedPath   = "/Identity/Account/AccessDenied";
    options.SlidingExpiration  = true;
    options.ExpireTimeSpan     = TimeSpan.FromHours(8);
    options.Cookie.HttpOnly    = true;
    options.Cookie.IsEssential = true;
    // Force session cookie (no browser-persist) regardless of RememberMe flag
    options.Cookie.MaxAge      = null;
    options.Events.OnSigningIn = ctx =>
    {
        ctx.Properties.IsPersistent = false;  // never write Max-Age/Expires to cookie
        ctx.Properties.ExpiresUtc   = DateTimeOffset.UtcNow.AddHours(8);
        return Task.CompletedTask;
    };
});
```

- `ExpireTimeSpan` ৮ ঘণ্টা আর `SlidingExpiration`: কাজ করতে থাকলে মেয়াদ বাড়ে, বসে থাকলে শেষ হয়।
- `HttpOnly`: JavaScript এই cookie পড়তে পারে না।
- `IsPersistent = false`: browser বন্ধ করলে cookie শেষ। হাসপাতালের shared computer-এ এটাই ঠিক।

### কে কী বসায়

`ApplicationUser` আর `ApplicationRole` HMS-এর নিজের class, Identity-র class থেকে জন্ম। Table-এর নাম `rbac_users`, `rbac_roles`, `rbac_user_roles`। নামে `rbac_` থাকলেও এগুলো Identity চালায়।

<a id="ch-rbacidea"></a>

## অধ্যায় ৩১: RBAC: ধারণা আর table

**RBAC** মানে Role-Based Access Control। User-কে সরাসরি অনুমতি না দিয়ে role-কে দেওয়া হয়, user-কে role।

```text
রহিমা ──► role: Nurse ──► permission: pams.clinical-chart ──► /pams/... পাতাগুলো
                    └──► permission: wbm.bed-map        ──► /wbm/bedmap...
```

২০০ জন nurse থাকলেও permission একবারই সাজাতে হয়।

### Table-গুলো

| Table | কী | একটা row-র মানে |
|---|---|---|
| `rbac_users`, `rbac_roles`, `rbac_user_roles` | user, role, জোড়া | "রহিমা একজন Nurse" |
| `rbac_permissions` | অনুমতির তালিকা | "এই নামের অনুমতি এই path খোলে" |
| `rbac_role_permissions` | role ↔ permission | "Nurse-এর clinical chart আছে" |
| `rbac_user_permissions` | user ↔ permission | "শুধু রহিমাকে এটা বাড়তি দাও" |
| `rbac_menus` | sidebar-এর menu, নিজের `ParentId` আছে | |
| `rbac_menu_roles` | menu ↔ role | |
| `rbac_operation_logs` | কে কখন কোন পাতায় | |

### একটা permission দেখতে কেমন

**ফাইল:** `HMS.Rbac/Entities/RbacPermission.cs`

```csharp
public class RbacPermission
{
    public Guid Id { get; set; }

    [Required, MaxLength(50)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(50)]
    public string Slug { get; set; } = string.Empty;

    [MaxLength(255)]
    public string? HttpMethod { get; set; }

    public string? HttpPath { get; set; }

    public bool IsActive { get; set; } = true;

    public DateTime Created { get; set; } = DateTime.UtcNow;

    public DateTime? LastModified { get; set; }

    public ICollection<RbacRolePermission> RolePermissions { get; set; } = new List<RbacRolePermission>();
}
```

সবচেয়ে জরুরি দুটো:

- **`Slug`**: code থেকে ডাকার নাম, `wbm.bed-map`।
- **`HttpPath`**: কোন URL খোলে। এক permission-এ অনেক লাইন থাকতে পারে, প্রতিটা একটা path।

```text
Slug:       page.acare.doctorregistration
HttpMethod: GET
HttpPath:   /acare/doctorregistration
            /acare/doctorregistration/index*
            /acare/doctorregistration/details*
```

লাইনের আগে method লেখা থাকলে সেটা শুধু ওই লাইনের জন্য: `POST:/mnc/motherrecord/savebaby*`। এভাবে একই পাতায় কাউকে শুধু দেখতে দেওয়া, কাউকে বদলাতেও দেওয়া যায়।

### তিন স্তরের পাহারা

| স্তর | প্রশ্ন | কোথায় | না হলে |
|---|---|---|---|
| ১. Login | তুমি কে? | Identity cookie, `[Authorize]` | login পাতা |
| ২. পাতা | এই URL খুলতে পারো? | `RbacPermissionMiddleware` | 403 |
| ৩. Data | এই *নির্দিষ্ট* patient তোমার? | model বা service | বার্তা বা 404 |

তৃতীয়টা মানুষ ভোলে। Nurse-এর "mother record" পাতা খোলার অনুমতি আছে, কিন্তু সব ওয়ার্ডের মায়ের নয়, শুধু আজ যেখানে তার duty। URL দিয়ে সেটা বোঝা যায় না, data দেখে বুঝতে হয়:

**ফাইল:** `HMS.Web/Areas/MNC/Models/MncLogin.cs`

```csharp
public static async Task<MncLogin> LoadAsync()
{
    var login = new MncLogin { UserId = Startup.AutofacContainer.Resolve<ICurrentUserService>().UserId };
    login.DoctorId = await Startup.AutofacContainer.Resolve<IPamsPackageService>().GetDoctorIdForUserAsync(login.UserId);
    var seesEveryone = login.DoctorId != null || await SeesEveryWardAsync();
    login.Scope = await Startup.AutofacContainer.Resolve<IMncScopeService>().GetAsync(login.UserId, seesEveryone);
    return login;
}
```

`Scope` হলো "এই login আজ কোন জায়গার"। প্রতিটা query-তে এটা যায়।

<a id="ch-rbacflow"></a>

## অধ্যায় ৩২: RBAC: একটা request কীভাবে আটকায় বা ছাড়ে

### Middleware-এর সিদ্ধান্ত

**ফাইল:** `HMS.Rbac/Middleware/RbacPermissionMiddleware.cs`

```csharp
    var identity = context.User.Identity;
    if (identity == null || !identity.IsAuthenticated)
    {
        await _next(context);
        return;
    }

    var requestPath = context.Request.Path.Value ?? "/";

    if (RbacPermissionService.IsExempt(_options.ExemptPaths, requestPath))
    {
        await _next(context);
        return;
    }

    if (await userContext.IsAdministratorAsync())
    {
        await _next(context);
        return;
    }

    var roleIds = await userContext.GetUserRoleIdsAsync();
    var requestMethod = context.Request.Method;
    var userId = userContext.GetUserId();

    var hasPermission = await permissionService.HasPermissionAsync(roleIds, requestPath, requestMethod, userId);
    if (!hasPermission)
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        return;
    }

    await _next(context);
}
```

```text
login করেনি?            → এগোও (login-এর পাহারা অন্যজন দেয়)
exempt path?             → এগোও (নিজের profile, নিজের bell)
SuperAdmin বা Admin?     → এগোও
কোনো permission মেলে?   → এগোও
নইলে                     → 403
```

### Permission জোগাড়

**ফাইল:** `HMS.Rbac/Services/RbacPermissionService.cs`

```csharp
public async Task<bool> HasPermissionAsync(IEnumerable<Guid> roleIds, string requestPath, string requestMethod, Guid? userId = null)
{
    var permissions = await GetPermissionsForRolesAsync(roleIds);

    if (userId.HasValue)
    {
        var directPermissions = await GetDirectPermissionsAsync(userId.Value);
        permissions = permissions.Union(directPermissions).Distinct().ToList();
    }

    return Opens(permissions, requestPath, requestMethod);
}

/// <summary>The route rule itself, for a caller that already holds the permissions.</summary>
public static bool Opens(IEnumerable<RbacPermission> permissions, string requestPath, string requestMethod)
    => permissions.Any(p => ShouldPassThrough(p, requestPath, requestMethod));
```

Role থেকে পাওয়া সব আর user-কে সরাসরি দেওয়া সব মিলিয়ে (`Union`), একটাও যদি এই URL খোলে (`Any`), তাহলে হ্যাঁ। RBAC শুধু যোগ করে, "না" বলার কোনো permission নেই। কাউকে আটকাতে চাইলে যে role থেকে সে পাচ্ছে সেটা সরাতে হবে।

### Path মেলানো

**ফাইল:** `HMS.Rbac/Services/RbacPermissionService.cs`

```csharp
internal static bool MatchPath(string pattern, string path)
{
    if (pattern == "*")
        return true;

    if (pattern.EndsWith('*'))
    {
        var prefix = pattern.TrimEnd('*', '/');

        // "acc/*" means the acc segment and what is under it, so it
        // must not open "Account". A bare "acc*" keeps the plain
        // prefix match.
        if (pattern.EndsWith("/*", StringComparison.Ordinal))
        {
            return string.Equals(path, prefix, StringComparison.OrdinalIgnoreCase)
                || path.StartsWith(prefix + "/", StringComparison.OrdinalIgnoreCase);
        }

        return path.StartsWith(prefix, StringComparison.OrdinalIgnoreCase);
    }

    return string.Equals(pattern, path, StringComparison.OrdinalIgnoreCase);
}
```

| Pattern | Path | মেলে? | কেন |
|---|---|---|---|
| `acc/*` | `Acc/JournalEntry` | হ্যাঁ | `acc`-এর ভেতরে |
| `acc/*` | `Account/Login` | না | `/*` অংশের সীমা মানে |
| `acc*` | `Account/Login` | হ্যাঁ | শুধু শুরু মিললেই হলো |
| `acare/invoice` | `ACARE/Invoice` | হ্যাঁ | বড়-ছোট হাত দেখে না |
| `acare/invoice` | `acare/invoice/add` | না | `*` নেই, হুবহু হতে হবে |

`acc/*` আর `acc*`-এর তফাতটা মুখস্থ করো। একটা অক্ষরের জন্য হিসাবের লোক login পাতার path-ও পেয়ে যেত।

### সংরক্ষিত path

`lis/*` থাকলে কি lab-এর লোক রিপোর্ট certify-ও করতে পারবে? না। কিছু কাজ module-এর ভেতরে থাকলেও দায়িত্ব আলাদা:

**ফাইল:** `HMS.Rbac/Services/RbacPermissionService.cs`

```csharp
// Actions that sit under a module but are not part of the module's everyday work.
// A module pattern ("lis/*", "lis/laborder*") does not open them; the pattern has to
// name the page, so each of these belongs to a permission of its own.
internal static readonly string[] ReservedPaths =
{
    "lis/laborder/prescriptionpending",       // billing desk
    "lis/laborder/certify",                   // pathologist's sign-off
    "hrm/payrollrun/signoff",                 // HR prepares, management signs
// ...
private static bool IsReservedFrom(string pattern, string path)
{
    if (pattern == "*") return false;

    if (ReservedPaths.Any(r => path.StartsWith(r, StringComparison.OrdinalIgnoreCase)
                               && !pattern.StartsWith(r, StringComparison.OrdinalIgnoreCase)))
        return true;

    // Seed pages write demo and master data, so only a pattern that names one opens it.
    return IsSeedPage(path) && !pattern.Contains("seed", StringComparison.OrdinalIgnoreCase);
}
```

এগুলো খুলতে হলে permission-এর path-এ ওই action-এর নাম স্পষ্ট লেখা থাকতে হবে। চওড়া `*` দিয়ে হবে না। নতুন কোনো "সই করা", "অনুমোদন", "টাকা ছাড়া" ধরনের action বানালে ভাবো, সেটাও এই তালিকায় যাওয়া উচিত কি না।

### পুরো একটা উদাহরণ

Nurse চাপল `POST /MNC/MotherRecord/SaveBaby`:

1. Cookie আছে, exempt নয়, admin নয়।
2. Role `Nurse`-এর permission-গুলো আনা হলো। তার মধ্যে `page.mnc.motherrecord.baby`।
3. তার একটা লাইন `POST:/mnc/motherrecord/savebaby*`। Method মেলে, path মেলে, সংরক্ষিত নয়। **ছাড়া হলো।**
4. এবার model দেখল মা আজকের duty-র ওয়ার্ডে আছে কি না।

একই nurse `POST /MNC/MotherRecord/SignDelivery` চাপলে ২ নম্বরে কিছু মেলে না, কারণ `signdelivery` আছে `page.mnc.motherrecord.delivery`-তে, যেটা doctor-এর। **403।**

### `[Authorize("Permissions....")]` কোথায় লাগে

পুরোনো controller-এ দেখবে:

```csharp
[Authorize(Permissions.Settings.BankConfiguration)]
```

`RbacPolicyProvider` দেখে নামটা `Permissions` দিয়ে শুরু, তাই `RbacRequirement` বানায়। `RbacAuthorizationHandler` তার উত্তর দেয়:

**ফাইল:** `HMS.Rbac/Authorization/RbacAuthorizationHandler.cs`

```csharp
if (await _userContext.IsAdministratorAsync())
{
    context.Succeed(requirement);
    return;
}

var roleIds = await _userContext.GetUserRoleIdsAsync();

if (await _permissionService.UserCanAsync(roleIds, requirement.Permission))
{
    context.Succeed(requirement);
    return;
}

// Many older controllers carry a policy ("Permissions.JE.LV") that was never created
// as a permission, so no role can be given it and only an administrator got in.
// For those the page permission decides, the same check the RBAC middleware makes.
// The policy runs twice per request: in the authorization middleware, then in MVC's global filter.
var http = context.Resource as HttpContext ?? (context.Resource as AuthorizationFilterContext)?.HttpContext;
if (http != null
    && !await _permissionService.SlugExistsAsync(requirement.Permission)
    && await _permissionService.HasPermissionAsync(
        roleIds, http.Request.Path.Value ?? "", http.Request.Method, _userContext.GetUserId()))
{
    context.Succeed(requirement);
}
```

শেষ অংশটা খেয়াল করো। এই নামগুলোর অনেকগুলো permission হিসেবে কখনো তৈরিই হয়নি। তাহলে admin ছাড়া কেউ ঢুকতে পারত না। তাই নামটা না থাকলে middleware-এর মতোই path দেখে সিদ্ধান্ত হয়।

`[CustomAuthorize]` শুধু দেখে login করা কি না। পাতার অনুমতি middleware-এর কাজ। নতুন controller-এ এটাই ব্যবহার করো।

<a id="ch-rbacui"></a>

## অধ্যায় ৩৩: RBAC: menu, button, আর কে কী পায়

### Sidebar

**ফাইল:** `HMS.Rbac/Services/RbacMenuService.cs`

```csharp
private static IList<RbacMenuNode> BuildTree(IList<RbacMenu> allMenus, Guid? parentId)
{
    return allMenus
        .Where(m => m.ParentId == parentId)
        .OrderBy(m => m.Order)
        .Select(m => new RbacMenuNode
        {
            Id = m.Id,
            ParentId = m.ParentId,
            Order = m.Order,
            Title = m.Title,
            Icon = m.Icon,
            Uri = m.Uri,
            Permission = m.Permission,
            RoleIds = m.MenuRoles.Select(mr => mr.RoleId).ToList(),
            Children = BuildTree(allMenus, m.Id)
        })
        .ToList();
}
```

Database-এ menu চ্যাপ্টা তালিকা, প্রতিটার `ParentId` আছে। `BuildTree(menus, null)` আগে যাদের বাবা নেই তাদের নেয়, তারপর প্রত্যেকের জন্য নিজেকে আবার ডাকে, এবার বাবা সে। এভাবে গাছ হয়।

তারপর ছাঁকা:

- পাতা (leaf) থাকবে, যদি তার permission থাকে বা তার URL খোলে।
- Folder থাকবে, যদি অন্তত একটা সন্তান থাকে।

**Menu লুকানো নিরাপত্তা নয়।** Menu না দেখেও কেউ URL লিখে চেষ্টা করতে পারে। আসল আটকানো middleware-এ।

### পাতার ভেতরের button

`PermittedLinkTagHelper` প্রতিটা `<a>` আর `<form>`-এ চলে:

**ফাইল:** `HMS.Web/TagHelpers/PermittedLinkTagHelper.cs`

```csharp
public override async Task ProcessAsync(TagHelperContext context, TagHelperOutput output)
{
    var http = ViewContext.HttpContext;
    if (http.User.Identity?.IsAuthenticated != true) return;

    var isForm = string.Equals(output.TagName, "form", StringComparison.OrdinalIgnoreCase);
    var path = MvcPath(Text(output, isForm ? "action" : "href"));
    if (path == null) return;

    var method = isForm && Text(output, "method").Equals("post", StringComparison.OrdinalIgnoreCase) ? "POST" : "GET";
    if (await PageAccess.CanAsync(http, path, method)) return;

    if (!isForm) output.Attributes.RemoveAll("href");
    if (isForm || Text(output, "class").Split(' ').Any(c => ButtonClasses.Contains(c)))
        // Kept in the page: its script may look for the element.
        output.Attributes.SetAttribute("style", "display:none!important");
    else
        output.TagName = "span";
}
```

যে link চাপলে 403 আসত, সেটা দেখানোই হয় না। Button হলে লুকায়, লেখার মধ্যের link হলে সাধারণ লেখা হয়ে যায়।

এক পাতায় ১০০ link থাকলে ১০০ বার database? না:

**ফাইল:** `HMS.Web/Core/PageAccess.cs`

```csharp
public static async Task<bool> CanAsync(HttpContext context, string path, string method = "GET")
{
    // Asked for every link of a page, so the permissions are read once per request.
    if (context.Items[ItemKey] is not Rules rules)
        context.Items[ItemKey] = rules = await LoadAsync(context);

    return rules.IsAdministrator
        || RbacPermissionService.IsExempt(rules.ExemptPaths, path)
        || RbacPermissionService.Opens(rules.Permissions, path, method);
}
```

প্রথমবার এনে `HttpContext.Items`-এ রাখে, বাকি ৯৯ বার সেখান থেকে। এই request শেষ হলে আপনিই মুছে যায়।

### কে কোন permission পায়: seeder

App চালু হলে `RbacDataSeederService.SeedAsync` চলে:

**ফাইল:** `HMS.Rbac/Services/RbacDataSeederService.cs`

```csharp
public async Task SeedAsync()
{
    await SeedPermissionsAsync();
    await SyncMenusAsync();
    await SyncRosterRolePermissionsAsync();
    await SeedAdministratorMappingsAsync();
    await SeedEveryStaffPermissionsAsync();
    await SeedDoctorPermissionsAsync();
}
```

Code-এ লেখা permission আর menu database-এ না থাকলে বসায়। তারপর role-গুলোকে ভাগ করে দেয়। কোন role কী পাবে তা এক জায়গায়, `SeededRolePermissions`-এ:

**ফাইল:** `HMS.Rbac/Services/SeededRolePermissions.cs`

```csharp
// Reads and signs reports. A doctor who does echo or ultrasound holds this beside Doctor.
["Radiologist"] = new(
    None,
    new[] { Dashboard, "ris.reporting", "page.ris.dicomviewer", "page.ris.orderschedule",
    "page.pcare.medicalrecord" }),
// Certifies lab reports. The technician enters and reviews, never certifies.
["Pathologist"] = new(
    None,
    new[] { Dashboard, "page.lis.laborder.certify", "page.lis.laborder.review", "page.lis.labresult.manage",
    "page.lis.labresultattachment", "page.pcare.medicalrecord" }),
```

`Grant(Modules, Slugs)`: প্রথমটা "এই module-এর সব", দ্বিতীয়টা "ঠিক এগুলো"। `None` মানে পুরো কোনো module নয়।

**ফাইল:** `HMS.Rbac/Services/SeededRolePermissions.cs`

```csharp
private static bool IsInModule(string[] modules, string slug)
    => modules.Any(m => slug.Equals(m, StringComparison.OrdinalIgnoreCase)
                        || slug.StartsWith(m + ".", StringComparison.OrdinalIgnoreCase));
```

`"ams"` module দিলে `ams` আর `ams.*`। `pams` নয়, কারণ `.` সহ মেলানো হয়।

**Admin হাতে কিছু সরালে?** Seeder মনে রাখে কোন role-কে কী একবার দেওয়া হয়েছে। Admin permission matrix পাতায় গিয়ে সরিয়ে দিলে পরের বার আর ফিরে আসে না। শুধু নতুন version-এর নতুন permission আসে।

### কাজ: নতুন পাতার permission যোগ করা

ধরো `/ACARE/VisitNote` নামে নতুন পাতা বানালে।

1. `RbacDataSeederService.PagePermissions`-এ লাইন যোগ করো:

```csharp
("ACARE · VisitNote", "page.acare.visitnote", "GET,POST",
    "/acare/visitnote*"),
```

2. যে role পাবে, `SeededRolePermissions`-এ তার `Slugs`-এ `"page.acare.visitnote"` যোগ করো।
3. App আবার চালাও। Seeder বসিয়ে দেবে।
4. Admin নয়, এমন role দিয়ে login করে দেখো। **SuperAdmin দিয়ে পরীক্ষা করলে কিছুই প্রমাণ হয় না**, সে সব পায়।

**ফাঁদ:** permission-এর `Name`-ও অনন্য হতে হয়, শুধু `Slug` নয়, আর দুটোরই সীমা ৫০ অক্ষর। নাম মিলে গেলে seeder সেটাকে পুরোনোটার নাম-বদল ধরে, নতুন row বানায় না।

### কাজ: 403 আসছে, কেন?

1. URL আর method লিখে রাখো (browser-এর Network tab)। GET চলে কিন্তু POST আটকায়, এমন খুব হয়।
2. User-এর role কী? User পাতায় দেখো।
3. সেই role-এর permission-এ এমন কোনো `HttpPath` আছে যেটা এই URL-এ মেলে? [অধ্যায় ৩২](#ch-rbacflow)-এর নিয়মে হাতে মেলাও।
4. URL-টা সংরক্ষিত তালিকায় আছে?
5. Permission-টা `IsActive`?
6. AJAX হলে? পাতাটা অন্য controller-এর data চায় কি না দেখো। পাতার অনুমতি আছে, কিন্তু dropdown-এর data যে URL থেকে আসে তার নেই, এটাই সবচেয়ে সাধারণ কারণ।

**নিজে করো:** pattern `pams/nursestation*` কি `/PAMS/NurseStation/AddAdvancePayment` খুলবে? উত্তর [অধ্যায় ৫৪](#ch-practice)-এ।

---

# ভাগ ৮: Frontend, JavaScript আর jQuery

<a id="ch-jsbasic"></a>

## অধ্যায় ৩৪: JavaScript-এর ভিত্তি

JavaScript browser-এ চলে, পাতা load হওয়ার পরে। C# তখন কাজ শেষ করে চলে গেছে। দুজনের দেখা হয় শুধু HTTP দিয়ে।

HMS-এর বেশির ভাগ JavaScript পুরোনো ধাঁচের (`var`, `function`)। নতুন ধাঁচ (`let`, `const`, `=>`) চিনে রাখো, কিছু জায়গায় আছে।

### Variable আর type

```javascript
var a = 5;            // পুরোনো: পুরো function জুড়ে থাকে
let b = 5;            // { } -এর ভেতরে থাকে, বদলানো যায়
const c = 5;          // { } -এর ভেতরে থাকে, নতুন করে বসানো যায় না
```

JavaScript-এ type variable-এর নয়, মানের। `a = "লেখা"` করলেও কেউ আটকাবে না। তাই `"5" + 1` হয় `"51"`, আর `"5" - 1` হয় `4`।

**`===` ব্যবহার করো, `==` নয়।** `==` নিজে নিজে type বদলে মেলায়, `0 == ""` সত্যি হয়ে যায়।

### Falsy মান

`false`, `0`, `""`, `null`, `undefined`, `NaN` এগুলো `if`-এ মিথ্যা। তাই:

```javascript
var price = parseFloat(x) || 0;     // NaN হলে 0
var name  = p.fullName || '';       // না থাকলে ফাঁকা
```

Input থেকে যা আসে সবই লেখা, সংখ্যা নয়। HMS-এর code-এ `parseFloat(...) || 0` বারবার দেখবে এই কারণে।

### Function-ও একটা মান

**ফাইল:** `HMS.Web/wwwroot/js/split-payment.js`

```javascript
function num(value) {
    var parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
}
```

Function-কে variable-এ রাখা যায়, আরেক function-কে দেওয়া যায়, ফেরতও দেওয়া যায়। C#-এর `Func`-এর মতো।

```javascript
setInterval(pollCount, 60000);      // pollCount-কে দিলাম, ডাকিনি
setInterval(pollCount(), 60000);    // ভুল: এখনই ডেকে তার ফল দিলাম
```

### Closure: ভেতরের function বাইরেরটা মনে রাখে

**ফাইল:** `HMS.Web/wwwroot/js/list-filter.js`

```javascript
    function apply() {
        var q = search ? search.value.toLowerCase().trim() : '';
        var shown = 0;
        rows.forEach(function (r) {
            var ok = true;
            if (q && rowSearchText(r).indexOf(q) < 0) ok = false;
            if (ok) {
                for (var i = 0; i < cols.length; i++) {
                    var v = cols[i].value;
                    if (!v) continue;
                    var idx = parseInt(cols[i].getAttribute('data-col'), 10);
                    if (cellText(r, idx) !== v) { ok = false; break; }
                }
            }
            r.style.display = ok ? '' : 'none';
            if (ok) shown++;
        });
        var empty = bar.querySelector('.lf-empty');
        if (empty) empty.style.display = shown ? 'none' : '';
    }

    if (search) search.addEventListener('input', apply);
    cols.forEach(function (s) { s.addEventListener('change', apply); });
}
```

`apply` চলে অনেক পরে, user যখন লেখে। তবু সে `search`, `rows`, `cols` চেনে, কারণ যেখানে তার জন্ম সেখানকার সব সে মনে রাখে। এটাই closure।

### IIFE: নিজের ঘর

`list-filter.js`-এর সব code এই খোলসের ভেতরে:

```javascript
(function () {
    // এখানকার সব নাম শুধু এখানেই
})();
```

Function বানিয়ে সঙ্গে সঙ্গে ডাকা, নাম **IIFE**। এটা না করলে `var btn` পুরো পাতার হয়ে যেত, আরেক file-এর `btn`-এর সঙ্গে ঠোকাঠুকি লাগত।

বাইরে কিছু দিতে হলে `window`-এ রাখা হয়: `window.showLoader = function ...`।

### Object, array আর তাদের method

```javascript
var patient = { firstName: 'Rahima', mobile: '017...' };   // object
patient.mobile                                              // মান পড়া

items.forEach(function (p, i) { ... });                     // প্রতিটা
items.filter(function (p) { return p.qty > 0; });           // C#-এর Where
items.map(function (p) { return p.price; });                // C#-এর Select
[m.patientID, m.fullName].filter(Boolean).join(', ');       // ফাঁকাগুলো বাদ দিয়ে জোড়া
```

### Error দেখা

Browser-এ `F12`, তারপর **Console**। পাতার button কাজ না করলে সবার আগে এখানে। একটা script-এ error হলে সেই script-এর বাকি অংশ আর চলে না, তাই অনেক সময় দোষী button-টা নয়, তার ওপরের কোনো লাইন।

<a id="ch-dom"></a>

## অধ্যায় ৩৫: DOM, event, fetch, Promise

### DOM: পাতার জীবন্ত রূপ

**ফাইল:** `HMS.Web/wwwroot/js/site.js`

```javascript
/* ── Dark Mode ── */
(function () {
    var STORAGE_KEY = 'hms-dark-mode';

    function applyTheme(dark) {
        document.body.classList.toggle('dark-mode', dark);
    }

    // Apply saved preference immediately (before DOM ready to prevent flash)
    var saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'on') {
        // body may not exist yet during head parsing; use documentElement as proxy
        document.documentElement.classList.add('dark-mode-pending');
    }

    document.addEventListener('DOMContentLoaded', function () {
        // Move class from <html> to <body>
        if (document.documentElement.classList.contains('dark-mode-pending')) {
            document.documentElement.classList.remove('dark-mode-pending');
            document.body.classList.add('dark-mode');
        }

        var btn = document.getElementById('darkModeToggle');
        if (!btn) return;

        btn.addEventListener('click', function () {
            var isDark = document.body.classList.toggle('dark-mode');
            localStorage.setItem(STORAGE_KEY, isDark ? 'on' : 'off');
        });
    });
}());
```

- `document.getElementById`, `document.querySelector('.main-menu')`: element খোঁজা। দ্বিতীয়টায় CSS-এর মতো লেখা যায়।
- `DOMContentLoaded`: HTML পড়া শেষ হলে চলবে। তার আগে element খুঁজলে `null` পেতে।
- `if (!btn) return;`: এই file সব পাতায় load হয়, কিন্তু সব পাতায় এই button নেই।
- `classList.toggle('dark-mode')`: থাকলে সরাও, না থাকলে দাও। চেহারা বদলায় CSS।
- `localStorage`: browser-এ ছোট তথ্য রাখা। Browser বন্ধ করলেও থাকে। গোপন কিছু রাখবে না।

### Event

```javascript
btn.addEventListener('click', function (e) {
    e.preventDefault();      // link-এর নিজের কাজ (অন্য পাতায় যাওয়া) বন্ধ
    e.stopPropagation();     // বাবার click-এ খবর যাবে না
});
```

Click প্রথমে ভেতরের element-এ হয়, তারপর বাবা, তার বাবা, এভাবে ওপরে ওঠে। নাম **bubbling**। Notification panel-এ এটা কাজে লাগানো: বাইরে যেকোনো জায়গায় click করলে `document` খবর পায়, আর panel বন্ধ হয়।

**ফাইল:** `HMS.Web/wwwroot/js/notifications.js`

```javascript
function open()  { panel.classList.add('open');    isOpen = true;  loadRecent(); }
function close() { panel.classList.remove('open'); isOpen = false; }
btn.addEventListener('click', function(e) { e.stopPropagation(); if (isOpen) close(); else open(); });
document.addEventListener('click', function(e) { if (isOpen && !panel.contains(e.target) && e.target !== btn) close(); });
```

### fetch আর Promise

Server-এ খবর পাঠিয়ে উত্তরের জন্য পাতা থেমে থাকে না। `fetch` সঙ্গে সঙ্গে একটা **Promise** দেয়: "পরে জানাব"।

```javascript
fetch('/Notification/GetCount', { credentials: 'same-origin' })
    .then(function (r) { return r.ok ? r.json() : null; })   // উত্তর এলে
    .then(function (d) { if (d) updateBadge(d.count); })     // JSON হলে
    .catch(function () { });                                 // network না থাকলে
```

(পড়ার সুবিধার জন্য লাইন ভেঙে লেখা। আসলটা `notifications.js`-এ এক লাইনে।)

**ফাঁদ:** `fetch` 403 বা 500-কে error ধরে না, `.catch`-এ যায় না। তাই `r.ok` দেখতে হয়।

`async/await`-ও আছে, একই জিনিস অন্যভাবে লেখা:

```javascript
const r = await fetch(url);
const d = r.ok ? await r.json() : null;
```

### POST-এ CSRF token

**ফাইল:** `HMS.Web/wwwroot/js/notifications.js`

```javascript
function csrf() {
    // Prefer meta tag (always present via _Layout.cshtml), fall back to form field
    var meta = document.querySelector('meta[name="csrf-token"]');
    if (meta) return meta.getAttribute('content');
    var el = document.querySelector('input[name="__RequestVerificationToken"]');
    return el ? el.value : '';
}
```

`_Layout`-এর `<meta name="csrf-token">` থেকে token নিয়ে `RequestVerificationToken` header-এ পাঠানো হয়। [অধ্যায় ১৮](#ch-binding)-এর token-টাই।

### নিজের হাতে HTML বানালে escape

**ফাইল:** `HMS.Web/wwwroot/js/notifications.js`

```javascript
function esc(s) { if (!s) return ''; return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
```

Razor-এর `@` নিজে encode করে, কিন্তু JavaScript-এ `innerHTML = '...' + name` করলে কেউ করে না। তাই হয় `esc(name)`, নয় `textContent = name`। দ্বিতীয়টা সবচেয়ে সহজ আর নিরাপদ।

**নিজে করো:** `list-filter.js` পুরোটা পড়ো, ৮৩ লাইন। `data-no-filter` দেওয়া row-র কী হয়?

<a id="ch-jquery"></a>

## অধ্যায় ৩৬: jQuery

jQuery একটা library, DOM-এর কাজ ছোট করে লেখার জন্য। HMS-এর বেশির ভাগ পাতায় এটাই।

### Selector আর chain

| jQuery | সাধারণ JavaScript |
|---|---|
| `$('#id')` | `document.getElementById('id')` |
| `$('.cls')` | `document.querySelectorAll('.cls')` |
| `$('#x').val()` | `el.value` |
| `$('#x').val('5')` | `el.value = '5'` |
| `$('#x').text('a')` | `el.textContent = 'a'` |
| `$('#x').html('<b>a</b>')` | `el.innerHTML = '<b>a</b>'` |
| `$('#x').addClass('is-invalid')` | `el.classList.add('is-invalid')` |
| `$('#x').hide()`, `.show()` | `el.style.display = ...` |
| `$('#x').prop('disabled', true)` | `el.disabled = true` |
| `$('#x').attr('name')` | `el.getAttribute('name')` |
| `$('#x').data('price')` | `el.dataset.price` |

`$('#x')` সবসময় একটা jQuery object দেয়, element না থাকলেও। তাই নেই এমন element-এ `.val()` করলে error আসে না, `undefined` আসে। আছে কি না জানতে `$('#x').length`।

প্রায় সব method নিজেকেই ফেরত দেয়, তাই শিকল করা যায়:

```javascript
$('#qp_FirstName').addClass('is-invalid').trigger('focus');
```

`$` দিয়ে শুরু variable (`$form`, `$card`) মানে "এর ভেতরে jQuery object আছে"। শুধু রীতি, ভাষার নিয়ম নয়।

### Ready

```javascript
$(function () { ... });                 // এই দুটো একই
$(document).ready(function () { ... });
```

### this

**ফাইল:** `HMS.Web/wwwroot/js/site.js`

```javascript
/* ── DOM name-suffix rearrange (dynamic rows) ── */
function rearrangeNameSuffix(selector) {
    $(selector).find('tr').each(function (index) {
        $(this).find(':input').each(function () {
            var oldN = $(this).attr('name');
            if (!oldN) return;
            $(this).attr('name', oldN.replace(/\[\d+\]/, '[' + index + ']'));
        });
    });
}
```

`.each` বা event-এর ভেতরে `this` হলো সেই মুহূর্তের element (সাধারণ DOM)। `$(this)` করলে jQuery-র method পাওয়া যায়।

**ফাঁদ:** arrow function (`() => ...`)-এর নিজের `this` নেই। jQuery-র `.each`-এ arrow function দিলে `$(this)` ভুল জিনিস হবে।

### Event delegation: পরে আসা element-এর জন্য

```javascript
$('.row-qty').on('input', f);                  // এখন যেগুলো আছে শুধু তাদের
$(document).on('input', '.row-qty', f);        // এখন আর ভবিষ্যৎ, সবার
```

দ্বিতীয়টায় `document` শোনে। Event ওপরে উঠে এলে দেখে সেটা `.row-qty` থেকে এসেছে কি না। AJAX দিয়ে বা button চেপে যোগ করা row-র জন্য এটাই লাগে।

**ফাইল:** `HMS.Web/wwwroot/js/site.js`

```javascript
/* ── Form submit → show loader ── */
$(document).on('submit', 'form', function () {
    var $form = $(this);
    if ($form.hasClass('no-loader')) return;

    var valid = true;
    if ($.fn.valid) {
        try { valid = $form.valid(); } catch (e) { valid = true; }
    }
    if (valid) window.showLoader();
});
```

এক লাইনে পুরো project-এর সব form-এ loader। Form valid না হলে দেখায় না, কারণ তখন submit হচ্ছে না।

### Plugin

jQuery-তে `$.fn.x = function` যোগ করলে `$(...).x()` ডাকা যায়। Select2, datepicker, validate সব এভাবে:

```javascript
$('.select2').select2({ width: '100%', placeholder: '— None —', allowClear: true });
$('.bs-datepicker').datepicker({ format: 'dd-M-yyyy', autoclose: true });
```

HMS Bootstrap 5 ব্যবহার করে, যেখানে jQuery-র `.modal()` আর নেই। পুরোনো পাতাগুলো যাতে না ভাঙে, নিজেরাই বসিয়ে দেওয়া হয়েছে:

**ফাইল:** `HMS.Web/wwwroot/js/hms-sidebar.js`

```javascript
/* ── Bootstrap 5 modal: jQuery bridge ── */
/* Allows legacy $(...).modal('show') calls to work with BS5 */
if (typeof $ !== 'undefined' && typeof bootstrap !== 'undefined' && bootstrap.Modal) {
    $.fn.modal = function (action) {
        var el = this[0];
        if (!el) return this;
        var instance = bootstrap.Modal.getOrCreateInstance(el);
        if (action === 'show')   instance.show();
        if (action === 'hide')   instance.hide();
        if (action === 'toggle') instance.toggle();
        if (action === 'dispose') instance.dispose();
        return this;
    };
}
```

**Select2-র দুটো ফাঁদ:**

1. Modal-এর ভেতরে `dropdownParent: $('#addItemModal')` না দিলে তালিকা modal-এর পেছনে খোলে, search ঘরে লেখা যায় না।
2. Code দিয়ে মান বদলালে `.trigger('change')` লাগে, না হলে পর্দায় পুরোনোটাই থাকে।

<a id="ch-ajax"></a>

## অধ্যায় ৩৭: AJAX: পাতা না বদলে server-এর সঙ্গে কথা

### চার রকম ডাক

| ডাক | কখন |
|---|---|
| `$.getJSON(url, data, fn)` | data আনা, উত্তর JSON |
| `$.get(url, data, fn)` | HTML-এর টুকরো আনা (partial) |
| `$.post(url, data).done(fn).fail(fn)` | কিছু বদলানো |
| `$.ajax({...})` | ওপরের সব, পুরো নিয়ন্ত্রণ |

### URL কোথা থেকে আসে

**ফাইল:** `HMS.Web/Areas/ACARE/Views/Invoice/Add.cshtml`

```html
var URL_SEARCH_PATIENTS = '@Url.Action("SearchPatients",         "Registration", new { area = "ACARE" })';
var URL_CATEGORIES = '@Url.Action("GetMedicalServicesCategories", "Invoice", new { area = "ACARE" })';
var URL_CATEGORY_INFO = '@Url.Action("GetCategoryInfo",        "Invoice", new { area = "ACARE" })';
var URL_LOAD_PAYMENT = '@Url.Action("LoadPaymentTable",       "Invoice", new { area = "ACARE" })';
var URL_SERVICE_BY_ID = '@Url.Action("GetMedicalServicesById",          "Invoice", new { area = "ACARE" })';
var URL_DOCTOR_CATEGORY_SVCS = '@Url.Action("GetServicesByDoctorAndCategory",  "Invoice", new { area = "ACARE" })';
var URL_DOCTOR = '@Url.Action("GetDoctor",                "Invoice", new { area = "ACARE" })';
```

এই file `.cshtml`, তাই server প্রথমে `@Url.Action(...)`-কে আসল URL বানিয়ে দেয়। Browser পায় `var URL_CATEGORIES = '/ACARE/Invoice/GetMedicalServicesCategories';`।

**`.js` file-এ `@Url.Action` চলে না**, কারণ সেটা server দিয়ে যায় না। আলাদা `.js` লিখলে URL view থেকে পাঠাতে হয়, যেমন `splitPayment.init({ loadCardUrl: '...' })`।

### পুরো একটা উদাহরণ: নতুন patient, invoice পাতা থেকেই

**ফাইল:** `HMS.Web/Areas/ACARE/Views/Invoice/Add.cshtml`

```html
function submitQuickPatient() {
    var firstName = $('#qp_FirstName').val().trim();
    if (!firstName) {
        $('#qp_FirstName').addClass('is-invalid').trigger('focus');
        qpToast('error', 'Patient first name is required');
        return;
    }
    if (qpRegistering) return;   // guard against double-click
    qpRegistering = true;
    confirmIfDuplicatePatient(
        { firstName: firstName, mobile: $('#qp_Mobile').val(), dob: $('#qp_Dob').val() },
        function () { registerQuickPatient(firstName); },
        function () { qpRegistering = false; });
}
@* ... *@
function registerQuickPatient(firstName) {
    $.post(URL_REGISTER_PATIENT_QUICK, {
        firstName: firstName,
        lastName: $('#qp_LastName').val().trim(),
        mobile: $('#qp_Mobile').val().trim(),
        gender: $('#qp_Gender').val(),
        age: $('#qp_Age').val(),
        dob: $('#qp_Dob').val()
    }).done(function (res) {
        qpRegistering = false;
        if (!res || !res.success) {
            qpToast('error', res && res.message ? res.message : 'Registration failed');
            return;
        }
        $('#quickPatientModal').modal('hide');
        clearQuickPatientForm();
        var mrn = res.patientId || '';
        $('#patientIdInput').val(mrn);
        if (mrn) {
@* ... *@
        }
    }).fail(function () {
        qpRegistering = false;
        qpToast('error', 'Registration failed');
    });
}
```

যা শেখার:

- নাম ফাঁকা হলে server-এ যাওয়াই হয় না।
- `qpRegistering` পাহারা দেয়, দুবার চাপলে দুবার registration হবে না। `done` আর `fail` দুই জায়গাতেই আবার `false`, না হলে একবার ব্যর্থ হলে button আর কাজ করত না।
- `res.success` দেখে। HTTP 200 মানে কাজ হয়েছে তা নয়, server ভদ্রভাবে "না" বলতে পারে।
- `confirmIfDuplicatePatient(patient, proceed, cancel)`: দুটো function দেওয়া হলো। একই মানুষ আগে থাকলে user ঠিক করবে কোনটা চলবে।

**ফাইল:** `HMS.Web/wwwroot/js/patient-duplicate-check.js`

```javascript
$.ajax({
    url: '/ACARE/Registration/CheckDuplicates',
    method: 'POST',
    data: patient,
    traditional: true
}).then(warn, function () { proceed(); });
```

`.then(সফল, ব্যর্থ)`। পরীক্ষা ব্যর্থ হলেও `proceed()`, কারণ duplicate দেখার সুবিধা নষ্ট হলে registration আটকানো উচিত নয়।

### পুরোনো পথ: ajax-call.js

**ফাইল:** `HMS.Web/wwwroot/js/ajax-call.js`

```javascript
function ajaxCall(url, paramData, callback, method, obj, blockI = false) {
    //console.log("ajax");
    method = method == null ? "POST" : method;
    if (blockI) {
        blockUI();
    }
    $.ajax({

        type: method,
        url: url,
        //data: JSON.stringify(paramData),
        data: paramData,
        //contentType: "application/json; charset=utf-8",
        dataType: "json",
        success: function (response) {
            console.log("pir");
            // $.unblockUI();
            if (callback == 'renderDeleteItem') {
                renderDeleteItem(response);
            }
            else if (callback == 'renderActiveInactiveItem') {
                renderActiveInactiveItem(response);
            }
            else if (callback == 'renderUpdateStatusItem') {
                renderUpdateStatusItem(response);
            }
```

এখানে callback function না দিয়ে তার **নাম** দেওয়া হয় (`"renderDeleteItem"`), আর লম্বা if/else দিয়ে মেলানো। নতুন পাতায় নতুন নাম লাগলে এই file-এও একটা `else if` যোগ করতে হয়, না হলে কিছুই হয় না, error-ও আসে না।

পুরোনো list পাতায় এটা দেখবে। নতুন code-এ সরাসরি `$.getJSON` বা `$.post`।

### Delete-এর পুরো শিকল

```text
trash icon  onclick="delete_Data('id')"          (Index.cshtml)
   → delete_confirm(url, {id})                   (custom-alert.js)
   → SweetAlert: "Are you sure?"  → Confirm
   → ajaxCall(url, {id}, "renderDeleteItem")     (ajax-call.js)
   → BankController.Delete(id) → Json(true)
   → renderDeleteItem → "Deleted!" → location.reload()
```

**ফাইল:** `HMS.Web/wwwroot/js/custom-alert.js`

```javascript
function delete_confirm(url, paramData) {
    swalInit.fire({
        title: 'Are you sure want to delete?',
        type: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Confirm'
    }).then(function (result) {
        if (result.value) {
            ajaxCall(url, paramData, "renderDeleteItem");
        }
    });

}
```

### একই পাতায় edit

**ফাইল:** `HMS.Web/Areas/ACARE/Views/AddressType/Index.cshtml`

```html
            var paramData = { id: id };
            ajaxCall(url, paramData, "renderAddressTypeEntryLoad");
        }
        function renderAddressTypeEntryLoad(data) {
            var editUrl = '@Url.Action("Edit", "AddressType", new { area = "ACARE" })';
            $('#AddressTypeCreateForm').attr('action', editUrl);
            $("#Id").val(data.id);
            $("#ConfigKey").val(data.configKey);
            $("#ConfigValue").val(data.configValue);
            $("#InitialConfigValue").val(data.configValue);
            $("#submitButton").html('<i class="fa fa-save"></i> Update');
        }
    </script>
}
```

`getDataForEdit` server থেকে row আনে, তারপর form ভরে, `action` বদলে Edit করে, button-এর লেখা `Update` করে। Form একটাই, কাজ দুটো।

`InitialConfigValue`-তে পুরোনো নাম রাখা হয় `[Remote]`-এর জন্য, নিজের নামকেই "আগে থেকে আছে" না বলতে।

### AJAX কাজ না করলে

`F12` → **Network** tab → লাল লাইনটা:

| Status | মানে | দেখো |
|---|---|---|
| 400 | token নেই, বা data ভুল | CSRF token পাঠাচ্ছ? |
| 401 / 302 → Login | session শেষ | আবার login |
| 403 | permission নেই | [অধ্যায় ৩৩](#ch-rbacui) |
| 404 | URL ভুল | `[Area]` আছে? action-এর নাম? |
| 405 | GET/POST মেলেনি | `[HttpPost]` আছে, `$.get` দিয়েছ? |
| 500 | server-এ exception | `Logs/` folder বা Visual Studio-র Output |
| 200 কিন্তু কিছু হয় না | উত্তরের রূপ আলাদা | Response tab-এ JSON দেখো |

<a id="ch-rows"></a>

## অধ্যায় ৩৮: বাড়তে-কমতে থাকা row: invoice আর split payment

HMS-এর সবচেয়ে বেশি JavaScript এই ধরনের: bill-এর line, order-এর item, একাধিক payment।

### Row বানানো

**ফাইল:** `HMS.Web/Areas/ACARE/Views/Invoice/Add.cshtml`

```html
function addRowToTable(catName, docName, svcHtml, svcId, price, discount, qty, date, total, maxDisc, lineId, radOrderId) {
    $('#emptyRow').remove();
    var idx = rowCount++;
    var tr = $('<tr>').attr('data-row-idx', idx);

    // Display cells
    tr.append($('<td>').addClass('row-num').text(rowCount));
    tr.append($('<td>').text(catName));
    tr.append($('<td>').text(docName));
    tr.append($('<td>').html('<strong>' + svcHtml + '</strong>'));
    tr.append($('<td>').append(
        $('<input>').attr({
            type: 'date', name: 'BillingItems[' + idx + '].Date',
            class: 'form-control form-control-sm', value: date
        })
    ));
    tr.append($('<td>').text(parseFloat(price).toFixed(2)));
    tr.append($('<td>').append(
        $('<input>').attr({
            type: 'number', name: 'BillingItems[' + idx + '].DiscountAmount',
            class: 'form-control form-control-sm row-discount',
            min: 0, step: '0.01', value: parseFloat(discount).toFixed(2)
        })
            .data('maxDiscPct', maxDisc).data('price', price)
            .on('input', function () { recalcRow($(this).closest('tr')); })
    ));
    tr.append($('<td>').append(
        $('<input>').attr({
            type: 'number', name: 'BillingItems[' + idx + '].Quantity',
            class: 'form-control form-control-sm row-qty',
            min: 1, value: qty
        })
            .on('input', function () { recalcRow($(this).closest('tr')); })
    ));
```

`$('<tr>')` মানে নতুন `<tr>` বানাও, এখনো পাতায় নেই। শেষে `$('#itemTbody').append(tr)` করলে দেখা যায়।

মূল কথা `name: 'BillingItems[' + idx + '].Quantity'`। Submit-এর সময় MVC এই নাম দেখে `List<BillingItem>` বানায় ([অধ্যায় ১৮](#ch-binding))।

`.data('price', price)`: দামটা element-এর সঙ্গে বেঁধে রাখা, HTML-এ দেখা যায় না। পরে `recalcRow` পড়ে।

`.on('input', ...)` element বানানোর সময়ই জোড়া, তাই এখানে delegation লাগেনি।

### Row মুছলে নম্বর আবার সাজানো

**ফাইল:** `HMS.Web/Areas/ACARE/Views/Invoice/Add.cshtml`

```html
function reindexRows() {
    var newIdx = 0;
    $('#itemTbody tr[data-row-idx]').each(function () {
        var tr = $(this);
        tr.attr('data-row-idx', newIdx);
        tr.find('.row-num').text(newIdx + 1);
        tr.find('input,select').each(function () {
            var nm = $(this).attr('name');
            if (nm) $(this).attr('name', nm.replace(/BillingItems\[\d+\]/, 'BillingItems[' + newIdx + ']'));
        });
        newIdx++;
    });
    rowCount = newIdx;
}
```

০, ১, ২ থেকে ১ মুছলে থাকে ০, ২। MVC ১ না পেয়ে থেমে যেত, ২ নম্বর item bill থেকে হারিয়ে যেত, কোনো error ছাড়া। তাই regex দিয়ে নামের সংখ্যাটা বদলে দেওয়া হয়।

### হিসাব

**ফাইল:** `HMS.Web/Areas/ACARE/Views/Invoice/Add.cshtml`

```html
function recalcRow(tr) {
    var price = parseFloat(tr.find('.row-discount').data('price')) || 0;
    var discount = parseFloat(tr.find('.row-discount').val()) || 0;
    var qty = parseFloat(tr.find('.row-qty').val()) || 1;
    // Cap discount at unit price (can't discount more than the price itself)
    if (discount > price) {
        discount = price;
        tr.find('.row-discount').val(discount.toFixed(2));
    }
    var total = (price - discount) * qty;
    tr.find('.row-total').find('strong').text(total.toFixed(2));
    tr.find('.row-total-hidden').val(total.toFixed(2));
    totalCalculation();
}
```

ছাড় দামের বেশি হলে দামের সমান করে দেয়। তারপর এই row, তারপর পুরো bill।

**এই হিসাব শুধু চোখের জন্য।** Browser থেকে আসা সংখ্যা যে কেউ বদলাতে পারে। টাকার আসল হিসাব আর নিয়ম server-এ।

### একই জিনিস, গুছিয়ে: split-payment.js

Invoice-এর payment-এর code অন্য পাতাতেও দরকার হলো। কপি না করে আলাদা module:

**ফাইল:** `HMS.Web/wwwroot/js/split-payment.js`

```javascript
    function init(options) {
        cfg = options;

        $(cfg.checkbox).on('change', function () {
            var $chk = $(this);
            if ($chk.is(':checked')) {
                addCard($chk.val(), $chk.data('pay-type-name'));
            } else {
                removeCard($chk.val());
            }
        });

        // Server-rendered cards (an Edit form, or a redisplayed form that failed
        // validation) are already in the DOM and need the same wiring.
        cards().each(function () { bindCard($(this)); });
        recalculate();
    }

    return {
        init: init,
        recalculate: recalculate,
        reindex: reindex,
        validate: validate,
        removeCard: removeCard
    };
})();
```

- IIFE-র ফল `splitPayment`-এ। ভেতরের `cfg`, `cards()`, `num()` বাইরে থেকে দেখা যায় না। বাইরে যায় শুধু `return { ... }`-এর নামগুলো। এর নাম **module pattern**।
- পাতার id-গুলো code-এ লেখা নেই, `options` দিয়ে আসে। তাই যেকোনো পাতায় চলে।

**ফাইল:** `HMS.Web/wwwroot/js/split-payment.js`

```javascript
function bindCard($card) {
    $card.find('[data-pay-amount]').off('input.splitPay').on('input.splitPay', recalculate);
}
```

`'input.splitPay'`-এর `.splitPay` হলো event-এর ডাকনাম। `.off('input.splitPay')` শুধু এই code-এর লাগানো listener সরায়, অন্যদেরটা রাখে। না হলে একই card-এ দুবার জুড়ে দুবার হিসাব হতো।

File-এর মাথার comment-টা পড়ো। কেন ACARE-এর code থেকে আলাদা, আর কেন server-ই শেষ কথা, দুটোই লেখা।

**নিজে করো:** তিনটা item যোগ করে মাঝেরটা মোছো। `F12` → Elements-এ দেখো `name` কীভাবে বদলায়।

---

# ভাগ ৯: আসল কাজগুলো code-এ কীভাবে হয়

<a id="ch-registration"></a>

## অধ্যায় ৩৯: Patient registration: নম্বর, save, login

OPD-র পথটা এমন:

```text
Registration → Appointment (Pending) → Invoice → টাকা → Serial + Confirmed → Journal
```

এই অধ্যায়ে প্রথমটা, বাকিগুলো পরের তিন অধ্যায়ে।

### নম্বর তৈরি

**ফাইল:** `HMS.Services/GenerateNumberService.cs`

```csharp
public async Task<string> GenerateReqNoAsync(EnumFormCodes formCode)
{
    int countOfEntry = await GetCountAsync(x => x.Created.Year == DateTime.Now.Year);
    string rwNo = DateTime.Now.ToString("yy") + ((int)formCode).ToString("00") + (countOfEntry + 1).ToString("00000");
    return rwNo;
}
```

Registration-এর form code ২৫। ২০২৬ সালের প্রথম patient: `26` + `25` + `00001` = `262500001`।

- `ToString("yy")`: সালের শেষ দুই অঙ্ক।
- `((int)formCode).ToString("00")`: enum-এর সংখ্যা, দুই ঘরে।
- `(count + 1).ToString("00000")`: এ বছর কতগুলো হয়েছে তার পরেরটা, পাঁচ ঘরে।

`GenerateNumberService<TEntity>` generic। `IGenerateNumberService<Patient>` চাইলে patient গোনে, `<JournalEntry>` চাইলে journal। `Startup`-এ একবারই `typeof(IGenerateNumberService<>)` নিবন্ধন করা, একে বলে **open generic**।

**সীমা:** "গোনো, এক যোগ করো" পদ্ধতিতে একই মুহূর্তে দুজন একই নম্বর পেতে পারে ([অধ্যায় ২৩](#ch-concurrency))। এজন্য project-এ পরে `sys_document_sequences` table-ভিত্তিক একটা allocator যোগ হয়েছে। নতুন জায়গায় সেটা দেখো।

### Save

**ফাইল:** `HMS.Services/Areas/ACARE/RegistrationService.cs`

```csharp
    await _unitOfWork.RegistrationRepository.AddAsync(RegistrationEntry);
    await _unitOfWork.CompleteAsync();

    // The ApplicationUser is created through Identity's own UserManager, which
    // resolves its own DbContext instance — so it can't share the DB transaction
    // the Patient row was just saved in (ApplicationDbContext is Transient). If
    // login provisioning fails for any reason, the whole registration must fail
    // too, so compensate by hard-deleting the just-inserted Patient row (nothing
    // else references it yet) and let the error propagate to the caller.
    try
    {
        await CreatePatientLoginAsync(RegistrationEntry);
    }
    catch
    {
        await _unitOfWork.RegistrationRepository.DeleteFromDBAsync(RegistrationEntry);
        await _unitOfWork.CompleteAsync();
        throw;
    }

    return RegistrationEntry.Id;
}
```

দুই ধাপ: patient save, তারপর তার portal login। দ্বিতীয়টা ব্যর্থ হলে প্রথমটা উল্টে দেওয়া ([অধ্যায় ১১](#ch-exceptions))।

Login-এর নাম অনন্য হতে হয়, তাই `ResolveUniqueUserNameAsync`। Role `Patient` না থাকলে থেমে যায়, অর্ধেক কাজ রেখে যায় না।

### একই মানুষ দুবার

Registration-এর আগে JavaScript `CheckDuplicates` ডাকে, আর `FindDuplicatesAsync` ID নম্বর, mobile, জন্মতারিখ, নাম মিলিয়ে সন্দেহজনক পাঁচজন দেয়। Mobile মেলানো হয় শেষ দশ অঙ্ক দিয়ে, কারণ কেউ `+880` দিয়ে লেখে, কেউ দেয় না।

তবু দুবার হয়ে গেলে "merge" করা যায়, এক record আরেকটায় মিশে যায়। তারপর পুরোনোটায় নতুন কিছু লেখা আটকায় `ApplicationDbContext.SaveChangesAsync`, যেটা [অধ্যায় ৭](#ch-oop)-তে দেখেছ।

<a id="ch-serial"></a>

## অধ্যায় ৪০: Appointment আর serial-এর হিসাব

### নিয়মটা আগে বোঝো

- Appointment নিলে `Pending`, কোনো serial নেই।
- টাকা পুরো দিলে `Confirmed`, তখনই serial।
- যে আগে টাকা দেয়, সে আগের serial পায়। আগে booking দিলে নয়।
- Serial মানে doctor-এর দিনের slot-এর অবস্থান। ছোট serial মানেই আগের সময়।
- Slot-এর মাপ সেই doctor-এর সবচেয়ে ছোট service যত মিনিট, না থাকলে ১৫।

### হিসাব আলাদা, database আলাদা

`AppointmentSerialPlanner`-এ শুধু হিসাব। File-এর মাথায় লেখা "no database, no clock"। এখনকার সময়ও parameter হয়ে আসে। তাই ঘড়ি বা database ছাড়াই test করা যায়।

**ফাইল:** `HMS.Services/Areas/ACARE/AppointmentSerialPlanner.cs`

```csharp
public static List<SerialCell> BuildDay(IEnumerable<(TimeSpan Start, TimeSpan End)> sessions, int slotMinutes)
{
    var cells = new List<SerialCell>();
    if (slotMinutes <= 0) return cells;
    var slot = TimeSpan.FromMinutes(slotMinutes);
    var free = TimeSpan.Zero;

    void Fill(TimeSpan from, TimeSpan to, bool isExtra)
    {
        for (var start = from; start + slot <= to; start += slot)
        {
            cells.Add(new SerialCell(cells.Count + 1, start, start + slot, isExtra));
            free = start + slot;
        }
    }

    foreach (var (start, end) in sessions.OrderBy(s => s.Start))
        Fill(start > free ? start : free, end, false);
    if (cells.Count > 0) Fill(free, TimeSpan.FromDays(1), true);
    return cells;
}
```

ধরো doctor বসেন ৯:০০–৯:২০ আর ১৭:০০–১৭:২০, slot ১০ মিনিট।

1. `cells` ফাঁকা, `free` = ০০:০০।
2. `sessions.OrderBy(s => s.Start)`: সকালেরটা আগে, যে ক্রমেই দেওয়া হোক।
3. `Fill(9:00, 9:20, false)`: serial 1 = ৯:০০, serial 2 = ৯:১০। `free` = ৯:২০।
4. `Fill(17:00, 17:20, false)`: serial 3 = ১৭:০০, serial 4 = ১৭:১০। **নম্বর আবার ১ থেকে শুরু হয় না।**
5. `Fill(17:20, 24:00, true)`: ১৭:২০ থেকে রাত ১২টা পর্যন্ত বাড়তি, serial 5 থেকে।

`start > free ? start : free` কেন? দুটো session যদি একে অপরের ওপর পড়ে (৯–১১ আর ১০–১২), একই সময় দুবার যাতে না আসে।

`Fill` একটা local function, `cells` আর `free` বাইরে থেকে নেয় (closure)।

### কোথায় বসবে

**ফাইল:** `HMS.Services/Areas/ACARE/AppointmentSerialPlanner.cs`

```csharp
public static SerialPlace FindNext(IList<SerialCell> cells, IList<TakenPlace> taken, int needed, TimeSpan? now)
{
    foreach (var extra in new[] { false, true })
    {
        var pool = cells.Where(c => c.IsExtra == extra).ToList();
        for (var i = 0; i < pool.Count; i++)
        {
            var place = PlaceAt(pool, taken, i, needed, now);
            if (place != null) return place;
        }
    }
    return null;
}
// ...
private static SerialPlace PlaceAt(List<SerialCell> pool, IList<TakenPlace> taken, int index, int needed, TimeSpan? now)
{
    if (index + needed > pool.Count) return null;
    // The slot running right now can still be given; one that has ended cannot.
    if (now.HasValue && pool[index].End <= now.Value) return null;
    for (var i = index; i < index + needed; i++)
    {
        if (IsTaken(pool[i], taken)) return null;
        // In a row means without the break between two sessions.
        if (i > index && pool[i].Start != pool[i - 1].End) return null;
    }
    return new SerialPlace(pool[index].Serial, pool[index].Start, pool[index + needed - 1].End, pool[index].IsExtra);
}
```

`FindNext` আগে সাধারণ slot (`extra = false`), তারপর বাড়তি (`true`)। প্রতিটা জায়গায় `PlaceAt` চেষ্টা করে, প্রথম যেটা `null` নয় সেটাই।

`PlaceAt`-এর চারটা প্রশ্ন:

1. যতগুলো slot লাগবে, ততগুলো বাকি আছে?
2. সময় পেরিয়ে গেছে? এখন চলছে এমন slot দেওয়া যাবে, শেষ হয়ে গেছে এমন নয়।
3. প্রতিটা slot খালি?
4. পরপর? সকালের শেষ আর বিকেলের প্রথম slot নম্বরে পাশাপাশি, কিন্তু সময়ে নয়।

২০ মিনিটের service হলে `CellsNeeded` দেয় ২, তাই দুটো পাশাপাশি slot লাগে।

### খালি কি না

**ফাইল:** `HMS.Services/Areas/ACARE/AppointmentSerialPlanner.cs`

```csharp
// By time, so visits booked before serials existed still block their slot; and by
// number, so changing the slot length cannot hand out a serial twice.
public static bool IsTaken(SerialCell cell, IEnumerable<TakenPlace> taken)
    => taken.Any(t => t.Serial == cell.Serial
        || (t.Start.HasValue
            && t.Start.Value < cell.End
            && (t.End ?? t.Start.Value + (cell.End - cell.Start)) > cell.Start));
```

দুভাবে দেখা হয়: serial মেলে, অথবা সময় একে অপরকে ছোঁয়। দুটো সময় ছোঁয় কি না দেখার সূত্র মনে রাখো: `A.Start < B.End && A.End > B.Start`। Roster, OT booking, গাড়ির trip সব জায়গায় এটাই।

### Database সহ পুরো কাজ

**ফাইল:** `HMS.Services/Areas/ACARE/AppointmentSerialService.cs`

```csharp
public async Task<bool> ReserveAsync(Guid appointmentId)
{
    var stored = await GetStoredAsync(appointmentId)
        ?? throw new InvalidOperationException("Appointment not found.");

    await using var tx = await LockDayAsync(stored.DoctorId, stored.AppointmentDate);
    var visit = await LoadForUpdateAsync(appointmentId);

    if (visit.Status == EnumAppointmentStatus.Cancelled)
        throw new InvalidOperationException("This appointment was cancelled. Book a new one before taking the payment.");
    if (visit.Status != EnumAppointmentStatus.Pending) return false;

    if (visit.DoctorId.HasValue && visit.AppointmentDate.HasValue)
    {
        visit.IsExactTime = visit.AppointmentStartTime.HasValue;
        var place = await FindPlaceAsync(visit, visit.Id);
        Give(visit, place);
    }
    visit.Status = EnumAppointmentStatus.Confirmed;
    await SaveAsync(tx);
    return true;
}
```

1. Appointment পড়ো, doctor আর দিন জানতে।
2. সেই doctor-দিনের তালা নাও ([অধ্যায় ২৩](#ch-concurrency))।
3. **আবার পড়ো।** তালার জন্য দাঁড়িয়ে থাকার সময় কেউ বদলে থাকতে পারে। `LoadForUpdateAsync`-এর ভেতরে `ReloadAsync()` এই কাজ করে।
4. বাতিল হলে থামো। আগেই confirmed হলে `false` (দুবার ডাকলে ক্ষতি নেই)।
5. জায়গা খোঁজো, বসাও, save, commit।

"তালা নাও, আবার পড়ো, তারপর সিদ্ধান্ত" এই ক্রমটা যেকোনো lock-এর কাজে লাগবে।

### বদলানো, বাতিল আর ইতিহাস

**ফাইল:** `HMS.Entities/Areas/ACARE/AppointmentHistory.cs`

```csharp
// Null when nothing worth keeping changed.
public static AppointmentHistory Between(Appointment before, Appointment after, Guid? userId, string reason)
{
    var noteChanged = (before.Note ?? "") != (after.Note ?? "");
    if (!noteChanged
        && before.Status == after.Status
        && before.DoctorId == after.DoctorId
        && before.MedicalServiceId == after.MedicalServiceId
        && before.AppointmentDate?.Date == after.AppointmentDate?.Date
        && before.AppointmentStartTime == after.AppointmentStartTime)
        return null;

    reason = reason?.Trim();
```

`Between(before, after, ...)` দুটো অবস্থা মিলিয়ে একটা ইতিহাসের row বানায়। কিছু না বদলালে `null`, অর্থাৎ লেখার কিছু নেই। এমন static method যেটা object বানিয়ে দেয়, তাকে বলে **factory method**। ইতিহাস শুধু যোগ হয়, কখনো বদলায় না।

### টাকা না দেওয়া পুরোনো booking

**ফাইল:** `HMS.Web/Core/UnpaidAppointmentHostedService.cs`

```csharp
protected override async Task ExecuteAsync(CancellationToken stoppingToken)
{
    try
    {
        await Task.Delay(InitialDelay, stoppingToken);
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                var count = await Startup.AutofacContainer.Resolve<IAppointmentSerialService>().CancelUnpaidPastAsync();
                if (count > 0) _logger.LogInformation("Cancelled {Count} unpaid appointment(s) whose date has passed.", count);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Cancelling unpaid past appointments failed.");
            }
            await Task.Delay(Interval, stoppingToken);
        }
    }
    catch (OperationCanceledException) { }
}
```

App-এর সঙ্গে চলতে থাকা একটা loop। প্রতি ঘণ্টায় দেখে তারিখ পেরোনো unpaid booking আছে কি না, থাকলে বাতিল করে। ভেতরের `try/catch` জরুরি: একবার ব্যর্থ হলেও loop যেন মরে না যায়।

**নিজে করো:** Doctor বসেন ৯:০০–১০:০০, slot ১০ মিনিট। Serial 2 নেওয়া। একজনের service ২০ মিনিট। সে কোন serial পাবে? আগে হাতে করো, তারপর `AppointmentSerialTests`-এ `Longer_service_takes_serials_in_a_row` দেখো।

<a id="ch-invoice"></a>

## অধ্যায় ৪১: Invoice: টাকা নেওয়ার মুহূর্তে যা যা হয়

`InvoiceModel.cs` HMS-এর সবচেয়ে বড় file-গুলোর একটা, দুই হাজার তিনশোর বেশি লাইন। ভয় পেয়ো না, মূল গল্পটা একটা method-এ:

**ফাইল:** `HMS.Web/Areas/ACARE/Models/InvoiceModel.cs`

```csharp
public async Task<Guid> AddInvoiceAsync()
{
    await ValidateWaiverAsync();

    // Waiver Draft reopened on this page (no episode link): settle it in place.
    if (Id != Guid.Empty
        && !(EmergencyArrivalId.HasValue && EmergencyArrivalId.Value != Guid.Empty)
        && !(DcareRegistrationId.HasValue && DcareRegistrationId.Value != Guid.Empty)
        && await IsWaiverDraftAsync(Id))
        return await SettleWaiverDraftAsync();

    // Emergency arrival: the invoice + its line items already exist
    // (created at registration, accumulated on the EMERG side). This
    // page only takes payment, so update the money/status scalars on
    // the existing row and leave the line items untouched. The normal
    // appointment/walk-in insert path below runs unchanged.
    if (EmergencyArrivalId.HasValue && EmergencyArrivalId.Value != Guid.Empty)
        return await SettleEmergencyInvoiceAsync();

    // Day-care session: same pattern — the draft invoice and its lines
    // already exist on the DCARE side; this page only takes payment.
    if (DcareRegistrationId.HasValue && DcareRegistrationId.Value != Guid.Empty)
        return await SettleDcareInvoiceAsync();

    var patient = await FetchPatientAsync(PatientId);
    ValidateBillingItems();

    SetInvoiceProperties();
    SetDueTransactionDetails();

    // The appointment is confirmed together with the paid invoice + its items,
    // BEFORE the lab-order / journal-posting steps below. Those depend on
    // accounting config (default company, fiscal year, GL codes) and can throw
    // in incomplete setups; a journal hiccup must never leave a paid
    // appointment stuck on Pending.
    var invoiceId = await SaveWithSerialAsync(async () =>
    {
        Id = await CreateInvoiceAsync();
        await CreateBillingItemsAsync(Id);
        return Id;
    });

    // Open the LIS workflow for any newly billed lab tests so the lab
    // can begin sample collection without a separate LIS order entry.
    await EnsureLabOrdersForBilledLabTestsAsync(invoiceId);
    await EnsureRadOrdersForBilledStudiesAsync(invoiceId);
    await GetPaymentTransactions();
    await AddJournalEntry(invoiceId, patient);

    return invoiceId;
}
```

এই method সূচিপত্রের মতো পড়ো:

| ধাপ | কাজ |
|---|---|
| `ValidateWaiverAsync` | ছাড়ের অনুমোদন থাকলে সেটা কি ঠিক আছে? |
| তিনটা `if` | এটা কি আসলে পুরোনো bill-এর টাকা নেওয়া? (waiver draft, emergency, day care) |
| `FetchPatientAsync`, `ValidateBillingItems` | patient আছে? অন্তত একটা item আছে? |
| `SetInvoiceProperties`, `SetDueTransactionDetails` | নম্বর, অবস্থা, বাকি টাকা |
| `SaveWithSerialAsync` | serial ধরো, bill save করো |
| `EnsureLabOrders...`, `EnsureRadOrders...` | bill-এ lab বা X-ray থাকলে ওদের কাছে order পাঠাও |
| `GetPaymentTransactions` | cash, card, bank কে কত |
| `AddJournalEntry` | হিসাবের খাতায় লেখো |

বড় file পড়ার নিয়ম এটাই: আগে সবচেয়ে ওপরের method খুঁজে বের করো, সেটা সূচি হিসেবে পড়ো, তারপর যেটা দরকার শুধু সেটায় ঢোকো।

### ক্রমটা কেন এমন

মাঝখানের comment বলছে: bill আর serial আগে পাকা হয়, journal পরে। Journal-এর setup (GL code, fiscal year) অসম্পূর্ণ থাকলে exception হতে পারে। তাতে টাকা দেওয়া patient যেন `Pending`-এ আটকে না থাকে।

এর উল্টো পিঠও আছে: journal ব্যর্থ হলে bill আছে, হিসাবে নেই। তাই এই error log-এ গেলে গুরুত্ব দিয়ে দেখতে হয়।

### Serial আর bill একসঙ্গে

`SaveWithSerialAsync` তুমি [অধ্যায় ৯](#ch-lambdas)-তে দেখেছ। Serial **আগে** ধরা হয়, bill পরে। উল্টো হলে টাকা নেওয়া হয়ে যেত, তারপর দেখা যেত জায়গা নেই।

### তিন ধরনের bill, এক পাতা

- **সাধারণ:** নতুন invoice, নতুন item।
- **Emergency / day care:** invoice আর item অন্য module-এ আগেই তৈরি। এই পাতা শুধু টাকা নেয়। তাই `SettleEmergencyInvoiceAsync` item ছোঁয় না।
- **Waiver draft:** ছাড়ের অনুমোদনের জন্য রাখা draft আবার খোলা।

### Status আর টাকা

`TotalAmount`, `PaidAmount`, `DueAmount`, `Status` চারটা একসঙ্গে চলে। পুরো দিলে `Paid`। একদম free bill-এর কিছু দেওয়ার থাকে না, তাই `SaveWithSerialAsync`-এ `settled`-এর শর্তে সেটাও ধরা।

### Line তৈরি

**ফাইল:** `HMS.Web/Areas/ACARE/Models/InvoiceModel.cs`

```csharp
decimal discount = CalculateDiscount(mediService);
var billingItem = new BillingItem
{
    InvoiceId = invoiceId,
    MedicalServiceId = item.MedicalServiceId,
    // Mirror the LabTest link from the catalog row so downstream
    // hooks (LIS workflow seeding, lab worklist queries) can tell
    // a billed lab service apart from a plain medical service.
    LabTestId = mediService.LabTestId,
    // Same for radiology: this is what lets
    // EnsureRadOrdersForBilledStudiesAsync recognise an imaging
    // charge picked from the plain MedicalService dropdown.
    RadStudyTypeId = mediService.RadStudyTypeId,
    // Carried from the posted line, not from the catalog row: the
    // pending-radiology panel sets it when the clerk bills an order
    // RIS already raised. Present means "don't raise another order
    // for this line"; absent means this is a fresh charge.
    RadOrderId = item.RadOrderId,
    ServicePrice = mediService.ServiceFee ?? 0,
    DiscountAmount = discount,
```

`LabTestId`, `RadStudyTypeId` service থেকে কপি হয়, কারণ পরের ধাপ এগুলো দেখেই বোঝে কোন line lab-এর, কোনটা radiology-র। `RadOrderId` আসে form থেকে: order আগে থেকেই থাকলে নতুন করে বানাবে না।

`ServicePrice` line-এ কপি করে রাখা হয়, service-এর দিকে তাকিয়ে থাকা হয় না। কাল দাম বাড়লে আজকের bill যেন না বদলায়।

<a id="ch-journal"></a>

## অধ্যায় ৪২: হিসাবের খাতা: debit, credit, journal

### দুই মিনিটে হিসাববিজ্ঞান

প্রতিটা লেনদেন দুই জায়গায় লেখা হয়। এক জায়গায় debit, আরেক জায়গায় credit, আর দুটো সমান।

| খাতের ধরন | বাড়লে | কমলে |
|---|---|---|
| Asset (cash, পাওনা) | Debit | Credit |
| Expense (খরচ, ছাড়) | Debit | Credit |
| Income (আয়) | Credit | Debit |
| Liability (দেনা) | Credit | Debit |

Patient ৫০০ টাকার service নিল, ৫০০ দিল:

```text
সেবা দিলাম:   Debit  Patient পাওনা   500
              Credit Service আয়      500
টাকা পেলাম:   Debit  Cash            500
              Credit Patient পাওনা   500
```

শেষে patient-এর পাওনা শূন্য, cash ৫০০ বাড়ল, আয় ৫০০।

### HMS-এ যেভাবে রাখা

- `GlMaster`: হিসাবের খাত (GL account)।
- `JournalEntry`: একটা লেনদেনের মাথা (নম্বর, তারিখ, কোন bill থেকে)।
- `JournalEntryItem`: প্রতিটা লাইন। `DcType` = `"Debit"` বা `"Credit"`।

**HMS-এর নিজস্ব নিয়ম: credit-এর টাকা ঋণাত্মক।** তাই সব লাইন যোগ করলে শূন্য হলেই মিলেছে:

**ফাইল:** `HMS.Services/Areas/ACC/JournalEntryService.cs`

```csharp
// Credit lines are stored as NEGATIVE amounts throughout ACC, so a balanced entry sums to
// zero rather than to twice the total. Same tolerance as before: 0.01.
public static void EnsureBalanced(IList<JournalEntryItem> items)
{
    if (items != null && items.Any() && Math.Abs(NetSignedAmount(items)) > 0.01m)
    {
        throw new Exception("Journal entry is not balanced.");
    }
}
```

`0.01`-এর ছাড় দশমিকের গোলমালের জন্য। নিজে report লিখলে এই ঋণাত্মকের কথা মাথায় রাখবে।

### Invoice থেকে journal

**ফাইল:** `HMS.Web/Areas/ACARE/Models/InvoiceModel.cs`

```csharp
if (receivableAmount > 0)
{
    var revenueItemCr = new JournalEntryItem()
    {
        GlMasterId = (await _materialGLFindService.GetMaterialTransactionGlIdByCodeAsync("SRC", companyId)).Item2,
        Narration = "Revenue" + " - " + " ( Invoice: " + UniqueNo + ")",
        DcType = "Credit",
        AmountInDocCurrency = (-1) * receivableAmount,
        AmountInLocalCurrency = (-1) * receivableAmount,
        IsActive = true,
        SortOrder = i++
    };
    jeItems.Add(revenueItemCr);

    // Customer GL: (debit)
    if (commonPatientValuationId != Guid.Empty)
    {
        // Patient GL: (debit against revenue)
        var PatientItemDr = new JournalEntryItem()
        {
            GlMasterId = commonPatientValuationId.Value,
            Narration = "Patient Receivable:" + Patient?.PatientID,
            DcType = "Debit",
            AmountInDocCurrency = customarPaidAmount,
            AmountInLocalCurrency = customarPaidAmount,
            PatientId = PatientId,
            IsActive = true,
            SortOrder = i++
        };
        jeItems.Add(PatientItemDr);
    }
```

কোন টাকা কোন খাতে যাবে, সেটা code-এ লেখা নেই। একটা ছোট code দিয়ে খোঁজা হয় (`"SRC"` আয়, `"PSH"` patient পাওনা, `"DOSP"` ছাড়), আর কোন code-এ কোন খাত সেটা admin setup করে। হাসপাতাল ভেদে খাত আলাদা হয় বলে এভাবে।

Cash, card, bank-এর খাতও একইভাবে `PaymentGlResolver` দিয়ে, payment type ধরে।

### একই bill দুবার যেন না ওঠে

**ফাইল:** `HMS.Services/Areas/ACC/JournalEntryService.cs`

```csharp
// One journal per source document. Reversed entries are excluded so that a source whose
// journal was reversed can be posted again.
public static Expression<Func<JournalEntry, bool>> DuplicateSourcePredicate(EnumFormCodes formCode, Guid recordId)
{
    return x => !x.IsDeleted
        && x.FormCode == formCode
        && x.MaterialTransactionRecordId == recordId
        && x.Status != EnumJournalStatus.Reversed;
}
```

`FormCode` (কোন ধরনের কাগজ) আর `MaterialTransactionRecordId` (কোন কাগজ) মিলে এক উৎস। সেই উৎসের একটা journal থাকলে দ্বিতীয়টা আটকায়। উল্টে দেওয়া (`Reversed`) journal ধরা হয় না, যাতে আবার post করা যায়।

### ভুল journal মোছা হয় না

**ফাইল:** `HMS.Services/Areas/ACC/JournalEntryService.cs`

```csharp
JournalEntryItems = existJournal.JournalEntryItems.ToList().Select(x => new JournalEntryItem()
{
    GlMasterId = x.GlMasterId,
    CostCenterId = x.CostCenterId,
    Narration = x.Narration,
    DcType = x.DcType.ToLower() == "debit" ? "Credit" : "Debit",
    AmountInDocCurrency = -1 * x.AmountInDocCurrency,
    AmountInLocalCurrency = -1 * x.AmountInLocalCurrency
}).ToList()
```

উল্টো একটা journal বসে: debit হয় credit, টাকার চিহ্ন বদলায়। দুটো মিলে শূন্য। হিসাবে কিছু মুছে ফেললে auditor সূত্র পায় না, তাই এই নিয়ম।

<a id="ch-approval"></a>

## অধ্যায় ৪৩: অনুমোদনের যন্ত্র: state machine

ছাড়, purchase requisition এমন কাজে কারও অনুমোদন লাগে। HMS-এ সবার জন্য একটাই engine।

```text
             ┌─ Approve (শেষ ধাপ) ─► Approved
Submit ─► Pending ─┼─ Approve (আরও ধাপ আছে) ─► Pending, পরের ধাপ
             ├─ Reject ─► Rejected
             └─ Cancel / Withdraw ─► Cancelled
```

একটা জিনিস একসময়ে একটাই অবস্থায় থাকে, আর এক অবস্থা থেকে নির্দিষ্ট কয়েকটাতেই যাওয়া যায়। একে বলে **state machine**। HMS-এ appointment, invoice, lab order, OT, ভর্তি সবই তাই।

### Approve

**ফাইল:** `HMS.Services/ApprovalRequestService.cs`

```csharp
public async Task ApproveAsync(Guid requestId, Guid userId, decimal amount, string remarks)
{
    var (request, stages, currentStage) = await LoadActionableAsync(requestId, userId);
    if (request.RequestedById == userId)
        throw new InvalidOperationException("You raised this request, so another approver has to decide it.");

    var ceiling = request.ApprovedAmount ?? request.RequestedAmount;
    if (amount <= 0)
        throw new InvalidOperationException("Approved amount must be greater than zero.");
    if (amount > ceiling)
        throw new InvalidOperationException($"Approved amount cannot exceed {ceiling:N2}.");

    var now = DateTime.Now;
    await LogAsync(request, currentStage, userId, EnumApprovalAction.Approved, amount, remarks, now);

    request.ApprovedAmount = amount;
    var next = stages.FirstOrDefault(s => s.StageNo > currentStage.StageNo);
    if (next != null)
    {
        request.CurrentStageNo = next.StageNo;
    }
    else
    {
        request.CurrentStageNo = null;
        request.Status = EnumApprovalRequestStatus.Approved;
        request.ClosedAt = now;
    }
    request.LastModifiedBy = userId;
    request.LastModified = now;

    await _unitOfWork.ApprovalRequestRepository.UpdateAsync(request);
    await _unitOfWork.CompleteAsync();
}
```

- `LoadActionableAsync` আগেই দেখে নেয়: request আছে, এখনো `Pending`, আর তুমি এই ধাপের approver।
- নিজের request নিজে অনুমোদন করা যায় না।
- `ceiling`: আগের ধাপ ৫,০০০ অনুমোদন করলে পরের ধাপ তার বেশি দিতে পারে না, কম পারে।
- প্রতিটা সিদ্ধান্ত `LogAsync` দিয়ে লেখা থাকে।
- পরের ধাপ থাকলে সেখানে যায়, না থাকলে `Approved`।

`LoadActionableAsync`-এর একটা comment গুরুত্বপূর্ণ: ধাপগুলো আসে request-এ লেখা workflow থেকে, এখনকার policy থেকে নয়। মাঝপথে admin policy বদলালেও চলমান request আগের নিয়মেই শেষ হয়।

### নিজে state machine লিখলে

প্রতিটা action-এর শুরুতে **এখনকার অবস্থা** দেখো। Button লুকানো থাকলেও URL দিয়ে ডাকা যায়, আর দুজনের পর্দায় একই button একসঙ্গে থাকতে পারে।

<a id="ch-stock"></a>

## অধ্যায় ৪৪: Stock: এক দরজা দিয়ে ঢোকা-বেরোনো

`IStockLedgerService`-এর মাথার comment-এ একটা কড়া নিয়ম: **`ItemStock.QuantityStock` শুধু এই service বদলাতে পারবে।** Pharmacy-র নিজের আলাদা ledger আছে, সেখানেও একই নিয়ম।

**ফাইল:** `HMS.Services/Areas/IMS/StockLedgerService.cs`

```csharp
    var predicate = _mergeKeyStrategy.BuildMatchPredicate(warehouseId, productId, batchNo);

    // The WHERE clause includes QuantityStock >= qty, so the insufficient-stock guard is
    // part of this SAME atomic statement - never a separate read-then-check.
    var affected = await itemStockRepo.DecreaseQuantityAsync(predicate, qty);
    if (affected == 0)
    {
        var existing = await itemStockRepo.FindByMatchAsync(predicate);
        if (existing == null)
            throw new BusinessRuleException($"Batch '{batchNo}' was not found in the source warehouse.");

        throw new BusinessRuleException(
            $"Insufficient stock for batch '{batchNo}' - available {existing.QuantityStock ?? 0}, requested {qty}.");
    }

    await WriteMovementAsync(unitOfWork, movementRepo, warehouseId, productId, batchNo, -qty,
        movementType, referenceType, referenceId, actedById);
}
```

1. কোন warehouse, কোন product, কোন batch, মিলিয়ে row খোঁজার শর্ত।
2. কমাও, যদি যথেষ্ট থাকে। একটাই SQL ([অধ্যায় ২৩](#ch-concurrency))।
3. শূন্য row বদলালে কারণ খোঁজো: batch-ই নেই, নাকি পরিমাণ কম? User ঠিক বার্তা পায়।
4. `WriteMovementAsync`: কে, কখন, কেন, কত, সব একটা `StockMovement` row-তে। বেরোলে ঋণাত্মক।

তাই stock-এর হিসাব দুভাবে মেলানো যায়: এখনকার পরিমাণ = সব movement-এর যোগফল।

### Repository আর unit of work parameter হয়ে আসে কেন

**ফাইল:** `HMS.Services/Areas/IMS/StockLedgerService.cs`

```csharp
public async Task DecreaseStockAsync(
    IUnitOfWork unitOfWork, IItemStockRepository itemStockRepo, IStockMovementRepository movementRepo,
    Guid warehouseId, Guid productId, string batchNo, double qty,
    EnumStockMovementType movementType, EnumStockReferenceType referenceType, Guid referenceId, Guid actedById)
```

অন্য service-গুলো constructor-এ নিজের unit of work নেয়। এটা নেয় না, যে ডাকে সে নিজেরটা দেয়। কারণ stock কমা আর বিক্রির row একই transaction-এ থাকতে হবে। নিজের আলাদা `DbContext` থাকলে সেটা হতো না।

### এক কাজের একটাই মালিক

HMS-এ এই ধরন বারবার আসে:

| তথ্য | একমাত্র যে লেখে |
|---|---|
| Stock-এর পরিমাণ | `StockLedgerService` |
| Bed-এর অবস্থা | WBM-এর `BedStatusService` |
| Appointment-এর serial | `AppointmentSerialService` |

নতুন code লেখার সময় সরাসরি column বদলাতে ইচ্ছে হলে আগে খোঁজো, এর মালিক কে।

<a id="ch-infra"></a>

## অধ্যায় ৪৫: পেছনের জিনিস: event, hosted service, config, notification

### Event: এক module আরেকটাকে না চিনে খবর দেয়

Patient bed ছাড়লে bed পরিষ্কার করতে হবে। Bed দেখে WBM, পরিষ্কার দেখে HK। WBM যদি HK-র service সরাসরি ডাকত, দুটো module আঠার মতো লেগে যেত।

**ফাইল:** `HMS.Services/Areas/WBM/BedStatusService.cs`

```csharp
// Trigger the HK integration only on an actual transition INTO
// Cleaning. Dirty is deliberately not a trigger, and re-writing
// Cleaning during the same cycle is idempotent in HK.
if (saved && statusChanged && status == RoomUnitStatus.Cleaning && _events != null)
{
    await _events.PublishAsync(new RoomUnitCleaningStartedEvent
    {
        RoomUnitId = unit.Id,
        RoomId = unit.RoomId,
        WardId = unit.Room?.WardId,
        FloorId = unit.Room?.FloorId,
        AreaName = BuildAreaName(unit),
        PreviousStatus = previousStatus,
        Reason = ResolveCleaningReason(previousStatus),
        UserId = userId,
        OccurredAt = DateTime.Now
    });
}
```

WBM শুধু ঘোষণা করে "এই bed পরিষ্কার শুরু হলো"। কে শুনছে জানে না। HK-তে একজন শোনে:

**ফাইল:** `HMS.Services/Areas/HK/RoomUnitCleaningRequestHandler.cs`

```csharp
public sealed class RoomUnitCleaningRequestHandler : IEventHandler<RoomUnitCleaningStartedEvent>
{
    private readonly ICleaningRequestService _cleaningRequests;

    public RoomUnitCleaningRequestHandler(ICleaningRequestService cleaningRequests)
    {
        _cleaningRequests = cleaningRequests;
    }

    public Task HandleAsync(RoomUnitCleaningStartedEvent integrationEvent)
        => _cleaningRequests.EnsureForRoomUnitAsync(integrationEvent);
}
```

আর মাঝখানের পিয়ন:

**ফাইল:** `HMS.Services/Integration/EventDispatcher.cs`

```csharp
public async Task PublishAsync<TEvent>(TEvent integrationEvent)
{
    if (integrationEvent == null)
        return;

    foreach (var handler in _serviceProvider.GetServices<IEventHandler<TEvent>>())
    {
        await handler.HandleAsync(integrationEvent);
    }
}
```

`GetServices<IEventHandler<TEvent>>()` মানে এই event-এর জন্য নিবন্ধিত সব শ্রোতা। কাল আরেকজন শুনতে চাইলে নতুন handler লিখে `Startup`-এ নিবন্ধন করলেই হবে, WBM-এ হাত দিতে হবে না।

এটা একই process-এর ভেতরের event, আর `await` করা। Handler-এ exception হলে যে publish করেছে তার কাছে আসে।

### Hosted service: নিজে নিজে চলা কাজ

`BackgroundService` থেকে জন্ম, `ExecuteAsync`-এ loop। HMS-এ:

| Service | কাজ |
|---|---|
| `ApplicationSeederHostedService` | migration, role, user বসানো |
| `RbacSeederHostedService` | permission আর menu |
| `MedicalServiceFeePromotionHostedService` | আগে থেকে ঠিক করা নতুন দাম সেই দিনে চালু |
| `UnpaidAppointmentHostedService` | টাকা না দেওয়া পুরোনো booking বাতিল |
| `EsmReminderHostedService` | যন্ত্রের maintenance মনে করানো |

এখানে কোনো request নেই, তাই `HttpContext` null। "বর্তমান user" বলে কেউ নেই, `LastModifiedBy = null` মানে system নিজে করেছে।

### Feature flag: এক code, নানা হাসপাতাল

বড় হাসপাতালে nurse vitals নেয়, ছোট clinic-এ nurse-ই নেই। আলাদা code না লিখে:

```csharp
if (await _config.GetValueAsync(HospitalConfigKeys.PcareNurseVitalsStep, HospitalConfigKeys.ValueOn)
        == HospitalConfigKeys.ValueOn)
{
    // nurse-এর ধাপ দেখাও
}
```

**ফাইল:** `HMS.Services/HospitalConfigService.cs`

```csharp
public async Task<string> GetValueAsync(string key, string defaultValue = null)
{
    var row = await _unitOfWork.HospitalConfigRepository.GetByKeyAsync(key);
    return string.IsNullOrWhiteSpace(row?.ConfigValue) ? defaultValue : row.ConfigValue.Trim();
}

public async Task<int> GetIntAsync(string key, int defaultValue)
{
    var raw = await GetValueAsync(key);
    return int.TryParse(raw, out var v) ? v : defaultValue;
}
```

দুটো ভালো অভ্যাস দেখো: row না থাকলে `defaultValue`, আর সংখ্যা না হলে exception না দিয়ে default (`int.TryParse`)।

### Notification

`INotificationService`-এ তিনভাবে পাঠানো যায়: `NotifyUsersAsync`, `NotifyRolesAsync`, `NotifyDoctorAsync`। Database-এ row বসে, আর browser ৬০ সেকেন্ড পরপর `/Notification/GetCount` জিজ্ঞেস করে ([অধ্যায় ৩৫](#ch-dom))। একে বলে **polling**।

### Mail

`PatientMailer`-এ mail সঙ্গে সঙ্গে যায় না, পেছনে লাইনে দাঁড়ায়। Mail server বন্ধ থাকলেও registration আটকায় না, শুধু log হয়। File-এর comment-এ একটা সূক্ষ্ম কথা: login URL **আগেই** বের করে রাখা হয়, কারণ লাইনে যখন পালা আসবে তখন আর request থাকবে না।

<a id="ch-mnc"></a>

## অধ্যায় ৪৬: নতুন ধাঁচের module: Maternity (MNC)

Bank দেখেছ পুরোনো ধাঁচ। MNC এখনকার ধাঁচ। নতুন কিছু লিখলে এটাকে সামনে রাখো।

### Controller: প্রতিটা action এক লাইন

**ফাইল:** `HMS.Web/Areas/MNC/Controllers/MotherRecordController.cs`

```csharp
[HttpPost]
[ValidateAntiForgeryToken]
public Task<IActionResult> SaveDelivery(Guid admissionId, MaternityDelivery input)
    => SaveAsync(admissionId, MotherRecordModel.TabDelivery, m => m.SaveDeliveryAsync(input));

[HttpPost]
[ValidateAntiForgeryToken]
public Task<IActionResult> SignDelivery(Guid admissionId, MaternityDelivery input)
    => SaveAsync(admissionId, MotherRecordModel.TabDelivery, m => m.SignAsync(input));
// ...
// A value the form could not read (an empty gender, letters in a number) would
// otherwise be saved as the default, so nothing is saved.
private async Task<IActionResult> SaveAsync(Guid admissionId, string tab, Func<MotherRecordModel, Task<MaternityResult>> save)
{
    var bad = ModelState.Where(s => s.Value.Errors.Count > 0).Select(s => s.Key.Split('.').Last()).ToList();
    var model = new MotherRecordModel();
    var result = bad.Count > 0
        ? MaternityResult.Fail("Nothing was saved. Check: " + string.Join(", ", bad) + ".")
        : await model.OpenAsync(admissionId) is { } problem ? MaternityResult.Fail(problem) : await save(model);
    TempData[result.Succeeded ? "SuccessNotify" : "FailNotify"] = result.Message;
    return RedirectToAction(nameof(Details), new { admissionId, tab });
}
```

`SaveAsync` সব action-এর সাধারণ কাজ করে:

1. Form-এর কোনো ঘর পড়া না গেলে (সংখ্যার ঘরে অক্ষর) কিছুই save নয়, আর কোন ঘর সেটা বলো।
2. `OpenAsync` দেখে এই মা তোমার আজকের duty-র কি না। সমস্যা থাকলে সেটাই বার্তা।
3. সব ঠিক থাকলে `save(model)`, যেটা lambda হয়ে এসেছে।
4. ফল `TempData`-তে, তারপর একই tab-এ ফেরা।

`await model.OpenAsync(admissionId) is { } problem ? ... : ...` মানে: একটা সমস্যার লেখা ফেরত এলে (`null` না হলে) সেটার নাম `problem`।

### ফল object, exception নয়

`MaternityResult`-এ `Succeeded` আর `Message`। "Baby-র ওজন দাও" এমন সাধারণ ভুলের জন্য exception ছোড়া হয় না, ফল হিসেবে ফেরত দেওয়া হয়। Exception রাখা অপ্রত্যাশিত জিনিসের জন্য।

### Model: data আর প্রশ্ন

**ফাইল:** `HMS.Web/Areas/MNC/Models/WorkListModel.cs`

```csharp
public bool IsDoctor => Login.DoctorId != null;
public IList<MaternityDelivery> At(MotherStage stage) => Records.Where(d => MncText.StageOf(d) == stage).ToList();
public int WaitingCount => WithoutRecord.Count + At(MotherStage.Waiting).Count;
// ...
public async Task LoadAsync(string view, string search, bool all)
{
    Login = await MncLogin.LoadAsync();
    // Pregnant women who are at home belong to no ward.
    View = view == ViewDischarged || (view == ViewExpected && Login.Scope.All) ? view : ViewNow;
    Search = search?.Trim();
    MineOnly = IsDoctor && !all && View == ViewNow;

    if (View == ViewExpected)
    {
        Expected = await _service.GetExpectedAsync(Search);
        return;
    }
    Records = await _service.GetListAsync(View == ViewDischarged, Search, Login.Scope);
    if (View == ViewDischarged) return;

    WithoutRecord = await _service.GetWithoutRecordAsync(Search, Login.Scope);
    Babies = await _service.GetBabiesInCareAsync(Search, Login.Scope);
    if (Login.Scope.All) Coming = await _service.GetComingAsync(Search);
    if (MineOnly) KeepMine(Login.DoctorId.Value);

    // What waits for the doctor's signature comes first, then the record that lacks something.
    Records = Records.OrderBy(d => d.SignedAt != null).ThenBy(d => MncText.MissingItems(d).Count == 0).ToList();
}
```

- `IsDoctor`, `WaitingCount`, `IsEmpty`: view যে প্রশ্নগুলো করবে, তার উত্তর এখানেই। View-তে হিসাব থাকে না।
- `private set`: বাইরে থেকে বদলানো যাবে না।
- `LoadAsync`: constructor-এ কিছু load হয় না।
- `Login.Scope`: কার চোখে কী পড়বে, প্রতিটা query-তে যায়।

`Records.OrderBy(d => d.SignedAt != null)`: `false` আগে আসে, তাই যেগুলোতে সই নেই সেগুলো ওপরে।

### পুরোনো জিনিস আবার ব্যবহার

মায়ের blood pressure-এর জন্য MNC নতুন table বানায়নি, `AdmissionVital` ব্যবহার করে। Operation-এর জন্য `OTRequest`, bill-এর জন্য PAMS-এর invoice, সন্তানের জন্য `Patient`। `LabourReading`-এ আছে শুধু যা আর কোথাও ছিল না।

নতুন feature-এর আগে প্রশ্ন করো: এই তথ্যটা কি আগে থেকেই কোথাও আছে? থাকলে দ্বিতীয় কপি বানিও না, দুটো কোনো একদিন আলাদা কথা বলবে।

<a id="ch-seed"></a>

## অধ্যায় ৪৭: Seed Center: শুরুর data

নতুন database-এ department, ward, doctor, test, দামের তালিকা কিছুই থাকে না। `/SEED/SeedCenter` পাতায় প্রতিটার জন্য একটা button।

**ফাইল:** `HMS.Web/Areas/SEED/Models/SeedStep.cs`

```csharp
public class SeedStep
{
    public string Key { get; init; }
    public string Stage { get; init; }
    public string Title { get; init; }
    public string Note { get; init; }
    public SeedKind Kind { get; init; }
    // The screen that shows this step's data.
    public string Page { get; init; }
    // Keys of the steps whose data must exist first.
    public string[] DependsOn { get; init; } = Array.Empty<string>();
    // False: runs only from its own button.
    public bool InRunAll { get; init; } = true;
    // True when a second run adds the sample rows again. Run All leaves such a step alone
    // once it has data, and its own button asks first.
    public bool Once { get; init; }
    // True when the step's data is in the database.
    public Func<ApplicationDbContext, Task<bool>> HasData { get; init; }
    public Func<SeedContext, Task<string>> Run { get; init; }
}
```

`HasData` আর `Run` property, কিন্তু মান নয়, **function**। "Data আছে কি?" আর "চালাও" দুটো কাজ প্রতিটা ধাপ সঙ্গে নিয়ে আসে। পাতার code জানেই না কোন ধাপ কী করে, শুধু জানে এই দুটো প্রশ্ন করা যায়।

`{ get; init; }` মানে বানানোর সময় বসানো যাবে, পরে নয়।

নতুন ধাপ যোগ করতে:

1. `HMS.Web/Areas/SEED/Seeders/`-এর ঠিক folder-এ seeder লেখো।
2. `SeedCatalog`-এ সঠিক জায়গায় যোগ করো। একটা ধাপ শুধু তার ওপরের ধাপগুলোর ওপর নির্ভর করতে পারে।
3. দুবার চালালে যেন দুবার data না ঢোকে। আগে দেখো আছে কি না। এই গুণের নাম **idempotent**।

Module-এর ভেতরে পুরোনো seeder-ও আছে (`ACARE/SeedController`, `PharSeed`)। নতুন data শুধু SEED area-তে যোগ করো।

---

# ভাগ ১০: নিজে কাজ করা

<a id="ch-modules"></a>

## অধ্যায় ৪৮: ৪৮টা module-এর মানচিত্র

"আগে খোলো" কলামের controller-টা সেই module-এর গল্প সবচেয়ে ভালো বলে।

### কাজ করা module

| Area | কী | আগে খোলো |
|---|---|---|
| ACARE | OPD: registration, appointment, invoice | `InvoiceController`, `DoctorAppointmentController` |
| PCARE | Doctor-এর consultation, prescription, medical record | `ConsultationController`, `PrescriptionController` |
| EMERG | Emergency: triage, bay, doctor, bill | `PatientArrivalController`, `EdDispositionController` |
| PAMS | ভর্তি রোগী: ভর্তি থেকে ছুটি | `NurseStationController`, `DoctorRoundController`, `AdmissionInvoiceController` |
| MNC | প্রসূতি ও নবজাতক | `MotherRecordController` |
| WBM | Ward, room, bed | `BedMapController`, `BedAllocationController` |
| DCARE | Day care | `DcareRegistrationController` |
| OTM | Operation theatre | `OTRequestController`, `OtAcceptanceController` |
| LIS | Lab: sample থেকে report | `LabOrderController`, `LabResultController` |
| RIS | Radiology, DICOM ছবি | `OrderScheduleController`, `ReportingController` |
| PHAR | Pharmacy | `PharmacySaleController`, `WardMedicineRequestController` |
| TRANS | Blood bank | `BloodRequestsController`, `CrossmatchController` |
| DLY | Dialysis | `DialysisSessionRecordController` |
| HCK | Health check package | `HealthScreeningController`, `ResultAggregationController` |
| PKGC | Package counselling | `PackageCounsellingController` |
| SVC | Service আর দামের তালিকা | `MedicalServiceController`, `MedicineCornerController` |
| ACC | হিসাব | `JournalEntryController`, `GlMasterController` |
| FIN | আর্থিক report | `FinancialReportsController` |
| RMC | Referral আর doctor-এর ভাগ | `ShareRuleController`, `SharePayoutController` |
| HRM | কর্মী, roster, ছুটি, বেতন | `EmployeeController`, `RosterPlannerController`, `PayrollRunController` |
| SCM | কেনাকাটা | `PurchaseRequisitionController`, `PurchaseOrderController` |
| IMS | Store, stock, transfer | `InventoryRequestController`, `InventoryTransferController` |
| CSSD | যন্ত্র জীবাণুমুক্ত, laundry | `SterilizationLogController` |
| HK | পরিচ্ছন্নতা | `HKRequestController` |
| CAFE | খাবার | `CafeOrdersController`, `CafeBillingController` |
| TMS | গাড়ি, ambulance | `AmbulanceTripController` |
| ESM | যন্ত্রপাতির maintenance | `EsmEquipmentController`, `EsmWorkOrderController` |
| QUEUE | Token | `TicketController`, `TokenCallController` |
| PP | Patient-এর নিজের portal | `MyHealthController`, `MyAppointmentsController` |
| SEED | শুরুর data | `SeedCenterController` |
| Identity | Login, profile (Razor Pages) | `Areas/Identity` |

### শুধু চেহারা আছে এমন module

ALERT, AMS, BDI, BI, BOT, CATH, CMS, CRM, EVENT, MC, MHA, PGW, PMS, SEC, TD, VC, WEB। এগুলোর controller শুধু view ফেরত দেয় (AMS-এ একটা ব্যতিক্রম, `FixedAsset`)। পর্দার সংখ্যাগুলো নমুনা, database থেকে আসে না।

**কীভাবে চিনবে?** Controller খোলো। কোনো `new XxxModel()` বা service নেই, শুধু `return View();` থাকলে সেটা নকশা। কাজ করা module-এও এমন দু-একটা পাতা আছে, যেমন ACC, IMS আর HK-তে।

### Area-র বাইরে

`HMS.Web/Controllers`-এ সারা system-এর জিনিস: `User`, `Role`, `Menu`, `PermissionMatrix`, `HospitalConfig`, `ApprovalCenter`, `Notification`, `Bank`, `Company`।

<a id="ch-tests"></a>

## অধ্যায় ৪৯: Test: ভাঙলে আগে জানা

তিন রকম test আছে HMS-এ।

### ১. Unit test: শুধু হিসাব

**ফাইল:** `HMS.Tests/AppointmentSerialTests.cs`

```csharp
[Fact]
public void Longer_service_takes_serials_in_a_row()
{
    var cells = AppointmentSerialPlanner.BuildDay(new[] { (T(9), T(10)) }, 10);
    var taken = new List<TakenPlace> { new(T(9, 10), T(9, 20), 2) };

    var place = AppointmentSerialPlanner.FindNext(cells, taken, 2, null);

    Assert.Equal((3, T(9, 20), T(9, 40)), (place.Serial, place.Start, place.End));
}
```

তিন ভাগ: সাজাও (Arrange), করো (Act), মেলাও (Assert)। নামটাই বলে দেয় কী আশা করা হচ্ছে। `[Fact]` মানে একটা test।

একই test নানা মান দিয়ে:

**ফাইল:** `HMS.Tests/RbacPermissionServiceTests.cs`

```csharp
[Theory]
[InlineData("acc/*", "Acc", true)]
[InlineData("acc/*", "Acc/Journal", true)]
[InlineData("acc/*", "acc/Journal/Add", true)]
[InlineData("acc/*", "Account", false)]          // other segment sharing the prefix
[InlineData("acc/*", "Account/Login", false)]
[InlineData("cath/*", "CatHLab", false)]
[InlineData("cath/*", "CATH/Procedure", true)]
public void MatchPath_SlashWildcard_StopsAtSegmentBoundary(string pattern, string path, bool expected)
{
    Assert.Equal(expected, RbacPermissionService.MatchPath(pattern, path));
}
```

`[Theory]` আর `[InlineData]`: প্রতিটা লাইন আলাদা test। সাতটা অবস্থা, এক method।

`MatchPath` আর `AppointmentSerialPlanner` test করা এত সহজ, কারণ ওরা database, ঘড়ি, HTTP কিছুই ছোঁয় না। **হিসাব আলাদা রাখার সবচেয়ে বড় লাভ এটা।**

### ২. Integration test: কয়েকটা অংশ একসঙ্গে

**ফাইল:** `HMS.Tests/AppointmentSerialTests.cs`

```csharp
[Fact]
public async Task Who_pays_first_gets_the_first_serial()
{
    var rahim = await BookAsync();
    var karim = await BookAsync();
    Assert.Null(Get(rahim).SerialNo);

    Assert.True(await Serials().ReserveAsync(karim));
    Assert.True(await Serials().ReserveAsync(rahim));

    Assert.Equal("1", Get(karim).SerialText);
    Assert.Equal("2", Get(rahim).SerialText);
    Assert.Equal(EnumAppointmentStatus.Confirmed, Get(rahim).Status);
    Assert.False(await Serials().ReserveAsync(rahim));
}
```

`UseInMemoryDatabase` দিয়ে নকল database। রহিম আগে booking দিল, করিম আগে টাকা দিল, করিম পেল serial 1। Test-টা পড়লেই নিয়মটা শেখা হয়ে যায়।

**সীমা:** in-memory database SQL চালায় না। `sp_getapplock`, `ExecuteUpdateAsync`, filtered index এসব এতে পরীক্ষা হয় না। `LockDayAsync`-এ `IsRelational()` পরীক্ষাটা এজন্যই।

Middleware-এর test-এ `TestServer` ছোট একটা web server চালায়, আর `Moq` দিয়ে নকল permission service:

**ফাইল:** `HMS.Tests/Integration/RbacMiddlewareIntegrationTests.cs`

```csharp
var permMock = new Mock<IRbacPermissionService>();
permMock.Setup(p => p.HasPermissionAsync(
        It.IsAny<IEnumerable<Guid>>(),
        It.IsAny<string>(),
        It.IsAny<string>(),
        It.IsAny<Guid?>()))
    .ReturnsAsync(permissionGranted);
```

"কেউ `HasPermissionAsync` ডাকলে, যা-ই দিক, এই উত্তর দাও।"

### ৩. E2E test: আসল browser

`HMS.E2ETests`-এ Playwright সত্যিকারের browser খুলে login করে, click করে। App চালু থাকতে হয়। ধীর, কিন্তু সবচেয়ে বাস্তব।

### চালানো

```bash
dotnet test HMS.Tests                                                    # সব
dotnet test HMS.Tests --filter "FullyQualifiedName~AppointmentSerial"    # শুধু এগুলো
```

<a id="ch-newpage"></a>

## অধ্যায় ৫০: নিজে একটা পাতা বানাও: শুরু থেকে শেষ

ধরো doctor প্রতিটা visit-এ ছোট নোট রাখবে, "Visit Note"। প্রতিটা ধাপে কোন অধ্যায় লাগছে লেখা আছে। নিচের code উদাহরণ, project-এ নেই।

**০. আগে ভাবো।** এই তথ্য কি আগে থেকেই আছে? `Appointment.Note` আছে, কিন্তু একটাই লেখা, আর এখানে লাগবে অনেকগুলো। তাই নতুন table যুক্তিসঙ্গত।

**১. Entity** ([অধ্যায় ৭](#ch-oop), [অধ্যায় ১৯](#ch-efbasic)): `HMS.Entities/Areas/ACARE/VisitNote.cs`

```csharp
public class VisitNote : AuditableEntity
{
    public Guid AppointmentId { get; set; }
    public Appointment Appointment { get; set; }

    [Required, StringLength(1000)]
    public string Text { get; set; }
}
```

**২. DbSet আর configuration** ([অধ্যায় ২০](#ch-fluent)): `ApplicationDbContext`-এ

```csharp
public DbSet<VisitNote> VisitNotes { get; set; }
// OnModelCreating-এ
builder.Entity<VisitNote>().ToTable("acare_visit_notes");
```

```csharp
public class VisitNoteConfiguration : IEntityTypeConfiguration<VisitNote>
{
    public void Configure(EntityTypeBuilder<VisitNote> builder)
    {
        builder.HasOne(n => n.Appointment).WithMany()
            .HasForeignKey(n => n.AppointmentId).OnDelete(DeleteBehavior.Restrict);
        builder.HasIndex(n => n.AppointmentId);
    }
}
```

**৩. Migration** ([অধ্যায় ২১](#ch-migrations)): `dotnet ef migrations add AddVisitNote --project HMS.Repository --startup-project HMS.Web`। File খুলে দেখো শুধু নতুন table-ই আছে।

**৪. Repository আর unit of work** ([অধ্যায় ২৪](#ch-repo), [অধ্যায় ২৫](#ch-uow))

```csharp
public class VisitNoteRepository : Repository<VisitNote>, IVisitNoteRepository
{
    private readonly ApplicationDbContext _db;
    public VisitNoteRepository(ApplicationDbContext db) : base(db) => _db = db;

    public async Task<IList<VisitNote>> GetForAppointmentAsync(Guid appointmentId)
        => await _db.VisitNotes.AsNoTracking()
            .Where(n => !n.IsDeleted && n.AppointmentId == appointmentId)
            .OrderByDescending(n => n.Created)
            .ToListAsync();
}
```

**৫. Service** ([অধ্যায় ২৬](#ch-service)): নিয়ম এখানে।

```csharp
public async Task AddAsync(Guid appointmentId, string text, Guid userId)
{
    if (string.IsNullOrWhiteSpace(text))
        throw new BusinessRuleException("Write the note first.");

    await _uow.VisitNoteRepository.AddAsync(new VisitNote
    {
        AppointmentId = appointmentId,
        Text = text.Trim(),
        CreatedBy = userId
    });
    await _uow.CompleteAsync();
}
```

**৬. নিবন্ধন** ([অধ্যায় ১৫](#ch-di)): `Startup.ConfigureServices`-এ তিনটা `AddTransient`।

**৭. Model** ([অধ্যায় ২৬](#ch-service))

```csharp
public class VisitNoteModel
{
    private readonly IVisitNoteService _service = Startup.AutofacContainer.Resolve<IVisitNoteService>();
    private readonly ICurrentUserService _user = Startup.AutofacContainer.Resolve<ICurrentUserService>();

    public Guid AppointmentId { get; private set; }
    public IList<VisitNote> Notes { get; private set; } = new List<VisitNote>();

    public async Task LoadAsync(Guid appointmentId)
    {
        AppointmentId = appointmentId;
        Notes = await _service.GetForAppointmentAsync(appointmentId);
    }

    public Task AddAsync(Guid appointmentId, string text) => _service.AddAsync(appointmentId, text, _user.UserId);
}
```

**৮. Controller** ([অধ্যায় ১৭](#ch-routing), [অধ্যায় ১৮](#ch-binding))

```csharp
[CustomAuthorize]
[Area("ACARE")]
public class VisitNoteController : Controller
{
    private readonly ILogger<VisitNoteController> _logger;
    public VisitNoteController(ILogger<VisitNoteController> logger) => _logger = logger;

    public async Task<IActionResult> Index(Guid appointmentId)
    {
        var model = new VisitNoteModel();
        await model.LoadAsync(appointmentId);
        return View(model);
    }

    [HttpPost, ValidateAntiForgeryToken]
    public async Task<IActionResult> Add(Guid appointmentId, string text)
    {
        try
        {
            await new VisitNoteModel().AddAsync(appointmentId, text);
            TempData["SuccessNotify"] = "Note saved.";
        }
        catch (BusinessRuleException ex)
        {
            _logger.LogWarning(ex, "Visit note refused");
            TempData["ErrorNotify"] = ex.Message;
        }
        return RedirectToAction(nameof(Index), new { appointmentId });
    }
}
```

**৯. View** ([অধ্যায় ২৯](#ch-razor)): `HMS.Web/Areas/ACARE/Views/VisitNote/Index.cshtml`

```html
@model HMS.Web.Areas.ACARE.Models.VisitNoteModel
@{ ViewData["Title"] = "Visit Notes"; }

<form asp-action="Add" method="post">
    <input type="hidden" name="appointmentId" value="@Model.AppointmentId" />
    <textarea name="text" class="form-control" maxlength="1000" required></textarea>
    <button type="submit" class="btn btn-custom">Save</button>
</form>

@foreach (var note in Model.Notes)
{
    <p><small>@note.Created.ToString("dd MMM yyyy, h:mm tt")</small><br />@note.Text</p>
}
```

`method="post"` থাকলে `asp-action` form-এ antiforgery token নিজেই বসে।

**১০. Permission আর menu** ([অধ্যায় ৩৩](#ch-rbacui)): `PagePermissions`-এ লাইন, role-এ slug। Menu নিয়ে বাড়তি কিছু না করলেও চলে: seeder সব controller খুঁজে নিজেই menu বানায়। এই পাতা `appointmentId` ছাড়া খোলা যায় না, তাই একে menu থেকে বাদ দিতে `ExcludedControllers`-এ নাম দাও।

**১১. পরীক্ষা।** Build করো, app চালাও, **admin নয়** এমন login দিয়ে পাতা খোলো, ফাঁকা নোট দাও, লম্বা নোট দাও, `<b>hi</b>` লিখে দেখো লেখা হিসেবেই আসে কি না।

**১২. Test।** ফাঁকা নোটে `BusinessRuleException` আসে, এটুকু অন্তত।

<a id="ch-debugging"></a>

## অধ্যায় ৫১: কিছু ভাঙলে কোথায় দেখবে

### প্রথমে ঠিক করো কোন স্তরে

```text
Browser-এ F12 → Network → request গেছে?
 ├─ না   → JavaScript। Console দেখো।
 └─ হ্যাঁ → Status কত?
      ├─ 403 → RBAC            (অধ্যায়: menu, button, আর কে কী পায়)
      ├─ 404 → routing, [Area], নাম
      ├─ 400 → antiforgery বা binding
      ├─ 500 → server exception → log
      └─ 200 → ফল ভুল → service বা query → breakpoint
```

### যে error-গুলো বারবার আসে

| Error | সাধারণ কারণ |
|---|---|
| `NullReferenceException` | `Include` ভুলে গেছ, অথবা `FirstOrDefault` null দিয়েছে |
| `...has not been registered` | `Startup`-এ `AddTransient` নেই |
| `A second operation was started on this context` | একটা `await` বাদ পড়েছে, অথবা `Task.WhenAll` |
| `The instance of entity type cannot be tracked` | একই Id-র দুটো object |
| `could not be translated` | query-র ভেতরে নিজের C# method |
| `Invalid column name` / `Invalid object name` | migration চলেনি, অথবা ভুল database |
| `Cannot insert duplicate key ... UX_...` | unique index তার কাজ করেছে, কোন নিয়ম সেটা নামেই |
| `The DELETE statement conflicted with the REFERENCE constraint` | অন্য table-এ এটার ব্যবহার আছে |
| `$ is not defined` | jQuery load হওয়ার আগে script |
| Data save হয় না, error-ও নেই | `CompleteAsync` ডাকোনি, বা `AsNoTracking` object বদলেছ `Update` ছাড়া, বা দুই unit of work |

### কৌশল

- **Breakpoint** controller-এর প্রথম লাইনে। এলো? Parameter-এ মান আছে? না থাকলে binding। থাকলে `F10`, `F11`-এ এগোও।
- **Call Stack** window: কে ডাকল।
- **Exception-এর একদম ভেতরেরটা পড়ো।** `DbUpdateException` বলে "See the inner exception"। আসল কথা `InnerException`-এ।
- **Log:** `HMS.Web/Logs/`-এ শুধু error থাকে, দিন ধরে file।
- **SQL দেখা:** `query.ToQueryString()` breakpoint-এ লিখলে EF কী SQL বানাচ্ছে দেখা যায়।
- **Build হচ্ছে না, "file is being used by another process"?** App চালু আছে, বন্ধ করো।
- **App চালু হয়েও permission বা menu আসছে না?** Seeder ব্যর্থ হলে app থামে না, শুধু log-এ লেখে। `Logs/` দেখো।

### পর্দার লেখা থেকে code-এ

পাতায় একটা বার্তা দেখলে, যেমন `You raised this request, so another approver has to decide it.`, হুবহু `Ctrl+Shift+F`-এ খোঁজো। সোজা সেই `throw`-এ পৌঁছে যাবে। তারপর `Shift+F12` দিয়ে ওপরের দিকে হাঁটো।

<a id="ch-quirks"></a>

## অধ্যায় ৫২: HMS-এ যা দেখে চমকাবে

প্রতিটা বড় project-এ ইতিহাসের দাগ থাকে। এগুলো জানা থাকলে সময় বাঁচবে।

| যা দেখবে | আসলে |
|---|---|
| `IQueryObject` | নাম interface-এর মতো, আসলে abstract class |
| `AppoinmentType`, `Parcentage`, `customarPaidAmount` | বানান ভুল, কিন্তু column বা form-এর নামের সঙ্গে জড়িত। হুট করে ঠিক করলে ভাঙবে |
| `Startup.AutofacContainer.Resolve` | service locator, কারণ [অধ্যায় ১৫](#ch-di)-তে |
| Constructor-এ `.Result` | পুরোনো ধাঁচ, নতুন code-এ `LoadAsync` |
| `await Task.Run(() => new XModel())` | কোনো কাজ করে না, শুধু warning থামাত |
| `new XModel(id) == null` | কখনো সত্যি হয় না |
| `if (Debit) sum += x; else sum += x;` | দুটো শাখা একই, কারণ credit আগে থেকেই ঋণাত্মক |
| `ajaxCall`-এর লম্বা if/else | নাম দিয়ে callback খোঁজা, নতুন নাম দিলে সেখানেও যোগ করতে হয় |
| একই নামের দুই জিনিস: `BankSetting` আর `BeneficiaryBank` | আলাদা কাজ। প্রথমটা হাসপাতালের account, দ্বিতীয়টা ACARE-এর payment-এর bank |
| Comment করা পুরোনো code | ইতিহাস git-এ আছে, নতুন করে রেখো না |
| `JET`, `SRC`, `PSH`, `DOSP` | হিসাবের code, মানে `EnumFormCodes` আর GL setup-এ |
| `NotMapped` নামের folder | table নয় এমন class |

পুরোনো ধাঁচ দেখলেই বদলাতে যেও না। যেটা ঠিক করতে এসেছ শুধু সেটাই করো, আর নতুন code নতুন ধাঁচে লেখো।

<a id="ch-glossary"></a>

## অধ্যায় ৫৩: শব্দকোষ

| শব্দ | সহজ মানে |
|---|---|
| Action | Controller-এর যে method একটা URL-এর উত্তর দেয় |
| Antiforgery token | Form-এর গোপন ছাপ, অন্য site-এর নকল submit ঠেকায় |
| Area | MVC-তে একটা module-এর আলাদা ঘর |
| Atomic | হয় পুরোটা হবে, নয় কিছুই না, মাঝখানে কেউ ঢুকতে পারবে না |
| Claim | Login করা user সম্পর্কে একটা তথ্য |
| Closure | Function তার জন্মস্থানের variable মনে রাখে |
| Compensation | পরের ধাপ ব্যর্থ হলে আগের ধাপ উল্টে দেওয়া |
| Dependency Injection | যা লাগবে তা বাইরে থেকে দেওয়া, নিজে `new` না করা |
| DTO | এক জায়গা থেকে আরেক জায়গায় data নেওয়ার class |
| Entity | Table-এর C# রূপ |
| Expression tree | Lambda-র নকশা, EF পড়ে SQL বানায় |
| Feature flag | Code না বদলে সুবিধা চালু বা বন্ধ |
| Foreign key | আরেক table-এর row-র Id |
| Idempotent | দুবার চালালেও ফল একবারের মতো |
| IIFE | বানিয়েই ডাকা function, নামগুলো ভেতরে আটকে রাখতে |
| Middleware | Request-এর পথে একটা চেকপোস্ট |
| Migration | Table বদলানোর লেখা ধাপ |
| Model binding | Form-এর লেখা থেকে C# object |
| Navigation property | সম্পর্কিত row-র object, column নয় |
| Polling | কিছুক্ষণ পরপর "নতুন কিছু আছে?" জিজ্ঞেস করা |
| PRG | Post, Redirect, Get: F5 চাপলে দুবার save না হওয়া |
| Race condition | দুজন একসঙ্গে এলে ভুল ফল |
| Slug | Permission-এর code-নাম |
| Soft delete | মোছা মানে `IsDeleted = true` |
| State machine | নির্দিষ্ট অবস্থা আর তাদের মধ্যে নির্দিষ্ট পথ |
| Tag helper | HTML-এর মতো দেখতে server-এর code |
| Transaction | কয়েকটা কাজ একসঙ্গে সফল বা একসঙ্গে বাতিল |
| Unit of Work | জমা হওয়া সব বদল একবারে save |

<a id="ch-practice"></a>

## অধ্যায় ৫৪: অনুশীলন আর উত্তর

### আগের অধ্যায়ের উত্তর

**LINQ, মোট টাকা:**

```csharp
var total = items.Sum(i => (i.ServicePrice - (i.DiscountAmount ?? 0)) * i.Quantity);
```

`DiscountAmount` nullable, তাই `?? 0`, আর bracket জরুরি।

**`pams/nursestation*` কি `AddAdvancePayment` খুলবে?** না। Path মেলে, কিন্তু `pams/nursestation/addadvancepayment` সংরক্ষিত তালিকায়, আর pattern-টা সেটার নাম স্পষ্ট করে বলেনি। `IsReservedFrom` সত্যি হয়, তাই ছাড়ে না। Advance নেওয়া billing-এর কাজ।

**`visit?.Patient?.FullName ?? "Unknown"`** দেয় `"Unknown"` যখন: `visit` null, `Patient` null (হয়তো `Include` নেই), অথবা `FullName` নিজেই null।

**`/js/site.js`-এ RBAC চলে?** না। `UseStaticFiles` আগেই file দিয়ে দেয়, request আর এগোয় না।

### নিজে করো, ধাপে ধাপে কঠিন

1. **পড়া:** `Upazila` module-এর `Index` থেকে SQL পর্যন্ত কোন কোন file পেরোয়, লিখে ফেলো।
2. **C#:** `List<Appointment>` থেকে প্রতিটা doctor-এর confirmed visit-এর সংখ্যা, বেশি থেকে কম।
3. **RBAC:** `page.acare.collectionreport.view`-এর path-এ `*` ছাড়া একটা লাইন আছে। সেটা `/acare/collectionreport*` করলে কী ক্ষতি হতো?
4. **JavaScript:** `list-filter.js`-এ কয়টা row দেখা যাচ্ছে সেই সংখ্যাটা একটা `.lf-count` element-এ দেখাও।
5. **EF:** `BankService`-এর `columnsMap`-এ কী যোগ করলে Bank list নতুন থেকে পুরোনো ক্রমে আসবে? Controller-এ কিছু বদলাতে হবে?
6. **Test:** ৯:০০–১০:০০ আর ৯:৩০–১০:৩০ দুটো session দিলে `BuildDay` কয়টা সাধারণ slot দেয় (slot ১০ মিনিট)? আগে হাতে, তারপর একটা `[Fact]` লেখো।
7. **পুরো feature:** [অধ্যায় ৫০](#ch-newpage)-এর Visit Note নিজে বানাও, আলাদা branch-এ।

### উত্তর

**২.**

```csharp
var result = visits
    .Where(v => v.Status == EnumAppointmentStatus.Confirmed && v.DoctorId.HasValue)
    .GroupBy(v => v.DoctorId.Value)
    .Select(g => new { DoctorId = g.Key, Count = g.Count() })
    .OrderByDescending(x => x.Count)
    .ToList();
```

**৩.** `/acare/collectionreport*` দিলে `/acare/collectionreport/all`-ও খুলে যেত। সেটা সব counter-এর টাকা দেখায়, আর তার জন্য আলাদা permission আছে (`...collectionreport.all`)। যার শুধু নিজেরটা দেখার কথা, সে সবারটা দেখত।

**৪.** `apply()`-এর শেষে `shown` হাতে আছেই:

```javascript
var count = bar.querySelector('.lf-count');
if (count) count.textContent = shown;
```

আর `initBar`-এর শেষে একবার `apply()` ডাকতে হবে, না হলে প্রথমবার ফাঁকা থাকবে।

**৫.** `["created"] = v => v.Created`। Controller-এ কিছু বদলাতে হবে না: সে `SortBy = "created"` পাঠায়ই, আর `IsSortAscending` না দিলে `false`, মানে নতুন আগে।

**৬.** ৯টা। প্রথম session ৯:০০–১০:০০ থেকে ৬টা, `free` = ১০:০০। দ্বিতীয়টা শুরু হয় `free` থেকে, ১০:০০–১০:৩০, আরও ৩টা।

### এরপর

যেকোনো একটা কাজের পাতা বেছে নাও, যেটা তুমি রোজ ব্যবহার করো। Button থেকে শুরু করে SQL পর্যন্ত হাঁটো, আর প্রতিটা ধাপে এই গাইডের কোন অধ্যায় লাগছে মিলিয়ে দেখো। তিনটা পাতা এভাবে হাঁটলে বাকি পাতাগুলো আর নতুন মনে হবে না, কারণ ধরনটা একই।
