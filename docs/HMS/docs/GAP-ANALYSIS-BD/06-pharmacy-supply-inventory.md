# ০৬ — ফার্মেসি, ক্রয় ও স্টোর (PHAR · SCM · IMS)

> **ভিত্তি:** শুধু সোর্স কোড। **চিহ্ন:** ✅ আছে · ⚠️ আংশিক · ❌ নেই · 🗑️ অপ্রয়োজনীয়

**সারাংশ:**
- **SCM (ক্রয়):** পুরো পথ আসল — চাহিদাপত্র (PR) → ধাপে ধাপে অনুমোদন → RFQ/টেন্ডার তুলনা → PO → মাল গ্রহণ (GRN, ব্যাচ/মেয়াদসহ) → সরবরাহকারীর বিল → অগ্রিম/পেমেন্ট (AIT) → GL। বাংলাদেশের বেশিরভাগ হাসপাতাল সফটওয়্যারের চেয়ে ভালো। **কিন্তু SCM মেনুর ৩৬টা পেজের ১৮টা ডামি।**
- **IMS (স্টোর):** স্টোর থেকে স্টোরে অনুরোধ → ট্রান্সফার → গ্রহণ (FEFO) আসল। **৩০টা পেজের ১৯টা ডামি বা খালি** — যার মধ্যে আছে স্টক গণনা আর স্টক সমন্বয়, যেগুলো দরকারি।
- **PHAR (ফার্মেসি):** ওষুধের তালিকা (formulary), কাউন্টারে বিক্রি (ব্যাচসহ), বাকির কাস্টমার, ওয়ার্ডে ওষুধ দেওয়া ও ফেরত আসল। **বিক্রি ফেরত, মাদক নিয়ন্ত্রিত ওষুধের রেজিস্টার, প্রেসক্রিপশন থেকে বিক্রি — নেই।**

---

## ১. কোডে যা আছে

### PHAR — ফার্মেসি (১২টা controller)
| ফিচার | কী করে | Entity |
|---|---|---|
| Drug (formulary) | জেনেরিক (Tall-Man নাম), ব্র্যান্ড, ধরন, শক্তি, পথ, অনুরোধ/বিতরণের একক ও রূপান্তর, reorder/সর্বোচ্চ লেভেল, **High-alert, Cold-chain, নিয়ন্ত্রিত ওষুধ (CDS schedule)**, formulary status ও রিভিউ তারিখ; Publish/Discontinue; Medicine Corner (SVC) থেকে seed | `Drug`, `DrugGeneric` |
| কাউন্টারে বিক্রি (`PharmacySale`) | ব্যাচ বেছে বিক্রি (খালি ব্যাচ খোঁজা), একাধিক পেমেন্ট মাধ্যম, ছাড়, VAT, প্রিন্ট, journal | `PharmacySale`, `PharmacySaleItem`, `PharmacySalePaymentMode` |
| বাকির কাস্টমার | কাস্টমারের পেমেন্ট, অগ্রিম, বিলের সাথে সমন্বয়, ledger, journal reversal | `PharmacyCustomerPayment*` |
| স্টক | ব্যাচ, বারকোড, তৈরি/মেয়াদের তারিখ, ক্রয়মূল্য, VAT, বিক্রয়মূল্য; প্রতিটা নড়াচড়ার লগ (বিক্রি, বিক্রি-ফেরত, ট্রান্সফার, সমন্বয়, নষ্ট, মেয়াদোত্তীর্ণ, ওয়ার্ডে ইস্যু/ফেরত) | `PharmacyItemStock`, `PharmacyStockMovement` |
| ওয়ার্ডের ওষুধ (`WardMedicineRequest`) | PAMS-এর ইস্যু/ফেরত অনুরোধ অনুমোদন; বিল হাতে দেওয়ার সময়ে, পেমেন্ট যেকোনো সময় | `MedicineIssue`, `MedicineReturnRequest` |

