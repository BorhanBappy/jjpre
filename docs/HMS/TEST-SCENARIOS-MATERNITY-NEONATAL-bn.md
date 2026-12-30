# Maternity & Neonatal Care: ৫টা scenario, ধাপে ধাপে data সহ

তারিখ: 2026-12-30 · Branch: `feat/920-maternity-neonatal-care` · DB: `HMSDb3` · App: `https://localhost:9001`

V1.4 requirement #51: *"Coordinates maternal and newborn care records."*

## এই module কী করে

মা সাধারণ নিয়মেই ভর্তি হন, bed পান, bill হয়। এই module সেই ভর্তির ভেতরে **জন্মের record** রাখে: ব্যথা কেমন চলছে, জন্ম কীভাবে হলো, baby কেমন আছে।

```
Registration → ANC visit (OPD) → Package → ভর্তি + bed → Labour → Delivery → Babies → ছুটি
                                                       └── Maternity Patients page ──┘
```

নতুন page একটাই: **Maternity Patients**। তার আগের আর পরের সব কাজ HMS-এর পুরোনো page-এ হয়।

| কাজ | কে | কেন তিনি |
| --- | --- | --- |
| পরিচয় | Front desk | একবার লিখলে সব জায়গায় একই Patient ID চলে |
| গর্ভের check-up (ANC) | OPD doctor | মা ভর্তি হননি, তাই এটা সাধারণ OPD visit |
| Package | Doctor বানান | কোন চিকিৎসা লাগবে সেটা doctor জানেন |
| ভর্তি accept, bed আর advance | Admission officer (এই test-এ `receptionist`) | তিনটা এক form-এ। Accept করলেই package নিজে চালু হয় |
| শেষ bill-এর টাকা | Cashier | টাকা যিনি নেন, দায় তাঁর |
| Labour tab | Nurse (doctor-ও পারেন) | Nurse সারাক্ষণ মায়ের পাশে থাকেন |
| **C-section needed** button | শুধু doctor | কখন operation লাগবে সেটা মায়ের doctor জানেন |
| Theatre দেওয়া | OT coordinator | কোন theatre খালি সেটা OT জানে |
| Delivery tab, Save আর Sign | শুধু doctor | Sign মানে দায় নেওয়া, আর এখান থেকেই fee bill-এ ওঠে |
| Babies tab, Birth Notification | Nurse (doctor-ও পারেন) | জন্মের পর প্রথম যত্ন nurse দেন |
| Record death | শুধু doctor | মৃত্যু ঘোষণা doctor-ই করেন |
| ছুটি | Doctor → nurse in charge → cashier → nurse | সিদ্ধান্ত, bill বন্ধ, টাকা, bed খালি: প্রতিটা আগেরটার উপর দাঁড়ায় |

**কোনটা আগে করবেন:** Scenario 1। এতে পুরো পথটা একবার দেখা হয়ে যায়। তারপর 2 (OT), 5 (হঠাৎ C-section), 4 (মৃত জন্ম), 3 (যমজ, ICU, NICU)।

---

## শুরুর আগে

1. App restart দিন। নতুন permission startup-এ বসে। দুটো migration-ই `HMSDb3`-তে চালানো আছে।
2. `admin` দিয়ে `/SEED/SeedCenter` খুলে **Delivery Services** চালান। শুধু Scenario 5-এর vacuum অংশে এটা লাগে।
3. এক browser-এ একসাথে একজনই login থাকে। Chrome, Edge আর একটা incognito window খুলে রাখলে বারবার logout করতে হয় না।
4. Scenario 1, 3 আর 5-এ OPD visit আছে। Dr. Sharmin-এর chamber সোম থেকে শুক্র, 17:00–21:00। অন্য দিনে slot পাবেন না।
5. `admin` দিয়ে `/SEED/SeedCenter`-এ **OPD Master** ধাপটাও একবার চালান। এতে nurse-এর vitals form-এ Weight আর Height আসে, আর Pulse, BP-র মতো vital-এর normal range বসে। BMI আলাদা করে লিখতে হয় না। Weight আর Height দিলে নিজে হিসাব হয়।

**Package-এর approval বন্ধ:** `HMSDb3` থেকে **Package Activation** আর **Package Overrun** policy মোছা হয়েছে। তাই package-এ manager-এর কোনো ধাপ নেই। Seed Center-এর **Approval Center** ধাপ চালালে policy দুটো ফিরে আসে, তখন submit করা package manager-এর approve-এর জন্য আটকে থাকবে। অন্য database-এ test করলে আগে `/SCM/ApprovalPolicy` দেখে নিন।

**আপনার সালমা আক্তার (262500078):** Registration আর আজকের appointment হয়ে গেছে, তাই নতুন করে বানাবেন না। আগে `receptionist` দিয়ে `/ACARE/Registration` → সালমা → **Edit** খুলে দুটো জিনিস ঠিক করুন, তারপর ধাপ 1.3 থেকে চালান।

| Field | এখন আছে | লিখুন | কেন |
| --- | --- | --- | --- |
| Age (Y / M / D), প্রথম ঘর `Yr` | 0 বছর (DOB 30 Dec 2026) | 26 | Birth Notification-এ Mother's age ভুল আসবে |
| Mobile | +88017100001 | +8801710000101 | নম্বরে দুটো digit কম। Baby-র record-এও এই নম্বরই বসে |

**আপনার আগের সাবিনা আক্তার (262500076):** তিনি 201-B-তে ভর্তি আছেন। তাঁর package 35,500 টাকার **Line package**। Approve হয়ে গেছে, কিন্তু এখনো চালু (Active) হয়নি। Delivery sign হয়নি। ওঁকে যেমন আছেন থাকতে দিন। Scenario 1 নতুন রোগী **সালমা আক্তার** দিয়ে করুন, না হলে 18,000 মিলবে না।

### Login

| কাজ | Username | Password | Duty |
| --- | --- | --- | --- |
| Front desk, admission officer | `receptionist` | `HMSapp@12345` |  |
| Obstetrician (Sharmin Sultana) | `DOC017` | `HMSapp@12345` | OPD room 207 |
| Paediatrician (Masud Rana) | `DOC018` | `HMSapp@12345` | OPD room 201 |
| Maternity ward nurse | `ruma` | `HMSdemo@12345` | MAT-IP, Evening (14:00–22:00) |
| NICU nurse | `poly` | `HMSdemo@12345` | NICU-1, Evening (14:00–22:00) |
| ICU nurse | `mahmuda` | `HMSdemo@12345` | ICU-1, Morning (06:00–14:00) |
| Counsellor (package বাতিল) | `counsellor` | `HMSapp@12345` |  |
| Nurse in charge | `nurseadmin` | `HMSapp@12345` |  |
| Cashier | `cashier` | `HMSapp@12345` |  |
| Manager (শুধু Scenario 3-এর merge দেখা) | `manager` | `HMSapp@12345` |  |
| OT coordinator | `otcoordinator` | `HMSapp@12345` |  |
| Anesthetist | `anesthetist` | `HMSapp@12345` |  |

Shift-এর বাইরেও nurse-রা সব লিখতে পারেন। শুধু C-section-এর bell notice shift দেখে যায়: `ruma` পান 14:00–22:00-এর মধ্যে, অন্য সময়ে পান `nurseadmin`।

### Data লেখার নিয়ম

- `এখন −৪ ঘণ্টা` মানে form পূরণের সময় থেকে ৪ ঘণ্টা আগে। এখন রাত 8:00 হলে লিখবেন বিকাল 4:00।
- `খালি` মানে ঘরটা ছোঁবেন না। Table-এ যে field নেই, সেটাও ছোঁবেন না।
- LMP-র তারিখ 4 Jan 2027 পর্যন্ত ঠিক আছে। পরে test করলে: আজকের তারিখ − (সপ্তাহ × 7) দিন।
- ১০ দিন অপেক্ষা করতে হবে না, সব একই দিনে করা যায়।

### Maternity Patients কোথায়

Menu → **Ward** → **Maternity Patients** (নতুন view), অথবা **Maternity & Neonatal Care** → **Maternity Patients** (classic view)। সরাসরি: `/PAMS/MaternityPatients`। `receptionist` এই page খুলতে পারে না।

| Tab | কারা থাকেন |
|---|---|
| **Start a record** | Maternity ward-এর যে মহিলাদের record এখনো নেই। অন্য ward-এ থাকলে নাম বা ID দিয়ে খুঁজুন |
| **Admitted now** | যাঁদের record আছে। পাশে **Open** |
| **Discharged** | যাঁরা চলে গেছেন |

---

## Scenario 1: Normal delivery, সুস্থ এক baby

**গল্প:** সালমা আক্তার, 26 বছর, ৩৯ সপ্তাহ। ব্যথা নিয়ে এলেন, স্বাভাবিকভাবে একটা মেয়ে হলো, দুজনেই সুস্থ।

**এটা করলে বুঝবেন:** একজন মায়ের পুরো পথ, আর কোন কাজ কার।

**শেষে মিলবে:** bill **18,000**, একজন মা আর একজন baby-র আলাদা Patient ID, একটা Birth Notification।

### 1.1 Registration

**Login:** `receptionist` · **Page:** `/ACARE/Registration/Add`

**কেন এখানে:** রোগীর পরিচয় একবারই লেখা হয়। পরের সব form এখান থেকে নাম আর Patient ID নেয়।

| Field | লিখুন | কেন |
| --- | --- | --- |
| First Name | সালমা আক্তার | Birth Notification-এ মায়ের নাম হয়ে print হয়; baby-র নামও হয় "Baby of …" |
| Gender | Female | **Start a record** তালিকায় শুধু মহিলা আসে; Male দিলে maternity record save হয় না |
| Age (Y / M / D), প্রথম ঘর `Yr` | 26 | Birth Notification-এ Mother's age হিসেবে print হয়। খালি রাখবেন না: DOB ঘরে আগে থেকে আজকের তারিখ থাকে, তাই বয়স 0 হয়ে save হয় |
| Mobile (আগে থেকে থাকা `+880`-এর পরে) | 1710000101 | Birth Notification-এ print হয়, আর baby-র নিজের record-এও এই নম্বরই বসে। শুরুর 0 বাদ দিন: ঘরে 14 অক্ষরের বেশি ধরে না, 0 দিলে শেষ digit কাটা পড়ে |
| Emergency contact: নাম | রফিকুল ইসলাম | জরুরি হলে কাকে ফোন দেবে। এখান থেকে বাবার নাম Labour tab-এ যায় **না**, ওখানে আলাদা লিখতে হয় |
| Emergency contact: Relationship | Husband | কে ফোন ধরবেন, সেটা বোঝার জন্য |

**দেখবেন:** Patient ID তৈরি হয়। লিখে রাখুন, পরের সব ধাপে লাগবে।

### 1.2 ANC appointment আর fee

**Login:** `receptionist` · **Page:** `/ACARE/DoctorAppointment/Add`

**কেন এখানে:** ANC visit একটা সাধারণ OPD visit, তাই appointment দিয়েই শুরু হয়। টাকা নিয়ে serial দেয় front desk।

| Field | লিখুন | কেন |
| --- | --- | --- |
| Patient ID | Registration-এ পাওয়া Patient ID | নতুন রোগী বানানো ঠেকাতে; একই মায়ের সব visit এক record-এ থাকে |
| Doctor | Sharmin Sultana | তিনি obstetrician। পরে ভর্তি, package আর delivery-ও তিনিই দেখেন |
| Services | Gynecology & Obstetrics Consultation | Fee 1,000 এই service থেকে আসে |
| Appointment Date | আজ। Sharmin-এর chamber সোম থেকে শুক্র, 17:00–21:00 | Chamber-এর বাইরের দিন বা সময়ে slot থাকে না |
| Payment required box | **Pay now** → **Cash** tick → পুরো 1,000 | টাকা পুরো দিলে appointment **Confirmed** হয়, তখন doctor-এর তালিকায় আসে |

**দেখবেন:** Appointment **Confirmed**।

### 1.3 ANC vitals

**Login:** `ruma` · **Page:** `/PCARE/Consultation` → মায়ের vitals entry

**কেন এখানে:** Doctor দেখার আগে nurse মাপ নেন।

| Field | লিখুন | কেন |
| --- | --- | --- |
| Systolic BP | 110 | গর্ভে high BP বিপদের লক্ষণ। 110 স্বাভাবিক |
| Diastolic BP | 70 | 70 স্বাভাবিক |
| Pulse | 82 | 82 স্বাভাবিক |
| Temperature | 98.4 | জ্বর নেই, মানে infection নেই |
| SpO2 | 98 | স্বাভাবিক শ্বাস |
| Weight | 62 | গর্ভে ওজন ঠিকমতো বাড়ছে কি না দেখতে প্রতি visit-এ লাগে |
| Height | 155 | Weight-এর সাথে মিলিয়ে শরীরের গড়ন বোঝা যায় |

**দেখবেন:** Weight আর Height লিখলে Height-এর পাশে **BMI 25.8** নিজে আসে। Save-এর পর doctor রোগী খুললে সব সংখ্যা আর BMI দেখেন।

### 1.4 ANC prescription

**Login:** `DOC017` · **Page:** `/PCARE/Consultation/DoctorConsultation` → মাকে খুলুন

**কেন এখানে:** ANC-র সপ্তাহ, fundal height আর baby-র heart rate রাখার আলাদা form নেই। Prescription-এ লিখলে EMR-এ প্রতিটা visit-এর সাথে থেকে যায়।

| Field | লিখুন | কেন |
| --- | --- | --- |
| History of Present Illness | 39 weeks pregnant. Fundal height 36 cm. Baby heart rate 140. | এই মাপগুলো দেখেই বোঝা যায় baby ঠিকমতো বাড়ছে কি না |
| Investigation (নাম লিখে খুঁজুন) | Hemoglobin Percentage, Obstetric Ultrasound | Hemoglobin: রক্তশূন্যতা আছে কি না, delivery-তে রক্ত যায়। Ultrasound: baby-র অবস্থা আর সংখ্যা |
| Doctor's Advice | Come at once if pain, bleeding or less movement. | Prescription-এ print হয়; কখন হাসপাতালে আসতে হবে রোগী সেটা জানেন |

**দেখবেন:** Prescription print হয়। `/PCARE/MedicalRecord`-এ মাকে খুললে এটা সাধারণ OPD visit হিসেবেই থাকে।

### 1.5 Package বানানো

**Login:** `DOC017` · **Page:** `/PAMS/PatientCostEstimation/Package`

**কেন এখানে:** Package-এ কোন চিকিৎসা থাকবে সেটা doctor-এর সিদ্ধান্ত। ভর্তির আগেই বানালে officer accept করার সময় package নিজে জুড়ে যায়।

