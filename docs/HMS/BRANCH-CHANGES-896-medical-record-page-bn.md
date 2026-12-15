# ব্রাঞ্চের পরিবর্তন: `feat/896-medical-record-page`

- Base: `origin/dev2`
- Commit: ১২টি (৩০ নভেম্বর ২০২৬ থেকে শুরু), শেষ commit `e2ce412e`, push করা হয়েছে
- পরিবর্তন: ২১৯টি ফাইল (বেশিরভাগ লাইন EF migration designer ফাইলের)
- Migration: ৫টি নতুন

---

## ১. লজিক্যাল পরিবর্তন

### ১.১ Medical Record পেজ (ACARE)
- নতুন read-only পেজ `ACARE/MedicalRecord`: রোগীর পুরো চিকিৎসা ইতিহাস এক জায়গায়।
- রোগী এখন কোথায় আছে (ER / ভর্তি / কোথাও না), vitals trend, ওষুধ, রিপোর্ট, নোট, timeline, allergy দেখায়।
- নাম, মোবাইল বা MR# দিয়ে live search। Care filter ও ডাক্তার অনুযায়ী filter আছে।

### ১.২ Emergency থেকে Lab Request
- ED queue থেকে নার্স ডাক্তারের pending test-গুলোর LabOrder তুলতে পারে। Accession নম্বর `LAB-yyyyMMdd-NNNN`।
- Imaging test থেকে RadOrder তৈরি হয়।
- চার্জ চলমান ER bill-এ `[ER-LAB]` লাইন হিসেবে যোগ হয়। Bill finalize হয়ে গেলে বা admission bill-এ চলে গেলে আটকে দেয়।
- PatientChart-এর test picker এখন LIS-এর `LabTest` catalog থেকে পড়ে।
- Discharge summary-র শিরোনাম সিদ্ধান্ত অনুযায়ী হয়: Admission / Transfer / Discharge।

### ১.৩ PAMS: Nurse Station ও Doctor Round
- Nurse Station-এ pending lab request popup (ED থেকে বাকি থাকা test সহ)। চার্জ বসে sample collect করার সময়।
- Doctor Round থেকে নোট, ওষুধ, test ও allergy এক Save-এ সংরক্ষণ হয়।
- ED থেকে Accept করলে আর সরাসরি admission তৈরি হয় না। আগে থেকে পূরণ করা admission ফর্ম খোলে, submit করলে ER bill admission-এ যুক্ত হয়।

### ১.৪ Approval Center ও Invoice Waiver
- Generic approval engine: `ApprovalPolicy`-তে `DocumentType`, আর একটি `ApprovalRequest` টেবিল।
- নতুন Approval Center: Inbox, History, Details। Approver টাকার অঙ্ক একই রাখতে বা কমাতে পারে, বাড়াতে পারে না।
- OPD ও Admission invoice-এ waiver request করা যায়। অনুমোদিত অঙ্ক "Waiver" payment হিসেবে নেওয়া হয় (`PWV` GL)।
- PCARE এখন শুধু ভর্তি করে। Discharge, transfer, cancel সরানো হয়েছে। `Transferred` status বাদ।

### ১.৫ Ward Medicine এখন Pharmacy-তে
- ওষুধ দেওয়া, বাতিল করা ও return-এর সিদ্ধান্ত PHAR-এর `WardMedicineRequest` পেজে হয়।
- PAMS-এ শুধু নার্সের request অংশ থাকে। Permission slug: `phar.ward-medicine-*`।
- Final bill clearance-এ charge line-এর quantity override করা যায়।

### ১.৬ Doctor Package (PAMS)
- ডাক্তার রোগীর জন্য package বানায়: doctor fee, একটি bed line (ward + category), itemized বা fixed দাম।
- Template, approval ও overrun handling আছে। অনুমোদিত package রোগী ভর্তি হলে active হয়।
- Package-এর lab ও imaging pending test হিসেবে জমা হয়। নার্স order করে, result এলে "Done" ধরা হয়।
- Nurse Station-এ আলাদা Package Checklist পেজ।