### SCM — ক্রয় (৩৬টা controller; ১৮টা আসল)
| ফিচার | কী করে |
|---|---|
| Vendor | ক্যাটাগরি (reconciliation GL, অগ্রিম GL), **কালো তালিকা** |
| Product | আইটেম ও সার্ভিস আইটেম, Excel import, ব্যাচ/লাইভ স্টকের বিস্তারিত |
| Purchase Requisition | অনুমোদনের জন্য পাঠানো, ধাপ অনুযায়ী অনুমোদন/বাতিল, পরিবর্তনসহ অনুমোদন, অপেক্ষমাণ অনুমোদন |
| Approval Workflow / Policy | Role অনুযায়ী ধাপ, টাকার পরিমাণ অনুযায়ী কোন workflow (এখন Approval Center-এ) |
| RFQ / টেন্ডার | Publish, সময় বাড়ানো, মূল্যায়ন, shortlist, পুরো টেন্ডার বা আইটেম ধরে award, vendor বাতিল, কাস্টম তুলনার ঘর |
| Purchase Order | RFQ/টেন্ডার থেকে, cost center ভাগ, status log, বাতিল, আবার খোলা, পুনরাবৃত্তি, ডেলিভারির হিসাব |
| Goods Receive (GRN) | ব্যাচ, মেয়াদ, স্থায়ী সম্পদ (asset নম্বর), journal, PO-GR রিপোর্ট |
| Invoice Receive | PO থেকে বা সরাসরি বিল, GL লাইন |
| অগ্রিম ও পেমেন্ট | অগ্রিম, বিলের সাথে সমন্বয়, **AIT**, Final/Reverse, vendor ledger |
| Valuation Class | স্টকের ধরন অনুযায়ী GL ম্যাপিং |

### IMS — স্টোর (৩০টা controller; ১১টা আসল)
- **Inventory Request:** উৎস ও গন্তব্য স্টোর, জমা → অনুমোদন/বাতিল → আংশিক বন্ধ (short close) → সংশোধন (revision)।
- **Inventory Transfer:** FEFO (যেটার মেয়াদ আগে শেষ সেটা আগে), FEFO না মানলে কারণ লিখতে হয়, অবস্থার লগ।
- **Inventory Receipt:** গন্তব্যে গ্রহণ, গরমিল (discrepancy) লেখা।
- Material master, Material ledger, স্টক রিপোর্ট, PO-ভিত্তিক রিপোর্ট, import; **ABC/VED বিশ্লেষণ**; স্টক লেভেল; Stock Out।

---

## ২. বাংলাদেশের হাসপাতাল সফটওয়্যারের সাথে তুলনা

