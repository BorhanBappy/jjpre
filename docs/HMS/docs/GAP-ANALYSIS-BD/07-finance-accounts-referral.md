# ০৭ — হিসাব, আর্থিক রিপোর্ট, রেফারেল কমিশন, পেমেন্ট (ACC · FIN · RMC · Approval Center · PGW)

> **ভিত্তি:** শুধু সোর্স কোড। **চিহ্ন:** ✅ আছে · ⚠️ আংশিক · ❌ নেই · 🗑️ অপ্রয়োজনীয়

**সারাংশ:**
- **হিসাবের ভিত (ACC + FIN):** আসল — হিসাবের গ্রুপ, GL, journal (হাতে + স্বয়ংক্রিয়), মাস বন্ধ করা, Trial Balance, GL Ledger, Balance Sheet, P&L, রোগী ও সার্ভিসের ledger। বিল, অগ্রিম, ফার্মেসি, ক্রয় — সব জায়গা থেকে journal নিজে থেকে তৈরি হয়।
- **বাংলাদেশি হিসাবরক্ষকের দৈনন্দিন রিপোর্টগুলো নেই** — Cash Book, Bank Book, Day Book, voucher-এর ধরন (Debit/Credit/Contra), চেক রেজিস্টার। এগুলোর ১৫টা পেজ বানানো আছে, কিন্তু সব খালি এবং মেনু থেকে লুকানো।
- **RMC (রেফারেল / ডাক্তারের শেয়ার):** আসল নিয়ম + পেমেন্ট + GL। বাংলাদেশে এটা খুব দরকারি। **কিন্তু পেমেন্টে TDS (উৎসে কর) কাটা হয় না।**
- **Payment Gateway (PGW) — ২১টা পেজ পুরোটা ডামি।** হাসপাতালের নিজের পেমেন্ট গেটওয়ে চালানোর দরকার নেই; দরকার শুধু bKash/Nagad/SSLCommerz-এর সাথে সংযোগ — সেটা নেই।

---

## ১. কোডে যা আছে

### ACC — Accounting (২৩টা controller; ৮টা আসল)
| ফিচার | কী করে | Entity |
|---|---|---|
| Account Group | কোডের পরিসীমা, P&L/BS আইটেম, parent-child, import/export (Chart of Accounts) | `AccGroup` |
| Chart of Accounts | মূল মুদ্রা, **অর্থবছর কোন মাসে শুরু** (বাংলাদেশে জুলাই–জুন সেট করা যায়), GL কোডের দৈর্ঘ্য | `ChartOfAcc` |
| GL Master | স্বয়ংক্রিয় posting হবে কিনা, open-item, opening balance (Excel থেকেও) | `GlMaster` |
| Journal Entry | হাতে journal, Post, **Reverse**, মাস বন্ধ (monthly closing), পুনরাবৃত্তি, ফাইল সংযুক্তি, export; স্বয়ংক্রিয় journal-এর তালিকা; অস্থায়ী journal অনুমোদন → স্থায়ী | `JournalEntry`, `JournalEntryItem`, `JournalEntryTemp*`, `JournalEntrySummary` |
| CPC Ledger, GL Reconcile Ledger | পার্টির ledger, GL মিলানো | — |
| Report Master | Balance Sheet / P&L-এর লাইনগুলো কোন গ্রুপ থেকে আসবে | `ReportMaster`, `ReportAccGroup` |
| Payment Type → GL | প্রতিটা পেমেন্ট মাধ্যম কোন GL-এ যাবে | `PaymentTypeGlMapping` |
| স্বয়ংক্রিয় posting যেখান থেকে হয় | OPD/ভর্তি বিল, অগ্রিম রিসিপ্ট, ফার্মেসি বিক্রি, GRN, সরবরাহকারীর বিল ও পেমেন্ট, Café-র দিন বন্ধ, RMC পেমেন্ট | `IPamsAdmissionJournalService` ইত্যাদি |

### FIN — Financial Reports (৫টা controller; ১টা আসল)
- Trial Balance, GL Ledger, Balance Sheet (+বিস্তারিত), P&L (+সারাংশ, বিস্তারিত), **Patient Ledger**, **Medical Service Ledger** — মাস/তারিখ অনুযায়ী, মুদ্রা রূপান্তরসহ, Excel export।

### RMC — Referral Management (৭টা controller; ৩টা আসল)
- **Referral Party:** ডাক্তার / এজেন্ট / vendor।
- **Share Rule:** কার জন্য (পার্টি), কোন ক্যাটাগরি বা সার্ভিস, ভিত্তি, শতাংশ, কবে থেকে কবে, খরচের GL ও প্রদেয় GL; প্রতিটা বদলের audit (আগের ও নতুন মান JSON-এ)।
- **Share Payout:** প্রদেয় টাকা হিসাব → পেমেন্ট (Dr Payable / Cr Cash) → ইতিহাস।
- OPD কনসালটেশনের ডাক্তারের ভাগ (`RmcConsultationShareService`)।

