# ০৩ — ভর্তি রোগী, ওয়ার্ড-বেড, ডে-কেয়ার, ডায়ালাইসিস (PAMS · WBM · DCARE · DLY)

> **ভিত্তি:** শুধু সোর্স কোড। **চিহ্ন:** ✅ আছে · ⚠️ আংশিক · ❌ নেই · 🗑️ অপ্রয়োজনীয়

**সারাংশ:** ভর্তি থেকে ছাড়পত্র পর্যন্ত পুরো পথ আছে — অনুরোধ, অপেক্ষার তালিকা, অগ্রিম, বেড, ডাক্তারের রাউন্ড, ওষুধ, নার্স স্টেশন, চলমান বিল, চূড়ান্ত বিল, ছাড়পত্র। বেশিরভাগ বাংলাদেশি সফটওয়্যারের চেয়ে গভীর। Dialysis module-ও অনেক বিস্তারিত।
**বড় gap:** বাংলাদেশের প্রাইভেট হাসপাতালের সবচেয়ে বড় আয়ের একটা উৎস **প্রসূতি বিভাগ (Maternity / Labour Room / সিজার)** — এর কোনো module নেই। **জন্ম সনদ** আর **মৃত্যু সনদ** প্রিন্টও নেই।

---

## ১. কোডে যা আছে

### PAMS — Patient Admission (৩৮টা controller)
| ধাপ | ফিচার | Entity |
|---|---|---|
| ভর্তির অনুরোধ | OPD/ER/সরাসরি থেকে অনুরোধ, কতদিন থাকবে, কোন ধরনের বেড, অগ্রাধিকার, সম্ভাব্য রোগ, অগ্রিম কত, রেফারেল ডাক্তার/এজেন্ট | `PatientAdmissionRequest` |
| পরিকল্পিত ভর্তি / অপেক্ষার তালিকা | Accept/Reject, বেড খালি হলে তালিকা থেকে তোলা | `WaitingListEntry` |
| খরচের আনুমানিক হিসাব | বেড, প্রসিডিউর, ওষুধ, সার্ভিস ধরে estimate | `PatientCostEstimation` + charge টেবিল |
| ভর্তির আগের পরীক্ষা, পরিচিতি, চেকলিস্ট | ধাপে ধাপে চেকলিস্ট, ভর্তির আগে টেস্ট | `PreAdmissionWorkup`, `PatientOrientation`, `AdmissionChecklistItem` |
| অগ্রিম (`AdvancePayment`) | মানি রিসিপ্ট + journal entry; ফাইনাল বিলে সমন্বয় | `PatientAdvancePayment` |
| ওয়ার্ড/বেড | ভর্তি অফিসার ওয়ার্ড দেন → নার্স WBM থেকে বেড দেন; বেড বদল (`ShiftBed`) | `BedAllocation` |
| নার্স স্টেশন | রোগীর বিস্তারিত, বেড বদল, অগ্রিম, ছাড়পত্র, পরিষ্কারের অনুরোধ (HK), খাবারের অনুরোধ (Café) | — |
| ডাক্তারের রাউন্ড | অগ্রগতির নোট, পরের পরিকল্পনা, ওষুধ চালু/বন্ধ/বদল (`ApplyMedicineDecisions`), ছাড়পত্রের যোগ্য ঘোষণা | `DoctorRound`, `RoundMedicineDecision` |
| ওষুধ | MAR (`MedicineAdministration` — ডোজ, পথ, বাদ পড়লে কারণ); ওয়ার্ডে ইস্যু/ফেরত PHAR-এর মাধ্যমে; বাইরে থেকে কেনা ওষুধের স্লিপ | `MedicineAdministration`, `MedicineIssue`, `MedicineReturnRequest`, `ExternalMedicinePurchase` |
| ভাইটাল / ICU স্কোর | BP, পালস, RR, তাপমাত্রা, SpO2, ব্যথা, **GCS, ভেন্টিলেটর, vasopressor, SOFA, APACHE** | `AdmissionVital`, `RiskScore` |
| ক্রস-কনসালটেশন | অন্য বিভাগের ডাক্তারকে ডাকা, জরুরিতা, সুপারিশ | `ConsultationRequest` |
| ওয়ার্ডের consumables | ওয়ার্ড স্টোর = IMS Warehouse; ব্যবহার করলে বিলে যায় | `PatientItemUsage` |
| ল্যাব অর্ডার | PAMS থেকে অর্ডার → LIS; স্যাম্পল নেওয়া হলে বিলে যায় | — |
| চলমান বিল (`AdmissionInvoice`) | সার্ভিস/হাতে লেখা লাইন, অগ্রিম, পেমেন্ট, বকেয়া আদায়, **মওকুফের অনুরোধ (approval)**, Finalize, প্রিন্ট; ওষুধ, ডায়ালাইসিস, OT, ER — সব এক বিলে (`[ADM-*]` mirror) | `PatientChargeLine`, `Invoice` |
| চূড়ান্ত বিল ছাড় (`FinalBillClearance`) | লাইনের পরিমাণ বদল (override), বিল আবার খোলার অনুরোধ ও অনুমোদন | `BillReopenRequest` |
| ছাড়পত্র | Fit for discharge → Discharge, ছাড়পত্রের সারাংশ (রোগনির্ণয়, পরামর্শ, ছাড়পত্রের প্রেসক্রিপশন); Transfer, Refer, **মৃত ঘোষণা (`MarkDeceased`)** | `PatientAdmission` |
| ভর্তি বাতিল | কারণ, refund | `AdmissionCancellation` |
| কনফিগ | `PamsDischargeTestGate`, `PamsDrugAutoCharge`, `PamsEpisodeSingleBill`, `PamsItemAutoCharge`, `PamsRequireFitForDischarge` | `HospitalConfig` |