| ফিচার | BD-তে প্রত্যাশা | আমাদের অবস্থা |
|---|---|---|
| আউটডোর ফার্মেসি কাউন্টার (ব্যাচ, মেয়াদ) | অবশ্যই | ✅ |
| বারকোড স্ক্যান করে বিক্রি | অবশ্যই | ⚠️ স্টকে `Barcode` আছে; স্ক্যান করে বিক্রির UI নিশ্চিত নয় |
| **বিক্রি ফেরত (Sales Return)** | অবশ্যই — প্রতিদিন হয় | ❌ `SaleReturnIn` enum আছে, flow নেই |
| **প্রেসক্রিপশন থেকে সরাসরি বিক্রি** | ভালো সফটওয়্যারে থাকে | ❌ `PharPrescriptionFulfillment` খালি পেজ; `PharmacySale`-এ প্রেসক্রিপশনের লিংক নেই |
| ইনডোর ফার্মেসি (ওয়ার্ডে ইস্যু/ফেরত) | অবশ্যই | ✅ |
| MRP অনুযায়ী দাম (বাংলাদেশে ওষুধের গায়ে MRP লেখা থাকে) | অবশ্যই | ⚠️ বিক্রয়মূল্য আছে; MRP বনাম Trade Price আলাদা নেই (শুধু `DrugBrand` আর `PurchaseItem`-এ) |
| **নিয়ন্ত্রিত/মাদক ওষুধের রেজিস্টার** (মাদকদ্রব্য নিয়ন্ত্রণ আইন) | **আইনত দরকার** | ❌ ওষুধে `IsControlledSubstance` আছে, রেজিস্টার নেই |
| মেয়াদ শেষ হওয়ার কাছাকাছি ওষুধের সতর্কতা/রিপোর্ট | অবশ্যই | ⚠️ শুধু dashboard-এ; আলাদা রিপোর্ট বা সতর্কতা নেই |
| মেয়াদোত্তীর্ণ ওষুধ কোম্পানিকে ফেরত | অবশ্যই (BD-তে নিয়ম) | ❌ `ExpiryItemReturn` ডামি |
| ক্রয়: PR → অনুমোদন → PO → GRN → বিল → পেমেন্ট | অবশ্যই | ✅ |
| টেন্ডার/তুলনামূলক বিবরণী (CS) | সরকারি ও বড় হাসপাতালে | ✅ |
| **AIT/VDS কেটে রাখা** | অবশ্যই (NBR) | ⚠️ AIT আছে; VDS নেই |
| স্টোর থেকে বিভাগে ইস্যু | অবশ্যই | ✅ Request/Transfer |
| **স্টক গণনা ও সমন্বয়** | অবশ্যই (মাসিক/বার্ষিক) | ❌ `CycleCount`, `StockAdjustments` খালি পেজ |
| Reorder-এর সুপারিশ | ভালো সফটওয়্যারে | ⚠️ `ReorderLevel` আছে; `ReorderManagement` খালি পেজ |
| বিভাগের খরচ রিপোর্ট | অবশ্যই | ❌ `DepartmentConsumption` খালি পেজ |
| ABC/VED বিশ্লেষণ | ভালো সফটওয়্যারে | ✅ |
| স্থায়ী সম্পদ ও অবচয় (depreciation) | অবশ্যই (হিসাবে লাগে) | ⚠️ GRN-এ asset নম্বর হয় (`ItemAsset`); অবচয় নেই; AMS module পুরোটা ডামি |

---

## ৩. Gap — যা যোগ করা দরকার

| # | Gap | বিস্তারিত | অগ্রাধিকার |
|---|---|---|---|
| R1 | **ফার্মেসি বিক্রি ফেরত** | মূল বিল থেকে আইটেম বাছাই → স্টক ফেরত (`SaleReturnIn`) → টাকা ফেরত/credit → journal reversal | **P1** |
| R2 | **স্টক গণনা ও সমন্বয়** (IMS + PHAR) | গণনার শিট → পার্থক্য → অনুমোদন → `AdjustmentIn/Out` → GL | **P1** |
| R3 | **নিয়ন্ত্রিত ওষুধের রেজিস্টার** | `IsControlledSubstance` ওষুধের প্রতিটা নড়াচড়া: রোগী, প্রেসক্রাইবার, পরিমাণ, বাকি, দুইজনের সই | **P1 (আইনি)** |
| R4 | প্রেসক্রিপশন থেকে বিক্রি | রোগীর শেষ প্রেসক্রিপশন খুলে ওষুধ বিক্রির কার্টে; `PharmacySale.PrescriptionId` (nullable) | P2 |
| R5 | মেয়াদের সতর্কতা ও কোম্পানিতে ফেরত | ৩০/৬০/৯০ দিনের রিপোর্ট; সরবরাহকারীকে ফেরত (debit note) | P2 |
| R6 | MRP/TP আলাদা | `Drug`/স্টকে MRP; বিক্রির দাম MRP-র বেশি হলে আটকানো | P2 |
| R7 | VDS | vendor পেমেন্টে VAT কেটে রাখা + Mushak-6.6 সার্টিফিকেট | P2 |
| R8 | বিভাগের খরচ ও reorder রিপোর্ট | খালি পেজগুলো আসল বানানো (ডাটা আগে থেকেই আছে) | P3 |
| R9 | স্থায়ী সম্পদের register ও অবচয় | `ItemAsset` থেকে শুরু; ১০ নম্বর ফাইলে AMS দেখুন | P3 |

