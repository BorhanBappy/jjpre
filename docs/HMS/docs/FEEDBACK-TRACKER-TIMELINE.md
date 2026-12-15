# Emergency Feedback Tracker — অডিট ও কাজের টাইমলাইন

- **উৎস:** Pulse HMS Feedback Meeting, ০৩ আগস্ট ২০২৬ — [Google Sheet](https://docs.google.com/spreadsheets/d/1ne786bJ2bC2q2SqjRjaFRKrlxUQk7kes/edit?gid=544357429)
- **অডিটের তারিখ:** ০৩ ডিসেম্বর ২০২৬ (branch `feat/896-medical-record-page`)
- **পদ্ধতি:** শিটের প্রতিটা আইটেম কোডের সাথে মিলিয়ে দেখা হয়েছে। শিটের status বিশ্বাস করা হয়নি।

---

## ১. সারাংশ

শিটে ৭২টা আইটেম আছে। SL 3 নেই।

শিটের Status Summary formula ভুল। শিটে Total 69 আর Stopped 71 দেখায়। আসল হিসাব:

| শিটের status | কয়টা |
|---|---|
| Complete | 49 |
| In Progress | 4 |
| Not Started | 18 |
| Stopped | 1 |

কোড দেখে পাওয়া ফল:

| ফল | কয়টা |
|---|---|
| Done | 32 |
| Partial | 20 |
| No (হয়নি) | 17 |
| Design-এর সাথে conflict | 1 |
| কোড দেখে বলা যায় না | 1 |
| Stopped, কিন্তু কোড আছে | 1 |

### শিটে "Complete", কিন্তু কোডে পুরো হয়নি

19, 22, 23, 24, 26, 28, 30, 36, 42, 43, 44, 46, 47, 56, 68, 69, 70। আংশিক: 14। Design-এর সাথে conflict: 12।

### শিটে "Not Started", কিন্তু কোডে আছে

- 52: এই branch-এ, এখনো uncommitted।
- 62, 64: পুরো বানানো।
- 72: Stopped লেখা, কিন্তু কোড আছে।
- 11, 33, 39: আংশিক বানানো।

### পাশাপাশি পাওয়া bug

1. **HCK "New Account" crash করে।** [CorporateAccountsController.cs:49](../HMS.Web/Areas/HCK/Controllers/CorporateAccountsController.cs#L49)-এর `Add.cshtml` view নেই।
2. **দুই জায়গায় discharge-এর নিয়ম দুরকম।**
   - [CurrentInpatientsController.cs:217](../HMS.Web/Areas/PAMS/Controllers/CurrentInpatientsController.cs#L217) বিল PartiallyPaid থাকলেও discharge করে।
   - [NurseStationModel.cs:708](../HMS.Web/Areas/PAMS/Models/NurseStationModel.cs#L708) পুরো Paid ছাড়া discharge দেয় না।
3. **Advance-এর হিসাব hardcoded।** Advance = bed fee × 2, এটা JS-এ বসানো ([Add.cshtml:594](../HMS.Web/Areas/PAMS/Views/PatientAdmissionRequest/Add.cshtml#L594))।
4. **Arrival Mode শুধু view-এ optional।** Server এখনো খালি মান আটকায়:
   - [PatientArrivalPageModel.cs:280](../HMS.Web/Areas/EMERG/Models/PatientArrivalPageModel.cs#L280)
   - [EmergencyArrival.cs:61](../HMS.Entities/Areas/EMERG/EmergencyArrival.cs#L61) `[Required]`
   - DB column এখনো NOT NULL
5. **HCK roster upload কোথাও থেকে call হয় না।** [HckCorporateService.cs:77](../HMS.Services/Areas/HCK/HckCorporateService.cs#L77)-এর `UploadRosterAsync`-এর কোনো UI caller নেই।

---

## ২. টাইমলাইন

তারিখ হিসাবের ধরে নেওয়া কথা:
- শুক্র আর শনি ছুটি।
- ১৬ ডিসেম্বর ছুটি।
- কাজ একজনে করবে।
- দিনের হিসাবগুলো আনুমানিক।

ধাপ ০ থেকে ৫ মোট ১৬ কাজের দিন, শেষ হবে ৩১ ডিসেম্বর। ধাপ ৬ জানুয়ারি ২০২৭-এ।

কাজের নিয়ম:
- প্রতিটা ধাপের আগে plan দেখিয়ে OK নেওয়া হবে।
- Schema আগে lock, তারপর কোড।
- প্রতিটা ধাপে migration একটাই।
- নতুন column সব nullable।
- Seed data button দিয়ে, migration দিয়ে না।

### ধাপ ০: চলতি branch শেষ করা + ছোট bug (৬–৭ ডিসেম্বর, ২ দিন)

| # | কাজ | Migration |
|---|---|---|
| 53 | Package-এ advance rule (% বা fixed)। `PamsDoctorPackage` migration এখনো apply হয়নি, তাই remove করে আবার add | একই migration |
| 52 | Package-এর কাজ commit | — |
| 68 | HCK `CorporateAccounts/Add.cshtml` বানানো | না |
| 46 | `.Take(3)` বদলে `.Take(5)` | না |
| 19 | Advance Receipt print-এ QR (AdmissionInvoice-এর QRCoder pattern দিয়ে) | না |
| 10 | CurrentInpatients আর NurseStation-এর discharge gate এক নিয়মে আনা | না |
| 5 | Arrival Mode পুরো optional: server check, `[Required]` সরানো, column nullable | ছোট একটা |
| 1 | Menu icon চোখে দেখে চেক | না |

### ধাপ ১: শিটে "Complete", কিন্তু অসম্পূর্ণ; schema লাগবে না (৮–১৩ ডিসেম্বর, ৪ দিন)

| # | কাজ |
|---|---|
| 28 | DoctorRound-এ লগইন করা doctor শুধু নিজের patient দেখবে |
| 36 | Patient Portal থেকে appointment বুক করা (MyAppointments-এ create action) |
| 22 | Admission-এর পরে consultant assign করা যাবে; consultant ছাড়া treatment আটকাবে |
| 14 | ER disposition-এ CCU/HDU option |
| 24 | BedMap-এ category অনুযায়ী occupied |
| 45/48 | Advance-এর গুণফল (×2) hardcoded থেকে HospitalConfig-এ সরানো |

### ধাপ ২: Bed/Cabin model (১৪, ১৫, ১৭ ডিসেম্বর; ৩ দিন; ১টা migration)

- প্রথম দিন শুধু model ঠিক করা, কোনো কোড না:
  - Cabin আর ward-এর feature (47, 56) কোথায় থাকবে।
  - রোগ থেকে bed class map (44) কোথায় থাকবে।
- তারপর 47, 56, 44 বানানো।
- 43: বাকি bed type (AC Double Deluxe, Non-AC Double, V.VIP) seeder button দিয়ে।

### ধাপ ৩: Admission desk + Registration (২০–২২ ডিসেম্বর, ৩ দিন, ১টা migration)

| # | কাজ |
|---|---|
| 42 | PAMS-এ Emp/Insurance ID আর camera দিয়ে ছবি |
| 49 | Department না মিললে Remarks-এর prompt |
| 50 | Admission শেষে summary: রুম, বয়স, consultant, তারিখ |
| 39 | Registration-এ required field ঠিক করা |
| 40 | এক patient-এর সাথে আরেক patient-এর link |

### ধাপ ৪: HCK corporate (২৩, ২৪, ২৭ ডিসেম্বর; ৩ দিন; ১টা migration)

| # | কাজ |
|---|---|
| 68 | Corporate rate + roster upload UI |
| 69 | HR letter দিয়ে verification |
| 70 | ID card দিয়ে employee খোঁজা + eligibility |

### ধাপ ৫: Nurse Station routing + billing (২৮–৩১ ডিসেম্বর, ৪ দিন)

| # | কাজ |
|---|---|
| 30/33 | Equipment আর linen request, IMS InventoryRequest reuse করে |
| 57 | Nurse Station থেকে OT request |
| 11 | EMERG invoice-এ InvoiceWaiver approval যুক্ত করা |
| 67 | Café-র BillToRoom থেকে admission bill (`[ADM-*]` mirror pattern)। এটা Shuvo-র কাজ, তার সাথে কথা বলে করতে হবে |

### ধাপ ৬: নতুন feature, প্রতিটার design আগে (জানুয়ারি ২০২৭, প্রায় ১৫ দিন)

| # | কাজ | দিন |
|---|---|---|
| 31+32 | Diet chart + nurse-এর feeding monitor | ৪ |
| 35 | Telephone booking (booking source field সহ) | ১ |
| 34 | OPD visit purpose | ২ |
| 54 | Bed ছাড়া treatment-এর flag | ১ |
| 51 | Patient transport helper | ২ |
| 4 | একটাই Registration পেজ | ৩ |
| 71 | Inpatient/Outpatient/Corporate request type | design আগে |
| 73 | Inventory থেকে Pharmacy transfer | owner আগে ঠিক করতে হবে |

### যেসব সিদ্ধান্ত আগে লাগবে

| # | প্রশ্ন | কখন লাগবে |
|---|---|---|
| 10 | বিল PartiallyPaid থাকলে discharge হবে, নাকি পুরো Paid লাগবে? | ধাপ ০-এর আগে |
| 22 | Consultant না থাকলে ঠিক কোন কাজগুলো আটকাবে? | ধাপ ১-এর আগে |
| 12 | ER bill পুরো আলাদা থাকবে, নাকি এখনকার one-bill থাকবে? One-bill এখন locked | Feedback যিনি দিয়েছেন তাঁর সাথে আলোচনায় |
| 23 | Bed শুধু Admission Desk দেবে, নাকি WBM-এ nurse-ও দিতে পারবে? এখন দুজনই পারে (locked) | ধাপ ২-এর আগে |
| 26 | Bed booking-এর design (আগে deferred রাখা হয়েছিল) | ধাপ ২-এর আগে |

---

## ৩. পূর্ণ অডিট তালিকা

| SL | কাজ | শিট | কোডে | প্রমাণ / বাকি |
|---|---|---|---|---|
| 1 | Menu icon alignment | Complete | বলা যায় না | UI/CSS-এর ব্যাপার, চোখে দেখে চেক করতে হবে |
| 2 | Arrival-এর সাথে সাথেই treatment | Complete | Done | Quick Entry: [InitialTreatmentController.cs:208](../HMS.Web/Areas/EMERG/Controllers/InitialTreatmentController.cs#L208) |
| 4 | একটাই Registration পেজ + type | Not Started | No | ACARE-এ RegisterType dropdown আছে, কিন্তু EMERG আলাদা register করে ([PatientArrivalPageModel.cs:278](../HMS.Web/Areas/EMERG/Models/PatientArrivalPageModel.cs#L278)) |
| 5 | Arrival Mode optional | In Progress | Partial | শুধু view বদলেছে (78247fe5); server আর DB এখনো required |
| 6 | Doctor discharge = শুধু medical decision | Complete | Done | Doctor-এর recommended decision, final করে staff: [EdDispositionModel.cs:135](../HMS.Web/Areas/EMERG/Models/EdDispositionModel.cs#L135) |
| 7 | Nursing শেষে decision review | Complete | Done | Payment আর test-review gate: [EdDispositionModel.cs:174](../HMS.Web/Areas/EMERG/Models/EdDispositionModel.cs#L174) |
| 8 | Attendant-কে জানানো, department coordinate | Complete | Done | Summary print, PAMS/OT handoff ([EdDispositionModel.cs:299](../HMS.Web/Areas/EMERG/Models/EdDispositionModel.cs#L299)); SMS/notify নেই |
| 9 | ৬-এর duplicate | Complete | Done | — |
| 10 | Nurse Station hospital discharge | Complete | Done | [NurseStationModel.cs:708](../HMS.Web/Areas/PAMS/Models/NurseStationModel.cs#L708); bug ২ দেখুন |
| 11 | Unpaid discharge-এ multi-level approval | Not Started | Partial | Amount-band policy ([ApprovalPolicy.cs:29](../HMS.Entities/Areas/SCM/ApprovalPolicy.cs#L29)) + InvoiceWaiver আছে; EMERG-এ wire হয়নি |
| 12 | ER bill পুরো আলাদা | Complete | Conflict | Admit হলে ER invoice admission bill-এ মিশে যায় ([PamsInvoiceService.cs:938](../HMS.Services/Areas/PAMS/PamsInvoiceService.cs#L938)), এটা one-bill design |
| 13 | Admit হলে Admission Desk notify | Complete | Done | Queue দিয়ে handoff ([EmergencyAdmitModel.cs:68](../HMS.Web/Areas/EMERG/Models/EmergencyAdmitModel.cs#L68)); push alert নেই |
| 14 | ICU/CCU recommendation দেখা | Complete | Partial | শুধু "ICU" যায় ([EmergencyAdmitModel.cs:107](../HMS.Web/Areas/EMERG/Models/EmergencyAdmitModel.cs#L107)); CCU/HDU আলাদা নেই |
| 15 | Admission-এ advance | Complete | Done | Request-এর AdvanceAmount + AdvancePayment পেজ |
| 16 | ER bill admission আটকাবে না | Complete | Done | [EdDispositionModel.cs:181](../HMS.Web/Areas/EMERG/Models/EdDispositionModel.cs#L181) |
| 17 | Advance থেকে FIFO adjust | Complete | Done | [PamsInvoiceService.cs:1048](../HMS.Services/Areas/PAMS/PamsInvoiceService.cs#L1048) |
| 18 | Assign Ward বদলে Assign Bed | Complete | Done | [BedAssignment/Index.cshtml:58](../HMS.Web/Areas/PAMS/Views/BedAssignment/Index.cshtml#L58) |
| 19 | Advance slip-এ QR | Complete | **No** | [AdvancePayment/Print.cshtml](../HMS.Web/Areas/PAMS/Views/AdvancePayment/Print.cshtml)-এ QR নেই |
| 20 | Labour ward seed | Complete | Done | [FacilitySeederService.cs:278](../HMS.Web/Areas/WBM/Services/FacilitySeederService.cs#L278) |
| 21 | একজন primary consultant | Complete | Done | `PatientAdmission.DoctorId` |
| 22 | Consultant পরে mandatory | Complete | **Partial** | পরে assign করার UI বা gate নেই |
| 23 | শুধু Admission Desk bed দেবে | Complete | **Partial** | Desk ([BedAssignmentController.cs:100](../HMS.Web/Areas/PAMS/Controllers/BedAssignmentController.cs#L100)) আর WBM Nurse ([BedAllocationController.cs:29](../HMS.Web/Areas/WBM/Controllers/BedAllocationController.cs#L29)) দুজনই দিতে পারে |
| 24 | Category অনুযায়ী available/occupied | Complete | Partial | Available count আছে ([Add.cshtml:582](../HMS.Web/Areas/PAMS/Views/PatientAdmissionRequest/Add.cshtml#L582)); category-wise occupied নেই |
| 25 | Waiting Queue | Complete | Done | [WaitingListController.cs:31](../HMS.Web/Areas/PAMS/Controllers/WaitingListController.cs#L31) |
| 26 | Booking + Transfer + Waiting | Complete | **Partial** | Booking নেই (BedReservation মুছে ফেলা হয়েছিল) |
| 27 | Patient থেকে bed, bed থেকে patient | Complete | Done | NurseStation + WBM BedMap |
| 28 | Doctor নিজের patient দেখবে | Complete | **No** | [DoctorRoundController.cs:63](../HMS.Web/Areas/PAMS/Controllers/DoctorRoundController.cs#L63) সব admitted patient দেখায়, ফিল্টার নেই |
| 29 | ICU/CCU/HDU interface-এ | Complete | Done | Ward হিসেবে seed করা ([FacilitySeederService.cs:168](../HMS.Web/Areas/WBM/Services/FacilitySeederService.cs#L168)) |
| 30 | Equipment/linen request | Complete | **Partial** | Cleaning, café, consumable আছে; bed sheet, pillow, portable X-ray, ICU equipment request নেই |
| 31 | Diet chart | Not Started | No | শুধু DLY-তে আর PAMS checklist-এর একটা flag |
| 32 | Feeding monitor | Not Started | No | — |
| 33 | Nurse request সঠিক department-এ যাবে | Not Started | Partial | HK, CAFE, PHAR, LIS-এ route হয় |
| 34 | OPD visit purpose | Not Started | No | — |
| 35 | Telephone booking | Not Started | No | শুধু static text |
| 36 | Online booking | Complete | **No** | WEB পেজ static; Portal-এর "Book Appointment" ([FindDoctor/Index.cshtml:141](../HMS.Web/Areas/PP/Views/FindDoctor/Index.cshtml#L141)) যেখানে যায়, সেখানে create action নেই |
| 37 | Appointment পেজে New Registration | Complete | Done | [DoctorAppointmentModel.cs:168](../HMS.Web/Areas/ACARE/Models/DoctorAppointmentModel.cs#L168) |
| 38 | Registration শেষে appointment-এ ফেরা | Complete | Done | [RegistrationController.cs:78](../HMS.Web/Areas/ACARE/Controllers/RegistrationController.cs#L78) |
| 39 | First Name, Mobile, Relationship required | Not Started | Partial | Name আর Mobile required; Relationship optional; উল্টো Gender, District, Zip, Country-ও required |
| 40 | Patient-to-patient link | Not Started | No | `RegToRegRelationship`-এ related patient FK নেই |
| 41 | Diet/Priority/BedType optional | Complete | Done | [PatientAdmissionRequest.cs:24](../HMS.Entities/Areas/PAMS/PatientAdmissionRequest.cs#L24) |
| 42 | Admission-এ Emp/Insurance ID + photo | Complete | **Partial** | Camera শুধু ACARE-এ; PAMS-এ `photoCaptured` checkbox ([RegisterPatientController.cs:164](../HMS.Web/Areas/PAMS/Controllers/RegisterPatientController.cs#L164)); ID field নেই |
| 43 | সব bed type | Complete | Partial | AC Double Deluxe, Non-AC Double, V.VIP নেই ([FacilitySeederService.cs:89](../HMS.Web/Areas/WBM/Services/FacilitySeederService.cs#L89)) |
| 44 | রোগ অনুযায়ী bed suggestion | Complete | **Partial** | Score = class + gender + isolation + fee ([PamsServices.cs:689](../HMS.Services/Areas/PAMS/PamsServices.cs#L689)); diagnosis দিয়ে কিছু হয় না |
| 45 | Cabin price + advance দেখানো | Complete | Done | Advance hardcoded 2× |
| 46 | প্রথম ৫ bed | Complete | **Partial** | `.Take(3)` ([PamsServices.cs:780](../HMS.Services/Areas/PAMS/PamsServices.cs#L780)) |
| 47 | Cabin-এর physical feature | Complete | **Partial** | শুধু free-text Notes ([Add.cshtml:578](../HMS.Web/Areas/PAMS/Views/PatientAdmissionRequest/Add.cshtml#L578)) |
| 48 | Advance হিসাব | Complete | Done | ৪৫-এর মতো, hardcoded |
| 49 | Cross-department Remarks | In Progress | Partial | Generic Remarks আছে ([Add.cshtml:247](../HMS.Web/Areas/PAMS/Views/PatientAdmissionRequest/Add.cshtml#L247)); department না মিললে prompt নেই |
| 50 | Admission শেষে summary | Not Started | No | — |
| 51 | Transport helper | Not Started | No | — |
| 52 | Treatment package | Not Started | Done* | এই branch-এ, uncommitted |
| 53 | Package advance % বা fixed | Not Started | No | Field নেই |
| 54 | Bed ছাড়া treatment | Not Started | No | Flag নেই |
| 55 | Context অনুযায়ী medical service | Complete | Done | SVC + `EnumServiceGroup` |
| 56 | Ward location feature | Complete | **Partial** | শুধু Description free-text |
| 57 | Nurse Station থেকে OT request | Not Started | No | `OTRequest.PatientAdmissionId` আছে, PAMS থেকে raise করার পথ নেই |
| 58 | Admitted patient-এর pathology | Complete | Done | [AdmissionLabOrderController.cs:37](../HMS.Web/Areas/PAMS/Controllers/AdmissionLabOrderController.cs#L37) |
| 59 | Pathology-র short registration | Complete | Done | ACARE Invoice quick-register ([Invoice/Add.cshtml:814](../HMS.Web/Areas/ACARE/Views/Invoice/Add.cshtml#L814)) |
| 60 | Imaging-এর short registration | Complete | Done | একই modal |
| 61 | Bedside নাকি test area-তে | Complete | Done | `CollectionMode` ([PamsInvoiceService.cs:96](../HMS.Services/Areas/PAMS/PamsInvoiceService.cs#L96)) |
| 62 | Nurse test request থেকে admission bill | Not Started | **Done** | [AdmissionLabOrderController.cs:110](../HMS.Web/Areas/PAMS/Controllers/AdmissionLabOrderController.cs#L110) |
| 63 | Nurse Station থেকে pharmacy request | Complete | Done | WardMedicineRequest |
| 64 | OTC pharmacy | Not Started | **Done** | [PharmacySaleController.cs:70](../HMS.Web/Areas/PHAR/Controllers/PharmacySaleController.cs#L70) — Draft থেকে Final, journal + stock deduct |
| 65 | HK: Nurse Station + Laundry | Complete | Done | RequestCleaning, LinenChange, LinenPickup |
| 66 | বাইরের café order | Complete | Done | CafeOrders |
| 67 | Internal café order থেকে bill | In Progress | Partial | BillToRoom আছে ([CafeBillingService.cs:65](../HMS.Services/Areas/CAFE/CafeBillingService.cs#L65)), admission bill-এ post হয় না |
| 68 | Corporate agreement | Complete | **Partial + bug** | bug ১ আর ৫ দেখুন; corporate rate নেই |
| 69 | HR letter দিয়ে verification | Complete | **No** | — |
| 70 | ID card দিয়ে verification | Complete | **No** | — |
| 71 | Inpatient/Outpatient/Corporate request type | Not Started | No | — |
| 72 | HCK booking | Stopped | কোড আছে | [HealthScreeningController.cs:144](../HMS.Web/Areas/HCK/Controllers/HealthScreeningController.cs#L144) ConfirmBooking |
| 73 | Inventory থেকে Pharmacy transfer | In Progress | Partial | a0d1a47d-তে আংশিক fix; বাকিটা [PHAR-IMS-Stock-Replenishment-Gap.md](PHAR-IMS-Stock-Replenishment-Gap.md)-এ |
