# PAMS Doctor Package — হাতে-কলমে টেস্ট গাইড

**কী টেস্ট হচ্ছে:** Cost Estimation-এ doctor-এর বানানো patient package। Package বানানো → approval → advance নিয়ে Activate → admission bill-এ package-এর দাম → overrun approval → settle → GL। সাথে doctor-এর নিজের template।

**Page-গুলো**
| কাজ | URL |
|---|---|
| Package তালিকা / নতুন package | `/PAMS/PatientCostEstimation` → **New Package** |
| Package builder | `/PAMS/PatientCostEstimation/Package?admissionId=<id>` |
| Package details | `/PAMS/PatientCostEstimation/PackageDetails/<id>` |
| Advance receipt | `/PAMS/AdvancePayment?admissionId=<id>` |
| Admission bill | `/PAMS/AdmissionInvoice/Add?admissionId=<id>` |
| Approval setup / inbox | Approval Center → Workflows, Policies, Inbox |

---

## ০. প্রস্তুতি (একবার)

1. App বন্ধ করে আবার চালান (নতুন code লোড হবে)। Migration `20261202170144_PamsDoctorPackage` আগেই DB-তে apply করা আছে।
2. **ACC Seed** চালান। এতে নতুন GL `3060602010 Package Concession` আর transaction code **`PPC`** তৈরি হবে।
   - যাচাই: ACC-তে GL list-এ "Package Concession" দেখা যায়।
3. অন্তত একজন **Doctor**-এর `ApplicationUserId` একটা login user-এর সাথে যুক্ত থাকুক (doctor login দিয়ে template টেস্টের জন্য)। দ্বিতীয় একজন doctor user থাকলে ভালো।
4. একজন রোগী PAMS-এ **Admitted** থাকুক, bed assign করা থাকুক।
5. Billable service হাতে রাখুন: ওই bed-এর bed service, একটা OT procedure service, একটা lab test, আর package-এ **নেই** এমন একটা service (যেমন X-Ray)।

---

## A. Approval policy ছাড়া (কিছু আটকাবে না)

Approval Center-এ **Package Activation** বা **Package Overrun**-এর কোনো policy যেন না থাকে।

1. `/PAMS/PatientCostEstimation` → **New Package** → admission বাছুন → **Continue**।
2. Admin login হলে Doctor dropdown থেকে doctor বাছুন (doctor login হলে doctor-এর নাম আপনাআপনি বসে, বদলানো যায় না)।
3. Line যোগ করুন:
   - Bed service → Qty = **3** (দিন)
   - OT procedure → Qty = 1
   - Medicine allowance = **5000** → Add
4. Pricing = **Fixed lump-sum**, Package price = **45000**।
5. **Save & Submit**।
   - **প্রত্যাশিত:** Details page খোলে, status **Approved**, message "approved (no approval policy)"।
   - Activation approval card-এ লেখা: "No Package Activation policy"।
6. **Activate** button disabled থাকে, hint: আগে advance লাগবে।
7. **Advance receipts** link → যেকোনো অঙ্কের একটা advance নিন → package-এ ফিরে **Activate**।
   - **প্রত্যাশিত:** status **Active**।
8. **Admission bill** খুলুন।
   - **প্রত্যাশিত:** উপরে নীল banner "Package active — price ৳45,000 ..."।
   - Charge list-এ দুটো auto line: **"Package: Fixed package" +45,000** আর **"Covered by package" −(covered অঙ্ক)**। এগুলো মোছা যায় না।

## B. Activation approval (multi-level)

1. Approval Center → **Workflows**: একটা workflow বানান (যেমন Stage 1 = Accounts Head)।
2. **Policies**: Module **PAMS** → **Package Activation**, range 0 – 1,000,000, ওই workflow।
3. নতুন একটা admission-এ package বানিয়ে **Save & Submit**।
   - **প্রত্যাশিত:** status **Submitted**, message "waiting in the Approval Center"।
4. Approver login → Approval Center **Inbox** → request খুলুন। Document link package details-এ নিয়ে যায়।
5. অঙ্ক কমিয়ে approve করুন (যেমন 45,000 → 42,000)।
6. Package details আবার খুলুন।
   - **প্রত্যাশিত:** status **Approved**, Package price **42,000**।