---

## ৪. অপ্রয়োজনীয় / ডামি (সবগুলো মেনুতে দেখা যায়, যদি না অন্য কিছু লেখা থাকে)

**SCM — ১৮টা static-list ডামি** (প্রতিটা `private static List<...> Items = new List<...> { ... }`, সেভ করলে কিছু হয় না):

| ডামি পেজ | আসল সংস্করণ কোথায় |
|---|---|
| `Supplier` | `Vendor` |
| `PurchaseRequest` | `PurchaseRequisition` |
| `PurchaseReceipt`, `MaterialReceiptNotes`, `DailyReceipt`, `GoodsInspectionNotes` | `GoodsReceive` |
| `CentralPurchaseOrder`, `PODeliveryDate`, `LetterOfIndent`, `PREoqWorkbench` | `PurchaseOrder` / `RFQComparison` |
| `PReturn` | কোনোটা নেই — "Purchase Return" দরকার, কিন্তু এটা নকল |
| `ExpiryItemReturn` | কোনোটা নেই — R5 দরকার |
| `BarCodeGeneration` | কোনোটা নেই |
| `BillingStructures`, `TaxStructures`, `ProcurementTerms`, `BudgetLimitation` | `PaymentTerms` (root), `TaxRule`; বাজেট নেই |
| `OutwardGatePass` | কোনোটা নেই (গেট পাস ঐচ্ছিক) |

**IMS — ৭টা static ডামি + ১২টা খালি পেজ:**
- ডামি: `Item`, `ItemCategory`, `ItemType`, `UOM`, `UOMType`, `Store`, `InventoryConfiguration` → আসল সংস্করণ: root `Product`/`Material`, `MeasurementUnit`, `MaterialCategory`, SCM `Warehouse`।
- খালি (`Index() => View()`): `Barcodes`, `CategoriesUom`, `CycleCount`, `DepartmentConsumption`, `ImsReports`, `InterStoreTransfer`, `IssueVoucher`, `ReorderManagement`, `StockAdjustments`, `StockIn`, `StockReservations`, `StoresLocations`।
- `InterStoreTransfer`, `IssueVoucher`, `StockIn` → `InventoryRequest`/`InventoryTransfer`/`InventoryReceipt`-এর ডুপ্লিকেট — **সরান**।
- `CycleCount`, `StockAdjustments`, `ReorderManagement`, `DepartmentConsumption` → **আসল বানান** (R2, R8)।

**PHAR:**
| আইটেম | অবস্থা | সুপারিশ |
|---|---|---|
| `PurchaseMedicine` (৩৯০ লাইন) | 🗑️ মেমোরিতে নকল ডাটা; `WardMedicineRequest` আর SCM-এর ডুপ্লিকেট | মেনু থেকে সরান |
| `PharDashboard`, `PharReports`, `PharPrescriptionFulfillment` | 🗑️ খালি পেজ | আসল বানান (R4) নাহলে লুকান |
| `PurchaseMedicine`, `DrugEntry`, `PatientPharmacy` entity | 🗑️ ডামির জন্য | সরান |
| তিনটা drug master (PCARE, SVC, PHAR) এবং দুইটা `DrugGeneric` টেবিল (SVC আর PHAR) | 🗑️ ডুপ্লিকেট | একটা master |

---

## ৫. সুপারিশ
1. **৩৭টা ডামি/খালি পেজ মেনু থেকে সরান** (SCM ১৮ + IMS ১৯) — ডেমোতে "Supplier" খুললে USD/EUR/GBP-তে বিদেশি নকল কোম্পানি দেখায়, বিশ্বাস নষ্ট হয়।
2. **R1 + R2 + R3** — বিক্রি ফেরত, স্টক গণনা, মাদক রেজিস্টার; দৈনন্দিন কাজ আর আইন দুটোর জন্যই।
3. SCM-এর আসল অংশ বাজারের চেয়ে ভালো — টেন্ডার/CS আর ধাপে ধাপে অনুমোদন দেখিয়ে বিক্রি করুন।
