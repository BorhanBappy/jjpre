# ১১ — প্ল্যাটফর্ম, নিরাপত্তা, ইন্টিগ্রেশন ও রিপোর্টিং (Admin · RBAC · Identity · SEC · BI · MHA · PMS · cross-cutting)

> **ভিত্তি:** শুধু সোর্স কোড, `.csproj` প্যাকেজ তালিকা আর কোড সার্চ। **চিহ্ন:** ✅ আছে · ⚠️ আংশিক · ❌ নেই · 🗑️ অপ্রয়োজনীয় · 🛑 ঝুঁকি

**সারাংশ:** Role আর permission ব্যবস্থা (RBAC) শক্ত — মেনু নিজে থেকে তৈরি হয়, প্রতিটা request-এর লগ থাকে, আর approval engine সব module-এর জন্য একটাই। কিন্তু **বাইরের জগতের সাথে কোনো সংযোগ নেই:**
- SMS নেই।
- অনলাইন পেমেন্ট নেই।
- ল্যাব মেশিন সংযোগ নেই।
- সরকারি রিপোর্টিং (DHIS2) নেই।
- বাংলা UI নেই।

নিরাপত্তায় একটা জরুরি সমস্যা আছে: **কার্ডের CVV ডাটাবেসে সেভ হয়।** SEC, BI, MHA, PMS — এই চারটা area পুরোটা ডামি (৬৪টা পেজ)।

---

## ১. কোডে যা আছে

| অংশ | যা আছে |
|---|---|
| **Administration (root, ৪৭টা controller)** | Company, Branch, দেশ/বিভাগ/জেলা/উপজেলা/ইউনিয়ন/শহর, Bank, Currency, Cost Center, Department, Designation, Employee, Employee Category, Material/Product/Category, Vendor, Customer-Vendor, Payment Terms, Measurement Unit, Mail Recipient, Attachment File Type, Activity Log Type, Closure Type |
| **RBAC** | Role, User, Permission, Permission Matrix, Menu (controller থেকে নিজে তৈরি হয় + হাতে বানানো entry + বাদ দেওয়ার তালিকা + পুরোনো লিংক মুছে ফেলা), Module, RBAC Dashboard, Seed, **Feature Setup** (নতুন পেজের permission ও মেনু এক ফর্মে), **Operation Log** (প্রতিটা request: user, path, method) |
| **Hospital Config** | key-value flag: `OtmAutoChargeOnComplete`, `OtmHardGate`, `OtmTheatreCount`, `PamsDischargeTestGate`, `PamsDrugAutoCharge`, `PamsEpisodeSingleBill`, `PamsItemAutoCharge`, `PamsRequireFitForDischarge`, `PcareNurseVitalsStep` |
| **Approval Center** | Inbox, History, Workflow, Policy — সব module-এর জন্য একটা `ApprovalRequest` |
| **Notification** (root) | ভেতরের নোটিফিকেশন (`Notification`, `NotificationChange`) |
| **Identity** | ASP.NET Identity (লগইন, পাসওয়ার্ড), `LoginRecord`, `PasswordChangeRecord` |
| **Audit** | প্রতিটা entity-তে `Created/CreatedBy/LastModified/LastModifiedBy` (`AuditableEntity`); RMC share rule-এ আগের/নতুন মান |
| **লগ** | Serilog → ফাইল |
| **Background job** | `MedicalServiceFeePromotionHostedService` (ফি বদল), app চালু হলে RBAC/ডাটা seed |
| **প্রযুক্তি** | .NET 8, EF Core + SQL Server, Autofac, Razor (runtime compile), fo-dicom, QRCoder, ZXing, EPPlus/ExcelDataReader, Magick.NET |
| **টেস্ট** | `HMS.Tests` ৪৮টা ফাইল, `HMS.E2ETests` ৬টা ফাইল |

---

## ২. বাংলাদেশের প্রেক্ষিতে cross-cutting তুলনা