| Field | লিখুন | কেন |
| --- | --- | --- |
| Patient | Patient ID দিয়ে খুঁজে **Continue** | Package একজন রোগীর নামে হয়, ভর্তি না হলেও চলে |
| Load a template | **Normal Delivery Care Package** বেছে **Load** | Template-এ কোন service কতবার আর দাম কত, সব ঠিক করা। হাতে লিখলে ভুল হয় |
| Admission Date | আজ | এই তারিখে planned admission তৈরি হয়। আজ দিলে আজই ভর্তি নেওয়া যায় |
| Bed — ward, Add bed | **যোগ করবেন না** | Fixed দামে সাধারণ ward-এর যেকোনো bed, যত দিনই হোক, ভেতরে ধরা |
| Pricing | **Fixed package** | Fixed = এক দাম। Line = প্রতিটা line যোগ করে দাম, তাই bed বা দিন বদলালে দামও বদলায় |
| Package price | Load-এর পর 18,000 আসে, বদলাবেন না | এটাই শেষে bill-এ মেলাতে হবে |
| Not included | Medicine, ICU / NICU stay | রোগীর কাগজে print হয়, যাতে পরে ICU বা medicine-এর টাকা নিয়ে ঝগড়া না হয় |
| Button | **Save & Submit** | শুধু **Save Draft** করলে draft থেকে যায়, ভর্তির সময় চালু হয় না |

হাতে line যোগ করবেন না, **Line package** বাছবেন না, bed-ও যোগ করবেন না। আগেরবার ১০ দিনের bed যোগ হওয়ায় দাম 35,500 হয়েছিল।

**দেখবেন:** Status সাথে সাথে **Approved**, দাম 18,000। একটা planned admission নিজে থেকেই তৈরি হয়। Doctor আর edit করতে পারেন না। ভুল হলে `counsellor` **Cancel package** করবেন, তারপর নতুন বানাতে হবে।

### 1.6 ভর্তি আর bed

**Login:** `receptionist` · **Page:** `/PAMS/PlannedAdmissions` → সালমার সবুজ ✓ (Accept)

**কেন এখানে:** Admission officer এক form-এ ভর্তি accept করেন, bed দেন আর advance নেন। তাই bed ছাড়া ভর্তি বা টাকা ছাড়া চালু package হয় না।

| Field | লিখুন | কেন |
| --- | --- | --- |
| Admission Source | Maternity Admission | রোগী কোথা থেকে এলেন, সেই হিসাব থাকে। খালি রাখলে save হয় না |
| Admission Date | আজ | আজ = এখনই ভর্তি আর bed। পরের তারিখ = শুধু planned, bed ধরা থাকে না |
| Ward | Maternity Inpatient | Maternity ward-এ থাকলে মা নিজে থেকেই **Start a record** তালিকায় আসেন; C-section-এর খবরও এই ward-এর nurse পান |
| Bed (খালি না থাকলে অন্যটা) | 202-D | Bed Occupied হয়, ভাড়া এই bed ধরে হিসাব হয় |
| Primary / Referring Doctor | Sharmin Sultana | Baby save হওয়ার পর sign বাকি থাকলে এই doctor-ই bell-এ খবর পান |
| Priority | Medium | Planned Admissions তালিকায় দেখায়, কাকে আগে নিতে হবে। এখানে তাড়া নেই |
| Probable Diagnosis | 39 weeks, labour pain | Discharge summary-তে Provisional diagnosis হয়ে print হয় |
| Probable Length Of Stay | 2 Days | কত দিন bed লাগতে পারে তার ধারণা। Bill এটা দিয়ে হয় না, আসল দিন দিয়ে হয় |
| Advance Amount (bed বাছার পর) | 5000 | Bed বাছলেই form package-এর পুরো দাম বসায়, সেটা মুছে 5,000 লিখুন। টাকা থাকলে তবেই package চালু হয়, আর শেষে bill থেকে বাদ যায় |
| Advance Method | Cash | Receipt-এ আর হিসাবের খাতায় cash হিসেবে বসে |
| Button | **Admit & Reserve Bed** | ভর্তি আর bed একসাথে হয় |

**দেখবেন:** Admission number, আর bed **Occupied**। 5,000 টাকার money receipt হয় (`/PAMS/AdvancePayment`-এ দেখা যায়), আর package নিজে থেকেই **Active** (`/PAMS/PatientCostEstimation`)।

**Advance 0 রাখলে:** ভর্তি হয়, কিন্তু package **Approved**-এই থেকে যায়। তখন `cashier` `/PAMS/AdvancePayment`-এ টাকা নিয়ে `/PAMS/PatientCostEstimation` থেকে **Activate** চাপেন। টাকা ছাড়া **Activate** বন্ধ থাকে, mouse রাখলে "Collect at least one advance receipt first"।

### 1.7 Labour: গর্ভ আর ব্যথার শুরু

**Login:** `ruma` · **Page:** **Maternity Patients** → **Start a record** → মায়ের পাশে **Start record**

**কেন এখানে:** মা ওয়ার্ডে আসার পর nurse প্রথম কথা বলেন। এই form save না হলে Delivery আর Babies tab চালু হয় না।

**Save করার আগে ভুল করে দেখুন:**
- Para-তে 2 লিখুন → "Para counts the births before this pregnancy, so it has to be smaller than gravida."

| Field | লিখুন | কেন |
| --- | --- | --- |
| Last menstrual period | 31 Mar 2026 | এটা থেকে সপ্তাহ বের হয়: আজ ৩৯ সপ্তাহ, মানে সময়মতো baby |
| Expected delivery date | খালি (নিজে 5 Jan 2027 বসে) | App নিজে LMP + 280 দিন হিসাব করে; ultrasound-এর তারিখ আলাদা হলে তবেই হাতে লিখবেন |
| Gravida | 2 | এবারসহ ২ বার গর্ভ |
| Para | 1 | আগে ১টা জন্ম। Gravida-র চেয়ে ছোট হতেই হবে |
| Labour started | এখন −৬ ঘণ্টা | দিলে তালিকায় Status **In labour** হয়; ব্যথা কত ঘণ্টা চলছে বোঝা যায় |
| Membrane ruptured | এখন −৩ ঘণ্টা | পানি ভাঙার পর দেরি হলে infection-এর ঝুঁকি বাড়ে |
| Risk note | খালি | ঝুঁকি নেই, তাই খালি। লিখলে উপরে লাল box আসে |
| Father's name | রফিকুল ইসলাম | শুধু Birth Notification-এ print-এর জন্য। Issue হয়ে গেলে আর বদলানো যায় না, তাই আগেই লিখুন |
| Button | **Start record** | চাপলে record তৈরি হয়, বাকি tab চালু হয় |

**দেখবেন:** উপরে 39 weeks আর EDD 5 Jan 2027। **Delivery** আর **Babies** tab চালু হয়।

### 1.8 Labour: তিনটা reading

**Login:** `ruma` · **Page:** একই page, নিচে **Labour readings**। প্রতিটার পর **Add reading**

**কেন এখানে:** একই মাপ কয়েক ঘণ্টা পরপর নিলে বোঝা যায় প্রসব এগোচ্ছে কি না। মায়ের BP, pulse আর temp এখান থেকে তাঁর vitals chart-এও নিজে যায়।

**Save করার আগে ভুল করে দেখুন:**
- Time-এ আগামীকাল দিন → "Reading time cannot be in the future."

| Field | Reading 1 | Reading 2 | Reading 3 | কেন |
| --- | --- | --- | --- | --- |
| Time | এখন −৪ ঘণ্টা | এখন −২ ঘণ্টা | এখন −২০ মিনিট | কোন মাপ কখনকার। ভবিষ্যৎ সময় নেয় না |
| Baby's heart rate | 140 | 142 | 138 | স্বাভাবিক 110–160। এর বাইরে গেলে লাল দেখায় |
| Cervix (cm) | 4 | 7 | 10 | জরায়ুর মুখ কত খুলেছে: 4, 7, 10। 10 মানে পুরো খোলা, এখন জন্ম হবে |
| Head descent (fifths) | 4 | 2 | 0 | মাথার কতটা এখনো উপরে: 4 থেকে 0, মানে নেমে এসেছে |
| Liquor | Membranes intact | Clear | Clear | পানির রং। Clear স্বাভাবিক; Meconium বা Blood stained হলে লাল দেখায় |
| Contractions in 10 minutes | 3 | 4 | 5 | ব্যথা ঘন হচ্ছে: 3, 4, 5 |
| Contraction length (seconds) | 30 | 40 | 50 | ব্যথা লম্বা হচ্ছে, মানে জোর বাড়ছে |
| Mother's BP | 110 / 70 | 114 / 72 | 118 / 74 | স্বাভাবিক। প্রসবের সময় বেড়ে যাচ্ছে কি না দেখতে |
| Mother's pulse | 82 | 86 | 90 | ব্যথায় একটু বাড়ে, স্বাভাবিক |
| Mother's temp °F | 98.4 | 98.6 | 98.6 | জ্বর এলে infection-এর সন্দেহ |
| Note | খালি | খালি | Fully dilated | সংখ্যায় যা বলা যায় না, সেটা |

**দেখবেন:** ৩টা row সময় অনুযায়ী সাজানো। মায়ের BP vitals chart-এও আছে।

### 1.9 Delivery: জন্ম কীভাবে হলো

**Login:** `DOC017` · **Page:** **Maternity Patients** → মায়ের পাশে **Open** → **Delivery** tab

**কেন এখানে:** জন্ম কীভাবে হলো সেটা doctor-এর দায়, আর sign করলেই bill-এ টাকা ওঠে।

**Save করার আগে ভুল করে দেখুন:**
- `ruma` দিয়ে এই tab খুলুন → form নেই, লেখা "The doctor writes and signs the delivery."
- Delivery service খালি রেখে **Sign** → "Choose the delivery service before signing. Its fee goes on the bill."

| Field | লিখুন | কেন |
| --- | --- | --- |
| Delivery type | Normal | এর উপরই নিচের ঘরগুলো ঠিক হয়। Normal-এ service, রক্ত আর tear-এর ঘর আসে |
| Delivery service | Normal Delivery Package, 15,000 | Fee এখান থেকে আসে। Normal package-এ এই service আছে, তাই রোগীর আলাদা লাগে না |
| Blood loss (ml) | 250 | 500-র বেশি হলে বেশি রক্তক্ষরণ (PPH)। 250 স্বাভাবিক |
| Perineal tear | None | সেলাই লাগবে কি না। এখানে লাগেনি |
| Complication | খালি | কিছু হয়নি। লিখলে মায়ের EMR-এ Deliveries অংশে থাকে |
| Button | **Sign** | Sign করলে লেখা বন্ধ হয়, fee একবার bill-এ বসে, Birth Notification দেওয়ার পথ খোলে |

**দেখবেন:** 15,000 fee **একবার** bill-এ বসে। Tab আর edit হয় না।

### 1.10 Babies: baby-র record

**Login:** `ruma` · **Page:** **Maternity Patients** → মায়ের পাশে **Open** → **Babies** tab

**কেন এখানে:** Baby আলাদা মানুষ। মায়ের ভর্তির ভেতরে থেকেও টিকা, NICU আর পরের চিকিৎসার জন্য তার নিজের Patient ID লাগে।

| Field | লিখুন | কেন |
| --- | --- | --- |
| Birth order | 1 | কততম baby। একই নম্বর দুবার নেয় না |
| Outcome | Live birth | Live birth হলে Patient ID তৈরি হয়, Stillbirth হলে হয় না |
| Born at | এখন −১৫ মিনিট | Baby-র জন্মতারিখ, গর্ভের সপ্তাহ আর Birth Notification এই সময় থেকেই হয় |
| Gender | Female | Baby-র নিজের record আর Birth Notification-এ যায় |
| Paediatrician | Masud Rana | Baby-র doctor; Birth Notification-এ print হয় |
| Weight (g) | 3100 | 2,500-এর কম হলে কম ওজন। খালি থাকলে উপরে "Still missing" দেখায় |
| Length (cm) | 49 | Birth Notification-এ print হয় |
| Head (cm) | 34 | মাথার মাপ; বাড়া ঠিক আছে কি না পরে এর সাথে মেলানো হয় |
| Resuscitated | No | জন্মের পর শ্বাস চালু করতে সাহায্য লেগেছে কি না |
| Apgar at 1, 5 and 10 minutes | 8 / 9 / 9 | জন্মের পর baby কেমন ছিল, 10-এর মধ্যে। 7 বা বেশি ভালো |
| Vitamin K given | এখন −৫ মিনিট | রক্তক্ষরণ ঠেকাতে জন্মের পরই দেওয়া হয় |
| BCG given | এখন −৫ মিনিট | যক্ষ্মার টিকা |
| OPV given | এখন −৫ মিনিট | পোলিওর প্রথম dose |
| First breastfed | এখন | প্রথম ঘণ্টায় বুকের দুধ শুরু হলো কি না |
| Note | খালি | বাড়তি কিছু বলার থাকলে |
| Button | **Save baby** | Baby-র নিজের record তৈরি হয় |

**দেখবেন:** "Baby of সালমা আক্তার" নামে **আলাদা Patient ID**। Baby login বা bed পায় না।

### 1.11 Birth Notification

**Login:** `ruma` · **Page:** একই **Babies** tab

**কেন এখানে:** জন্ম নিবন্ধনের জন্য পরিবার এই কাগজ বাইরে দেয়। তাই doctor sign না করা পর্যন্ত button আসে না, আর issue-র পর জন্মের তথ্য বদলায় না।

**Issue Birth Notification** চাপুন, তারপর **Print Birth Notification**।

**দেখবেন:** নিজের নম্বর। মা, বাবা, জন্মের সময় আর ওজন উপরের data-র সাথে মেলে।

### 1.12 ছুটির সিদ্ধান্ত

**Login:** `DOC017` · **Page:** `/PAMS/DoctorRound` → সালমা → **Write Discharge Rx**

**কেন এখানে:** কে বাড়ি যাওয়ার মতো সুস্থ, সেটা চিকিৎসার সিদ্ধান্ত।

| Field | লিখুন | কেন |
| --- | --- | --- |
| Discharge type | Regular discharge | সুস্থ হয়ে স্বাভাবিক ছুটি |
| Condition at discharge | Improved | Discharge summary-তে print হয় |
| Final diagnosis | Normal vaginal delivery at 39 weeks | খালি রাখলে save হয় না। এটাই রোগীর কাগজের মূল কথা |
| Hospital course | Admitted in labour. Normal delivery of a healthy girl, 3100 g. No complication. | খালি রাখলে save হয় না। ভর্তির সময় কী হয়েছে, এক লাইনে |
| Take-home medicines | খালি | এই test-এ লাগে না |
| Advice | Rest, normal food, breastfeed often. Come back if fever or heavy bleeding. | বাড়ি গিয়ে কী করবেন |
| Follow-up date | আজ +৭ দিন | পরের visit কবে |
| Button | **Save discharge summary** | Print করার মতো summary তৈরি হয় |

Save করে Doctor Round-এ ফিরে সবুজ **Discharge** চাপুন। Form শুধু কাগজ বানায়; ছুটির আসল সিদ্ধান্ত এই button।

**দেখবেন:** "Discharge decided" দেখায়। Bed এখনো Occupied।

### 1.13 Bill বন্ধ

**Login:** `nurseadmin` · **Page:** `/PAMS/FinalBillClearance` → সালমা

**কেন এখানে:** ওয়ার্ডে কী কী দেওয়া হয়েছে সেটা nurse in charge জানেন। Bill আগে বন্ধ না করলে টাকা নেওয়ার পরও খরচ যোগ হতে পারত।

**Finalize the bill** চাপুন।

**দেখবেন:** সব line lock হয়, আর কিছু যোগ করা যায় না।

### 1.14 টাকা নেওয়া

**Login:** `cashier` · **Page:** `/PAMS/AdmissionInvoice` → সালমা

**কেন এখানে:** Bill বন্ধ হওয়ার পরই ঠিক কত বাকি বোঝা যায়।