### WBM — Ward & Bed Management (১৫টা controller)
- **কাঠামো:** Building → Floor → Ward (WardType, লিঙ্গ) → Room (RoomType) → RoomUnit (বেড/চেয়ার/নার্স স্টেশন/ডাক্তার ডেস্ক)। বেডের ফি আসে `MedicalService` থেকে।
- **Bed Map:** Dirty → Cleaning → Cleaned → Ready, Transfer; বেডের status শুধু `BedStatusService` বদলাতে পারে।
- **Daily Census:** দিনের হিসাব (মোট/ভরা/খালি/পরিষ্কার হচ্ছে/অচল, ভর্তি/ছাড়পত্র/রেফার/মৃত্যু), লক করা যায়।
- **Nurse Station Map**, **Service Location** (কোন সার্ভিস কোন রুমে, কবে থেকে কবে), **Route Slip**।

### DCARE — Day Care (৮টা controller)
- নিবন্ধন (বাংলা নামসহ), কেমো/ট্রান্সফিউশনের সাইকেল নম্বর, চেয়ার/বেড বসানো ও স্টাফ দেওয়া, চিকিৎসার আগে-পরে ভাইটাল, সম্মতি, NPO, Aldrete স্কোর, ছাড়ার শর্ত (discharge gate), খারাপ প্রতিক্রিয়া; নিজস্ব স্টোর; বিল (অগ্রিম, পেমেন্ট, Finalize); ল্যাব অর্ডার।

### DLY — Dialysis (২০টা controller, ১৬টা entity)
- রোগীর প্রোফাইল (CKD stage, eGFR, ভাইরাস status, dry weight, ট্রান্সপ্লান্টের অপেক্ষা), **ভার্সন করা প্রেসক্রিপশন** (dialyzer, Qb/Qd, dialysate-এর গঠন, heparin, অনুমিত Kt/V), শিডিউল (শিফট, চেয়ার), সেশন (check-in → শুরু → শেষ/বন্ধ, প্রতি ঘণ্টার রিডিং, উপসর্গ, হস্তক্ষেপ, ওষুধ), Kt/V/URR (BUN অর্ডারসহ), ভাস্কুলার অ্যাক্সেস ও তার surveillance, জটিলতা, নিয়মিত ওষুধ, ডায়েট, রোগী শিক্ষা, মাসিক ল্যাব প্যানেল, সেশনের বিল → ভর্তি থাকলে admission বিলে mirror।

---

## ২. বাংলাদেশের হাসপাতাল সফটওয়্যারের সাথে তুলনা

