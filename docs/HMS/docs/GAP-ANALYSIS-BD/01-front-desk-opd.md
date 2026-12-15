# ০১ — Front Desk ও OPD (ACARE · QUEUE · PCARE · SVC · Route Slip)

> **ভিত্তি:** শুধু সোর্স কোড (Controller, Model, Service, Entity, RBAC menu seeder)। কোনো `.md` পড়া হয়নি।
> **তারিখ:** ২০২৬-১২-০২ · **ব্রাঞ্চ:** `feat/896-medical-record-page`
> **চিহ্ন:** ✅ আছে ও কাজ করে · ⚠️ আংশিক · ❌ নেই · 🗑️ অপ্রয়োজনীয়/ডামি

**সারাংশ:** রোগী নিবন্ধন, ডাক্তার শিডিউল, অ্যাপয়েন্টমেন্ট, OPD বিল, টোকেন আর প্রেসক্রিপশন — মূল কাজগুলো সত্যিকারের ডাটাবেস দিয়ে চলে। বাংলাদেশের হাসপাতালে কাউন্টারে প্রতিদিন লাগে এমন তিনটা জিনিস নেই: **OPD বকেয়া আদায় (due collection)**, **বিল বাতিল ও টাকা ফেরত (refund)**, আর **ক্যাশিয়ারের দিনশেষের হিসাব (closing)**। SMS আর কর্পোরেট বা বাকিতে বিল (credit billing)-ও নেই।

---

## ১. কোডে যা আছে

### ACARE — Ambulatory Care (৩২টা controller)

| ফিচার | কী করে | মূল Entity |
|---|---|---|
| রোগী নিবন্ধন (`/ACARE/Registration`) | MRN, নাম, লিঙ্গ, জন্মতারিখ/বয়স, মোবাইল, জরুরি যোগাযোগ, ছবি; **বিভাগ → জেলা → উপজেলা → ইউনিয়ন** ঠিকানা (বাংলাদেশি কাঠামো); পরিচয়পত্র (NID/জন্ম নিবন্ধন/পাসপোর্ট) নম্বর; সম্মতি (consent); আত্মীয়তা; ভিজিট হিস্টোরি | `Patient`, `RegistrationAddress`, `RegistrationIdentity`, `RegistrationConsent`, `RegToRegRelationship` |
| প্রাক-নিবন্ধন (`PreRegistration`) | কিউ নম্বরসহ আগাম নিবন্ধন, পরে পূর্ণ নিবন্ধনে রূপান্তর (`AddByPreRegId`) | `PreRegistration` |
| ডাক্তার নিবন্ধন | DoctorMRN, বিভাগ, পদবি, স্পেশালাইজেশন, যোগ্যতা (সার্টিফিকেট, মেয়াদ, যাচাই), `PracticeType` (Outdoor/Indoor), কনসালটেশন ফি | `Doctor`, `DoctorQualification`, `Specialization` |
| চেম্বার ও শিডিউল | চেম্বার (রুম, খোলা-বন্ধের সময়, কতজন ডাক্তার বসতে পারেন), ডাক্তারের সপ্তাহভিত্তিক শিডিউল, চেম্বার বরাদ্দ (একই সময়ে দুইজনকে বসানো আটকায়) | `Chamber`, `DoctorSchedule`, `ScheduleSlot`, `TimeSlot` |
| অ্যাপয়েন্টমেন্ট (`DoctorAppointment`) | ক্যালেন্ডার, স্লট খালি কিনা দেখা, দ্রুত রোগী নিবন্ধন, Confirm/Cancel/Complete/Reschedule, ডাক্তার খোঁজা | `Appointment` |
| OPD বিল (`/ACARE/Invoice`) | সার্ভিস, সার্ভিস গ্রুপ (প্যাকেজ), ল্যাব টেস্ট, রেডিওলজি অর্ডার এক বিলে; রোগীর ধরন অনুযায়ী ছাড়; **ছাড় মওকুফের অনুরোধ Approval Center-এ যায়** (`RequestWaiver`); Draft বাতিল; QR কোডসহ প্রিন্ট; রেফারিং ডাক্তার ও রেফারেল পার্টি লেখা যায় | `Invoice`, `BillingItem`, `Discount`, `WaiverTransaction` |
| পেমেন্ট মাধ্যম | নগদ, কার্ড, ব্যাংক, মোবাইল ব্যাংকিং (bKash/Nagad/Rocket — শুধু রেফারেন্স নম্বর হাতে লেখা হয়), প্রতিটা মাধ্যম GL-এ ম্যাপ করা | `CashTransaction`, `CardTransaction`, `BankTransaction`, `MobileBankingTransaction`, `PaymentMethod` |
| অগ্রিম/মানি রিসিপ্ট | ভর্তি / OT / ডে-কেয়ারের অগ্রিম; ফাইনাল বিলের সাথে সমন্বয় (`ApplyOutstandingAsync`), ফেরত (`RefundOutstandingAsync`), journal entry | `PatientAdvancePayment`, `PatientAdvancePaymentInvoice` |
| Medical Record (`/ACARE/MedicalRecord`) | রোগীর ৩৬০° টাইমলাইন — অ্যালার্জি, রোগ, ভিজিট, ভর্তি, ER নোট, OT, ডায়ালাইসিস, ভাইটাল, ওষুধ, ল্যাব রেজাল্ট, রাউন্ড | `IMedicalRecordService` (২৩টা query) |
| প্রতিষ্ঠান সেটআপ | TIN, BIN, রেজিস্ট্রেশন নম্বর, লোগো, রিপোর্টের header/footer HTML, accreditation ব্যাজ | `Institution` |
| মাস্টার ডাটা | Prefix, Patient Type, Register Type, Identity Type, Consent Type, Media Name (রোগী কীভাবে জানল), Card Type, Beneficiary Bank, Discount Type | `GeneralConfig` (key-value) |