| Field | লিখুন | কেন |
| --- | --- | --- |
| Payment Method | **Cash** tick | টাকার ঘর এর পরে আসে |
| টাকার ঘর | 13,000 | 18,000 − advance 5,000 = 13,000 |
| Button | **Settle** | পুরো টাকা মিটলে তবেই রোগী যেতে পারেন |

**দেখবেন:** মোট **18,000**, Due / Balance 0।

### 1.15 রোগী বিদায়

**Login:** `ruma` · **Page:** `/PAMS/NurseStation` → সালমা

**কেন এখানে:** Bed কখন খালি হলো সেটা ওয়ার্ডের nurse জানেন। Doctor-এর সিদ্ধান্ত আর settle করা bill, দুটো না থাকলে button বন্ধ থাকে।

**Finalize Discharge** চাপুন।

**দেখবেন:** Bed cleaning-এ যায়। মা **Discharged** tab-এ চলে যান।

18,000 না মিললে দেখুন: package **Fixed package** কি না, আর ওয়ার্ডে package-এর বাইরে medicine বা test দেওয়া হয়েছে কি না।

---

## Scenario 2: Planned C-section, OT সহ এক bill

**গল্প:** নাজমা বেগম, 31 বছর, ৩৮ সপ্তাহ। আগেও C-section হয়েছে, তাই এবারও আগে থেকে ঠিক করা C-section।

**এটা করলে বুঝবেন:** Doctor-এর একটা button থেকে OT, anesthetist আর nurse কীভাবে জানেন, আর operation-এর টাকা কেন দুবার বসে না।

**শেষে মিলবে:** bill **42,500** = package 42,000 + recovery room ১ ঘণ্টা 500।

### 2.1 Registration

**Login:** `receptionist` · **Page:** `/ACARE/Registration/Add`

| Field | লিখুন | কেন |
| --- | --- | --- |
| First Name | নাজমা বেগম | Birth Notification-এ মায়ের নাম হয়ে print হয়; baby-র নামও হয় "Baby of …" |
| Gender | Female | **Start a record** তালিকায় শুধু মহিলা আসে; Male দিলে maternity record save হয় না |
| Age (Y / M / D), প্রথম ঘর `Yr` | 31 | Birth Notification-এ Mother's age হিসেবে print হয়। খালি রাখবেন না: DOB ঘরে আগে থেকে আজকের তারিখ থাকে, তাই বয়স 0 হয়ে save হয় |
| Mobile (আগে থেকে থাকা `+880`-এর পরে) | 1710000102 | Birth Notification-এ print হয়, আর baby-র নিজের record-এও এই নম্বরই বসে। শুরুর 0 বাদ দিন: ঘরে 14 অক্ষরের বেশি ধরে না, 0 দিলে শেষ digit কাটা পড়ে |
| Emergency contact: নাম | মাহবুব আলম | জরুরি হলে কাকে ফোন দেবে। এখান থেকে বাবার নাম Labour tab-এ যায় **না**, ওখানে আলাদা লিখতে হয় |
| Emergency contact: Relationship | Husband | কে ফোন ধরবেন, সেটা বোঝার জন্য |

**দেখবেন:** Patient ID তৈরি হয়। লিখে রাখুন, পরের সব ধাপে লাগবে।

### 2.2 Package বানানো

**Login:** `DOC017` · **Page:** `/PAMS/PatientCostEstimation/Package`

| Field | লিখুন | কেন |
| --- | --- | --- |
| Patient | Patient ID দিয়ে খুঁজে **Continue** | Package একজন রোগীর নামে হয়, ভর্তি না হলেও চলে |
| Load a template | **Caesarean Delivery Care Package** বেছে **Load** | Template-এ কোন service কতবার আর দাম কত, সব ঠিক করা। হাতে লিখলে ভুল হয় |
| Admission Date | আজ | এই তারিখে planned admission তৈরি হয়। আজ দিলে আজই ভর্তি নেওয়া যায় |
| Bed — ward, Add bed | **যোগ করবেন না** | Fixed দামে সাধারণ ward-এর যেকোনো bed, যত দিনই হোক, ভেতরে ধরা |
| Pricing | **Fixed package** | Fixed = এক দাম। Line = প্রতিটা line যোগ করে দাম, তাই bed বা দিন বদলালে দামও বদলায় |
| Package price | Load-এর পর 42,000 আসে, বদলাবেন না | এটাই শেষে bill-এ মেলাতে হবে |
| Not included | Medicine, ICU / NICU stay | রোগীর কাগজে print হয়, যাতে পরে ICU বা medicine-এর টাকা নিয়ে ঝগড়া না হয় |
| Button | **Save & Submit** | শুধু **Save Draft** করলে draft থেকে যায়, ভর্তির সময় চালু হয় না |

**দেখবেন:** Status সাথে সাথে **Approved**, দাম 42,000। একটা planned admission নিজে থেকেই তৈরি হয়। Doctor আর edit করতে পারেন না। ভুল হলে `counsellor` **Cancel package** করবেন, তারপর নতুন বানাতে হবে।

### 2.3 ভর্তি আর bed

**Login:** `receptionist` · **Page:** `/PAMS/PlannedAdmissions` → নাজমার সবুজ ✓ (Accept)

| Field | লিখুন | কেন |
| --- | --- | --- |
| Admission Source | Maternity Admission | রোগী কোথা থেকে এলেন, সেই হিসাব থাকে। খালি রাখলে save হয় না |
| Admission Date | আজ | আজ = এখনই ভর্তি আর bed। পরের তারিখ = শুধু planned, bed ধরা থাকে না |
| Ward | Maternity Inpatient | Maternity ward-এ থাকলে মা নিজে থেকেই **Start a record** তালিকায় আসেন; C-section-এর খবরও এই ward-এর nurse পান |
| Bed (খালি না থাকলে অন্যটা) | 201-C | Bed Occupied হয়, ভাড়া এই bed ধরে হিসাব হয় |
| Primary / Referring Doctor | Sharmin Sultana | Baby save হওয়ার পর sign বাকি থাকলে এই doctor-ই bell-এ খবর পান |
| Priority | Medium | আগে থেকে ঠিক করা, তাড়া নেই |
| Probable Diagnosis | 38 weeks, earlier C-section | Discharge summary-তে Provisional diagnosis হয়ে print হয় |
| Probable Length Of Stay | 4 Days | কত দিন bed লাগতে পারে তার ধারণা। Bill এটা দিয়ে হয় না, আসল দিন দিয়ে হয় |
| Advance Amount (bed বাছার পর) | 15000 | Bed বাছলেই form package-এর পুরো দাম বসায়, সেটা মুছে 15,000 লিখুন। টাকা থাকলে তবেই package চালু হয়, আর শেষে bill থেকে বাদ যায় |
| Advance Method | Cash | Receipt-এ আর হিসাবের খাতায় cash হিসেবে বসে |
| Button | **Admit & Reserve Bed** | ভর্তি আর bed একসাথে হয় |

**দেখবেন:** Admission number, আর bed **Occupied**। 15,000 টাকার money receipt হয় (`/PAMS/AdvancePayment`-এ দেখা যায়), আর package নিজে থেকেই **Active** (`/PAMS/PatientCostEstimation`)।

### 2.4 Labour: শুধু গর্ভের তথ্য

**Login:** `ruma` · **Page:** **Maternity Patients** → **Start a record** → মায়ের পাশে **Start record**

| Field | লিখুন | কেন |
| --- | --- | --- |
| Last menstrual period | 7 Apr 2026 | আজ ৩৮ সপ্তাহ, planned C-section-এর জন্য baby পরিণত |
| Expected delivery date | খালি (নিজে 12 Jan 2027 বসে) | App নিজে LMP + 280 দিন হিসাব করে; ultrasound-এর তারিখ আলাদা হলে তবেই হাতে লিখবেন |
| Gravida | 2 | এবারসহ ২ বার গর্ভ |
| Para | 1 | আগে ১টা জন্ম, সেটাও C-section |
| Labour started | খালি | ব্যথা ওঠেনি, তাই খালি। Status হবে Before labour |
| Membrane ruptured | খালি | পানি ভাঙেনি |
| Risk note | Earlier C-section | আগের C-section-ই এবারও C-section করার কারণ। উপরে লাল box-এ সবাই দেখেন |
| Father's name | মাহবুব আলম | শুধু Birth Notification-এ print-এর জন্য। Issue হয়ে গেলে আর বদলানো যায় না, তাই আগেই লিখুন |
| Button | **Start record** | চাপলে record তৈরি হয়, বাকি tab চালু হয় |

**দেখবেন:** উপরে লাল box-এ "Earlier C-section"। Status **Before labour**। Reading লাগবে না, কারণ ব্যথা ওঠেনি।

### 2.5 C-section চাওয়া

**Login:** `DOC017` · **Page:** **Maternity Patients** → মায়ের পাশে **Open** → লাল **C-section needed** button

**কেন এখানে:** কখন operation লাগবে সেটা মায়ের doctor জানেন। এখান থেকে পাঠালে রোগী ভুল হয় না, আর operation নিজে Delivery tab-এ জুড়ে যায়।

**Save করার আগে ভুল করে দেখুন:**
- `ruma` দিয়ে খুলুন → button নেই।
- `admin` দিয়ে পাঠান → "Only a doctor can ask for a C-section. This login is not linked to a doctor."
- Planned বেছে সময় খালি রাখুন → save হয় না।

| Field | লিখুন | কেন |
| --- | --- | --- |
| How soon | Planned: on a date | Planned: OT accept করবে, সময় হাতে আছে। Emergency: accept লাগে না, এখনই theatre |
| Planned date and time | আজ, এখন +৩০ মিনিট | Coordinator-এর form-এ এই সময়ই আগে বসানো আসে। Test-এর জন্য ৩০ মিনিট পরে, আসলে কয়েক দিন পরে হয় |
| Surgeon | Sharmin Sultana (DOC017), আগে থেকেই বাছা | যিনি operation করবেন। অন্য কাউকে বাছলে তিনিও খবর পান |
| Button | **Send to OT** | চাপলেই OT, anesthetist আর nurse-এর কাছে খবর যায় |

**দেখবেন:** Record-এর উপরে ধাপ: Requested ✓, OT to accept। `otcoordinator`, `anesthetist` আর ওয়ার্ডের nurse-এর bell-এ খবর।

### 2.6 OT রাজি হওয়া, theatre দেওয়া

**Login:** `otcoordinator` · **Page:** Bell → **New operation request to accept**

**কেন এখানে:** Doctor বলেন কী আর কখন লাগবে। কোন theatre খালি আর কে আগে যাবে, সেটা coordinator দেখেন।

| Field | লিখুন | কেন |
| --- | --- | --- |
| Theatre (OT room) | OT-1 | একই সময়ে ওই theatre-এ অন্য case থাকলে accept হয় না |
| Surgeon | Sharmin Sultana | একই সময়ে surgeon-এর অন্য case থাকলেও আটকায় |
| Start | ধাপ 2.5-এ দেওয়া সময়, আগে থেকেই বসানো | Doctor যে সময় চেয়েছেন |
| End | Start +১ ঘণ্টা ৩০ মিনিট, আগে থেকেই বসানো | Service-এ লেখা সময় (৯০ মিনিট) ধরে |
| Button | **Accept & Schedule** | এর পরেই case schedule board-এ আসে |

**দেখবেন:** নাজমার record-এ Theatre OT-1 ✓।

### 2.7 Pre-op checklist

**Login:** `ruma` · **Page:** নাজমার record → **Pre-op checklist** link

**কেন এখানে:** Operation-এর আগে মা ওয়ার্ডেই থাকেন। না খেয়ে থাকা, সম্মতিপত্র, wrist band: এগুলো ওয়ার্ডের nurse-ই দেখেন।

১৮টা item-ই tick দিন। বাদ দিলে পরে **Start Surgery** চলে না।

**দেখবেন:** 18 / 18।

### 2.8 Anesthesia clearance

**Login:** `anesthetist` · **Page:** Bell → **Operation waiting for anesthesia clearance**

**কেন এখানে:** অজ্ঞান করা নিরাপদ কি না সেটা anesthetist-ই বলতে পারেন, আর operation-এর আগেই জানা লাগে।

| Field | লিখুন | কেন |
| --- | --- | --- |
| ASA Class | ASA II | রোগীর শারীরিক অবস্থা। ASA II মানে হালকা ঝুঁকি, গর্ভবতী মায়ের সাধারণত এটাই |
| Mallampati | II | শ্বাসনালিতে tube দেওয়া সহজ কি না। II মানে সহজ |
| Technique | Spinal (SA) | Spinal-এ মা জেগে থাকেন, baby-র গায়ে ওষুধ কম যায়; C-section-এ এটাই সাধারণ |
| Allergies | NKDA | NKDA = কোনো ওষুধে allergy নেই |
| Current Medications | Iron, calcium | কোনো ওষুধ anesthesia-র সাথে ঝামেলা করে কি না |
| Risk Note | Earlier C-section | আগের কাটার জায়গা লেগে থাকতে পারে, রক্ত বেশি যেতে পারে |
| Valid Until | আগামীকাল | অবস্থা বদলায়, তাই পুরোনো clearance দিয়ে operation করা ঠিক না |
| Cleared checkbox | Tick | Tick না দিলে শুধু লেখা save হয়, মায়ের record-এ ✓ আসে না |
| Button | **Save Clearance** | Clearance save হয় |

**দেখবেন:** Anesthesia clearance ✓।

### 2.9 Operation

**Login:** `ruma` · **Page:** `/OTM/WhoChecklist` → নাজমার case

**কেন এখানে:** Operation-এর টাকা যেখানে operation হলো সেখান থেকেই ওঠে।

| কাজ | করুন | কেন |
| --- | --- | --- |
| Sign In | সব tick | অজ্ঞান করার আগে: ঠিক রোগী, ঠিক operation |
| Time Out | সব tick | কাটার আগে সবাই একবার থামেন |
| Button | **Start Surgery** | উপরের দুটো আর pre-op checklist শেষ না হলে চলে না |
| Sign Out | সব tick | Theatre ছাড়ার আগে যন্ত্র আর gauze গোনা |
| Button | **Complete Surgery** | চাপলেই OT 35,000 bill করে |

**দেখবেন:** In theatre ✓, Completed ✓।

### 2.10 Delivery: মিলিয়ে sign

**Login:** `DOC017` · **Page:** **Maternity Patients** → মায়ের পাশে **Open** → **Delivery** tab

**কেন এখানে:** C-section-এর টাকা OT তোলে, তাই এখানে service বা fee-র ঘরই নেই। এতে দুই জায়গা থেকে bill হওয়ার পথ বন্ধ।

**Save করার আগে ভুল করে দেখুন:**
- Operation খালি করে **Sign** → "Choose the operation before signing a C-section…"।

| Field | লিখুন | কেন |
| --- | --- | --- |
| Delivery type | C-Section | Request পাঠানোর সময়ই বসে গেছে |
| Operation | Caesarean Section (C-Section), তারিখ সময়, completed | কোন operation-এ জন্ম, সেই জোড়া। না থাকলে sign হয় না |
| Complication | খালি | কিছু হয়নি |
| Button | **Sign** | Record বন্ধ হয়, Birth Notification দেওয়া যায় |

**দেখবেন:** **নতুন fee বসে না।** 35,000 আগেই OT থেকে বসেছে।