| বিষয় | BD-তে প্রত্যাশা | আমাদের অবস্থা | প্রমাণ (কোড সার্চ) |
|---|---|---|---|
| **SMS gateway** (SSL Wireless, Banglalink, Robi, Alpha SMS…) | **অবশ্যই** | ❌ | `ISmsService`/`SendSms*` — ০টা; শুধু enum আর পছন্দের field |
| Email | অবশ্যই | ⚠️ `EmailHelper` আছে, খুব কম জায়গায় ব্যবহার হয় | `HMS.Web/Core/EmailHelper.cs` |
| **bKash / Nagad / SSLCommerz** | এখন প্রত্যাশিত | ❌ শুধু `EnumMfsProvider` লেবেল | API কল ০টা |
| NID যাচাই (Porichoy/EC) | ঐচ্ছিক | ❌ | ০টা |
| **DGHS DHIS2 / ডেঙ্গু / নোটিফায়েবল রোগের রিপোর্ট** | প্রাইভেট হাসপাতালের জন্য ক্রমশ বাধ্যতামূলক | ❌ | `DHIS2` — ০টা |
| BMDC নম্বর | অবশ্যই (প্রেসক্রিপশনে) | ⚠️ রেডিওলজিস্ট ও HR লাইসেন্সে আছে, `Doctor`-এ নেই | ০১ নম্বর ফাইল |
| **ল্যাব মেশিন ইন্টারফেস (ASTM/HL7)** | **অবশ্যই** | ❌ শুধু metadata | ০৫ নম্বর ফাইল |
| PDF তৈরি (রিপোর্ট email/WhatsApp করার জন্য) | অবশ্যই | ⚠️ শুধু ব্রাউজারে print (`window.print`); PDF লাইব্রেরি নেই | প্যাকেজ তালিকা |
| **বাংলা UI / দুই ভাষা** | গ্রাহকভেদে দরকার | ❌ `.resx`/`IStringLocalizer` নেই; শুধু কয়েকটা `*Bangla` নামের field | — |
| বাংলা প্রিন্ট (রিসিপ্ট, নির্দেশনা) | অনেক হাসপাতালে | ❌ | — |
| **একাধিক শাখা (multi-branch)** | চেইন হাসপাতাল/ডায়াগনস্টিকে অবশ্যই | ⚠️ `Branch` entity আছে; service-এ `BranchId` দিয়ে filter মাত্র ১টা ফাইলে | — |
| Role-ভিত্তিক permission | অবশ্যই | ✅ | RBAC |
| কে কখন কী বদলাল (field-level audit) | অডিটের জন্য দরকার | ⚠️ শুধু শেষ কে বদলাল; আগের মান থাকে না (RMC ছাড়া) | — |
| ২-ধাপে লগইন (2FA) | বড় হাসপাতালে | ❌ Identity-তে 2FA পেজ নেই | — |
| ভুল পাসওয়ার্ডে account lock | অবশ্যই | ❌ Startup-এ lockout config নেই | — |
| পাসওয়ার্ড নীতি | অবশ্যই | ⚠️ `PasswordPolicyConfig` টেবিল আছে, কোথাও ব্যবহার হয় না | — |
| 🛑 **কার্ডের CVV ও পুরো নম্বর সেভ** | **কখনোই না (PCI-DSS)** | 🛑 `CardTransaction.CVV`, `CardNumber`; `TransactionService.cs:48` কপি করে | — |
| মালিকের MIS dashboard (আজকের আয়, বেড ভরা, OPD সংখ্যা) | অবশ্যই | ⚠️ প্রতিটা module-এর আলাদা dashboard; সব এক জায়গায় দেখার পেজ নেই; BI ডামি | — |
| ব্যাকআপ / restore | অবশ্যই | — (app-এর বাইরে, DB স্তরে) | — |

---

## ৩. Gap — যা যোগ করা দরকার