### ১.৭ My Patients ও ডাক্তারভিত্তিক রেকর্ড
- নতুন পেজ `PAMS/MyPatients`: ডাক্তারের নিজের রোগী ও consultation-এ ডাকা রোগী।
- এক পেজে vitals, round note, ওষুধ, test, consultation, history ও discharge।
- শুধু main doctor ওষুধ, test ও consultation order করতে পারে।
- নিজের লেখা vital বা note ২৪ ঘণ্টার মধ্যে সংশোধন বা বাতিল করা যায়। পুরোনো রেকর্ড মুছে যায় না (soft delete)।
- Login-এর সময় `DoctorId` claim যোগ হয়। ডাক্তার নয় এমন login-কে dropdown থেকে ডাক্তার বেছে নিতে হয়।
- Doctor Round-এর তালিকা আজকের duty roster-এর ward অনুযায়ী filter হয়। অন্য ward-ও বেছে নেওয়া যায়।
- Round note ও ওষুধে "Main" / "Round" badge দেখায়।
- Consultation request ও reply-তে ডাক্তারের notification যায়, click করলে রোগীর পেজ খোলে।
- Admission save বা print-এর পর Active Admission তালিকায় যায়।
- নতুন permission `pams.my-patients`, `pams.clinical-chart`, `pams.fit-for-discharge` Doctor role-কে দেওয়া হয়।

### ১.৮ পরিষ্কার-পরিচ্ছন্নতা
- অব্যবহৃত `CsvImport` controller, view ও `CsvHelper` package সরানো হয়েছে।
- ACARE `Invoice/Add`-এ Pending Lab/Radiology Orders card **সাময়িকভাবে** লুকানো আছে।

---

## ২. Bug fix

| # | সমস্যা | সমাধান |
|---|---|---|
| ১ | LIS-এ result হলেও PAMS-এ test-এর status বদলাত না | সংযুক্ত `LabOrder`-এর status থেকে দেখানো হয় |
| ২ | EMERG/DCARE/PAMS imaging order-এ test-এর নাম থাকত না, তাই LIS দাম ধরতে পারত না | নাম `InvestigationHistory`-তে রাখা হয় |
| ৩ | ER / day-care / draft bill settle-এ নতুন লাইন ধরা পড়ত না (`Guid.Empty` check কখনো মিলত না) | Database-এ থাকা লাইনের সাথে মিলিয়ে ধরা হয় |
| ৪ | Invoice generate-এ error হলে অন্য জায়গায় চলে যেত | একই bill-এ ফিরে আসে |
| ৫ | Invoice print-এর Close আগের পেজে ফিরত না | যে পেজ থেকে এসেছিল সেখানে ফেরে |
| ৬ | Medical Record-এর search ও filter কাজ করত না (script-এর regex ভাঙা) | Regex ঠিক করা, JS ছাড়াও link কাজ করে |
| ৭ | RMC referral party (ডাক্তার, user) supplier dropdown-এ দেখাত | `IsSeller = false` দিয়ে তৈরি হয় |
| ৮ | Round note, prescription, test সবসময় main doctor-এর নামে বা ভুল নামে যেতে পারত | যে ডাক্তার করছে তার নামে সংরক্ষণ হয়; ডাক্তার না থাকলে save হয় না |
| ৯ | বাতিল করা test pending হিসেবে গোনা হতো | গণনা থেকে বাদ |
| ১০ | Notification-এর path RBAC check-এর আওতায় ছিল | `Notification/*` বাদ দেওয়া হয়েছে (`[Authorize]` আগের মতোই আছে) |
| ১১ | PO item টেবিল ও waiver ফর্মের layout সমস্যা | Horizontal scroll ও alignment ঠিক করা |

---

## ৩. Deploy করার সময় যা করতে হবে

1. Migration apply করুন:
   - `20261201101310_ApprovalCenter`
   - `20261202123425_AddChargeLineQuantityOverride`
   - `20261202170144_PamsDoctorPackage`
   - `20261203102813_PamsPackageBedLine`
   - `20261206051305_PamsPackageBedWardCategory`
2. ACC Seed চালান (নতুন GL account-এর জন্য)।
3. App restart করুন, যাতে নতুন menu ও permission seed হয়।
4. ডাক্তারদের logout করে আবার login করতে বলুন, নইলে `DoctorId` claim আসবে না।

---

## ৪. জানা সীমাবদ্ধতা ও যা test করা বাকি

- Build সফল (০ error)। তবে Razor view runtime-এ compile হয়, তাই পেজগুলো browser-এ খুলে দেখা দরকার। এই document তৈরির সময় তা করা হয়নি।
- `MarkFitForDischarge` server-এ যাচাই করে না যে login করা ব্যক্তি main doctor। বাধাটি শুধু UI-তে।
- ডাক্তার নয় এমন login (permission থাকলে) যেকোনো ডাক্তার বেছে তার নামে লিখতে পারে। এটি ইচ্ছাকৃত design।
- শেষ commit Doctor role-কে `DoctorRound` বা `Prescription` পেজের permission দেয় না। Doctor login দিয়ে My Patients-এর "Prescribe" button ও "Write Discharge Rx" test করুন।