### 2.11 Babies

**Login:** `ruma` · **Page:** **Maternity Patients** → মায়ের পাশে **Open** → **Babies** tab

| Field | লিখুন | কেন |
| --- | --- | --- |
| Birth order | 1 | কততম baby। একই নম্বর দুবার নেয় না |
| Outcome | Live birth | Live birth হলে Patient ID তৈরি হয়, Stillbirth হলে হয় না |
| Born at | এখন −১৫ মিনিট | Baby-র জন্মতারিখ, গর্ভের সপ্তাহ আর Birth Notification এই সময় থেকেই হয় |
| Gender | Male | Baby-র নিজের record আর Birth Notification-এ যায় |
| Paediatrician | Masud Rana | Baby-র doctor; Birth Notification-এ print হয় |
| Weight (g) | 2900 | 2,500-এর কম হলে কম ওজন। খালি থাকলে উপরে "Still missing" দেখায় |
| Length (cm) | 48 | Birth Notification-এ print হয় |
| Head (cm) | 34 | মাথার মাপ; বাড়া ঠিক আছে কি না পরে এর সাথে মেলানো হয় |
| Resuscitated | No | জন্মের পর শ্বাস চালু করতে সাহায্য লেগেছে কি না |
| Apgar at 1, 5 and 10 minutes | 7 / 9 / 9 | C-section-এ প্রথম মিনিটে একটু কম হতে পারে (7), পরে 9 |
| Vitamin K given | এখন −৫ মিনিট | রক্তক্ষরণ ঠেকাতে জন্মের পরই দেওয়া হয় |
| BCG given | এখন −৫ মিনিট | যক্ষ্মার টিকা |
| OPV given | এখন −৫ মিনিট | পোলিওর প্রথম dose |
| First breastfed | এখন | প্রথম ঘণ্টায় বুকের দুধ শুরু হলো কি না |
| Note | খালি | বাড়তি কিছু বলার থাকলে |
| Button | **Save baby** | Baby-র নিজের record তৈরি হয় |

**দেখবেন:** Baby নিজের Patient ID পায়। চাইলে Birth Notification issue করুন।

### 2.12 Recovery room (PACU)

**Login:** `ruma` · **Page:** `/OTM/Pacu` → নাজমা

**কেন এখানে:** Operation-এর পর মা সরাসরি ওয়ার্ডে যান না। জ্ঞান আর শ্বাস ঠিক হওয়া পর্যন্ত এখানে থাকেন।

| Field | লিখুন | কেন |
| --- | --- | --- |
| Recovery In | এখন −১০ মিনিট | ভাড়ার হিসাব এখান থেকে শুরু |
| Recovery Out | এখন | In আর Out দুটো থাকলেই ভাড়া বসে; ১ ঘণ্টার কম হলেও ১ ঘণ্টা, 500 |
| Activity, Respiration, Circulation, Consciousness, O₂ Saturation | সবগুলো 2 | প্রতিটা 0–2। মোট 10; 9 বা বেশি হলে "Ready for ward" দেখায় |
| Notes | Stable | Ward-এর nurse পড়ে বোঝেন কেমন আছেন |
| Button | **Save Recovery** | Save হলেই ভাড়া bill-এ যায় |

**দেখবেন:** মোট 10, "Ready for ward"। 500 bill-এ বসে।

### 2.13 ছুটির সিদ্ধান্ত

**Login:** `DOC017` · **Page:** `/PAMS/DoctorRound` → নাজমা → **Write Discharge Rx**

| Field | লিখুন | কেন |
| --- | --- | --- |
| Discharge type | Regular discharge | সুস্থ হয়ে স্বাভাবিক ছুটি |
| Condition at discharge | Improved | Discharge summary-তে print হয় |
| Final diagnosis | Planned C-section at 38 weeks, earlier C-section | খালি রাখলে save হয় না। এটাই রোগীর কাগজের মূল কথা |
| Hospital course | Planned C-section under spinal. Healthy boy, 2900 g. Recovery normal. | খালি রাখলে save হয় না। ভর্তির সময় কী হয়েছে, এক লাইনে |
| Take-home medicines | খালি | এই test-এ লাগে না |
| Advice | Keep the wound clean and dry. No heavy lifting. Come back if fever or bleeding. | বাড়ি গিয়ে কী করবেন |
| Follow-up date | আজ +৭ দিন | পরের visit কবে |
| Button | **Save discharge summary** | Print করার মতো summary তৈরি হয় |

Save করে Doctor Round-এ ফিরে সবুজ **Discharge** চাপুন। Form শুধু কাগজ বানায়; ছুটির আসল সিদ্ধান্ত এই button।

**দেখবেন:** "Discharge decided" দেখায়। Bed এখনো Occupied।

### 2.14 Bill বন্ধ

**Login:** `nurseadmin` · **Page:** `/PAMS/FinalBillClearance` → নাজমা

**Finalize the bill** চাপুন।

**দেখবেন:** সব line lock হয়, আর কিছু যোগ করা যায় না। Package page-এ লেখা আসে "No Package Overrun policy: the extra is billed as it is."

### 2.15 টাকা নেওয়া

**Login:** `cashier` · **Page:** `/PAMS/AdmissionInvoice` → নাজমা

| Field | লিখুন | কেন |
| --- | --- | --- |
| Payment Method | **Cash** tick | টাকার ঘর এর পরে আসে |
| টাকার ঘর | 27,500 | 42,500 − advance 15,000 = 27,500। এর মধ্যে package-এর বাইরের 500: OT recovery room |
| Button | **Settle** | পুরো টাকা মিটলে তবেই রোগী যেতে পারেন |

**দেখবেন:** মোট **42,500**, Due / Balance 0।

### 2.16 রোগী বিদায়

**Login:** `ruma` · **Page:** `/PAMS/NurseStation` → নাজমা

**Finalize Discharge** চাপুন।

**দেখবেন:** Bed cleaning-এ যায়। মা **Discharged** tab-এ চলে যান।

**আরও দুটো পথ (চাইলে নতুন রোগী দিয়ে):**
- **Planned থেকে emergency:** ধাপ 2.6-এর পর `DOC017` মায়ের record-এ **Make it an emergency** → **Send to OT**। Theatre উঠে যায়, আর case `/OTM/OTSchedule`-এ সবার উপরে লাল **Emergency** হয়ে আসে। `otcoordinator` আবার theatre দেন।
- **OT রাজি না:** ধাপ 2.6-এ `/OTM/OtAcceptance`-এ **Reject** → Incomplete work-up। মায়ের record-এ লাল box-এ "C-section not accepted by OT. Incomplete work-up" আসে, আর doctor আবার চাইতে পারেন।

---

## Scenario 3: যমজ: একজন মারা যায়, একজন NICU-তে, মা ICU-তে

**গল্প:** রোকেয়া খাতুন, 29 বছর, ৩৪ সপ্তাহ, যমজ, high BP। Baby 1 (মেয়ে) ছোট বলে NICU-তে যায়। Baby 2 (ছেলে) ৪০ মিনিট পর মারা যায়। মায়ের বেশি রক্ত গেছে, তাই ICU।

**এটা করলে বুঝবেন:** মা আর baby-র হিসাব কেন আলাদা, আর bed বদলালে bill-এ কী হয়।

**শেষে মিলবে:** মায়ের bill **23,000** = package 18,000 + ICU ১ দিন 5,000। Baby 1-এর আলাদা bill **4,000**।

| দিন (বাস্তবে) | মা | Baby 1 | Baby 2 |
|---|---|---|---|
| 1 | Maternity bed, delivery | জন্ম, NICU | জন্ম, ৪০ মিনিট পর মৃত্যু |
| 2–4 | ICU | NICU | |
| 5 | Maternity-তে ফেরত | NICU | |
| 6–9 | Maternity | মায়ের কাছে | |
| 10 | বাড়ি | বাড়ি | |

Test-এ সব একই দিনে করুন। দুপুর ১২টার আগে শুরু করে ১২টার পরে শেষ করলে bed ২ দিন ধরে: তখন ICU 10,000 আর NICU 8,000।

### 3.1 Registration

**Login:** `receptionist` · **Page:** `/ACARE/Registration/Add`

| Field | লিখুন | কেন |
| --- | --- | --- |
| First Name | রোকেয়া খাতুন | Birth Notification-এ মায়ের নাম হয়ে print হয়; baby-র নামও হয় "Baby of …" |
| Gender | Female | **Start a record** তালিকায় শুধু মহিলা আসে; Male দিলে maternity record save হয় না |
| Age (Y / M / D), প্রথম ঘর `Yr` | 29 | Birth Notification-এ Mother's age হিসেবে print হয়। খালি রাখবেন না: DOB ঘরে আগে থেকে আজকের তারিখ থাকে, তাই বয়স 0 হয়ে save হয় |
| Mobile (আগে থেকে থাকা `+880`-এর পরে) | 1710000103 | Birth Notification-এ print হয়, আর baby-র নিজের record-এও এই নম্বরই বসে। শুরুর 0 বাদ দিন: ঘরে 14 অক্ষরের বেশি ধরে না, 0 দিলে শেষ digit কাটা পড়ে |
| Emergency contact: নাম | আবদুল করিম | জরুরি হলে কাকে ফোন দেবে। এখান থেকে বাবার নাম Labour tab-এ যায় **না**, ওখানে আলাদা লিখতে হয় |
| Emergency contact: Relationship | Husband | কে ফোন ধরবেন, সেটা বোঝার জন্য |

**দেখবেন:** Patient ID তৈরি হয়। লিখে রাখুন, পরের সব ধাপে লাগবে।

### 3.2 ANC appointment আর fee

**Login:** `receptionist` · **Page:** `/ACARE/DoctorAppointment/Add`

| Field | লিখুন | কেন |
| --- | --- | --- |
| Patient ID | Registration-এ পাওয়া Patient ID | নতুন রোগী বানানো ঠেকাতে; একই মায়ের সব visit এক record-এ থাকে |
| Doctor | Sharmin Sultana | তিনি obstetrician। পরে ভর্তি, package আর delivery-ও তিনিই দেখেন |
| Services | Gynecology & Obstetrics Consultation | Fee 1,000 এই service থেকে আসে |
| Appointment Date | আজ। Sharmin-এর chamber সোম থেকে শুক্র, 17:00–21:00 | Chamber-এর বাইরের দিন বা সময়ে slot থাকে না |
| Payment required box | **Pay now** → **Cash** tick → পুরো 1,000 | টাকা পুরো দিলে appointment **Confirmed** হয়, তখন doctor-এর তালিকায় আসে |

**দেখবেন:** Appointment **Confirmed**।

### 3.3 ANC vitals

**Login:** `ruma` · **Page:** `/PCARE/Consultation` → মায়ের vitals entry

| Field | লিখুন | কেন |
| --- | --- | --- |
| Systolic BP | 150 | 150 মানে high BP। পরে ICU যাওয়ার কারণ এখান থেকেই শুরু |
| Diastolic BP | 95 | 95-ও বেশি |
| Pulse | 90 | একটু বেশি |
| Temperature | 98.6 | জ্বর নেই, মানে infection নেই |
| SpO2 | 98 | স্বাভাবিক শ্বাস |
| Weight | 66 | গর্ভে ওজন ঠিকমতো বাড়ছে কি না দেখতে প্রতি visit-এ লাগে |
| Height | 153 | Weight-এর সাথে মিলিয়ে শরীরের গড়ন বোঝা যায় |

**দেখবেন:** Weight আর Height লিখলে Height-এর পাশে **BMI 28.2** নিজে আসে। Save-এর পর doctor রোগী খুললে সব সংখ্যা আর BMI দেখেন।

### 3.4 ANC prescription

**Login:** `DOC017` · **Page:** `/PCARE/Consultation/DoctorConsultation` → মাকে খুলুন

| Field | লিখুন | কেন |
| --- | --- | --- |
| History of Present Illness | 34 weeks, twin pregnancy, high BP. Fundal height 38 cm. Baby heart rates 146 and 150. | দুটো heart rate, কারণ যমজ। High BP-ও এখানেই লেখা রইল |
| Investigation (নাম লিখে খুঁজুন) | Hemoglobin Percentage, Obstetric Ultrasound | Hemoglobin: রক্তশূন্যতা আছে কি না, delivery-তে রক্ত যায়। Ultrasound: baby-র অবস্থা আর সংখ্যা |
| Doctor's Advice | Needs admission for delivery. | Prescription-এ print হয়; কখন হাসপাতালে আসতে হবে রোগী সেটা জানেন |

**দেখবেন:** Prescription print হয়।

### 3.5 Package বানানো

**Login:** `DOC017` · **Page:** `/PAMS/PatientCostEstimation/Package`

| Field | লিখুন | কেন |
| --- | --- | --- |
| Patient | Patient ID দিয়ে খুঁজে **Continue** | Package একজন রোগীর নামে হয়, ভর্তি না হলেও চলে |
| Load a template | **Normal Delivery Care Package** বেছে **Load** | Template-এ কোন service কতবার আর দাম কত, সব ঠিক করা। হাতে লিখলে ভুল হয় |
| Admission Date | আজ | এই তারিখে planned admission তৈরি হয়। আজ দিলে আজই ভর্তি নেওয়া যায় |
| Bed — ward, Add bed | **যোগ করবেন না** | Fixed দামে সাধারণ ward-এর যেকোনো bed, যত দিনই হোক, ভেতরে ধরা |
| Pricing | **Fixed package** | Fixed = এক দাম। Line = প্রতিটা line যোগ করে দাম, তাই bed বা দিন বদলালে দামও বদলায় |
| Package price | Load-এর পর 18,000 আসে, বদলাবেন না | এটাই শেষে bill-এ মেলাতে হবে |
| Not included | Medicine, ICU / NICU stay | রোগীর কাগজে print হয়, যাতে পরে ICU বা medicine-এর টাকা নিয়ে ঝগড়া না হয় |
| Button | **Save & Submit** | শুধু **Save Draft** করলে draft থেকে যায়, ভর্তির সময় চালু হয় না |

**দেখবেন:** Status সাথে সাথে **Approved**, দাম 18,000। একটা planned admission নিজে থেকেই তৈরি হয়। Doctor আর edit করতে পারেন না। ভুল হলে `counsellor` **Cancel package** করবেন, তারপর নতুন বানাতে হবে।

### 3.6 ভর্তি আর bed

**Login:** `receptionist` · **Page:** `/PAMS/PlannedAdmissions` → রোকেয়ার সবুজ ✓ (Accept)