| # | Gap | বিস্তারিত | অগ্রাধিকার |
|---|---|---|---|
| X1 | 🛑 **CVV ও কার্ড নম্বর সরানো** | `CVV` column drop; কার্ডের শুধু শেষ ৪ সংখ্যা + কার্ডের ধরন + অনুমোদন কোড | **P0 — এখনই** |
| X2 | **SMS service** | `ISmsService` + একটা BD provider adapter + টেমপ্লেট টেবিল + পাঠানোর লগ; ঘটনা: অ্যাপয়েন্টমেন্ট, রিপোর্ট রেডি, বকেয়া, ছাড়পত্র, OTP | **P1** |
| X3 | **লগইন নিরাপত্তা** | lockout, `PasswordPolicyConfig` চালু, admin-দের জন্য 2FA | **P1** |
| X4 | **মালিকের MIS dashboard** | এক পেজে: আজ/মাসের আয় (বিভাগ অনুযায়ী), বকেয়া, OPD/ER/ভর্তি/ছাড়পত্র, বেড ভরার হার, শীর্ষ ডাক্তার, ফার্মেসি বিক্রি; module-গুলোর `Get*CountAsync` আগে থেকেই আছে | **P1** |
| X5 | PDF তৈরি | রিপোর্ট/বিল email-এ পাঠানো, পোর্টাল থেকে ডাউনলোড | P2 |
| X6 | DHIS2 / ডেঙ্গু রিপোর্ট | মাসিক সারাংশ (OPD, IPD, মৃত্যু, রোগ অনুযায়ী) export; ডেঙ্গুর দৈনিক তালিকা | P2 |
| X7 | Field-level audit | EF `SaveChanges`-এ আগের/নতুন মান (বিল, দাম, ছাড়, রেজাল্ট — শুধু সংবেদনশীল টেবিলে) | P2 |
| X8 | Multi-branch | প্রতিটা লেনদেনে `BranchId`, user-এর শাখা অনুযায়ী filter, শাখাভিত্তিক numbering | P2 (চেইনে বিক্রি করতে চাইলে P1) |
| X9 | বাংলা UI | resource ফাইল; প্রথমে প্রিন্ট (রিসিপ্ট, প্রেসক্রিপশনের নির্দেশনা, ছাড়পত্র) | P3 |
| X10 | Hardcoded string status → enum | ER সিদ্ধান্ত, ব্লাড ব্যাংক status, ইত্যাদি | P3 |

---

## ৪. অপ্রয়োজনীয় / ডামি (সব মেনুতে দেখা যায়)

| Area | পেজ | মন্তব্য | সুপারিশ |
|---|---|---|---|
| **BI — Business Intelligence** | ২০ (Data Warehouse, Predictive Models, Report Builder, Data Quality…) | পুরোটা নকল; কোনো query নেই | **সরান**; X4 একটা আসল MIS পেজ দিয়ে বদলান |
| **SEC — Security & Compliance** | ১২ (Vulnerability Risk, Third Party Risk, Incidents…) | নকল; আসল নিরাপত্তা কোডে হয় (X1, X3, X7) | **সরান** |
| **MHA — Medical History Analyzer (AI)** | ১৯ (AI Models, AI Summary, Upload Scan, Extracted Labs…) | নকল; কোনো AI কল নেই। আসল রোগীর ইতিহাস আছে `/ACARE/MedicalRecord`-এ | **সরান** |
| **PMS — Project Management** | ১৩ (Projects, Tasks, Boards, Time & Effort…) | হাসপাতাল সফটওয়্যারের সাথে সম্পর্ক নেই | **সরান** |
| **CATH — Cardiac Cath Lab** | ১২ + root `CatHLabController` | পুরোটা নকল; শুধু হৃদরোগ হাসপাতালে লাগে | সরান; দরকার হলে OTM-এর মতো আসল বানান |
| `UatSeed`, `RbacSeed`, module-গুলোর `Seed*` controller | ডেমো ডাটা | production-এ মেনু থেকে লুকান / environment দিয়ে বন্ধ করুন |
| `HMS.sln.DotSettings.user`, `build.log`, `documentation.html`, `HMS_Executive_Presentation.pdf` (repo root) | ⚠️ কোড না | repo পরিষ্কার রাখতে চাইলে সরান |

---

## ৫. প্রযুক্তিগত ঋণ (কোড পড়ে পাওয়া)

| বিষয় | যা দেখা গেল |
|---|---|
| ডুপ্লিকেট master | ওষুধ ৩ জায়গায় (PCARE/SVC/PHAR), `DrugGeneric` ২টা টেবিল; বিভাগ ২টা ব্যবস্থায় (`acare_departments` বনাম GeneralConfig); বেডের ধরন PCARE বনাম WBM; রোগী বনাম PCARE `Customer` |
| Controller-এ সরাসরি service | DLY, HCK, PP, CAFE, PAMS-এর কিছু controller-এ service inject করা — প্রকল্পের "controller পাতলা, model-এ কাজ" নিয়মের বাইরে |
| Static ডামি controller | আসল area-র ভেতরে ৩৬টা (SCM ১৮, IMS ৭, HRM ৪, OTM ৩, LIS ২, PHAR ১, PAMS ১) — মেমোরির নকল list থেকে ডাটা দেখায় |
| খালি controller | ১৭টা ডামি area-য় ১৮৬টা + আসল area-য় ~৪৫টা |
| কম টেস্ট | ~৭০০ controller-এর জন্য ৫৪টা টেস্ট ফাইল |
| Razor runtime compile | build সফল মানে view ঠিক আছে না — view-এর ভুল চালানোর সময় ধরা পড়ে |