## C. Reject → ঠিক করে আবার Submit

1. B-এর মতো submit → Inbox-এ **Reject**।
2. Package details → status **Rejected**। **Edit** → line বা দাম বদলান → **Save & Submit**।
   - **প্রত্যাশিত:** আবার Submitted (round 2)।

## D. Fixed package — bill-এর হিসাব

Package (A থেকে): Bed ৩ দিন, OT ১টা, medicine allowance ৫,০০০, দাম ৪৫,০০০।

1. রোগীকে ৪ দিন রাখুন, অথবা bill page-এ bed line-এ ৪ দিন হয় এমনভাবে টেস্ট করুন।
2. Bill page → **Add Service** → X-Ray (package-এ নেই)।
3. OT complete করুন, অথবা Add Service দিয়ে OT procedure যোগ করুন।
4. Package details → **Package vs the bill**:
   - Bed row: Included 3, Used 4 → ৩ দিন covered, ১ দিন **Extra**।
   - OT row: পুরো covered (দাম বেশি হলেও, কারণ Fixed package পরিমাণ ধরে হিসাব করে)।
   - X-Ray: "not in package" → পুরোটা Extra।
5. Bill total = **package price + extra** (details-এর "Bill total" আর bill page-এর Gross মিলবে)।

## E. Itemized package

1. Pricing = **Itemized** দিয়ে package বানান। Package price field নিজে থেকে lines total হয়ে যায়, বদলানো যায় না।
2. OT line-এর rate 20,000 রাখুন, আর আসল OT charge 25,000 হোক।
   - **প্রত্যাশিত:** OT covered 20,000, Extra 5,000। Bed-এর আসল খরচ সীমার নিচে থাকলে পুরোটা covered।

## F. Medicine allowance

1. Ward-এ medicine issue করুন, আর/অথবা consumable ব্যবহার করুন (মোট ৫,০০০-এর বেশি)।
2. Nurse station-এ bill **Finalize** করুন (এ সময় medicine line post হয়)।
3. Package details → "Medicine & consumables allowance" row: covered সর্বোচ্চ ৫,০০০, বাকিটা Extra।

## G. Overrun approval (approve, অঙ্ক কমিয়ে)

1. Policy: **PAMS → Package Overrun**, range 0 – 1,000,000, একটা workflow।
2. D-এর মতো extra তৈরি হয় এমন package-এ, bill finalize-এর **আগে** details দেখুন।
   - **প্রত্যাশিত:** Overrun card-এ লেখা "Needs approval", সাথে "request opens after the nurse station finalizes"।
3. Nurse station-এ **Finalize**।
4. Bill page-এ Settle চেষ্টা করুন।
   - **প্রত্যাশিত:** settle হয় না, message: "Package overrun of ৳X needs approval..."। Banner হলুদ।
5. Package details → reason লিখে **Request overrun approval**।
   - Settle আবার চেষ্টা করুন → "still waiting in the Approval Center"।
6. Inbox → extra-র চেয়ে কম অঙ্কে approve করুন (যেমন extra 3,800 → 2,000)।
7. Bill page আবার খুলুন।
   - **প্রত্যাশিত:** "Covered by package" line বড় হয়েছে। Bill total = দাম + ২,০০০। Banner-এ লেখা "(hospital absorbs ৳1,800)"।
8. **Settle** করুন।
   - **প্রত্যাশিত:** settle সফল। Package status **Closed**।
   - Journal ("Admission Revenue Posting")-এ **Debit Package Concession (PPC)** = covered + absorbed। Revenue-র Credit আসল charge + package price। Debit আর Credit সমান।

## H. Overrun reject

1. G-এর মতো request পাঠিয়ে **Reject** করুন।
   - **প্রত্যাশিত:** Bill total = শুধু package price, hospital পুরো extra বহন করে, settle খোলা।

## I. Overrun, policy ছাড়া

1. Package Overrun policy inactive বা delete করুন।
   - **প্রত্যাশিত:** Overrun card-এ লেখা "No Package Overrun policy: the extra is billed as it is"। Settle আটকায় না, extra পুরোটা bill-এ থাকে।