| Field | লিখুন | কেন |
| --- | --- | --- |
| Admission Source | Maternity Admission | রোগী কোথা থেকে এলেন, সেই হিসাব থাকে। খালি রাখলে save হয় না |
| Admission Date | আজ | আজ = এখনই ভর্তি আর bed। পরের তারিখ = শুধু planned, bed ধরা থাকে না |
| Ward | Maternity Inpatient | Maternity ward-এ থাকলে মা নিজে থেকেই **Start a record** তালিকায় আসেন; C-section-এর খবরও এই ward-এর nurse পান |
| Bed (খালি না থাকলে অন্যটা) | 201-D | Bed Occupied হয়, ভাড়া এই bed ধরে হিসাব হয় |
| Primary / Referring Doctor | Sharmin Sultana | Baby save হওয়ার পর sign বাকি থাকলে এই doctor-ই bell-এ খবর পান |
| Priority | High | যমজ, সময়ের আগে, high BP: আগে নিতে হবে |
| Probable Diagnosis | 34 weeks, twin, high BP | Discharge summary-তে Provisional diagnosis হয়ে print হয় |
| Probable Length Of Stay | 10 Days | কত দিন bed লাগতে পারে তার ধারণা। Bill এটা দিয়ে হয় না, আসল দিন দিয়ে হয় |
| Advance Amount (bed বাছার পর) | 5000 | Bed বাছলেই form package-এর পুরো দাম বসায়, সেটা মুছে 5,000 লিখুন। টাকা থাকলে তবেই package চালু হয়, আর শেষে bill থেকে বাদ যায় |
| Advance Method | Cash | Receipt-এ আর হিসাবের খাতায় cash হিসেবে বসে |
| Button | **Admit & Reserve Bed** | ভর্তি আর bed একসাথে হয় |

**দেখবেন:** Admission number, আর bed **Occupied**। 5,000 টাকার money receipt হয় (`/PAMS/AdvancePayment`-এ দেখা যায়), আর package নিজে থেকেই **Active** (`/PAMS/PatientCostEstimation`)।

### 3.7 Labour: গর্ভ আর ব্যথার শুরু

**Login:** `ruma` · **Page:** **Maternity Patients** → **Start a record** → মায়ের পাশে **Start record**

| Field | লিখুন | কেন |
| --- | --- | --- |
| Last menstrual period | 5 May 2026 | আজ ৩৪ সপ্তাহ, মানে সময়ের আগে জন্ম। এজন্যই baby ছোট আর NICU লাগে |
| Expected delivery date | খালি (নিজে 9 Feb 2027 বসে) | App নিজে LMP + 280 দিন হিসাব করে; ultrasound-এর তারিখ আলাদা হলে তবেই হাতে লিখবেন |
| Gravida | 1 | প্রথম গর্ভ। যমজ হলেও ১ ধরা হয় |
| Para | 0 | আগে জন্ম নেই |
| Labour started | এখন −৮ ঘণ্টা | ৮ ঘণ্টা ধরে ব্যথা |
| Membrane ruptured | এখন −৪ ঘণ্টা | ৪ ঘণ্টা আগে পানি ভেঙেছে |
| Risk note | Twin, high BP | দুটো ঝুঁকিই সবার চোখে পড়া দরকার; পরে ICU যাওয়ার কারণও এগুলো |
| Father's name | আবদুল করিম | শুধু Birth Notification-এ print-এর জন্য। Issue হয়ে গেলে আর বদলানো যায় না, তাই আগেই লিখুন |
| Button | **Start record** | চাপলে record তৈরি হয়, বাকি tab চালু হয় |

**দেখবেন:** লাল box-এ "Twin, high BP"।

### 3.8 Labour: দুটো reading

**Login:** `ruma` · **Page:** একই page, **Labour readings**

| Field | Reading 1 | Reading 2 | কেন |
| --- | --- | --- | --- |
| Time | এখন −৫ ঘণ্টা | এখন −৭০ মিনিট | শেষ মাপ Baby 1-এর জন্মের আগে |
| Baby's heart rate | 150 | 156 | এক ঘরে একটা baby-র heart rate; দ্বিতীয়টা Note-এ |
| Cervix (cm) | 5 | 10 | 5 থেকে 10, প্রসব এগিয়েছে |
| Head descent (fifths) | 3 | 0 | প্রথম baby-র মাথা নেমে এসেছে |
| Liquor | Membranes intact | Clear | স্বাভাবিক |
| Contractions in 10 minutes | 3 | 5 | ব্যথা ঘন হয়েছে |
| Contraction length (seconds) | 35 | 50 | ব্যথা লম্বা হয়েছে |
| Mother's BP | 150 / 95 | 150 / 100 | 150-এর ঘরে, high BP চলছেই; ICU যাওয়ার কারণ তৈরি হচ্ছে |
| Mother's pulse | 96 | 104 | বাড়ছে, শরীর চাপে আছে |
| Mother's temp °F | 98.6 | 99 | সামান্য বেশি, জ্বর না |
| Note | Twin 2: 146 | Twin 2: 132 | Twin 2-এর heart rate-এর আলাদা ঘর নেই, তাই এখানে। 146 থেকে 132, কমছে |

**দেখবেন:** দুটো row। Note-এ Twin 2-এর heart rate।

### 3.9 Delivery: এক জন্ম, একটাই sign

**Login:** `DOC017` · **Page:** **Maternity Patients** → মায়ের পাশে **Open** → **Delivery** tab

**কেন এখানে:** দুই baby, কিন্তু প্রসব একটাই। তাই form, sign আর fee-ও একটা।

| Field | লিখুন | কেন |
| --- | --- | --- |
| Delivery type | Normal | দুজনই স্বাভাবিক পথে |
| Delivery service | Normal Delivery Package, 15,000 | Normal package-এ আছে, আলাদা টাকা লাগে না |
| Blood loss (ml) | 900 | 900 মানে বেশি রক্তক্ষরণ। মা কেন ICU যাচ্ছেন, তার প্রমাণ |
| Perineal tear | Second degree | সেলাই লেগেছে |
| Complication | PPH | PPH = জন্মের পর বেশি রক্তক্ষরণ। EMR-এ থেকে যায়, পরের গর্ভে doctor দেখবেন |
| Button | **Sign** | Fee একবারই বসে |

**দেখবেন:** Fee **একবার**, দুই baby হলেও।

### 3.10 Babies: দুজনের আলাদা form

**Login:** `ruma` · **Page:** **Maternity Patients** → মায়ের পাশে **Open** → **Babies** tab। Baby 1 save করে **Add another baby** → **Open form**

**কেন এখানে:** প্রত্যেকের সময়, ওজন আর অবস্থা আলাদা।

**Save করার আগে ভুল করে দেখুন:**
- Baby 2-তে Birth order 1 দিন → "Baby 1 is already recorded for this delivery."

| Field | Baby 1 | Baby 2 | কেন |
| --- | --- | --- | --- |
| Birth order | 1 | 2 | দ্বিতীয়জন আলাদা record; নাম হয় "Baby 2 of …" |
| Outcome | Live birth | Live birth | Baby 2 মারা গেলেও জন্মেছিল জীবিত, তাই **Live birth**। Stillbirth দিলে তথ্য ভুল হবে |
| Born at | এখন −৫০ মিনিট | এখন −৪৫ মিনিট | যমজের দুজনের সময় আলাদা, এখানে ৫ মিনিট পরে |
| Gender | Female | Male | Baby-র নিজের record আর Birth Notification-এ যায় |
| Paediatrician | Masud Rana | Masud Rana | Baby-র doctor; Birth Notification-এ print হয় |
| Weight (g) | 1900 | 1400 | দুজনই কম ওজন; 1,400 খুবই কম |
| Length (cm) | 43 | 40 | Birth Notification-এ print হয় |
| Head (cm) | 31 | 29 | মাথার মাপ; বাড়া ঠিক আছে কি না পরে এর সাথে মেলানো হয় |
| Resuscitated | No | Yes | Baby 2 শ্বাস নিচ্ছিল না |
| Apgar at 1, 5 and 10 minutes | 6 / 7 / 8 | 2 / 3 / 3 | Baby 1 ধীরে ভালো হচ্ছে। Baby 2 তিনবারই খুব কম, অবস্থা খারাপ |
| Vitamin K given | এখন −৪০ মিনিট | খালি | Baby 2-এর জীবন বাঁচানোর চেষ্টা চলছিল, দেওয়া হয়নি |
| BCG given | খালি | খালি | ওজন কম, NICU যাচ্ছে; পরে একই form-এ লেখা যায় |
| OPV given | খালি | খালি | একই কারণে পরে |
| First breastfed | খালি | খালি | NICU-তে যাওয়ায় এখন সম্ভব না |
| Note | Early birth, needs NICU | খালি | NICU কেন লাগছে |
| Button | **Save baby** | **Save baby** | একজন করে save |

**দেখবেন:** দুজনই নিজের Patient ID পায়। Baby 2-ও পায়, কারণ সে জীবিত জন্মেছিল।

### 3.11 Baby 2-এর মৃত্যু

**Login:** `DOC018` · **Page:** **Maternity Patients** → মায়ের পাশে **Open** → **Babies** tab → Baby 2 → **Record death**

**কেন এখানে:** সে জীবিত জন্মে ৪০ মিনিট বেঁচে ছিল। তাই এটা জন্ম আর মৃত্যু দুটোই, stillbirth না। Baby-র নিজের ভর্তি নেই বলে জন্মের record-এই লেখা হয়।

**Save করার আগে ভুল করে দেখুন:**
- `ruma` দিয়ে খুলুন → **Record death** button নেই।
- Died at জন্মের আগে দিন → "The time of death cannot be before the birth."

| Field | লিখুন | কেন |
| --- | --- | --- |
| Died at | Baby 2-র Born at + ৪০ মিনিট | জন্মের পরে হতে হবে। Birth Notification-এ print হয় |
| Cause | Severe birth asphyxia, very low birth weight | খালি রাখলে save হয় না। Birth Notification-এ print হয় |
| Button | **Record death** | একবার লিখলে আর মোছা যায় না |

**দেখবেন:** Outcome **Live birth**-ই থাকে, সাথে মৃত্যুর সময়।

### 3.12 Baby 1-কে NICU-তে ভর্তি

**Login:** `receptionist` · **Page:** `/PAMS/PatientAdmissionRequest/Add`

**কেন এখানে:** NICU-তে baby-র নিজের bed, ওষুধ আর bill লাগে। মায়ের ভর্তিতে রাখলে দুজনের হিসাব মিশে যেত। আগে ধাপ 3.10 লাগে, কারণ Patient ID ছাড়া ভর্তি হয় না।

| Field | লিখুন | কেন |
| --- | --- | --- |
| Search by Patient ID, Name or Mobile | Baby 1-এর Patient ID। নাম আসে "Baby of রোকেয়া খাতুন" | Mobile দিয়ে খুঁজলে মা আর দুই baby একসাথে আসে, কারণ নম্বর এক; তাই ID দিন |
| Admission Source | Transfer from Another Unit | বাইরে থেকে আসেনি, এই হাসপাতালেরই অন্য জায়গা থেকে |
| Admission Date | আজ | আজই bed লাগবে |
| Ward | NICU / SCANU | কম ওজনের baby-র জায়গা |
| Bed | 201-A | NICU bed; দিনে 4,000 |
| Primary / Referring Doctor | Masud Rana | এখন baby-র doctor paediatrician, মায়ের doctor না |
| Priority | High | দেরি করা যাবে না |
| Probable Diagnosis | Preterm 34 weeks, low birth weight | Baby-র নিজের discharge summary-তে যায় |
| Advance Amount (bed বাছার পর) | মুছে 0 | Form নিজে 8,000 বসায় (২ দিনের ভাড়া)। রেখে দিলে receipt হয়ে যায়, শেষ bill মিলবে না |
| Button | **Admit & Reserve Bed** | ভর্তি আর bed একসাথে |

**দেখবেন:** মায়ের থেকে **আলাদা** admission number। NICU bed Occupied।

### 3.13 মাকে ICU-তে নেওয়া

**Login:** `ruma` · **Page:** `/PAMS/NurseStation` → রোকেয়া → **Shift Bed**

**কেন এখানে:** মা একই মানুষ, একই stay। তাই নতুন ভর্তি না, শুধু bed বদল। Bill একটাই থাকে।

| Field | লিখুন | কেন |
| --- | --- | --- |
| New bed (vacant beds only) | Intensive Care Unit → 401-B | ICU bed package-এর বাইরে, দিনে 5,000 আলাদা যোগ হয় |
| Button | **Shift Patient** | আগের bed cleaning-এ যায়, ভাড়া নতুন bed-এর হয় |

**দেখবেন:** মা 401-B-তে। 201-D cleaning-এ।

### 3.14 দুজনের vitals

**Login:** `mahmuda` (মা), `poly` (Baby 1) · **Page:** `/PAMS/AdmissionVitals`

**কেন এখানে:** যে nurse যাঁর কাছে, তিনি তাঁরটাই লেখেন।

| Field | মা (`mahmuda`) | Baby 1 (`poly`) | কেন |
| --- | --- | --- | --- |
| BP Systolic / Diastolic | 145 / 92 | খালি | মায়ের BP এখনো বেশি। নবজাতকের BP এখানে নেওয়া হয়নি |
| Pulse (bpm) | 98 | 148 | বড়দের 98 একটু বেশি; নবজাতকের 148 স্বাভাবিক |
| RR (br/min) | 20 | 48 | বড়দের 20; নবজাতকের 48 স্বাভাবিক |
| Temp °F | 98.8 | 97.9 | Baby-র একটু কম, গরম রাখা দরকার |
| SpO₂ % | 96 | 94 | Baby oxygen পাচ্ছে, 94 ঠিক আছে |
| Notes | PPH, observation | On oxygen | কেন এই ward-এ আছেন |

**দেখবেন:** মায়ের সংখ্যা মায়ের chart-এ, baby-র সংখ্যা baby-র chart-এ।

### 3.15 মাকে Maternity-তে ফেরানো

**Login:** `mahmuda` · **Page:** `/PAMS/NurseStation` → রোকেয়া → **Shift Bed**

| Field | লিখুন | কেন |
| --- | --- | --- |
| New bed (vacant beds only) | Maternity Inpatient → 202-C | 201-D এখনো cleaning-এ থাকতে পারে, তাই অন্য bed |
| Button | **Shift Patient** | এখন থেকে ভাড়া আবার package-এর ভেতরে |

**দেখবেন:** 401-B cleaning-এ।

### 3.16 ছুটির সিদ্ধান্ত (Baby)

**Login:** `DOC018` · **Page:** `/PAMS/DoctorRound` → Baby 1 → **Write Discharge Rx**

| Field | লিখুন | কেন |
| --- | --- | --- |
| Discharge type | Regular discharge | সুস্থ হয়ে স্বাভাবিক ছুটি |
| Condition at discharge | Improved | Discharge summary-তে print হয় |
| Final diagnosis | Preterm 34 weeks, low birth weight 1900 g | খালি রাখলে save হয় না। এটাই রোগীর কাগজের মূল কথা |
| Hospital course | NICU care with oxygen. Feeding well, breathing without support. | খালি রাখলে save হয় না। ভর্তির সময় কী হয়েছে, এক লাইনে |
| Take-home medicines | খালি | এই test-এ লাগে না |
| Advice | Keep warm. Breast milk every 2 hours. Weight check in 3 days. | বাড়ি গিয়ে কী করবেন |
| Follow-up date | আজ +৩ দিন | পরের visit কবে |
| Button | **Save discharge summary** | Print করার মতো summary তৈরি হয় |

Save করে Doctor Round-এ ফিরে সবুজ **Discharge** চাপুন। Form শুধু কাগজ বানায়; ছুটির আসল সিদ্ধান্ত এই button।

**দেখবেন:** "Discharge decided" দেখায়। Bed এখনো Occupied।

### 3.17 Bill বন্ধ (Baby)

**Login:** `nurseadmin` · **Page:** `/PAMS/FinalBillClearance` → Baby 1

**Finalize the bill** চাপুন।

**দেখবেন:** সব line lock হয়, আর কিছু যোগ করা যায় না।