### QUEUE — টোকেন ও কিউ (৪টা controller)
- কাউন্টার, সার্ভিস (parent/child, prefix, ডাক্তারের সাথে লিঙ্ক), টোকেন তৈরি ও প্রিন্ট, **ডিসপ্লে স্ক্রিন** (`Ticket/Display`), টোকেন কল, অ্যাপয়েন্টমেন্ট থেকে টোকেন (`GenerateTokenFromAppointment`)।
- Entity: `QueueCounter`, `QueueService`, `Ticket`।

### PCARE — Patient Care / ডাক্তারের OPD (৪৯টা controller, এর মধ্যে ~৩০টা মেনু থেকে লুকানো)
| ফিচার | কী করে |
|---|---|
| Doctor Consultation (`/PCARE/Consultation/DoctorConsultation`) | ডাক্তারের আজকের রোগীর তালিকা (অ্যাপয়েন্টমেন্ট থেকে), রোগী খোলা, প্রেসক্রিপশন বানানো |
| Prescription (৮১৫ লাইন) | অভিযোগ, রোগনির্ণয়, অ্যালার্জি, ভাইটাল, ওষুধ (মাত্রা, সময়কাল), টেস্ট, প্রসিডিউর, ফলো-আপ তারিখ; আগের হিস্টোরি; Quick Entry; প্রিন্ট ও ল্যাব-প্রিন্ট; Excel থেকে আপলোড |
| Nurse Quick Entry | ডাক্তারের আগে নার্স ভাইটাল নেন (`PcareNurseVitalsStep` config দিয়ে চালু/বন্ধ) |
| Patient Chart Display Order | প্রতিটা ডাক্তার নিজের মতো করে প্রেসক্রিপশনের section সাজাতে পারেন |
| ক্লিনিক্যাল মাস্টার | Complaint, Disease, Allergy, Procedure, Vital Sign (সীমা ও আইকনসহ), Unit, Dosage |
| অন্যান্য | Tumor Board, Immunization, Infection Recording, Physiotherapy (Exercise, Modality), Fluid Balance, Health Insurance, DICOM ছবি, URL shortener |

