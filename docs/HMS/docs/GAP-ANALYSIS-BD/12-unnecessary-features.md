# ১২ — অপ্রয়োজনীয় ফিচার: কী আছে কিন্তু দরকার নেই (একত্রিত তালিকা)

> **ভিত্তি:**
> - প্রতিটা controller ফাইল স্ক্যান করা হয়েছে: লাইন সংখ্যা, action, model/service ব্যবহার করে কিনা, `static List<>` ডামি কিনা।
> - মেনু কোথায় দেখায় তা মেলানো হয়েছে `RbacDataSeederService`-এর `ExcludedControllers` (৮৮টা নাম) দিয়ে।
> - মেনু নিজে থেকে তৈরি হয় — যে controller বাদের তালিকায় নেই, সেটা sidebar-এ দেখায়।

## এক নজরে

| হিসাব | সংখ্যা |
|---|---|
| মোট controller ফাইল | ৬৯৯ |
| মেনু থেকে বাদ দেওয়া controller | ৮৮ |
| আনুমানিক মেনু আইটেম | ~৬১০ |
| **পুরোটা ডামি area** (প্রতিটা controller শুধু `Index() => View()`) | **১৭টা area, ১৮৬টা পেজ — সবগুলো মেনুতে দেখায়** |
| **আসল area-র ভেতরে ডামি/খালি পেজ যা মেনুতে দেখায়** | **৫৯টা** |
| **মেনুতে মোট ডামি** | **~২৪৫টা ≈ মেনুর ৪০%** |
| মেনুতে নেই কিন্তু কোড রয়ে গেছে (dead code) | ~৫০টা controller + পুরোনো টেবিল |

**কেন সমস্যা:** ডেমো বা UAT-এ কেউ ১০টা পেজ খুললে ৪টা নকল দেখবে — যেমন "Supplier"-এ USD/EUR-এ বিদেশি কোম্পানি, "Employee"-তে "John Doe"। এতে আসল কাজগুলোর বিশ্বাসযোগ্যতাও কমে যায়। নতুন ডেভেলপারও বুঝতে পারে না কোনটা আসল।

---

## ক. পুরো area সরানোর সুপারিশ (১৭টা, ১৮৬টা পেজ)

| Area | মেনুর নাম | পেজ | কেন দরকার নেই | সুপারিশ |
|---|---|---|---|---|
| PGW | Payment Gateway | ২১ | হাসপাতাল নিজে পেমেন্ট গেটওয়ে চালায় না (acquirer, chargeback, card vault, 3DS) | **মুছুন**; bKash/Nagad/SSLCommerz সংযোগ আলাদা করে করুন (০৭-A5) |
| CMS | Content Management | ২১ | public ওয়েবসাইট আলাদা প্রজেক্ট | **মুছুন** |
| BI | Business Intelligence | ২০ | কোনো query নেই; data warehouse/predictive model এই পর্যায়ে অবাস্তব | **মুছুন**; একটা আসল MIS dashboard বানান (১১-X4) |
| MHA | Medical History Analyzer | ১৯ | নকল AI; আসল ইতিহাস আছে `/ACARE/MedicalRecord`-এ | **মুছুন** |
| WEB | Public Website | ১৪ | কর্মীদের সফটওয়্যারে public সাইটের কাজ নেই | **মুছুন** |
| PMS | Project Management | ১৩ | হাসপাতালের কাজ না | **মুছুন** |
| SEC | Security & Compliance | ১২ | নকল ড্যাশবোর্ড; আসল নিরাপত্তা কোডে হয় | **মুছুন**; ১১-X1/X3/X7 করুন |
| CATH | Cardiac Cath Lab | ১২ + root `CatHLab` | নকল; শুধু হৃদরোগ হাসপাতালে লাগে | মুছুন; গ্রাহক চাইলে OTM-এর মতো আসল বানান |
| ALERT | Notifications & Alerts | ১০ | নকল; campaign/rule engine এখন দরকার নেই | মুছুন; পরে SMS template পেজ (১১-X2) |
| AMS | Assets Management | ৯ | নকল | মুছুন; পরে আসল "Biomedical & Asset" (০৯-S2) |
| BOT | AI Chatbot | ৬ | নকল | **মুছুন** |
| CRM | CRM | ৬ | নকল | মুছুন |
| BDI | Biometric & Access Control | ৬ | নকল | মুছুন; বায়োমেট্রিক হাজিরা HRM-এর ভেতরে (০৮-H1) |
| EVENT | Events & Webinars | ৫ | হাসপাতালের মূল কাজ না | **মুছুন** |
| MC | Monitoring Center (Camera) | ৪ | CCTV দেখা HMS-এর কাজ না | **মুছুন** |
| TD | Training & Development | ৪ | নকল | মুছুন |
| VC | Video Consultation | ৪ | নকল | মুছুন; টেলিমেডিসিন পরে PP-র ভেতরে (১০-W5) |