### 3.18 টাকা নেওয়া (Baby)

**Login:** `cashier` · **Page:** `/PAMS/AdmissionInvoice` → Baby 1

| Field | লিখুন | কেন |
| --- | --- | --- |
| Payment Method | **Cash** tick | টাকার ঘর এর পরে আসে |
| টাকার ঘর | 4,000 | কোনো advance নেওয়া হয়নি, তাই পুরো 4,000 |
| Button | **Settle** | পুরো টাকা মিটলে তবেই রোগী যেতে পারেন |

**দেখবেন:** মোট **4,000**, Due / Balance 0।

### 3.19 রোগী বিদায় (Baby)

**Login:** `poly` · **Page:** `/PAMS/NurseStation` → Baby 1

**Finalize Discharge** চাপুন।

**দেখবেন:** Bed cleaning-এ যায়।

### 3.20 ছুটির সিদ্ধান্ত (মা)

**Login:** `DOC017` · **Page:** `/PAMS/DoctorRound` → রোকেয়া → **Write Discharge Rx**

| Field | লিখুন | কেন |
| --- | --- | --- |
| Discharge type | Regular discharge | সুস্থ হয়ে স্বাভাবিক ছুটি |
| Condition at discharge | Improved | Discharge summary-তে print হয় |
| Final diagnosis | Twin delivery at 34 weeks, PPH, high BP | খালি রাখলে save হয় না। এটাই রোগীর কাগজের মূল কথা |
| Hospital course | Normal delivery of twins, blood loss 900 ml, ICU care. BP controlled. Second twin died. | খালি রাখলে save হয় না। ভর্তির সময় কী হয়েছে, এক লাইনে |
| Take-home medicines | খালি | এই test-এ লাগে না |
| Advice | Check BP every day. Iron tablets. Come back if headache or bleeding. | বাড়ি গিয়ে কী করবেন |
| Follow-up date | আজ +৭ দিন | পরের visit কবে |
| Button | **Save discharge summary** | Print করার মতো summary তৈরি হয় |

Save করে Doctor Round-এ ফিরে সবুজ **Discharge** চাপুন। Form শুধু কাগজ বানায়; ছুটির আসল সিদ্ধান্ত এই button।

**দেখবেন:** "Discharge decided" দেখায়। Bed এখনো Occupied।

### 3.21 Bill বন্ধ (মা)

**Login:** `nurseadmin` · **Page:** `/PAMS/FinalBillClearance` → রোকেয়া

**Finalize the bill** চাপুন।

**দেখবেন:** সব line lock হয়, আর কিছু যোগ করা যায় না। Package page-এ লেখা আসে "No Package Overrun policy: the extra is billed as it is."

### 3.22 টাকা নেওয়া (মা)

**Login:** `cashier` · **Page:** `/PAMS/AdmissionInvoice` → রোকেয়া

| Field | লিখুন | কেন |
| --- | --- | --- |
| Payment Method | **Cash** tick | টাকার ঘর এর পরে আসে |
| টাকার ঘর | 18,000 | 23,000 − advance 5,000 = 18,000। এর মধ্যে package-এর বাইরের 5,000: ICU bed |
| Button | **Settle** | পুরো টাকা মিটলে তবেই রোগী যেতে পারেন |

**দেখবেন:** মোট **23,000**, Due / Balance 0।

### 3.23 রোগী বিদায় (মা)

**Login:** `ruma` · **Page:** `/PAMS/NurseStation` → রোকেয়া

**Finalize Discharge** চাপুন।

**দেখবেন:** Bed cleaning-এ যায়। মা **Discharged** tab-এ চলে যান।

### 3.24 দুই baby-র Birth Notification

**Login:** `ruma` · **Page:** **Maternity Patients** → **Discharged** tab → রোকেয়া → **Babies**

দুজনের জন্যই **Issue Birth Notification** → **Print Birth Notification**।

**দেখবেন:** দুটো আলাদা নম্বর, Birth order 1 আর 2। Baby 2-এর কাগজে মৃত্যুর সময়ও আছে।

**দুই baby-কে এক করা যায় না:** `manager` দিয়ে `/ACARE/PatientMerge`-এ দুই baby-কে merge করতে গেলে "these are two babies" আসে। `receptionist` এই page খুলতে পারে না।

---

## Scenario 4: Stillbirth (মৃত জন্ম)

**গল্প:** শিউলি রানী, 34 বছর, ৩৬ সপ্তাহ। এক দিন ধরে baby নড়ছে না। Package ছাড়া জরুরি ভর্তি, baby মৃত জন্মায়।

**এটা করলে বুঝবেন:** মৃত জন্ম হলে app কী কী বন্ধ রাখে, আর package ছাড়া bill কেমন হয়।

**শেষে মিলবে:** bill **17,000** = delivery 15,000 + bed ১ দিন 2,000। Baby-র Patient ID নেই, Birth Notification নেই।

### 4.1 Registration

**Login:** `receptionist` · **Page:** `/ACARE/Registration/Add`

| Field | লিখুন | কেন |
| --- | --- | --- |
| First Name | শিউলি রানী | Birth Notification-এ মায়ের নাম হয়ে print হয়; baby-র নামও হয় "Baby of …" |
| Gender | Female | **Start a record** তালিকায় শুধু মহিলা আসে; Male দিলে maternity record save হয় না |
| Age (Y / M / D), প্রথম ঘর `Yr` | 34 | Birth Notification-এ Mother's age হিসেবে print হয়। খালি রাখবেন না: DOB ঘরে আগে থেকে আজকের তারিখ থাকে, তাই বয়স 0 হয়ে save হয় |
| Mobile (আগে থেকে থাকা `+880`-এর পরে) | 1710000104 | Birth Notification-এ print হয়, আর baby-র নিজের record-এও এই নম্বরই বসে। শুরুর 0 বাদ দিন: ঘরে 14 অক্ষরের বেশি ধরে না, 0 দিলে শেষ digit কাটা পড়ে |
| Emergency contact: নাম | তপন রায় | জরুরি হলে কাকে ফোন দেবে। এখান থেকে বাবার নাম Labour tab-এ যায় **না**, ওখানে আলাদা লিখতে হয় |
| Emergency contact: Relationship | Husband | কে ফোন ধরবেন, সেটা বোঝার জন্য |

**দেখবেন:** Patient ID তৈরি হয়। লিখে রাখুন, পরের সব ধাপে লাগবে।

### 4.2 ভর্তি আর bed

**Login:** `receptionist` · **Page:** `/PAMS/PatientAdmissionRequest/Add` (package নেই, তাই সরাসরি)

| Field | লিখুন | কেন |
| --- | --- | --- |
| Admission Source | Maternity Admission | রোগী কোথা থেকে এলেন, সেই হিসাব থাকে। খালি রাখলে save হয় না |
| Admission Date | আজ | আজ = এখনই ভর্তি আর bed। পরের তারিখ = শুধু planned, bed ধরা থাকে না |
| Ward | Maternity Inpatient | Maternity ward-এ থাকলে মা নিজে থেকেই **Start a record** তালিকায় আসেন; C-section-এর খবরও এই ward-এর nurse পান |
| Bed (খালি না থাকলে অন্যটা) | 202-A | Bed Occupied হয়, ভাড়া এই bed ধরে হিসাব হয় |
| Primary / Referring Doctor | Sharmin Sultana | Baby save হওয়ার পর sign বাকি থাকলে এই doctor-ই bell-এ খবর পান |
| Priority | High | Baby নড়ছে না, দেরি করা যাবে না |
| Probable Diagnosis | 36 weeks, baby not moving | Discharge summary-তে Provisional diagnosis হয়ে print হয় |
| Probable Length Of Stay | 2 Days | কত দিন bed লাগতে পারে তার ধারণা। Bill এটা দিয়ে হয় না, আসল দিন দিয়ে হয় |
| Advance Amount (bed বাছার পর) | মুছে 0 | Bed বাছলেই form ২ দিনের ভাড়া বসায়। জরুরি ভর্তি, টাকা এখন নেওয়া হচ্ছে না, তাই 0 |
| Button | **Admit & Reserve Bed** | ভর্তি আর bed একসাথে হয় |

**দেখবেন:** Admission number, আর bed **Occupied**।

### 4.3 Labour: গর্ভ আর ব্যথার শুরু

**Login:** `ruma` · **Page:** **Maternity Patients** → **Start a record** → মায়ের পাশে **Start record**

| Field | লিখুন | কেন |
| --- | --- | --- |
| Last menstrual period | 21 Apr 2026 | আজ ৩৬ সপ্তাহ |
| Expected delivery date | খালি (নিজে 26 Jan 2027 বসে) | App নিজে LMP + 280 দিন হিসাব করে; ultrasound-এর তারিখ আলাদা হলে তবেই হাতে লিখবেন |
| Gravida | 3 | এবারসহ ৩ বার গর্ভ |
| Para | 2 | আগে ২টা জন্ম |
| Labour started | এখন −৫ ঘণ্টা | ব্যথা উঠেছে, স্বাভাবিক প্রসব হবে |
| Membrane ruptured | এখন −২ ঘণ্টা | ২ ঘণ্টা আগে পানি ভেঙেছে |
| Risk note | Baby not moving for 1 day | ভর্তির মূল কারণ; সবাই যেন আগে থেকে জানেন |
| Father's name | তপন রায় | শুধু Birth Notification-এ print-এর জন্য। Issue হয়ে গেলে আর বদলানো যায় না, তাই আগেই লিখুন |
| Button | **Start record** | চাপলে record তৈরি হয়, বাকি tab চালু হয় |

**দেখবেন:** লাল box-এ "Baby not moving for 1 day"।

### 4.4 Labour: দুটো reading

**Login:** `ruma` · **Page:** একই page, **Labour readings**

| Field | Reading 1 | Reading 2 | কেন |
| --- | --- | --- | --- |
| Time | এখন −৩ ঘণ্টা | এখন −৩০ মিনিট | মায়ের জন্য মাপ চলতেই থাকে |
| Baby's heart rate | খালি | খালি | পাওয়া যায়নি, তাই **খালি**। 0 লিখবেন না: 40-এর নিচে নেয় না, আর মাপা হয়নি আর শূন্য এক জিনিস না |
| Cervix (cm) | 5 | 10 | 5 থেকে 10, প্রসব এগিয়েছে |
| Head descent (fifths) | 3 | 0 | মাথা নেমেছে |
| Liquor | Membranes intact | Meconium stained | Meconium মানে baby কষ্টে ছিল; লাল দেখায় |
| Contractions in 10 minutes | 3 | 4 | স্বাভাবিক ব্যথা |
| Contraction length (seconds) | 35 | 45 | স্বাভাবিক |
| Mother's BP | 124 / 80 | 126 / 82 | মা ভালো আছেন |
| Mother's pulse | 88 | 92 | স্বাভাবিক |
| Mother's temp °F | 98.6 | 98.8 | জ্বর নেই |
| Note | FHS not found | FHS not found | FHS not found = heart rate খুঁজে পাওয়া যায়নি। ঘর খালি থাকার কারণ এখানে লেখা রইল |

**দেখবেন:** Heart rate-এর ঘর খালিই থাকে। Meconium লাল।

### 4.5 Babies: মৃত জন্ম

**Login:** `ruma` · **Page:** **Maternity Patients** → মায়ের পাশে **Open** → **Babies** tab (doctor এখনো sign করেননি)

**কেন এখানে:** মৃত হলেও জন্মের record লাগে, মায়ের ইতিহাসে থাকে। Sign-এর আগে লিখছি, যাতে doctor খবর পান কি না দেখা যায়।

| Field | লিখুন | কেন |
| --- | --- | --- |
| Birth order | 1 | একজনই |
| Outcome | **Stillbirth** | গর্ভেই মারা গেছে। এতে Patient ID, টিকা আর Birth Notification বন্ধ হয় |
| Born at | এখন −১৫ মিনিট | Stillbirth Record-এ print হয় |
| Gender | Female | Stillbirth Record-এ print হয় |
| Paediatrician | খালি | চিকিৎসার দরকার হয়নি |
| Weight (g) | 2200 | Stillbirth Record-এ print হয়; খালি রাখলে "Still missing" দেখায় |
| Length (cm) | 45 | Stillbirth Record-এ print হয় |
| Head (cm) | 32 | মাপ থাকলে কারণ খুঁজতে কাজে লাগে |
| Resuscitated | No | প্রাণের লক্ষণ ছিল না, তাই চেষ্টা হয়নি |
| Note | No sign of life at birth | কেন Stillbirth বলা হলো, তার প্রমাণ |
| Button | **Save baby** | জন্মের record হয়, রোগী হয় না |

**দেখবেন:** Patient ID **হয় না**। Stillbirth বাছলেই Apgar, টিকা আর breastfed-এর ঘর চলে যায়। `DOC017`-এর bell-এ "Delivery waiting for your signature"।

### 4.6 Delivery: bell থেকে sign

**Login:** `DOC017` · **Page:** Bell → **Delivery waiting for your signature**

| Field | লিখুন | কেন |
| --- | --- | --- |
| Delivery type | Normal | স্বাভাবিক পথে প্রসব |
| Delivery service | Normal Delivery Package, 15,000 | Baby মৃত হলেও প্রসবের কাজ হয়েছে, তাই fee লাগে। Package নেই বলে পুরোটা bill-এ যায় |
| Blood loss (ml) | 300 | স্বাভাবিক |
| Perineal tear | First degree | সামান্য |
| Complication | খালি | মায়ের কোনো সমস্যা হয়নি; stillbirth Babies tab-এ লেখা |
| Button | **Sign** | Record বন্ধ হয়, fee বসে |

**দেখবেন:** সরাসরি Delivery tab খোলে। Fee 15,000 একবার।

### 4.7 Stillbirth Record

**Login:** `ruma` · **Page:** **Maternity Patients** → মায়ের পাশে **Open** → **Babies** tab

**কেন এখানে:** জীবিত জন্ম না হলে birth notification দেওয়া যায় না, তাই কাগজটাও আলাদা।

**Stillbirth Record** চেপে print দেখুন।

**দেখবেন:** **Issue Birth Notification** button নেই। Patient search-এ "Baby of শিউলি" খুঁজলে কিছু আসে না।

### 4.8 ছুটির সিদ্ধান্ত

**Login:** `DOC017` · **Page:** `/PAMS/DoctorRound` → শিউলি → **Write Discharge Rx**

| Field | লিখুন | কেন |
| --- | --- | --- |
| Discharge type | Regular discharge | সুস্থ হয়ে স্বাভাবিক ছুটি |
| Condition at discharge | Stable | Discharge summary-তে print হয় |
| Final diagnosis | Stillbirth at 36 weeks | খালি রাখলে save হয় না। এটাই রোগীর কাগজের মূল কথা |
| Hospital course | Admitted with no fetal movement. Normal delivery of a stillborn girl. Mother stable. | খালি রাখলে save হয় না। ভর্তির সময় কী হয়েছে, এক লাইনে |
| Take-home medicines | খালি | এই test-এ লাগে না |
| Advice | Rest and family support. Come back if fever or bleeding. | বাড়ি গিয়ে কী করবেন |
| Follow-up date | আজ +১৪ দিন | পরের visit কবে |
| Button | **Save discharge summary** | Print করার মতো summary তৈরি হয় |