| ফিচার | BD-তে প্রত্যাশা | আমাদের অবস্থা |
|---|---|---|
| ভর্তি / ADT (Admit-Discharge-Transfer) | অবশ্যই | ✅ |
| কেবিন / ওয়ার্ড / ICU / HDU / NICU আলাদা দর | অবশ্যই | ✅ RoomType/WardType + `MedicalService` ফি |
| দৈনিক বেড চার্জ | অবশ্যই | ⚠️ ছাড়পত্রের সময় হিসাব হয় (`GenerateBedChargeAtDischargeAsync`); মাঝপথে interim বিলে বেড চার্জ দেখায় কিনা নিশ্চিত হতে হবে |
| অগ্রিম + চলমান বিল + বকেয়া | অবশ্যই | ✅ |
| Interim / অন্তর্বর্তী বিল প্রিন্ট | অবশ্যই (রোগীর লোক প্রতিদিন চায়) | ⚠️ চলমান বিল দেখা যায়; আলাদা "interim bill" প্রিন্ট নেই |
| ডাক্তারের রাউন্ড ফি / ভিজিট চার্জ | অবশ্যই (BD-তে প্রতি ভিজিটে ফি) | ⚠️ রাউন্ড লেখা হয়, কিন্তু রাউন্ডের ফি নিজে থেকে বিলে যায় না |
| সার্জন / কনসালট্যান্ট ফি ভাগ | অবশ্যই | ✅ RMC share rule (০৭ নম্বর ফাইল) |
| নার্স স্টেশন, MAR | বড় হাসপাতালে | ✅ |
| ICU চার্ট | বড় হাসপাতালে | ⚠️ ভাইটাল + স্কোর আছে; ঘণ্টাভিত্তিক ICU flowsheet (intake/output, ventilator setting) নেই |
| Fluid intake/output চার্ট | অবশ্যই | ⚠️ PCARE-এ `PatientFluidBalance` master আছে, PAMS-এর সাথে যুক্ত নয়, মেনুতে লুকানো |
| ছাড়পত্রের সারাংশ | অবশ্যই | ✅ |
| **মৃত্যু সনদ (Death Certificate)** | **আইনত দরকার** | ❌ শুধু `MarkDeceased` (সময়, কারণ); সনদের প্রিন্ট নেই, মৃত্যুর কারণ ICD-10 অনুযায়ী লেখা হয় না |
| **জন্ম সনদ / Birth Notification** | **আইনত দরকার** (জন্ম নিবন্ধনের জন্য) | ❌ `BirthNotification` controller শুধু খালি `View()` |
| **প্রসূতি / লেবার রুম** (ANC, partograph, NVD/সিজার, নবজাতকের রেকর্ড, Apgar) | **BD প্রাইভেট হাসপাতালে খুব বড় বিভাগ** | ❌ পুরো module নেই |
| NICU / নবজাতক | বড় হাসপাতালে | ❌ (মায়ের সাথে শিশুর লিংক নেই) |
| রোগীর খাবার (Diet) | অবশ্যই | ⚠️ Café-তে অনুরোধ যায় (`CafeRequest`); ডায়েটিশিয়ানের ডায়েট প্ল্যান শুধু Dialysis-এ আছে |
| রোগীর সাথের লোকের পাস (Attendant/Visitor Pass) | অবশ্যই (BD-তে কার্ড দেওয়া হয়) | ❌ |
| বীমার প্রাক-অনুমোদন (pre-authorization) | বড় হাসপাতালে বাড়ছে | ⚠️ `FinancialClearance`-এ `InsuranceCoverage` আছে; TPA/pre-auth flow নেই |
| ডে-কেয়ার / কেমো | বড় হাসপাতালে | ✅ |
| ডায়ালাইসিস | অনেক হাসপাতালে | ✅ (বাজারের চেয়ে অনেক বিস্তারিত) |
| দৈনিক সেন্সাস | অবশ্যই | ✅ |
| নার্সিং কেয়ার প্ল্যান | ভালো সফটওয়্যারে | 🗑️ ডামি (নিচে দেখুন) |

---

## ৩. Gap — যা যোগ করা দরকার