### SVC — সার্ভিস ও মূল্য তালিকা (৪টা controller)
- **Medical Service ক্যাটালগ:** ক্যাটাগরি, বিভাগ, ডাক্তার, ফি, সর্বোচ্চ ছাড়, VAT, Tax Rule, বিল হবে কিনা; প্রতিটা ল্যাব টেস্ট আর রেডিওলজি স্টাডির জন্য একটা জোড়া সার্ভিস।
- **তারিখ ধরে ফি বদল:** ভবিষ্যতের কোনো তারিখ থেকে নতুন দাম ঠিক করে রাখা যায়। সেই দিন background service নিজেই দাম বদলায়। দামের ইতিহাসও দেখা যায়।
- **Service Group / প্যাকেজ:** মেয়াদ, সার্জন, EMI সুবিধা, বীমা পার্টনার, কী কী বাদ (exclusions), প্রতিটা আইটেমের আলাদা দাম।
- **Medicine Corner:** বাংলাদেশের ওষুধের ব্র্যান্ড ও জেনেরিক ক্যাটালগ (medex থেকে নেওয়া, প্রতি স্ট্রিপে কয়টা ট্যাবলেট)। এখান থেকে ওষুধ বিক্রয়যোগ্য করা যায়।

### Route Slip (WBM-এর ভেতরে)
- বিল থেকে রোগীর রুট স্লিপ তৈরি হয় (কোন রুমে কোন সার্ভিস), প্রিন্ট আর চেক-ইন করা যায়। Entity: `PatientRouteSlip`, `RouteStep`।

---

## ২. বাংলাদেশের হাসপাতাল সফটওয়্যারের সাথে তুলনা

বাংলাদেশের প্রতিষ্ঠিত হাসপাতাল সফটওয়্যারে (১০০–৫০০ বেডের প্রাইভেট হাসপাতাল, মেডিকেল কলেজ হাসপাতাল, ডায়াগনস্টিক চেইন) front desk-এ সাধারণত যা থাকে:

| ফিচার | BD-তে প্রত্যাশা | আমাদের অবস্থা |
|---|---|---|
| রোগী নিবন্ধন + MRN/UHID | অবশ্যই | ✅ |
| বিভাগ/জেলা/উপজেলা ঠিকানা | অবশ্যই | ✅ |
| NID/জন্ম নিবন্ধন নম্বর রাখা | অবশ্যই | ✅ |
| NID অনলাইনে যাচাই (EC/Porichoy API) | বড় হাসপাতালে থাকে | ❌ |
| একই রোগীর ডুপ্লিকেট খোঁজা ও merge | অবশ্যই | ❌ (merge কোড নেই) |
| রোগীর কার্ড / বারকোড স্টিকার | সাধারণত থাকে | ⚠️ শুধু PAMS-এ wristband, OPD কার্ড নেই |
| ডাক্তারের সিরিয়াল (ফোন/কাউন্টার) | অবশ্যই — "সিরিয়াল" প্রথা | ✅ অ্যাপয়েন্টমেন্ট + টোকেন |
| সিরিয়াল কনফার্মেশন **SMS** | অবশ্যই | ❌ SMS gateway নেই |
| টোকেন ডিসপ্লে (TV) | সাধারণত থাকে | ✅ |
| OPD বিল (কনসালটেশন + টেস্ট এক বিলে) | অবশ্যই | ✅ |
| রোগীর ধরন অনুযায়ী ছাড় (স্টাফ, গরিব তহবিল, রেফারেন্স) | অবশ্যই | ✅ |
| ছাড়ের জন্য অনুমোদন | অবশ্যই | ✅ Approval Center |
| **বকেয়া আদায় (Due Collection) কাউন্টার** | অবশ্যই — প্রতিদিন লাগে | ❌ OPD-তে নেই (শুধু ভর্তি রোগীর বিলে আছে) |
| **বিল বাতিল / টেস্ট বাতিল / টাকা ফেরত** | অবশ্যই | ❌ `Cancelled`/`Refunded` status আছে, কিন্তু OPD-তে চালানোর কোনো action নেই |
| **কর্পোরেট / বাকিতে বিল** (কোম্পানির রোগী, মাস শেষে কোম্পানিকে বিল) | বড় হাসপাতালে অবশ্যই | ⚠️ শুধু `EnumInvoicePayerType` (Patient/Corporate/PartialCorporate) আছে, কোথাও ব্যবহার হয় না, কোম্পানির ledger নেই |
| **ক্যাশিয়ারের দিনশেষের হিসাব** (user অনুযায়ী আদায়, cash হস্তান্তর) | অবশ্যই | ❌ (শুধু Café-তে আছে) |
| রেফারেন্স / PC কমিশন লেখা | অবশ্যই (BD-তে বিশেষ) | ✅ বিলে `ReferringDoctorId`, `ReferralPartyId` + RMC module |
| ই-প্রেসক্রিপশন | অবশ্যই | ✅ |
| প্রেসক্রিপশনে **BMDC রেজিস্ট্রেশন নম্বর** | আইনত দরকার | ⚠️ `Doctor`-এ BMDC field নেই; print-এ `DoctorMRN` দেখায়, আর একটা template-এ নম্বর hardcoded (`Print.cshtml:829` → "2019-04821") |
| বাংলায় প্রেসক্রিপশন বা নির্দেশনা প্রিন্ট | অনেক হাসপাতালে থাকে | ❌ |
| ওষুধ-অ্যালার্জি / ওষুধ-ওষুধ interaction সতর্কতা | ভালো সফটওয়্যারে থাকে | ❌ |
| অনলাইন অ্যাপয়েন্টমেন্ট (ওয়েব/অ্যাপ) | এখন প্রত্যাশিত | ⚠️ Patient Portal-এ আছে; public website (WEB) শুধু ডামি |

---

## ৩. Gap — যা যোগ করা দরকার

| # | Gap | কেন দরকার | অগ্রাধিকার |
|---|---|---|---|
| F1 | **OPD Due Collection পেজ** — বকেয়া বিল খুঁজে আংশিক বা পুরো টাকা নেওয়া, আলাদা মানি রিসিপ্ট | BD কাউন্টারে প্রতিদিন লাগে; এখন বকেয়া থেকেই যায় | **P1** |
| F2 | **বিল বাতিল ও Refund flow** (approval লাগবে, কারণ লিখতে হবে, refund voucher, GL reversal, ল্যাব/রেড অর্ডারও বাতিল হবে) | টেস্ট বাতিল আর টাকা ফেরত নিয়মিত ঘটনা | **P1** |
| F3 | **Cashier Closing / User-wise Collection Report** — শিফট শেষে কোন মাধ্যমে কত আদায়, কত হস্তান্তর, কত গরমিল | টাকা হারানো ঠেকাতে; অডিটে লাগে | **P1** |
| F4 | **Corporate / Credit Billing** — কোম্পানি master, চুক্তির ছাড়, credit limit, মাসিক বিল, কোম্পানির ledger | কর্পোরেট রোগী বড় আয়ের উৎস | P2 |
| F5 | **SMS gateway** (সিরিয়াল কনফার্ম, রিপোর্ট রেডি, বকেয়া মনে করানো) | রোগী BD-তে SMS আশা করে | **P1** (cross-cutting, ১১ নম্বর ফাইল দেখুন) |
| F6 | `Doctor`-এ আলাদা **BmdcRegNo** field, প্রিন্টে hardcoded নম্বর সরানো | আইনত দরকার; এখন ভুল নম্বর প্রিন্ট হয় | **P1** |
| F7 | ডুপ্লিকেট রোগী খোঁজা (মোবাইল + নাম + জন্মতারিখ) ও **merge** | একজন রোগীর একাধিক MRN হলে রেকর্ড ভাগ হয়ে যায় | P2 |
| F8 | OPD রোগীর কার্ড / বারকোড স্টিকার প্রিন্ট | পরের ভিজিটে দ্রুত খোঁজা যায় | P3 |
| F9 | প্রেসক্রিপশনে ওষুধ-অ্যালার্জি সতর্কতা (`PatientAllergy` আগে থেকেই আছে) | রোগীর নিরাপত্তা | P2 |
| F10 | NID অনলাইন যাচাই | ঐচ্ছিক; খরচ আছে | P3 |
| F11 | বাংলায় প্রিন্ট (প্রেসক্রিপশনের নির্দেশনা, মানি রিসিপ্ট) | গ্রামের রোগী | P3 |