Save করে Doctor Round-এ ফিরে সবুজ **Discharge** চাপুন। Form শুধু কাগজ বানায়; ছুটির আসল সিদ্ধান্ত এই button।

**দেখবেন:** "Discharge decided" দেখায়। Bed এখনো Occupied।

### 4.9 Bill বন্ধ

**Login:** `nurseadmin` · **Page:** `/PAMS/FinalBillClearance` → শিউলি

**Finalize the bill** চাপুন।

**দেখবেন:** সব line lock হয়, আর কিছু যোগ করা যায় না।

### 4.10 টাকা নেওয়া

**Login:** `cashier` · **Page:** `/PAMS/AdmissionInvoice` → শিউলি

| Field | লিখুন | কেন |
| --- | --- | --- |
| Payment Method | **Cash** tick | টাকার ঘর এর পরে আসে |
| টাকার ঘর | 17,000 | কোনো advance নেওয়া হয়নি, তাই পুরো 17,000 |
| Button | **Settle** | পুরো টাকা মিটলে তবেই রোগী যেতে পারেন |

**দেখবেন:** মোট **17,000**, Due / Balance 0।

### 4.11 রোগী বিদায়

**Login:** `ruma` · **Page:** `/PAMS/NurseStation` → শিউলি

**Finalize Discharge** চাপুন।

**দেখবেন:** Bed cleaning-এ যায়। মা **Discharged** tab-এ চলে যান।

দুপুর ১২টা পার হয়ে গেলে bed ২ দিন ধরে, তখন মোট 19,000। Package নেই, তাই যা খরচ হয় তাই bill।

---

## Scenario 5: Normal শুরু, পরে emergency C-section

**গল্প:** তানিয়া ইসলাম, 24 বছর, ৪০ সপ্তাহ, প্রথম baby। Normal ধরে শুরু হয়, কিন্তু ৬ ঘণ্টায় প্রসব এগোয় না আর baby-র heart rate পড়তে থাকে। এখনই C-section।

**এটা করলে বুঝবেন:** Labour reading থেকে সিদ্ধান্ত কীভাবে আসে, emergency-তে কোন ধাপ বাদ যায়, আর package কীভাবে বদলায়।

**শেষে মিলবে:** bill **42,500** = C-section package 42,000 + recovery 500। আগের 18,000 আর নেই।

### 5.1 Registration

**Login:** `receptionist` · **Page:** `/ACARE/Registration/Add`

| Field | লিখুন | কেন |
| --- | --- | --- |
| First Name | তানিয়া ইসলাম | Birth Notification-এ মায়ের নাম হয়ে print হয়; baby-র নামও হয় "Baby of …" |
| Gender | Female | **Start a record** তালিকায় শুধু মহিলা আসে; Male দিলে maternity record save হয় না |
| Age (Y / M / D), প্রথম ঘর `Yr` | 24 | Birth Notification-এ Mother's age হিসেবে print হয়। খালি রাখবেন না: DOB ঘরে আগে থেকে আজকের তারিখ থাকে, তাই বয়স 0 হয়ে save হয় |
| Mobile (আগে থেকে থাকা `+880`-এর পরে) | 1710000105 | Birth Notification-এ print হয়, আর baby-র নিজের record-এও এই নম্বরই বসে। শুরুর 0 বাদ দিন: ঘরে 14 অক্ষরের বেশি ধরে না, 0 দিলে শেষ digit কাটা পড়ে |
| Emergency contact: নাম | সোহেল রানা | জরুরি হলে কাকে ফোন দেবে। এখান থেকে বাবার নাম Labour tab-এ যায় **না**, ওখানে আলাদা লিখতে হয় |
| Emergency contact: Relationship | Husband | কে ফোন ধরবেন, সেটা বোঝার জন্য |

**দেখবেন:** Patient ID তৈরি হয়। লিখে রাখুন, পরের সব ধাপে লাগবে।

### 5.2 ANC appointment আর fee

**Login:** `receptionist` · **Page:** `/ACARE/DoctorAppointment/Add`

| Field | লিখুন | কেন |
| --- | --- | --- |
| Patient ID | Registration-এ পাওয়া Patient ID | নতুন রোগী বানানো ঠেকাতে; একই মায়ের সব visit এক record-এ থাকে |
| Doctor | Sharmin Sultana | তিনি obstetrician। পরে ভর্তি, package আর delivery-ও তিনিই দেখেন |
| Services | Gynecology & Obstetrics Consultation | Fee 1,000 এই service থেকে আসে |
| Appointment Date | আজ। Sharmin-এর chamber সোম থেকে শুক্র, 17:00–21:00 | Chamber-এর বাইরের দিন বা সময়ে slot থাকে না |
| Payment required box | **Pay now** → **Cash** tick → পুরো 1,000 | টাকা পুরো দিলে appointment **Confirmed** হয়, তখন doctor-এর তালিকায় আসে |

**দেখবেন:** Appointment **Confirmed**।

### 5.3 ANC vitals

**Login:** `ruma` · **Page:** `/PCARE/Consultation` → মায়ের vitals entry

| Field | লিখুন | কেন |
| --- | --- | --- |
| Systolic BP | 115 | স্বাভাবিক |
| Diastolic BP | 75 | স্বাভাবিক |
| Pulse | 84 | স্বাভাবিক |
| Temperature | 98.4 | জ্বর নেই, মানে infection নেই |
| SpO2 | 99 | স্বাভাবিক শ্বাস |
| Weight | 65 | গর্ভে ওজন ঠিকমতো বাড়ছে কি না দেখতে প্রতি visit-এ লাগে |
| Height | 158 | Weight-এর সাথে মিলিয়ে শরীরের গড়ন বোঝা যায় |

**দেখবেন:** Weight আর Height লিখলে Height-এর পাশে **BMI 26.0** নিজে আসে। Save-এর পর doctor রোগী খুললে সব সংখ্যা আর BMI দেখেন।

### 5.4 ANC prescription

**Login:** `DOC017` · **Page:** `/PCARE/Consultation/DoctorConsultation` → মাকে খুলুন

| Field | লিখুন | কেন |
| --- | --- | --- |
| History of Present Illness | 40 weeks, first baby. Fundal height 37 cm. Baby heart rate 142. | সব স্বাভাবিক, তাই Normal delivery-র পরিকল্পনা |
| Investigation (নাম লিখে খুঁজুন) | Hemoglobin Percentage | রক্তশূন্যতা আছে কি না, delivery-তে রক্ত যায় |
| Doctor's Advice | Come at once if pain or water breaks. | Prescription-এ print হয়; কখন হাসপাতালে আসতে হবে রোগী সেটা জানেন |

**দেখবেন:** Prescription print হয়।

### 5.5 Package বানানো

**Login:** `DOC017` · **Page:** `/PAMS/PatientCostEstimation/Package`

| Field | লিখুন | কেন |
| --- | --- | --- |
| Patient | Patient ID দিয়ে খুঁজে **Continue** | Package একজন রোগীর নামে হয়, ভর্তি না হলেও চলে |
| Load a template | **Normal Delivery Care Package** বেছে **Load** | Template-এ কোন service কতবার আর দাম কত, সব ঠিক করা। হাতে লিখলে ভুল হয় |
| Admission Date | আজ | এই তারিখে planned admission তৈরি হয়। আজ দিলে আজই ভর্তি নেওয়া যায় |
| Bed — ward, Add bed | **যোগ করবেন না** | Fixed দামে সাধারণ ward-এর যেকোনো bed, যত দিনই হোক, ভেতরে ধরা |
| Pricing | **Fixed package** | Fixed = এক দাম। Line = প্রতিটা line যোগ করে দাম, তাই bed বা দিন বদলালে দামও বদলায় |
| Package price | Load-এর পর 18,000 আসে, বদলাবেন না | এটাই শেষে bill-এ মেলাতে হবে |
| Not included | Medicine, ICU / NICU stay | রোগীর কাগজে print হয়, যাতে পরে ICU বা medicine-এর টাকা নিয়ে ঝগড়া না হয় |
| Button | **Save & Submit** | শুধু **Save Draft** করলে draft থেকে যায়, ভর্তির সময় চালু হয় না |

**দেখবেন:** Status সাথে সাথে **Approved**, দাম 18,000। একটা planned admission নিজে থেকেই তৈরি হয়। Doctor আর edit করতে পারেন না। ভুল হলে `counsellor` **Cancel package** করবেন, তারপর নতুন বানাতে হবে।

### 5.6 ভর্তি আর bed

**Login:** `receptionist` · **Page:** `/PAMS/PlannedAdmissions` → তানিয়ার সবুজ ✓ (Accept)

| Field | লিখুন | কেন |
| --- | --- | --- |
| Admission Source | Maternity Admission | রোগী কোথা থেকে এলেন, সেই হিসাব থাকে। খালি রাখলে save হয় না |
| Admission Date | আজ | আজ = এখনই ভর্তি আর bed। পরের তারিখ = শুধু planned, bed ধরা থাকে না |
| Ward | Maternity Inpatient | Maternity ward-এ থাকলে মা নিজে থেকেই **Start a record** তালিকায় আসেন; C-section-এর খবরও এই ward-এর nurse পান |
| Bed (খালি না থাকলে অন্যটা) | 202-B | Bed Occupied হয়, ভাড়া এই bed ধরে হিসাব হয় |
| Primary / Referring Doctor | Sharmin Sultana | Baby save হওয়ার পর sign বাকি থাকলে এই doctor-ই bell-এ খবর পান |
| Priority | High | পুরো সময় হয়ে গেছে, প্রথম baby |
| Probable Diagnosis | 40 weeks, first baby | Discharge summary-তে Provisional diagnosis হয়ে print হয় |
| Probable Length Of Stay | 4 Days | কত দিন bed লাগতে পারে তার ধারণা। Bill এটা দিয়ে হয় না, আসল দিন দিয়ে হয় |
| Advance Amount (bed বাছার পর) | 5000 | Bed বাছলেই form package-এর পুরো দাম বসায়, সেটা মুছে 5,000 লিখুন। টাকা থাকলে তবেই package চালু হয়, আর শেষে bill থেকে বাদ যায় |
| Advance Method | Cash | Receipt-এ আর হিসাবের খাতায় cash হিসেবে বসে |
| Button | **Admit & Reserve Bed** | ভর্তি আর bed একসাথে হয় |

**দেখবেন:** Admission number, আর bed **Occupied**। 5,000 টাকার money receipt হয় (`/PAMS/AdvancePayment`-এ দেখা যায়), আর package নিজে থেকেই **Active** (`/PAMS/PatientCostEstimation`)।

### 5.7 Labour: গর্ভ আর ব্যথার শুরু

**Login:** `ruma` · **Page:** **Maternity Patients** → **Start a record** → মায়ের পাশে **Start record**

| Field | লিখুন | কেন |
| --- | --- | --- |
| Last menstrual period | 24 Mar 2026 | আজ ৪০ সপ্তাহ, পুরো সময় |
| Expected delivery date | খালি (নিজে 29 Dec 2026 বসে) | App নিজে LMP + 280 দিন হিসাব করে; ultrasound-এর তারিখ আলাদা হলে তবেই হাতে লিখবেন |
| Gravida | 1 | প্রথম গর্ভ |
| Para | 0 | আগে জন্ম নেই |
| Labour started | এখন −১০ ঘণ্টা | ১০ ঘণ্টা ধরে ব্যথা, লম্বা সময় |
| Membrane ruptured | এখন −৭ ঘণ্টা | ৭ ঘণ্টা আগে পানি ভেঙেছে |
| Risk note | খালি | শুরুতে ঝুঁকি ছিল না; সমস্যা পরে হয়েছে |
| Father's name | সোহেল রানা | শুধু Birth Notification-এ print-এর জন্য। Issue হয়ে গেলে আর বদলানো যায় না, তাই আগেই লিখুন |
| Button | **Start record** | চাপলে record তৈরি হয়, বাকি tab চালু হয় |

**দেখবেন:** 40 weeks, status **In labour**।

### 5.8 Labour: তিনটা reading

**Login:** `ruma` · **Page:** একই page, **Labour readings**

**কেন এখানে:** এই তিনটা মাপই বলে দেয় C-section কেন লাগবে: জরায়ু খুলছে না, আর baby কষ্টে।

| Field | Reading 1 | Reading 2 | Reading 3 | কেন |
| --- | --- | --- | --- | --- |
| Time | এখন −৭ ঘণ্টা | এখন −৪ ঘণ্টা | এখন −১ ঘণ্টা | ৬ ঘণ্টার ব্যবধান, এর মধ্যে উন্নতি নেই |
| Baby's heart rate | 140 | 128 | 95 | 140, 128, 95। 110-এর নিচে, তাই **লাল**: baby কষ্টে আছে |
| Cervix (cm) | 5 | 5 | 5 | তিনবারই 5, একদম এগোয়নি |
| Head descent (fifths) | 4 | 4 | 4 | তিনবারই 4, মাথা নামেনি |
| Liquor | Clear | Clear | Meconium stained | Meconium, লাল দেখায়: baby কষ্টে থাকার দ্বিতীয় প্রমাণ |
| Contractions in 10 minutes | 3 | 4 | 4 | ব্যথা ভালোই হচ্ছে, তবু এগোয় না |
| Contraction length (seconds) | 35 | 45 | 50 | ব্যথার জোর আছে, সমস্যা অন্য জায়গায় |
| Mother's BP | 118 / 76 | 120 / 78 | 122 / 80 | মা ভালো আছেন |
| Mother's pulse | 86 | 90 | 94 | ক্লান্তিতে একটু বাড়ছে |
| Mother's temp °F | 98.6 | 98.6 | 98.8 | জ্বর নেই |
| Note | খালি | খালি | No progress for 6 hours | Doctor এই লাইন পড়েই সিদ্ধান্ত নেন |

**দেখবেন:** তৃতীয় row-তে 95 আর Meconium **লাল**।

### 5.9 Emergency C-section চাওয়া

**Login:** `DOC017` · **Page:** **Maternity Patients** → মায়ের পাশে **Open** → লাল **C-section needed** button

**কেন এখানে:** Baby কষ্টে, accept-এর অপেক্ষা করার সময় নেই। App নিজে package বদলায় না, কারণ দাম 18,000 থেকে 42,000 হবে; সেটা মানুষের সিদ্ধান্ত।

| Field | লিখুন | কেন |
| --- | --- | --- |
| How soon | Emergency: now | কারো accept লাগে না, OT তালিকায় সবার উপরে যায় |
| Surgeon | আগে থেকেই Sharmin Sultana | যিনি operation করবেন |
| Button | **Send to OT** | OT, anesthetist আর nurse সাথে সাথে জানেন |

**দেখবেন:** হলুদ warning: চালু package-এ এই delivery নেই। Button আর থাকে না, তাই দুটো request হয় না।

### 5.10 Theatre দেওয়া

**Login:** `otcoordinator` · **Page:** Bell → **Emergency operation: give a theatre now** → **Awaiting Theatre Assignment**

| Field | লিখুন | কেন |
| --- | --- | --- |
| Theatre | OT-1 (ব্যস্ত হলে OT-2) | ব্যস্ত theatre দিলে আটকায় |
| শুরু, শেষ | যা বসানো আছে তাই | এখন থেকে ৯০ মিনিট, নিজে বসে |
| Button | **Assign** | Case schedule board-এ আসে |

**দেখবেন:** তানিয়া সবার উপরে, লাল **Emergency**।