## J. Doctor-এর নিজের template

1. **Doctor login** দিয়ে package বানান → details → **Save as my template** → নাম দিন (যেমন "Normal Delivery")।
2. নতুন package builder খুলুন।
   - **প্রত্যাশিত:** template list-এ **★ Normal Delivery**। Load করলে একই lines আর দাম আসে (allowance সহ)।
3. একই নাম দিয়ে আবার save করুন → নতুন template না হয়ে আগেরটাই বদলে যায়।
4. **অন্য doctor login** → builder → এই template দেখা যায় **না**। Hospital package (ProcedureBundle/HealthPackage) সবাই দেখে।
5. প্রথম doctor → template বাছুন → 🗑 Delete → list থেকে চলে যায়। এই template থেকে আগে বানানো package বদলায় না।
6. Template থেকে package বানানোর পর template edit করলেও চলমান package-এর lines বদলায় না (snapshot)।

## K. Active package Cancel

1. Active package → **Cancel package** (confirm)।
   - **প্রত্যাশিত:** status Cancelled। Bill page-এ Package আর Covered line আর নেই। কোনো Pending approval থাকলে সেটা withdraw হয়ে যায়।
2. Settle হয়ে যাওয়া bill-এর package cancel করা যায় না (message আসে)।

## L. সাধারণ estimate এখন শুধু quote

1. `/PAMS/PatientCostEstimation/Add?admissionId=<id>` → bed, test দিয়ে **Save Quote**।
   - **প্রত্যাশিত:** message "saved as a quote... not added to the bill"। Admission bill-এ নতুন কোনো line যোগ হয় না।
   - আগে এখানে Bed line বসত, ফলে বাড়তি দিনের bed charge হতো না। এখন আর এই সমস্যা হবে না।

## M. নিয়ম যাচাই (negative)

- একই admission-এ একটা package Submitted/Approved/Active থাকা অবস্থায় আরেকটা Submit → "already has a package in progress"।
- Line ছাড়া Submit → আটকায়।
- Discharge বা settle হওয়া admission-এ package বানানো বা submit → আটকায়।
- ACC Seed না চালিয়ে covered আছে এমন bill settle → "Package GL is not configured (transaction code PPC)"।

## N. Hospital setting দিয়ে package billing বন্ধ

Setting: `/HospitalConfig` → **Patient Packages on the Admission Bill** (`Pams.PackageBilling`)। App চালু হলে এটা আপনাআপনি `on` হিসেবে তৈরি হয়।

1. Setting `off` করুন।
2. Package builder আর details page খুলুন।
   - **প্রত্যাশিত:** ধূসর notice "Package billing is switched off..."। Package বানানো আর Submit/approve করা যায়, কিন্তু **Activate** button দেখা যায় না।
3. আগে থেকে Active থাকা package-এর bill খুলুন।
   - **প্রত্যাশিত:** আগে বসা Package/Covered line যেমন ছিল তেমনই থাকে, আর হালনাগাদ হয় না। Package banner দেখা যায় না। Settle-এ overrun-এর জন্য আটকায় না।
4. ওই package **Cancel** করুন।
   - **প্রত্যাশিত:** setting off থাকলেও Package আর Covered line bill থেকে সরে যায়।
5. Setting আবার `on` করুন। Bill page খুললে line আবার হিসাব অনুযায়ী মিলে যায়।

---

## জানা সীমাবদ্ধতা

- **Doctor round charge** ("Doctor Visit" auto line) কোনো service-এর সাথে যুক্ত না। তাই package-এ cover হয় না, সবসময় Extra হিসেবে দেখায়।
- Package line চেনা হয় Notes marker `[ADM-PKG]` / `[ADM-PKGCOVER]` দিয়ে, আর medicine চেনা হয় `ChargeType = "Drug"` দিয়ে। এগুলো string convention, পরে সরানোর কাজ `docs/TODO-REMOVE-HARDCODED-BILLING-STRINGS.md`-এ লেখা আছে।
- Approval Center-এ approve হওয়ার পর package-এর status বদলায় তখনই, যখন package list বা details page খোলা হয়।