### Approval Center (root)
- এক জায়গায় সব অনুমোদন: Inbox, History, Workflow, Policy।
- এখন যা চলে: OPD ও ভর্তির বিলে মওকুফ (`InvoiceWaiver`), SCM-এর PR। কোনো কিছু নিজে থেকে অনুমোদিত হয় না।

---

## ২. বাংলাদেশের হাসপাতাল সফটওয়্যারের সাথে তুলনা

| ফিচার | BD-তে প্রত্যাশা | আমাদের অবস্থা |
|---|---|---|
| Chart of Accounts, GL | অবশ্যই | ✅ |
| বিল থেকে স্বয়ংক্রিয় journal | অবশ্যই | ✅ |
| Trial Balance, BS, P&L | অবশ্যই | ✅ |
| **Voucher entry (Debit / Credit / Journal / Contra)** | **অবশ্যই — বাংলাদেশি হিসাবরক্ষক এভাবেই কাজ করেন** | ⚠️ শুধু সাধারণ Journal Entry; `VoucherEntry` খালি পেজ |
| **Cash Book / Bank Book / Day Book** | **অবশ্যই** | ❌ খালি পেজ (মেনু থেকে লুকানো) |
| চেক দেওয়া/পাওয়ার রেজিস্টার, পরের তারিখের চেক | অবশ্যই | ❌ খালি পেজ |
| ব্যাংক reconciliation | অবশ্যই | ⚠️ journal লাইনে `IsBankReconcile` টিক + reconcile ledger রিপোর্ট; ব্যাংক স্টেটমেন্ট মিলানোর পেজ নেই |
| Petty cash / imprest | অবশ্যই | ❌ খালি পেজ |
| Party ledger (vendor/customer) | অবশ্যই | ✅ SCM/PHAR-এ ledger আছে; ACC-এর `PartyLedger` খালি |
| Cost center রিপোর্ট | বড় হাসপাতালে | ⚠️ journal লাইনে cost center আছে; রিপোর্ট নেই |
| বাজেট বনাম খরচ | বড় হাসপাতালে | ❌ খালি পেজ |
| **বিভাগভিত্তিক আয়ের রিপোর্ট** (OPD/IPD/ল্যাব/রেডিওলজি/ফার্মেসি) | **অবশ্যই — মালিক প্রতিদিন দেখেন** | ⚠️ Medical Service Ledger আছে; বিভাগ বা ক্যাটাগরি অনুযায়ী দৈনিক/মাসিক আয়ের সারাংশ নেই |
| **ডাক্তারের শেয়ার / রেফারেল কমিশন** | অবশ্যই (BD-তে বিশেষ) | ✅ নিয়ম + পেমেন্ট + GL |
| **ডাক্তারের পেমেন্ট থেকে TDS কাটা** (আয়কর আইন ২০২৩) | **আইনত দরকার** | ❌ RMC-তে নেই (HRM Honoraria-তে `TdsAmount` আছে, কিন্তু দুইটা আলাদা ব্যবস্থা) |
| রেফারেল কোথা থেকে এল, কোথায় গেল (Referral In/Out) রিপোর্ট | মার্কেটিং টিমের জন্য | ❌ খালি পেজ |
| **VAT রিপোর্ট / Mushak ফর্ম** (Mushak-6.3 চালান, মাসিক রিটার্ন) | ফার্মেসি/Café/কিছু সার্ভিসে দরকার | ❌ শুধু VAT হিসাব হয়; ফর্ম নেই |
| **bKash / Nagad / SSLCommerz অনলাইন পেমেন্ট** | এখন প্রত্যাশিত | ❌ শুধু হাতে রেফারেন্স নম্বর লেখা যায়; রোগী পোর্টালের "Pay" বোতাম stub ("Payment gateway integration pending") |
| **বীমা / TPA দাবি (হাসপাতালের দিক থেকে)** | বড় হাসপাতালে বাড়ছে | ⚠️ শুধু রোগী পোর্টাল থেকে রোগী দাবি জমা দিতে পারেন; হাসপাতালের দাবি প্রক্রিয়া, অনুমোদন, আদায়ের হিসাব নেই |
| ছাড়/মওকুফের অনুমোদন | অবশ্যই | ✅ Approval Center |

---

## ৩. Gap — যা যোগ করা দরকার