> মুছে ফেলার আগে: প্রতিটা area-র view অন্য কোথাও থেকে লিংক হয় কিনা দেখুন (`grep -r "/PGW/"` ইত্যাদি)। মেনু সিডারের `MenuGroups` থেকে group-এর নাম সরান, আর `RetiredMenuUris`-এ URI যোগ করুন যাতে পুরোনো DB-তে মেনুর সারি মুছে যায়।

---

## খ. আসল area-র ভেতরে ডামি — মেনুতে দেখা যায় (৫৯টা)

| Area | ডামি / খালি পেজ | আসল সংস্করণ | সুপারিশ |
|---|---|---|---|
| SCM (১৮) | Supplier, PurchaseRequest, PurchaseReceipt, MaterialReceiptNotes, DailyReceipt, GoodsInspectionNotes, CentralPurchaseOrder, PODeliveryDate, LetterOfIndent, PREoqWorkbench, PReturn, ExpiryItemReturn, BarCodeGeneration, BillingStructures, TaxStructures, ProcurementTerms, BudgetLimitation, OutwardGatePass | Vendor, PurchaseRequisition, GoodsReceive, PurchaseOrder, RFQComparison | মুছুন; PReturn আর ExpiryItemReturn পরে আসল বানান |
| IMS (১৯) | static: Item, ItemCategory, ItemType, UOM, UOMType, Store, InventoryConfiguration · খালি: Barcodes, CategoriesUom, CycleCount, DepartmentConsumption, ImsReports, InterStoreTransfer, IssueVoucher, ReorderManagement, StockAdjustments, StockIn, StockReservations, StoresLocations | Product/Material, MeasurementUnit, Warehouse, InventoryRequest/Transfer/Receipt | ১৫টা মুছুন; CycleCount, StockAdjustments, ReorderManagement, DepartmentConsumption আসল বানান (০৬-R2, R8) |
| OTM (৪) | DossierDefination, DossierUnit, SurgeryBillingPolicy, SurgicalKits | OTRequest, PHAR WardMedicineRequest | মুছুন |
| PHAR (৪) | PurchaseMedicine (মেমোরিতে নকল), PharDashboard, PharReports, PharPrescriptionFulfillment | WardMedicineRequest, PharmacySale | PurchaseMedicine মুছুন; বাকি ৩টা আসল বানান বা লুকান |
| HRM (৪) | Employee, DoctorFee, LeaveMaster, DutyRoaster (static) | EmployeeDirectory, DoctorHonoraria, LeaveManagement, DutyRoster/RosterPlanner | DoctorFee, LeaveMaster, DutyRoaster **রাখার সিদ্ধান্ত আছে** (ডিজাইনের নমুনা); Employee-ও একইভাবে রাখা যায় — শুধু মেনু থেকে লুকান (`ExcludedControllers`-এ যোগ) |
| RMC (৪) | ReferralIn, ReferralOut, RmcDashboard, RmcReports | ShareRule, SharePayout | একটা আসল রিপোর্ট (০৭-A10), বাকি মুছুন |
| HK (৩) | HkSchedule, RoomInspection, HkReports | HKRequest | টেবিল আছে — আসল বানান (০৯-S3) বা লুকান |
| LIS (১) | LabResultConfigurator | ResultEntryTemplate | মুছুন |
| PAMS (১) | NursingCarePlan (১৫০টা hardcoded আইটেম) | — | লুকান |
| PP (১) | ChatSupport | — | লুকান |

**সবচেয়ে কম খরচে সবচেয়ে বেশি উপকার:** এই ৫৯টার নাম `ExcludedControllers`-এ যোগ করুন — এক ফাইলে এক commit। মোছার কাজ পরে ধীরে ধীরে করা যায়।

---

## গ. মেনুতে নেই কিন্তু কোড রয়ে গেছে (dead code)