| # | Gap | বিস্তারিত | অগ্রাধিকার |
|---|---|---|---|
| I1 | **Maternity / Labour Room module** | ANC ভিজিট, লেবার রুমে ভর্তি, partograph, ডেলিভারির ধরন (NVD/LSCS/Assisted), নবজাতক (ওজন, Apgar, লিঙ্গ, মায়ের সাথে লিংক → নবজাতক নিজে রোগী), প্রসবোত্তর পর্যবেক্ষণ; সিজারিয়ান OTM-এর মাধ্যমে; প্যাকেজ বিল (NVD/সিজার প্যাকেজ — SVC ServiceGroup আগে থেকেই আছে) | **P1** (বাজারে বিক্রির জন্য) |
| I2 | **জন্ম সনদ** | I1 থেকে: শিশুর নাম/লিঙ্গ/ওজন/সময়, মা-বাবার NID, ডেলিভারি করানো ডাক্তার; সরকারি জন্ম নিবন্ধনের (BDRIS) জন্য প্রিন্ট | **P1** |
| I3 | **মৃত্যু সনদ** | `MarkDeceased`-এর সাথে: মৃত্যুর তাৎক্ষণিক/অন্তর্নিহিত কারণ (ICD-10), সময়, ডাক্তার ও BMDC, প্রিন্ট; ER-এর Brought Dead (০২ নম্বর ফাইল) একই টেমপ্লেট ব্যবহার করবে | **P1** |
| I4 | ডাক্তারের রাউন্ড/ভিজিট ফি নিজে থেকে বিলে | `DoctorRound` save হলে ডাক্তারের visit fee `PatientChargeLine`-এ যাবে (config দিয়ে চালু/বন্ধ) | **P1** |
| I5 | Interim bill প্রিন্ট | চলমান বিলের তারিখ অনুযায়ী প্রিন্ট, এখন পর্যন্ত বেড চার্জসহ | P2 |
| I6 | রোগীর সাথের লোকের পাস | admission অনুযায়ী ১–২টা পাস, QR, মেয়াদ | P2 |
| I7 | ICU flowsheet + I/O চার্ট | ঘণ্টাভিত্তিক; PCARE `PatientFluidBalance`-কে PAMS-এ নিয়ে আসা | P2 |
| I8 | বীমা pre-auth | ০৭ নম্বর ফাইলের Insurance/TPA gap-এর অংশ | P3 |
| I9 | ডায়েট অর্ডার (ডায়েটিশিয়ান → রান্নাঘর) | Café request-কে "Diet Order"-এ বাড়ানো | P3 |

---

## ৪. অপ্রয়োজনীয় / ডামি

| আইটেম | অবস্থা | সুপারিশ |
|---|---|---|
| `NursingCarePlan` controller (৪৬১ লাইন) | 🗑️ পুরোটা static list (১৫০টা hardcoded আইটেম), কিছুই সেভ হয় না; মেনুতে **দেখায়** | মেনু থেকে লুকান; পরে আসল NCP বানাতে চাইলে entity আগে থেকেই আছে (`NursingCarePlanItem`) |
| `Sterilization` (PAMS) + `PatientSterilization`, `Sterilization` entity | 🗑️ ২৭ লাইনের খালি controller; CSSD module আসল | সরান |
| `FinancialClearance` | মেনুতে নেই, `AdvancePayment` এর জায়গা নিয়েছে | ঠিক আছে; কোড সরানো যায় |
| `ClinicalChart` | ⚠️ শুধু admission তালিকা দেখায় | I7 করার সময় এখানে আসল flowsheet বসান |
| `PatientBedCharge`, `PatientDrugCharge`, `PatientPharmacyCharge`, `PatientProcedureCharge`, `PatientServiceCharge` (estimation) | ⚠️ এখন শুধু estimate-এর জন্য; আসল বিলিং `PatientChargeLine`-এ | ঠিক আছে; নাম থেকে বোঝা যায় না — কোডে মন্তব্য দিন |
| DCARE `Design` action (৪টা) | 🗑️ ডিজাইনের নমুনা পেজ | রাখার সিদ্ধান্ত থাকলে রাখুন, মেনুতে নেই |
| DLY-এর `DialysisMachines`, `DialysisStaff` | ⚠️ শুধু তালিকা দেখায় | ঠিক আছে |

---

## ৫. সুপারিশ
1. **I1 থেকে I3 একসাথে** — "Maternity + Birth/Death Certificate" একটা feature, একটা migration। বাংলাদেশে হাসপাতাল সফটওয়্যার বিক্রিতে এটাই সবচেয়ে বড় ঘাটতি।
2. **I4 রাউন্ড ফি** — ছোট কাজ, কিন্তু সরাসরি আয় বাড়ায়।
3. NursingCarePlan-এর ডামি পেজ মেনু থেকে সরান — ডেমোতে এটা খুললে বোঝা যায় এটা নকল।