| # | Gap | বিস্তারিত | অগ্রাধিকার |
|---|---|---|---|
| A1 | **Voucher Entry** (Debit/Credit/Journal/Contra) | `JournalEntry`-র উপর UI; voucher-এর ধরন = `JournalDocType`; ক্যাশ/ব্যাংক GL বাছলে বাকিটা নিজে থেকে | **P1** |
| A2 | **Cash Book, Bank Book, Day Book** | খালি পেজগুলো আসল বানান — ডাটা আগে থেকেই `JournalEntryItem`-এ আছে, শুধু query + রিপোর্ট | **P1** |
| A3 | **বিভাগ/ক্যাটাগরি অনুযায়ী আয়ের দৈনিক সারাংশ** | `BillingItem` + `MedicalServiceCategory` + বিলের তারিখ; ক্যাশিয়ার closing-এর সাথে (০১ নম্বর ফাইলের F3) | **P1** |
| A4 | **RMC পেমেন্টে TDS** | `RmcShareRule`/পেমেন্টে TDS %, TDS প্রদেয় GL, সার্টিফিকেট; HRM Honoraria-র সাথে এক নিয়ম | **P1 (আইনি)** |
| A5 | **bKash / Nagad / SSLCommerz** | একটা `IPaymentGatewayService` + callback; রোগী পোর্টাল ও কাউন্টারের QR-এ ব্যবহার; সফল হলে `MobileBankingTransaction` | P2 |
| A6 | চেক রেজিস্টার + ব্যাংক reconciliation পেজ | চেক নম্বর আগে থেকেই আছে (`ChequeRefNo`) | P2 |
| A7 | Cost center ও বাজেট রিপোর্ট | — | P3 |
| A8 | VAT রিপোর্ট / Mushak-6.3 | ফার্মেসি ও Café বিক্রির জন্য | P2 |
| A9 | হাসপাতালের দিক থেকে বীমা/TPA দাবি | দাবি তৈরি (বিল থেকে), জমা, অনুমোদন, আংশিক আদায়, বাকি রোগীর কাছে | P3 |
| A10 | Referral In/Out রিপোর্ট | কোন ডাক্তার/এজেন্ট কত রোগী আর কত আয় আনলেন | P2 |

---

## ৪. অপ্রয়োজনীয় / ডামি

| আইটেম | অবস্থা | সুপারিশ |
|---|---|---|
| **PGW — পুরো area (২১টা পেজ)**: Acquirers, Card Vault, Chargebacks, Fraud Risk, 3DS/OTP, Routing Rules, Settlements, Subscriptions… | 🗑️ সব `Index() => View()`; **মেনুতে দেখা যায়** | **পুরোটা সরান।** এগুলো পেমেন্ট কোম্পানির কাজ, হাসপাতালের না। দরকার শুধু A5। |
| ACC-এর ১৫টা খালি পেজ (`AccDashboard`, `AllVouchers`, `BankBook`, `CashBook`, `CashPosition`, `ChequesIssued`, `ChequesReceived`, `DayBook`, `ImprestRecon`, `PartyLedger`, `PartyList`, `PendingApprovals`, `PettyCash`, `PostDatedCheques`, `VoucherEntry`) | ⚠️ মেনু থেকে লুকানো | ৭টা আসল বানান (A1, A2, A6); বাকিগুলো (`AccDashboard`, `AllVouchers`, `CashPosition`, `PartyList`, `PendingApprovals`, `ImprestRecon`) সরান — Approval Center আর FIN reports-এ আসল সংস্করণ আছে |
| FIN-এর ৪টা খালি পেজ (`BudgetPlanning`, `CostCenter`, `FinDashboard`, `Reconciliation`) | ⚠️ মেনু থেকে লুকানো | A7 পর্যন্ত রাখুন বা সরান; `CostCenter` root-এ আসল আছে |
| RMC `ReferralIn`, `ReferralOut`, `RmcDashboard`, `RmcReports` | 🗑️ খালি, **মেনুতে দেখায়** | A10 দিয়ে একটা আসল রিপোর্ট বানান; বাকিগুলো সরান |
| `CardTransaction.CVV` এবং পুরো কার্ড নম্বর ডাটাবেসে | 🛑 **নিরাপত্তা ঝুঁকি** — PCI-DSS অনুযায়ী CVV কখনো রাখা যাবে না; `TransactionService` এটা কপি করে সেভ করে | **এখনই** column সরান; কার্ডের শুধু শেষ ৪ সংখ্যা রাখুন (১১ নম্বর ফাইল দেখুন) |

---

## ৫. সুপারিশ
1. **A1 + A2 + A3** — হিসাবরক্ষক আর মালিক প্রথম দিন এগুলোই চাইবেন। ডাটা আছে, শুধু পেজ লাগবে।
2. **A4 TDS** — ডাক্তারের শেয়ার দেওয়া শুরু হলেই আইনি দায়।
3. **PGW মুছে ফেলুন, A5 যোগ করুন।**
4. **CVV column আজই সরান।**