| Area | আইটেম |
|---|---|
| ACC (১৫) | AccDashboard, AllVouchers, BankBook, CashBook, CashPosition, ChequesIssued, ChequesReceived, DayBook, ImprestRecon, PartyLedger, PartyList, PendingApprovals, PettyCash, PostDatedCheques, VoucherEntry — **এর মধ্যে ৭টা আসলে দরকার** (০৭-A1, A2, A6) |
| FIN (৪) | BudgetPlanning, CostCenter, FinDashboard, Reconciliation |
| PCARE (~৩০) | BedGender, BedStatus, BedType, PatientAdmission, Customer, LabResult, LabTestType, Investigation, DiagnosisTest, DiagnosisDepartment, MedicineInformation, MedicineManufacturer, GenericType, GenericTypeMedicine, Dosage, Modality, PatientModality, DeviceRecording, ProcedureRecording, Immunization, InfectionCategory/Type/Parent/Child, TumorBoard, Url, BirthNotification, PatientChart, PatientFluidBalance, MRDRequestType, DoctorProfile |
| LIS | LabSampleConfigurator, ProfileParameter, PartialViewTemplate, ReflexTestConfigurator, ControlProfile, LabResultAttachment, LabSubCategory, TestPanel (কিছু আসল, মেনুতে লুকানো) |
| PAMS | Sterilization (খালি), FinancialClearance (AdvancePayment এর জায়গা নিয়েছে) |
| EMERG | EdOrders (DoctorConsultation এর জায়গা নিয়েছে) |
| DCARE | ৪টা `Design` action |
| Entity (ডামির জন্য বানানো টেবিল) | `PharmacyOrder`, `DossierDefination`, `DossierUnit`, `SurgeryBillingPolicy`, `PurchaseMedicine`, `DrugEntry`, `PatientPharmacy`, `PatientSterilization`, `Sterilization`, `BarcodePrintConfigurator`, `LabResultConfigurator`, `LabSampleConfigurator`, HRM-এর পুরোনো roster টেবিল (`ContractList`, `CoverMaster`, `DayOfWeekCover`, `Pattern`, `Punch`, `ShiftTypeMaster`…), `LeaveMaster`, `ProfessionalFee*` |

> ⚠️ **মোছার আগে নিয়ম:** প্রতিটা entity-র ব্যবহার শূন্য কিনা প্রমাণ করুন — repository, service, view, seed, migration snapshot সব দেখে। তারপর একটা migration-এ টেবিল drop করুন। migration চালানো ব্যবহারকারী নিজে করবেন।

---

## ঘ. ডুপ্লিকেট ডাটা মডেল (একই জিনিস একাধিক জায়গায়)

| বিষয় | কোথায় কোথায় | সুপারিশ |
|---|---|---|
| ওষুধের master | PCARE `MedicineInformation`/`Medication`, SVC `DrugBrand`/`DrugGeneric`, PHAR `Drug`/`DrugGeneric` | একটা: SVC DrugBrand → PHAR Drug (`DrugBrandId` FK) |
| `DrugGeneric` | SVC আর PHAR — দুইটা আলাদা টেবিল | একটা |
| বিভাগ | `acare_departments` (ক্লিনিক্যাল) বনাম GeneralConfig Department (Employee/Chamber) | একটা |
| বেডের ধরন/status | PCARE `BedType`/`BedStatus` বনাম WBM `RoomUnitType`/status | WBM রাখুন |
| রোগী | ACARE `Patient` বনাম PCARE `Customer` | Customer মুছুন |
| শিফট/রোস্টার | root `Shift`/`RoasterShift*`, HRM `ShiftTypeMaster`, HRM `DutyRoster` | `Shift` + `DutyRoster` রাখুন |
| কিউতে বিলিং কোড | QUEUE-এর ৪টা controller-এ ACARE Invoice-এর মেথড কপি | মুছুন |
| ডাক্তারের শেয়ার | HRM `HrmDoctorFee`/`HrmHonoraria` বনাম RMC `RmcShareRule`/`SharePayout` | এক হিসাব, এক TDS নিয়ম |

---

## ঙ. আসল কিন্তু ঐচ্ছিক — লাইসেন্স/config দিয়ে চালু-বন্ধ করা উচিত

এগুলো ভালো কাজ করে, কিন্তু সব হাসপাতালে লাগে না। ছোট হাসপাতালের মেনুতে থাকলে বিভ্রান্তি হয়।

| Module | কোন হাসপাতালে লাগে |
|---|---|
| CAFE (পূর্ণ রেস্টুরেন্ট POS) | বড় হাসপাতাল, যাদের নিজস্ব ক্যান্টিন |
| DLY (Dialysis) | যাদের ডায়ালাইসিস ইউনিট আছে |
| DCARE (Day Care / কেমো) | ক্যান্সার/থ্যালাসেমিয়া সেবা |
| HCK টিকা কার্যক্রম + AEFI | কর্পোরেট/টিকা সেবা |
| PKGC (প্যাকেজ কাউন্সেলিং) | বড় কর্পোরেট হাসপাতাল |
| CSSD + লন্ড্রি | ১০০+ বেড |
| EMERG Code Blue / Mass Casualty | বড় ER |
| TRANS (ব্লাড ব্যাংক) | যাদের লাইসেন্সধারী ব্লাড ব্যাংক আছে |

**সুপারিশ:** `HospitalConfig`-এ `Module.<AREA>.Enabled` ধরনের flag, আর মেনু সিডার বন্ধ module-এর group তৈরি করবে না। (এখন সিডারে লেখা আছে "There is no module-level gate".)