### 5.11 Checklist, clearance, operation

**Login:** `ruma`, `anesthetist`, `ruma` · **Page:** Scenario 2-এর ধাপ 2.7, 2.8 আর 2.9 একইভাবে

| কে | কাজ | দিন | কেন |
| --- | --- | --- | --- |
| `ruma` | Pre-op checklist | ১৮টা tick | Emergency হলেও নিরাপত্তার ধাপ বাদ যায় না |
| `anesthetist` | ASA Class, Mallampati, Technique | ASA II, II, Spinal (SA) | মা নিজে সুস্থ, সমস্যা baby-র |
| `anesthetist` | Allergies, Current Medications | NKDA, Iron | Scenario 2-এর মতো |
| `anesthetist` | Risk Note | Fetal distress | তাড়া কেন, সেটা সবাই জানবেন |
| `anesthetist` | Valid Until, Cleared, Button | আগামীকাল, tick, **Save Clearance** | Tick না দিলে ✓ আসে না |
| `ruma` | WHO Checklist | Sign In, Time Out → **Start Surgery** → Sign Out → **Complete Surgery** | OT 35,000 bill করে |

**দেখবেন:** Record-এ সব ধাপ ✓।

### 5.12 Delivery: মিলিয়ে sign

**Login:** `DOC017` · **Page:** **Maternity Patients** → মায়ের পাশে **Open** → **Delivery** tab

| Field | লিখুন | কেন |
| --- | --- | --- |
| Delivery type | C-Section | Normal ধরে শুরু হলেও শেষে C-section, তাই এটাই সত্য |
| Operation | Caesarean Section (C-Section), তারিখ সময়, completed | Request থেকেই জোড়া |
| Complication | Fetal distress, slow labour | কেন C-section লাগল, EMR-এ থেকে যায় |
| Button | **Sign** | Record বন্ধ হয় |

**দেখবেন:** C-Section আর operation আগে থেকেই বসানো। নতুন fee বসে না।

### 5.13 Normal package বাতিল

**Login:** `counsellor` · **Page:** `/PAMS/PatientCostEstimation` → তানিয়ার package

**কেন এখানে:** এক ভর্তিতে একসাথে দুটো package চলে না, তাই নতুনটার আগে এটা।

**Save করার আগে ভুল করে দেখুন:**
- এটা না করে নতুন package submit করুন → "This admission already has a package in progress."
- `DOC017`-এ **Activate** আর **Cancel package** নেই। `cashier`-এ Edit আর **Submit** নেই।

**Cancel package** চাপুন।

**দেখবেন:** 18,000 bill থেকে উঠে যায়।

### 5.14 C-section package বানানো

**Login:** `DOC017` · **Page:** `/PAMS/PatientCostEstimation/Package`

| Field | লিখুন | কেন |
| --- | --- | --- |
| Patient | Patient ID দিয়ে খুঁজে **Continue** | Package একজন রোগীর নামে হয়, ভর্তি না হলেও চলে |
| Load a template | **Caesarean Delivery Care Package** বেছে **Load** | Template-এ কোন service কতবার আর দাম কত, সব ঠিক করা। হাতে লিখলে ভুল হয় |
| Bed — ward, Add bed | **যোগ করবেন না** | Fixed দামে সাধারণ ward-এর যেকোনো bed, যত দিনই হোক, ভেতরে ধরা |
| Pricing | **Fixed package** | Fixed = এক দাম। Line = প্রতিটা line যোগ করে দাম, তাই bed বা দিন বদলালে দামও বদলায় |
| Package price | Load-এর পর 42,000 আসে, বদলাবেন না | এটাই শেষে bill-এ মেলাতে হবে |
| Not included | Medicine, ICU / NICU stay | রোগীর কাগজে print হয়, যাতে পরে ICU বা medicine-এর টাকা নিয়ে ঝগড়া না হয় |
| Button | **Save & Submit** | শুধু **Save Draft** করলে draft থেকে যায়, চালু করা যায় না |

**দেখবেন:** Status সাথে সাথে **Approved**, দাম 42,000। এই ভর্তির সাথে সরাসরি জুড়ে যায়, তাই Admission Date-এর ঘর নেই। Doctor আর edit করতে পারেন না। ভুল হলে `counsellor` **Cancel package** করবেন, তারপর নতুন বানাতে হবে।

### 5.15 নতুন package চালু

**Login:** `cashier` · **Page:** `/PAMS/PatientCostEstimation` → C-section package

**কেন এখানে:** আগের 5,000 advance এই ভর্তিরই, তাই নতুন করে টাকা নিতে হয় না।

**Activate** চাপুন।

**দেখবেন:** Status **Active**, 42,000।

### 5.16 Babies

**Login:** `ruma` · **Page:** **Maternity Patients** → মায়ের পাশে **Open** → **Babies** tab

| Field | লিখুন | কেন |
| --- | --- | --- |
| Birth order | 1 | কততম baby। একই নম্বর দুবার নেয় না |
| Outcome | Live birth | Live birth হলে Patient ID তৈরি হয়, Stillbirth হলে হয় না |
| Born at | এখন −১৫ মিনিট | Baby-র জন্মতারিখ, গর্ভের সপ্তাহ আর Birth Notification এই সময় থেকেই হয় |
| Gender | Male | Baby-র নিজের record আর Birth Notification-এ যায় |
| Paediatrician | Masud Rana | Baby-র doctor; Birth Notification-এ print হয় |
| Weight (g) | 3300 | 2,500-এর কম হলে কম ওজন। খালি থাকলে উপরে "Still missing" দেখায় |
| Length (cm) | 50 | Birth Notification-এ print হয় |
| Head (cm) | 35 | মাথার মাপ; বাড়া ঠিক আছে কি না পরে এর সাথে মেলানো হয় |
| Resuscitated | Yes | কষ্টে ছিল বলে শ্বাসে সাহায্য লেগেছে |
| Apgar at 1, 5 and 10 minutes | 5 / 8 / 9 | শুরুতে 5, সাহায্যের পর 8 আর 9, মানে সেরে উঠেছে |
| Vitamin K given | এখন −৫ মিনিট | রক্তক্ষরণ ঠেকাতে জন্মের পরই দেওয়া হয় |
| BCG given | এখন −৫ মিনিট | যক্ষ্মার টিকা |
| OPV given | এখন −৫ মিনিট | পোলিওর প্রথম dose |
| First breastfed | খালি | Emergency operation-এর পর মা এখনো পারেননি; পরে লেখা যায় |
| Note | খালি | বাড়তি কিছু বলার থাকলে |
| Button | **Save baby** | Baby-র নিজের record তৈরি হয় |

**দেখবেন:** Baby নিজের Patient ID পায়।

### 5.17 Recovery room (PACU)

**Login:** `ruma` · **Page:** `/OTM/Pacu` → তানিয়া

| Field | লিখুন | কেন |
| --- | --- | --- |
| Recovery In | এখন −১০ মিনিট | ভাড়ার হিসাব এখান থেকে শুরু |
| Recovery Out | এখন | In আর Out দুটো থাকলেই ভাড়া বসে; ১ ঘণ্টার কম হলেও ১ ঘণ্টা, 500 |
| Activity, Respiration, Circulation, Consciousness, O₂ Saturation | সবগুলো 2 | প্রতিটা 0–2। মোট 10; 9 বা বেশি হলে "Ready for ward" দেখায় |
| Notes | Stable | Ward-এর nurse পড়ে বোঝেন কেমন আছেন |
| Button | **Save Recovery** | Save হলেই ভাড়া bill-এ যায় |

**দেখবেন:** 500 bill-এ বসে।

### 5.18 ছুটির সিদ্ধান্ত

**Login:** `DOC017` · **Page:** `/PAMS/DoctorRound` → তানিয়া → **Write Discharge Rx**

| Field | লিখুন | কেন |
| --- | --- | --- |
| Discharge type | Regular discharge | সুস্থ হয়ে স্বাভাবিক ছুটি |
| Condition at discharge | Improved | Discharge summary-তে print হয় |
| Final diagnosis | Emergency C-section at 40 weeks, fetal distress | খালি রাখলে save হয় না। এটাই রোগীর কাগজের মূল কথা |
| Hospital course | No progress for 6 hours, fetal heart rate fell to 95. Emergency C-section. Healthy boy, 3300 g. | খালি রাখলে save হয় না। ভর্তির সময় কী হয়েছে, এক লাইনে |
| Take-home medicines | খালি | এই test-এ লাগে না |
| Advice | Keep the wound clean and dry. No heavy lifting. Come back if fever or bleeding. | বাড়ি গিয়ে কী করবেন |
| Follow-up date | আজ +৭ দিন | পরের visit কবে |
| Button | **Save discharge summary** | Print করার মতো summary তৈরি হয় |

Save করে Doctor Round-এ ফিরে সবুজ **Discharge** চাপুন। Form শুধু কাগজ বানায়; ছুটির আসল সিদ্ধান্ত এই button।

**দেখবেন:** "Discharge decided" দেখায়। Bed এখনো Occupied।

### 5.19 Bill বন্ধ

**Login:** `nurseadmin` · **Page:** `/PAMS/FinalBillClearance` → তানিয়া

**Finalize the bill** চাপুন।

**দেখবেন:** সব line lock হয়, আর কিছু যোগ করা যায় না। Package page-এ লেখা আসে "No Package Overrun policy: the extra is billed as it is."

### 5.20 টাকা নেওয়া

**Login:** `cashier` · **Page:** `/PAMS/AdmissionInvoice` → তানিয়া

| Field | লিখুন | কেন |
| --- | --- | --- |
| Payment Method | **Cash** tick | টাকার ঘর এর পরে আসে |
| টাকার ঘর | 37,500 | 42,500 − advance 5,000 = 37,500। এর মধ্যে package-এর বাইরের 500: OT recovery room |
| Button | **Settle** | পুরো টাকা মিটলে তবেই রোগী যেতে পারেন |

**দেখবেন:** মোট **42,500**, Due / Balance 0।

### 5.21 রোগী বিদায়

**Login:** `ruma` · **Page:** `/PAMS/NurseStation` → তানিয়া

**Finalize Discharge** চাপুন।

**দেখবেন:** Bed cleaning-এ যায়। মা **Discharged** tab-এ চলে যান।

### Vacuum দিয়ে হলে (Assisted Delivery)

নতুন রোগী দিয়ে ধাপ 5.1 থেকে 5.8 করুন। তারপর C-section না চেয়ে `DOC017` সরাসরি **Delivery** tab-এ এই data দেবেন। আগে **Delivery Services** seed চালানো থাকতে হবে।

| Field | লিখুন | কেন |
| --- | --- | --- |
| Delivery type | Assisted (vacuum / forceps) | স্বাভাবিক পথে, তবে যন্ত্রের সাহায্যে |
| Delivery service | Assisted Delivery (Vacuum / Forceps), 20,000 | Normal-এর চেয়ে কাজ বেশি, তাই fee আলাদা |
| Blood loss (ml) | 350 | একটু বেশি, তবে PPH না |
| Perineal tear | Episiotomy | Episiotomy = জায়গা করতে কাটা হয়েছে, যন্ত্র দিলে সাধারণ |
| Complication | Vacuum used for slow labour | যন্ত্র কেন লাগল |
| Button | **Sign** | 20,000 bill-এ বসে |

Normal package-এ এই service নেই। তাই 20,000 package-এর 18,000-এর সাথে আলাদা যোগ হয়।

---

## দরকারে দেখুন

### দাম আর bill-এর নিয়ম

| জিনিস | টাকা |
| --- | --- |
| Normal Delivery Care Package | 18,000 |
| Caesarean Delivery Care Package | 42,000 |
| Normal Delivery Package (service) | 15,000 |
| Assisted Delivery (Vacuum / Forceps) | 20,000 |
| Caesarean Section (C-Section) | 35,000 |
| Bed প্রতি দিন: Maternity / ICU / NICU | 2,000 / 5,000 / 4,000 |

- ICU, HDU আর NICU bed package-এর ভেতরে না।
- Bed-এর দিন বদলায় দুপুর ১২টায়। Bed shift-এর দিন দুই bed-এরই ভাড়া ধরে।
- Normal package-এ আছে delivery আর newborn assessment। C-section package-এ আছে C-section, anesthesia consultation আর newborn assessment। Medicine, CBC, USG আর OT recovery (ঘণ্টায় 500) বাইরে।

- Package-এর বাইরের খরচ সরাসরি রোগীর bill-এ ওঠে। রোগী দিতে না পারলে bill বন্ধের পর `/PAMS/AdmissionInvoice`-এ **Waiver amount** আর **Reason** লিখে **Request for Approval**। এটা আলাদা policy (Invoice Waiver), এখনো চালু।

### Notification কার কাছে যায়

উপরের bell icon-এ আসে। লেখার উপর click করলে সরাসরি কাজের page খোলে।

| কখন | কে পায় | লেখা | কোন page খোলে |
| --- | --- | --- | --- |
| Planned C-section | `otcoordinator` | New operation request to accept | OT Acceptance → Accept |
| Emergency C-section | `otcoordinator` | Emergency operation: give a theatre now | OT Schedule |
| Planned C-section | `anesthetist` | Operation waiting for anesthesia clearance | Anesthesia Clearance |
| Emergency C-section | `anesthetist` | Emergency operation: anesthesia clearance needed now | Anesthesia Clearance |
| দুটোতেই | ওই ward-এ এখন duty-তে থাকা nurse (`ruma`, 14:00–22:00)। কেউ duty-তে না থাকলে `nurseadmin` | C-section decided: prepare the mother | মায়ের record |
| দুটোতেই | Surgeon, যদি request অন্য doctor পাঠান | C-section decided: prepare the mother | মায়ের record |
| প্রথম baby save হলো, কিন্তু delivery sign হয়নি | মায়ের doctor; C-section হলে surgeon | Delivery waiting for your signature | Delivery tab |

### কোন scenario কী যাচাই করে

| বিষয় | Scenario |
| --- | --- |
| ANC visit OPD-তেই থাকে | 1 |
| ভর্তি accept, bed আর advance এক form-এ | 1, 2, 3, 5 |
| Package: doctor বানায়, officer accept করলে নিজে চালু হয় | 1, 2, 5 |
| Delivery fee একবারই বসে | 1, 3, 4 |
| C-section শুধু OT থেকে bill হয় | 2, 5 |
| Doctor-এর request থেকে OT, anesthetist আর nurse-এর কাছে খবর | 2, 5 |
| Emergency-তে accept লাগে না, তালিকায় সবার উপরে | 5 |
| Sign বাকি থাকলে doctor খবর পান | 4 |
| যমজ, জন্মের পর মৃত্যু | 3 |
| NICU baby-র আলাদা admission আর bill | 3 |
| মায়ের ICU shift, package-এর বাইরে ICU bed | 3 |
| Stillbirth: Patient ID আর Birth Notification নেই | 4 |
| Package বদল | 5 |

### কী দেখা হয়েছে, কী হয়নি

Maternity Patients page, C-section request, OT schedule আর notification একটা copy database-এ চালিয়ে দেখা হয়েছে। Registration থেকে ছুটি পর্যন্ত পুরো scenario একটানা এখনো কেউ চালায়নি। "দেখবেন" না মিললে bug হিসেবে note করুন:

`ধাপ # / Login / কী করলাম / কী হওয়ার কথা / কী হলো / screenshot`