---

## ৪. অপ্রয়োজনীয় / ডামি / ডুপ্লিকেট

| আইটেম | অবস্থা | সুপারিশ |
|---|---|---|
| PCARE-এর পুরোনো master: `LabResult`, `LabTestType`, `Investigation`, `DiagnosisTest`, `DiagnosisDepartment` | 🗑️ LIS-এর `LabTest`/`LabOrder` এখন আসল; এগুলো মেনুতে নেই, কিন্তু টেবিল ও কোড রয়ে গেছে | ব্যবহার আছে কিনা যাচাই করে ধাপে ধাপে সরান |
| PCARE `MedicineInformation`, `MedicineManufacturer`, `GenericType`, `GenericTypeMedicine`, `Medication`, `DrugCategory` | 🗑️ ওষুধের master **তিনটা জায়গায়**: PCARE, SVC (`DrugBrand`/`DrugGeneric`), PHAR (`Drug`/`DrugGeneric`) | একটা drug master রাখুন (SVC DrugBrand → PHAR Drug) |
| PCARE `BedType`, `BedStatus`, `BedGender`, `PatientAdmission` | 🗑️ WBM আর PAMS-এ আসল সংস্করণ আছে | মেনুতে নেই; dead code সরান |
| PCARE `Customer` | 🗑️ `Patient`-এর কপি | সরান |
| PCARE `BirthNotification` | 🗑️ শুধু `View()`, কোনো ডাটা নেই | আসল জন্ম সনদ বানান (০৩ নম্বর ফাইলের gap দেখুন), নাহলে সরান |
| PCARE `Url` (URL shortener) | 🗑️ হাসপাতালের কাজে লাগে না | সরান |
| PCARE `TumorBoard`, `InfectionCategory*` (৫টা) | ⚠️ শুধু CRUD, কোনো workflow নেই | বড় ক্যান্সার সেন্টার না হলে লুকিয়ে রাখুন |
| QUEUE-এর ৪টা controller-এ বিলিংয়ের কোড কপি (`GetMedicalServices`, `LoadPaymentTable`, `GetDiscountByPatientType`, `Print`) | 🗑️ ACARE Invoice থেকে copy-paste করা | কিউতে বিলিং লাগে না — সরান |
| ACARE `AddressType`, `PreRegType`, `ScheduleSlot`, `TimeSlot` | মেনুতে নেই | ঠিক আছে |

---

## ৫. সুপারিশ (ধাপ অনুযায়ী)
1. **এখনই (P1):** F1 Due Collection, F2 Cancel/Refund, F3 Cashier Closing, F6 BMDC field — চারটাই `Invoice`/`PaymentMethod`-এর উপর বসবে, নতুন বড় entity লাগবে না (F3-এর জন্য শুধু একটা `CashierClosing` টেবিল)।
2. **এর পরে (P2):** F4 Corporate Billing (`EnumInvoicePayerType` এখনই কাজে লাগানো যায়), F7 Merge, F9 Allergy সতর্কতা।
3. **পরিষ্কার করা:** PCARE-এর পুরোনো master আর তিনটা drug master এক করা — "One drug master plan" অনুযায়ী।
