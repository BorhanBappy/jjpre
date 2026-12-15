# Manual Test Cases: PMD, SMD, FMD Data Entry Pages

তারিখ: 2026-11-29  
Branch: `feat/210-pmd-smd-typing-fix-29-11-2026`

## কোন page

| # | Department | Page | URL |
| --- | --- | --- | --- |
| 1 | PMD | PMD Moisture | `/pmd/pmdMoisture` |
| 2 | PMD | SMD Moisture | `/pmd/smdMoisture` |
| 3 | PMD | PMD Fill Value | `/pmd/pmdFillValue` |
| 4 | PMD | PMD PSD | `/pmd/pmdPsd` |
| 5 | PMD | PMD PSD (SMD) | `/pmd/PmdPsdSmd` |
| 6 | SMD | SMD Firmness | `/smd/firmness` |
| 7 | SMD | SMD Pack Seal | `/smd/packseal` |
| 8 | SMD | SMD EFO (Ends Fall Out) | `/smd/efo` |
| 9 | FMD | FMD Data (FRD Data Entry) | `/fmd/fmddata` |
| 10 | FMD | FMD Filter Visual Check | `/fmd/filtervisualcheck` |

## Test-এর আগে প্রস্তুতি

- **User:** তিনজন user লাগবে: Normal User A, Normal User B, আর একজন Privileged user (EditPermission role সহ)।
- **Slow network:** Chrome DevTools → Network → Throttling → "Slow 3G" বা custom (latency 500–1000 ms)। WebSocket-এর জন্য Windows-এ "clumsy" tool দিয়ে lag/drop দিন।
- **Network কাটা:** DevTools → Network → "Offline", তারপর আবার "No throttling"।
- **DB check:** প্রতিটা Save-এর আগে ও পরে table-এর row সংখ্যা আর value দেখুন (SQL query দিয়ে)। Duplicate খুঁজতে একই relay/shift-এ একই data-র row গুনুন।
- **Machine data:** Station select করুন, device বা simulator দিয়ে reading পাঠান। Device না থাকলে machine test "N/A" লিখুন।
- **Email:** Email Notification setting-এ page-এর জন্য recipient রাখুন, আর একবার setting সরিয়েও test করুন।

## Result কীভাবে লিখবেন

- **Result:** Pass / Fail / N/A লিখুন।
- **Comments:** Fail হলে কী হয়েছে, screenshot-এর নাম, DB-র value লিখুন। আগে থেকে লেখা "ঝুঁকি" বা "জানা সীমা" note-গুলো code পড়ে পাওয়া। এসব case-এ fail হওয়ার সম্ভাবনা বেশি।

## Group

| Group | কী test করে |
| --- | --- |
| A | Page load, master data, shift calendar, device status |
| B | Open / search |
| C | Data entry, হিসাব, machine data, page-এর নিজের নিয়ম |
| D | Save-এর validation |
| E | Save, DB, duplicate, log |
| F | Permission, privileged user, email |
| G | Draft আর Close |
| H | Slow network আর network কাটা |
| I | Excel export |

---

## 1. PMD Moisture (PMD)

URL: `/pmd/pmdMoisture` · Table: `PMDMoistureDataEntry` · Draft key: `PmdMoistureDraft` · Device: `PMD_Moisture_Balance`

| Serial No | Test Name | Expectation | Result (Pass/Fail) | Comments |
| --- | --- | --- | --- | --- |
| PM-001 | A: Page খোলা | Menu থেকে PMD Moisture খুললে (/pmd/pmdMoisture) page error ছাড়া load হয়। কোনো error toast আসে না। |  |  |
| PM-002 | A: Master data dropdown | Relay, Shift আর grid-এর সব dropdown (Blend ইত্যাদি) শুধু login করা user-এর branch-এর data দেখায়। |  |  |
| PM-003 | A: Default relay | Relay dropdown-এ চলতি relay নিজে থেকে select থাকে। |  |  |
| PM-004 | A: Live clock | Execution Date box-এ সময় প্রতি সেকেন্ডে বদলায়। |  |  |
| PM-005 | A: Night relay-তে search date | রাতের relay-তে (শেষ হয় পরের দিন) দুপুর 12টার আগে page খুললে Search by আগের দিনের তারিখ দেখায়। |  |  |
| PM-006 | A: Shift calendar: entry আছে | Shift Relay Calendar-এ এই তারিখ + relay-র entry থাকলে Shift নিজে থেকে select হয় আর dropdown disable (lock) থাকে। |  |  |
| PM-007 | A: Shift calendar: entry নেই | Calendar-এ entry না থাকলে Shift খালি ("---Choose Shift---") আর বদলানো যায়। |  |  |
| PM-008 | A: Relay বা date বদলালে shift | Relay বা Search by বদলালে Shift আবার calendar থেকে বসে বা খালি হয়। |  |  |
| PM-009 | A: প্রথম খালি row | Grid-এ অন্তত একটা খালি row থাকে। |  |  |
| PM-010 | A: Station select করা নেই | Navbar-এ station select না থাকলে Machine Data box-এ station-সংক্রান্ত message দেখায়। হাতে data দেওয়া যায়। |  |  |
| PM-011 | A: Device status | Device connected থাকলে "Weight is connected at COM2.", না থাকলে "Weight is not connected at COM2."। |  |  |
| PM-012 | A: Navbar-এ station বদলানো | Page খোলা অবস্থায় navbar-এ station বদলালে নতুন station-এর device-এর data আসে, পুরোনোটার না। |  |  |
| PM-013 | B: Relay ছাড়া Open | Relay খালি রেখে Open দিলে "Select Relay" warning আসে। |  |  |
| PM-014 | B: Shift ছাড়া Open | Shift খালি রেখে Open দিলে "Select Shift" warning আসে। |  |  |
| PM-015 | B: Data আছে এমন relay Open | Relay + Shift + তারিখ দিয়ে Open দিলে সেই relay-এর সময়ের (start–end) সব row আসে, আর শেষে একটা খালি row। |  |  |
| PM-016 | B: Data নেই | Data না থাকলে "No Data Found" warning আসে, একটা খালি row থাকে। |  |  |
| PM-017 | B: Night relay window | রাতের relay-তে রাত 12টার পরে দেওয়া data আগের দিনের তারিখ দিয়ে Open করলে আসে। |  |  |
| PM-018 | B: অন্য branch-এর data | অন্য branch-এর data কখনো দেখায় না। |  |  |
| PM-019 | B: Unsaved data নিয়ে Open → Cancel | Data লিখে Save না দিয়ে Open দিলে confirm আসে: "Unsaved changes detected. Opening records now will discard your entries. Do you want to proceed?"। Cancel দিলে লেখা data থাকে। |  |  |
| PM-020 | B: Unsaved data নিয়ে Open → OK | OK দিলে লেখা data মুছে DB-র data load হয়। |  |  |
| PM-021 | B: Open দুইবার দ্রুত click | Open চলাকালীন Open ও Save button disable থাকে। দুইবার click-এ list দুইবার load হয় না, duplicate row দেখায় না। |  |  |
| PM-022 | B: Open-এর পর value মিল | Open-এর পর grid-এর প্রতিটা value DB-র সাথে মেলে (দশমিক সহ)। |  |  |
| PM-023 | C: নতুন row যোগ | শেষ row-এ Blend select করলে নিচে নতুন খালি row আসে। |  |  |
| PM-024 | C: Operation No prefill | খালি Operation No-তে click করলে চলতি yyMM (যেমন 2611) নিজে থেকে বসে। |  |  |
| PM-025 | C: Operation No শুধু digit | অক্ষর বা চিহ্ন লিখে Tab দিলে শুধু digit থাকে। |  |  |
| PM-026 | C: Operation No সর্বোচ্চ 7 | ৭টার বেশি digit লেখা যায় না। |  |  |
| PM-027 | C: Operation No 7 না হলে হলুদ | ৭ digit-এর কম হলে box হলুদ (bg-warning) হয়। ৭ হলে স্বাভাবিক। |  |  |
| PM-028 | C: Operation No লেখা | Operation No-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| PM-029 | C: Pan No লেখা | Pan No-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| PM-030 | C: TM 710/TM Moisture Reading % লেখা | TM 710/TM Moisture Reading %-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| PM-031 | C: Remarks লেখা | Remarks-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| PM-032 | C: Remarks উপরের box-এ | Grid-এর Remarks-এ লিখলে উপরের Remarks box-এও দেখায়। |  |  |
| PM-033 | C: Machine cell-এ হাতে লেখা যায় না | Empty Pan wt, Tobacco+Pan wt, Final Tobacco+Pan wt readonly। Keyboard দিয়ে লেখা যায় না। |  |  |
| PM-034 | C: Machine cell focus | Empty Pan wt-এ click করলে cell highlight (active-listening) হয়। |  |  |
| PM-035 | C: Machine reading: Empty Pan wt | Empty Pan wt-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| PM-036 | C: Machine reading: Tobacco+Pan wt | Tobacco+Pan wt-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| PM-037 | C: Machine reading: Final Tobacco+Pan wt | Final Tobacco+Pan wt-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| PM-038 | C: Focus ছাড়া reading | কোনো machine cell-এ focus না থাকলে device reading কোনো cell-এ বসে না। |  |  |
| PM-039 | C: অন্য device-এর reading | অন্য device type-এর data এলে এই page-এ বসে না (শুধু PMD_Moisture_Balance)। |  |  |
| PM-040 | C: ভুল format-এর reading | ভাঙা/ভুল reading এলে cell বদলায় না, log-এ "Process Error" বা "parse error" দেখায়। |  |  |
| PM-041 | C: Reading পর cell বদলানো | এক cell-এ reading নিয়ে পরের cell-এ focus দিলে পরের reading পরের cell-এ বসে, আগেরটা বদলায় না। |  |  |
| PM-042 | C: Tobacco wt হিসাব | Empty Pan 10.000, Tobacco+Pan 15.000 নিলে Tobacco wt = 5.000 দেখায়। Tobacco+Pan < Empty Pan হলে Tobacco wt বদলায় না। |  |  |
| PM-043 | C: Oven Moisture হিসাব | Empty 10.000, Tobacco+Pan 15.000, Final 14.400 নিলে Oven Moisture = (15-14.4)/(15-10)×100 = 12 দেখায়। |  |  |
| PM-044 | C: Oven Moisture শূন্য ভাগ | Tobacco+Pan ≤ Empty Pan হলে Oven Moisture = 0.000 দেখায়, error আসে না। |  |  |
| PM-045 | C: Pan No-তে আগের row copy | নতুন row-এ Blend ও Sampling Point খালি রেখে Pan No-তে প্রথম অক্ষর লিখলে আগের row-এর Blend, Sampling Point, Operation No, Select copy হয়, Execution Time বসে, আর নিচে নতুন খালি row আসে। |  |  |
| PM-046 | C: Pan No copy একবারই | Blend বা Sampling Point আগে থেকে থাকলে Pan No লিখলে কিছু copy হয় না। |  |  |
| PM-047 | C: TM710 decimal | TM710-এ 12.5 লিখে Save দিলে DB-তে TempMoistureReading = 12.5 থাকে (12 বা 125 না)। |  |  |
| PM-048 | C: Execution Time | Blend select করলে আর machine reading এলে Execution Time বর্তমান সময়ে বসে। Save-এর পর DB-তে ExecuationDate/ExecuationDateTime একই সময়। |  |  |
| PM-049 | C: Select checkbox | Select checkbox-এ click করলে value বদলায় না (one-way)। Blend আছে এমন সব row save হয়। Business-এর সাথে মিলিয়ে দেখুন। |  |  |
| PM-050 | D: Relay বা Shift ছাড়া Save | Relay বা Shift খালি রেখে Save দিলে "Select Relay & Shift" আসে, কিছু save হয় না। |  |  |
| PM-051 | D: খালি grid Save | কোনো row-এ Blend না দিয়ে Save দিলে "No Data to save" বা "No data selected to save." আসে, কিছু save হয় না। |  |  |
| PM-052 | D: Required: Blend আছে, Sampling Point খালি | Save দিলে "Please select Sampling Point" আসে, কোনো row save হয় না। |  |  |
| PM-053 | D: Operation No 7 digit না | কোনো row-এ Operation No খালি বা ৭-এর কম হলে "Operation No must be exactly 7 digits for all entries!" আসে, কোনো row save হয় না। |  |  |
| PM-054 | D: Relay বদলে Save | Relay A-র data Open করে Relay B select করে Save দিলে "Selected Relay does not match the Relay of existing record(s). Relay cannot be changed. Please select the correct Relay and try again." আসে, কিছু save হয় না। |  |  |
| PM-055 | D: Validation fail-এর পর data থাকে | Validation message-এর পর screen-এর লেখা data মুছে যায় না, ঠিক করে আবার Save দেওয়া যায়। |  |  |
| PM-056 | E: নতুন row save | ৩টা নতুন row দিয়ে Save দিলে "3 created successfully." আসে। DB-র PMDMoistureDataEntry-এ ঠিক ৩টা নতুন row হয়। |  |  |
| PM-057 | E: Save value = screen value | Save-এর পর DB-র প্রতিটা column (Operation No, Pan No, TM 710/TM Moisture Reading %, Remarks, Empty Pan wt, Tobacco+Pan wt, Final Tobacco+Pan wt) screen-এর value-এর সাথে হুবহু মেলে। |  |  |
| PM-058 | E: হিসাবের field save | হিসাব করা field (total, %, moisture ইত্যাদি) DB-তে screen-এর মতোই, দশমিক সহ। |  |  |
| PM-059 | E: Master column | নতুন row-এ RelayId, ShiftId, BranchId, CreatedBy (login user), Created (এখনকার সময়) ঠিক থাকে। |  |  |
| PM-060 | E: Update row | Open করে পুরোনো row-এর একটা editable value বদলে Save দিলে "1 updated successfully." আসে। DB-তে row-এর Id একই থাকে, row সংখ্যা বাড়ে না, LastModifiedBy/LastModified বসে। |  |  |
| PM-061 | E: নতুন + update একসাথে | Open করে ২টা পুরোনো row বদলে আর ১টা নতুন row দিয়ে Save দিলে "1 created & 2 updated successfully." আসে। |  |  |
| PM-062 | E: Duplicate: একই data দুইবার Save | Save-এর পর কিছু না বদলে আবার Save দিলে নতুন row তৈরি হয় না (শুধু update)। DB-তে row সংখ্যা একই থাকে। |  |  |
| PM-063 | E: Duplicate: Save দুইবার দ্রুত click | Save-এ দ্রুত দুইবার বা Enter চেপে ধরে রাখলে একবারই save হয়। Button "Saving..." দেখায় ও disable থাকে। DB-তে duplicate row হয় না। |  |  |
| PM-064 | E: Duplicate: Save-এর পর Open | Save-এর পর আবার Open দিলে প্রতিটা row একবারই দেখায়। |  |  |
| PM-065 | E: শেষ খালি row | শেষের খালি row কখনো DB-তে save হয় না। |  |  |
| PM-066 | E: Save-এর পর list reload | Save-এর পর grid DB থেকে নতুন করে load হয়, নতুন row-গুলো এখন saved row হিসেবে দেখায়। |  |  |
| PM-067 | E: Save-এর পর draft মুছে যায় | Save-এর পর F5 দিলে আগের draft ফেরত আসে না (session storage key "PmdMoistureDraft" মুছে যায়)। |  |  |
| PM-068 | E: Success message-এর সময় | Success message আর Save button ফিরে আসা ("Saving..." চলে যাওয়া) প্রায় একসাথে হয়। |  |  |
| PM-069 | E: User log | Save-এর পর UserLog-এ "Create"/"Update" entry আসে, TableName = PMDMoistureDataEntry, সংখ্যা ঠিক। |  |  |
| PM-070 | E: Change tracker | Save-এর পর ChangeTracker-এ Create/Update entry আসে। |  |  |
| PM-071 | E: Save error | DB বন্ধ বা service error হলে "Error: ..." বা "Save Error: ..." দেখায়, button আবার Save হয়ে যায়, screen-এর data থাকে। |  |  |
| PM-072 | E: দুই user একসাথে | User A আর B একই relay-তে আলাদা row দিয়ে Save দিলে দুজনের data-ই থাকে, কেউ কারও data মুছে দেয় না। পরে Open করলে সব row দেখায়। |  |  |
| PM-073 | E: Service/API data | Save-এর পর এই data যেসব report বা API (FetchAPI) ব্যবহার করে সেখানে নতুন/বদলানো value আসে। |  |  |
| PM-074 | F: নিজের data, চলতি relay | Normal user নিজের দেওয়া data চলতি relay-এর সময়ের মধ্যে Open করলে cell সাদা আর edit করা যায়। |  |  |
| PM-075 | F: অন্যের data | Normal user অন্যের দেওয়া data Open করলে cell হলুদ, readonly/disabled। |  |  |
| PM-076 | F: নিজের data, পুরোনো relay | Normal user নিজের data relay-এর সময় পার হওয়ার পরে Open করলে cell হলুদ, edit করা যায় না। |  |  |
| PM-077 | F: খালি cell সবসময় খোলা | পুরোনো row-এর খালি cell normal user-ও পূরণ করতে পারে। |  |  |
| PM-078 | F: Privileged user সব edit | EditPermission আছে এমন user সব row, সব relay-এর data edit করতে পারে (কোনো হলুদ cell নেই)। |  |  |
| PM-079 | F: Privileged: machine data বদল, Remarks খালি | অন্যের বা পুরোনো row-এর machine data বদলে Remarks খালি রেখে Save দিলে "Remarks is mandatory when changing machine data (Empty Pan / Tobacco+Pan / Final Tobacco+Pan weight)." আসে, কিছু save হয় না। |  |  |
| PM-080 | F: Privileged: machine data বদল, Remarks সহ | Remarks দিয়ে Save দিলে update হয়। |  |  |
| PM-081 | F: Privileged: key field বদল → Cancel | Key field বদলে Save দিলে confirm আসে: "Key field(s) (Blend / Sampling Point / Operation No / Pan No) have been changed. Do you want to update?"। Cancel দিলে "Update cancelled." আসে, কিছু save হয় না। |  |  |
| PM-082 | F: Privileged: key field বদল → OK | OK দিলে update হয়, email notification setting অনুযায়ী mail যায়। |  |  |
| PM-083 | F: Email setting নেই | Email notification setting না থাকলে "No active email notification setting found for PMDMoisture page. Email not sent." আসে, তবে data save হয়। |  |  |
| PM-084 | F: Email fail | SMTP fail করলে "Email send failed: ..." আসে, data save থাকে। |  |  |
| PM-085 | F: Normal user নিজের data বদল | Normal user নিজের চলতি relay-এর data বদলালে কোনো confirm বা email আসে না, সরাসরি update হয়। |  |  |
| PM-086 | G: F5 দিলে draft ফেরত | কয়েকটা row লিখে (cell commit করে) F5 দিলে row, Relay, Shift, তারিখ আবার ফেরত আসে। |  |  |
| PM-087 | G: শেষ cell commit না করে F5 | শেষ cell-এ লিখে Tab না দিয়ে সাথে সাথে F5 দিলে ওই শেষ value draft-এ না-ও থাকতে পারে। |  | জানা সীমা |
| PM-088 | G: নতুন tab-এ draft নেই | একই page নতুন tab-এ খুললে অন্য tab-এর draft আসে না (session storage tab অনুযায়ী)। |  |  |
| PM-089 | G: Draft সহ Close → Cancel | Draft থাকা অবস্থায় Close দিলে confirm আসে: "Unsaved changes detected. Closing now will discard your entries. Do you want to proceed?"। Cancel দিলে data থাকে। |  |  |
| PM-090 | G: Draft সহ Close → OK | OK দিলে draft মুছে page reload হয়, grid খালি। |  |  |
| PM-091 | G: Draft ছাড়া Close | কিছু না লিখে Close দিলে confirm ছাড়াই page reload হয়। |  |  |
| PM-092 | H: Operation No দ্রুত লেখা | Slow network-এ (latency 500–1000 ms) Operation No-তে "2611234" দ্রুত লিখে Tab দিন। Box-এ সব ৭ digit থাকে, কোনো digit হারায় বা ক্রম বদলায় না। Save-এর পর DB-তে "2611234"। |  |  |
| PM-093 | H: Pan No দ্রুত লেখা | Slow network-এ Pan No-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| PM-094 | H: TM 710/TM Moisture Reading % দ্রুত লেখা | Slow network-এ TM 710/TM Moisture Reading %-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| PM-095 | H: Remarks দ্রুত লেখা | Slow network-এ Remarks-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| PM-096 | H: অনেক row দ্রুত entry | Slow network-এ ২০টা row দ্রুত লিখে Save দিন। "20 created successfully." আসে, DB-তে ঠিক ২০টা row, প্রতিটার value screen-এর সাথে মেলে। |  |  |
| PM-097 | H: Offline হয়ে আবার Online | Entry-র মাঝে DevTools → Network → Offline দিন। Reconnect message আসে। আবার Online দিলে page reconnect হয়, screen-এর data থাকে। |  |  |
| PM-098 | H: Offline অবস্থায় value বদল, পরে Save | Offline অবস্থায় একটা typed cell (যেমন Pan No) বদলে Tab দিন, Online করুন, reconnect-এর পর Save দিন। DB-তে screen-এর value-টাই save হয়, পুরোনো value না। |  |  |
| PM-099 | H: Offline অবস্থায় Save | Offline অবস্থায় Save দিলে কিছুই save হয় না, আধা-save হয় না। Online করে একবার Save দিলে ঠিকঠাক save হয়, duplicate হয় না। |  |  |
| PM-100 | H: Save চাপার পরেই network কাটা | Save চাপার সাথে সাথে Offline দিন, তারপর Online দিন। Open দিয়ে দেখুন: প্রতিটা row একবারই আছে। আবার Save দিলে নতুন duplicate row হয় না। |  | জানা ঝুঁকি: DB insert-এর পরে কিন্তু draft মোছার আগে circuit মরে গেলে reload করে আবার Save দিলে একই row দুইবার insert হতে পারে |
| PM-101 | H: Circuit মরে page reload | অনেকক্ষণ offline রেখে "Reload" দিতে হলে, reload-এর পর draft থেকে data ফেরত আসে। Save দেওয়ার আগে Open দিয়ে দেখে নিন আগে save হয়েছিল কিনা, যাতে duplicate না হয়। |  |  |
| PM-102 | H: Slow network-এ Save spinner | Slow network-এ Save দিলে পুরো সময় button "Saving..." দেখায় ও disable থাকে, শেষে আবার "Save"। |  |  |
| PM-103 | H: Slow network-এ Open | Slow network-এ Open দিলে load শেষ না হওয়া পর্যন্ত Open/Save disable থাকে, পরে সঠিক data আসে। |  |  |
| PM-104 | H: Slow network-এ dropdown | Slow network-এ Blend বা অন্য dropdown বদলালে select করা value-টাই থাকে, আগের value-তে ফেরত যায় না। |  |  |
| PM-105 | H: Reconnect-এর পর machine data | Network কেটে আবার এলে machine cell-এ focus দিয়ে reading পাঠালে আবার value বসে (SignalR auto reconnect)। |  |  |
| PM-106 | H: Slow network-এ machine reading | Slow network-এ পরপর কয়েকটা reading পাঠালে শেষ reading-টাই cell-এ থাকে, অন্য row-এ যায় না। |  |  |
| PM-107 | H: অনেকক্ষণ idle | Page ৩০ মিনিট খোলা রেখে তারপর data দিয়ে Save দিলে ঠিকঠাক save হয়, না হলে পরিষ্কার message আসে। |  |  |
| PM-108 | I: Data ছাড়া Export | Grid-এ data না থাকলে Export দিলে "No data to export" আসে। |  |  |
| PM-109 | I: Export file | Data থাকলে "PMD_Moisture_yyyyMMdd_HHmmss.xlsx" নামে Excel download হয়, "Data exported successfully" আসে। |  |  |
| PM-110 | I: Export value | Excel-এর column আর value screen-এর সাথে মেলে, খালি শেষ row থাকে না। |  |  |

---

## 2. SMD Moisture (PMD)

URL: `/pmd/smdMoisture` · Table: `SMDMoistureDataEntry` · Draft key: `SmdMoistureDraft` · Device: `SMD_Moisture_Balance`

| Serial No | Test Name | Expectation | Result (Pass/Fail) | Comments |
| --- | --- | --- | --- | --- |
| SM-001 | A: Page খোলা | Menu থেকে SMD Moisture খুললে (/pmd/smdMoisture) page error ছাড়া load হয়। কোনো error toast আসে না। |  |  |
| SM-002 | A: Master data dropdown | Relay, Shift আর grid-এর সব dropdown (Product of Shift ইত্যাদি) শুধু login করা user-এর branch-এর data দেখায়। |  |  |
| SM-003 | A: Default relay | Relay dropdown-এ চলতি relay নিজে থেকে select থাকে। |  |  |
| SM-004 | A: Live clock | Execution Date box-এ সময় প্রতি সেকেন্ডে বদলায়। |  |  |
| SM-005 | A: Night relay-তে search date | রাতের relay-তে (শেষ হয় পরের দিন) দুপুর 12টার আগে page খুললে Sampling Date আগের দিনের তারিখ দেখায়। |  |  |
| SM-006 | A: Shift calendar: entry আছে | Shift Relay Calendar-এ এই তারিখ + relay-র entry থাকলে Shift নিজে থেকে select হয় আর dropdown disable (lock) থাকে। |  |  |
| SM-007 | A: Shift calendar: entry নেই | Calendar-এ entry না থাকলে Shift খালি ("---Choose Shift---") আর বদলানো যায়। |  |  |
| SM-008 | A: Relay বা date বদলালে shift | Relay বা Sampling Date বদলালে Shift আবার calendar থেকে বসে বা খালি হয়। |  |  |
| SM-009 | A: প্রথম খালি row | Grid-এ অন্তত একটা খালি row থাকে। |  |  |
| SM-010 | A: Station select করা নেই | Navbar-এ station select না থাকলে Machine Data box-এ station-সংক্রান্ত message দেখায়। হাতে data দেওয়া যায়। |  |  |
| SM-011 | A: Device status | Device connected/not connected message Machine Data box-এ দেখায়। |  |  |
| SM-012 | A: Navbar-এ station বদলানো | Page খোলা অবস্থায় navbar-এ station বদলালে নতুন station-এর device-এর data আসে, পুরোনোটার না। |  |  |
| SM-013 | B: Relay ছাড়া Open | Relay খালি রেখে Open দিলে "Select Relay" warning আসে। |  |  |
| SM-014 | B: Shift ছাড়া Open | Shift খালি রেখে Open দিলে "Select Shift" warning আসে। |  |  |
| SM-015 | B: Data আছে এমন relay Open | Relay + Shift + তারিখ দিয়ে Open দিলে সেই relay-এর সময়ের (start–end) সব row আসে, আর শেষে একটা খালি row। |  |  |
| SM-016 | B: Data নেই | Data না থাকলে "No Data Found" warning আসে, একটা খালি row থাকে। |  |  |
| SM-017 | B: Night relay window | রাতের relay-তে রাত 12টার পরে দেওয়া data আগের দিনের তারিখ দিয়ে Open করলে আসে। |  |  |
| SM-018 | B: অন্য branch-এর data | অন্য branch-এর data কখনো দেখায় না। |  |  |
| SM-019 | B: Unsaved data নিয়ে Open → Cancel | Data লিখে Save না দিয়ে Open দিলে confirm আসে: "Unsaved changes detected. Opening records now will discard your entries. Do you want to proceed?"। Cancel দিলে লেখা data থাকে। |  |  |
| SM-020 | B: Unsaved data নিয়ে Open → OK | OK দিলে লেখা data মুছে DB-র data load হয়। |  |  |
| SM-021 | B: Open দুইবার দ্রুত click | Open চলাকালীন Open ও Save button disable থাকে। দুইবার click-এ list দুইবার load হয় না, duplicate row দেখায় না। |  |  |
| SM-022 | B: Open-এর পর value মিল | Open-এর পর grid-এর প্রতিটা value DB-র সাথে মেলে (দশমিক সহ)। |  |  |
| SM-023 | C: নতুন row যোগ | শেষ row-এ Product of Shift select করলে নিচে নতুন খালি row আসে। |  |  |
| SM-024 | C: Operation No prefill | খালি Operation No-তে click করলে চলতি yyMM (যেমন 2611) নিজে থেকে বসে। |  |  |
| SM-025 | C: Operation No শুধু digit | অক্ষর বা চিহ্ন লিখে Tab দিলে শুধু digit থাকে। |  |  |
| SM-026 | C: Operation No সর্বোচ্চ 7 | ৭টার বেশি digit লেখা যায় না। |  |  |
| SM-027 | C: Operation No 7 না হলে হলুদ | ৭ digit-এর কম হলে box হলুদ (bg-warning) হয়। ৭ হলে স্বাভাবিক। |  |  |
| SM-028 | C: Operation No লেখা | Operation No-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| SM-029 | C: Pan No লেখা | Pan No-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| SM-030 | C: Remarks লেখা | Remarks-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| SM-031 | C: Remarks উপরের box-এ | Grid-এর Remarks-এ লিখলে উপরের Remarks box-এও দেখায়। |  |  |
| SM-032 | C: Machine cell-এ হাতে লেখা যায় না | Empty Pan wt, Tobacco+Pan wt, Final Tobacco+Pan wt readonly। Keyboard দিয়ে লেখা যায় না। |  |  |
| SM-033 | C: Machine cell focus | Empty Pan wt-এ click করলে cell highlight (active-listening) হয়। |  |  |
| SM-034 | C: Machine reading: Empty Pan wt | Empty Pan wt-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| SM-035 | C: Machine reading: Tobacco+Pan wt | Tobacco+Pan wt-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| SM-036 | C: Machine reading: Final Tobacco+Pan wt | Final Tobacco+Pan wt-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| SM-037 | C: Focus ছাড়া reading | কোনো machine cell-এ focus না থাকলে device reading কোনো cell-এ বসে না। |  |  |
| SM-038 | C: অন্য device-এর reading | অন্য device type-এর data এলে এই page-এ বসে না (শুধু SMD_Moisture_Balance)। |  |  |
| SM-039 | C: ভুল format-এর reading | ভাঙা/ভুল reading এলে cell বদলায় না, log-এ "Process Error" বা "parse error" দেখায়। |  |  |
| SM-040 | C: Reading পর cell বদলানো | এক cell-এ reading নিয়ে পরের cell-এ focus দিলে পরের reading পরের cell-এ বসে, আগেরটা বদলায় না। |  |  |
| SM-041 | C: Header field | Execution Date (live clock), Sampling Date, Test Date, Working Shift, Relay দেখায়। |  |  |
| SM-042 | C: Tobacco wt হিসাব | Empty 10.000, Tobacco+Pan 15.000 নিলে Tobacco wt = 5.000। Tobacco+Pan < Empty হলে Tobacco wt খালি হয়। |  |  |
| SM-043 | C: Moisture % হিসাব | Empty 10, Tobacco+Pan 15, Final 14.4 নিলে Oven Moisture % = 12। Tobacco+Pan ≤ Empty হলে খালি থাকে। |  |  |
| SM-044 | C: Pan No-তে আগের row copy | Product of Shift, Brand, Module খালি রেখে Pan No-তে লিখলে আগের row-এর Select, Product of Shift, Brand, Module, Operation No copy হয়, আর নতুন খালি row আসে। |  |  |
| SM-045 | C: Night relay: নতুন row-এর Sampling Date | রাতের relay-তে রাত 12টার পরে নতুন row save করলে DB-তে SamplingDate = আসল আজকের তারিখ (picker-এর আগের দিন না)। |  |  |
| SM-046 | C: Test Date save | Test Date বদলে save দিলে DB-তে TestDate সেই তারিখ। |  |  |
| SM-047 | C: Search by Sampling Date + relay time | Sampling Date + Relay দিয়ে Open করলে relay-এর সময়ের মধ্যের data আসে, PMD Moisture-এর মতো। |  |  |
| SM-048 | C: প্রথম row নতুন হিসেবে ধরা (পুরোনো bug) | Page খুলে Open না দিয়ে সরাসরি প্রথম row-এ data দিয়ে Save দিন। প্রত্যাশা: "1 created"। পুরোনো bug: প্রথম row random Id পায়, তাই insert না হয়ে update-এ যেতে পারে, ফলে data save হয় না। |  |  |
| SM-049 | D: Relay বা Shift ছাড়া Save | Relay বা Shift খালি রেখে Save দিলে "Select Relay & Shift" আসে, কিছু save হয় না। |  |  |
| SM-050 | D: খালি grid Save | কোনো row-এ Product of Shift না দিয়ে Save দিলে "No Data to save" বা "No data selected to save." আসে, কিছু save হয় না। |  |  |
| SM-051 | D: Required: Product of Shift আছে, Brand বা Module খালি | Save দিলে "Please select Brand and Module" আসে, কোনো row save হয় না। |  |  |
| SM-052 | D: Operation No 7 digit না | কোনো row-এ Operation No খালি বা ৭-এর কম হলে "Operation No must be exactly 7 digits for all entries!" আসে, কোনো row save হয় না। |  |  |
| SM-053 | D: Relay বদলে Save | Relay A-র data Open করে Relay B select করে Save দিলে "Selected Relay does not match the Relay of existing record(s). Relay cannot be changed. Please select the correct Relay and try again." আসে, কিছু save হয় না। |  |  |
| SM-054 | D: Validation fail-এর পর data থাকে | Validation message-এর পর screen-এর লেখা data মুছে যায় না, ঠিক করে আবার Save দেওয়া যায়। |  |  |
| SM-055 | E: নতুন row save | ৩টা নতুন row দিয়ে Save দিলে "3 created successfully." আসে। DB-র SMDMoistureDataEntry-এ ঠিক ৩টা নতুন row হয়। |  |  |
| SM-056 | E: Save value = screen value | Save-এর পর DB-র প্রতিটা column (Operation No, Pan No, Remarks, Empty Pan wt, Tobacco+Pan wt, Final Tobacco+Pan wt) screen-এর value-এর সাথে হুবহু মেলে। |  |  |
| SM-057 | E: হিসাবের field save | হিসাব করা field (total, %, moisture ইত্যাদি) DB-তে screen-এর মতোই, দশমিক সহ। |  |  |
| SM-058 | E: Master column | নতুন row-এ RelayId, ShiftId, BranchId, CreatedBy (login user), Created (এখনকার সময়) ঠিক থাকে। |  |  |
| SM-059 | E: Update row | Open করে পুরোনো row-এর একটা editable value বদলে Save দিলে "1 updated successfully." আসে। DB-তে row-এর Id একই থাকে, row সংখ্যা বাড়ে না, LastModifiedBy/LastModified বসে। |  |  |
| SM-060 | E: নতুন + update একসাথে | Open করে ২টা পুরোনো row বদলে আর ১টা নতুন row দিয়ে Save দিলে "1 created & 2 updated successfully." আসে। |  |  |
| SM-061 | E: Duplicate: একই data দুইবার Save | Save-এর পর কিছু না বদলে আবার Save দিলে নতুন row তৈরি হয় না (শুধু update)। DB-তে row সংখ্যা একই থাকে। |  |  |
| SM-062 | E: Duplicate: Save দুইবার দ্রুত click | Save-এ দ্রুত দুইবার বা Enter চেপে ধরে রাখলে একবারই save হয়। Button "Saving..." দেখায় ও disable থাকে। DB-তে duplicate row হয় না। |  |  |
| SM-063 | E: Duplicate: Save-এর পর Open | Save-এর পর আবার Open দিলে প্রতিটা row একবারই দেখায়। |  |  |
| SM-064 | E: শেষ খালি row | শেষের খালি row কখনো DB-তে save হয় না। |  |  |
| SM-065 | E: Select uncheck করা row | Select checkbox uncheck করা row save বা update হয় না। |  |  |
| SM-066 | E: Save-এর পর list reload | Save-এর পর grid DB থেকে নতুন করে load হয়, নতুন row-গুলো এখন saved row হিসেবে দেখায়। |  |  |
| SM-067 | E: Save-এর পর draft মুছে যায় | Save-এর পর F5 দিলে আগের draft ফেরত আসে না (session storage key "SmdMoistureDraft" মুছে যায়)। |  |  |
| SM-068 | E: Success message-এর সময় | Success message আর Save button ফিরে আসা ("Saving..." চলে যাওয়া) প্রায় একসাথে হয়। |  |  |
| SM-069 | E: User log | Save-এর পর UserLog-এ "Create"/"Update" entry আসে, TableName = SMDMoistureDataEntry, সংখ্যা ঠিক। |  |  |
| SM-070 | E: Change tracker | Save-এর পর ChangeTracker-এ Create/Update entry আসে। |  |  |
| SM-071 | E: Save error | DB বন্ধ বা service error হলে "Error: ..." বা "Save Error: ..." দেখায়, button আবার Save হয়ে যায়, screen-এর data থাকে। |  |  |
| SM-072 | E: দুই user একসাথে | User A আর B একই relay-তে আলাদা row দিয়ে Save দিলে দুজনের data-ই থাকে, কেউ কারও data মুছে দেয় না। পরে Open করলে সব row দেখায়। |  |  |
| SM-073 | E: Service/API data | Save-এর পর এই data যেসব report বা API (FetchAPI) ব্যবহার করে সেখানে নতুন/বদলানো value আসে। |  |  |
| SM-074 | F: নিজের data, চলতি relay | Normal user নিজের দেওয়া data চলতি relay-এর সময়ের মধ্যে Open করলে cell সাদা আর edit করা যায়। |  |  |
| SM-075 | F: অন্যের data | Normal user অন্যের দেওয়া data Open করলে cell হলুদ, readonly/disabled। |  |  |
| SM-076 | F: নিজের data, পুরোনো relay | Normal user নিজের data relay-এর সময় পার হওয়ার পরে Open করলে cell হলুদ, edit করা যায় না। |  |  |
| SM-077 | F: খালি cell সবসময় খোলা | পুরোনো row-এর খালি cell normal user-ও পূরণ করতে পারে। |  |  |
| SM-078 | F: Privileged user সব edit | EditPermission আছে এমন user সব row, সব relay-এর data edit করতে পারে (কোনো হলুদ cell নেই)। |  |  |
| SM-079 | F: Privileged: machine data বদল, Remarks খালি | অন্যের বা পুরোনো row-এর machine data বদলে Remarks খালি রেখে Save দিলে "Remarks is mandatory when changing machine data (Empty Pan / Tobacco+Pan / Final Tobacco+Pan weight)." আসে, কিছু save হয় না। |  |  |
| SM-080 | F: Privileged: machine data বদল, Remarks সহ | Remarks দিয়ে Save দিলে update হয়। |  |  |
| SM-081 | F: Privileged: key field বদল → Cancel | Key field বদলে Save দিলে confirm আসে: "Key field(s) (Blend / Sampling Point / Operation No / Pan No) have been changed. Do you want to update?"। Cancel দিলে "Update cancelled." আসে, কিছু save হয় না। |  |  |
| SM-082 | F: Privileged: key field বদল → OK | OK দিলে update হয়, email notification setting অনুযায়ী mail যায়। |  |  |
| SM-083 | F: Email setting নেই | Email notification setting না থাকলে "No active email notification setting found for PMDMoisture (message-এ এই নামই আসে) page. Email not sent." আসে, তবে data save হয়। |  |  |
| SM-084 | F: Email fail | SMTP fail করলে "Email send failed: ..." আসে, data save থাকে। |  |  |
| SM-085 | F: Normal user নিজের data বদল | Normal user নিজের চলতি relay-এর data বদলালে কোনো confirm বা email আসে না, সরাসরি update হয়। |  |  |
| SM-086 | G: F5 দিলে draft ফেরত | কয়েকটা row লিখে (cell commit করে) F5 দিলে row, Relay, Shift, তারিখ আবার ফেরত আসে। |  |  |
| SM-087 | G: শেষ cell commit না করে F5 | শেষ cell-এ লিখে Tab না দিয়ে সাথে সাথে F5 দিলে ওই শেষ value draft-এ না-ও থাকতে পারে। |  | জানা সীমা |
| SM-088 | G: নতুন tab-এ draft নেই | একই page নতুন tab-এ খুললে অন্য tab-এর draft আসে না (session storage tab অনুযায়ী)। |  |  |
| SM-089 | G: Draft সহ Close → Cancel | Draft থাকা অবস্থায় Close দিলে confirm আসে: "Unsaved changes detected. Closing now will discard your entries. Do you want to proceed?"। Cancel দিলে data থাকে। |  |  |
| SM-090 | G: Draft সহ Close → OK | OK দিলে draft মুছে page reload হয়, grid খালি। |  |  |
| SM-091 | G: Draft ছাড়া Close | কিছু না লিখে Close দিলে confirm ছাড়াই page reload হয়। |  |  |
| SM-092 | H: Operation No দ্রুত লেখা | Slow network-এ (latency 500–1000 ms) Operation No-তে "2611234" দ্রুত লিখে Tab দিন। Box-এ সব ৭ digit থাকে, কোনো digit হারায় বা ক্রম বদলায় না। Save-এর পর DB-তে "2611234"। |  |  |
| SM-093 | H: Pan No দ্রুত লেখা | Slow network-এ Pan No-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| SM-094 | H: Remarks দ্রুত লেখা | Slow network-এ Remarks-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| SM-095 | H: অনেক row দ্রুত entry | Slow network-এ ২০টা row দ্রুত লিখে Save দিন। "20 created successfully." আসে, DB-তে ঠিক ২০টা row, প্রতিটার value screen-এর সাথে মেলে। |  |  |
| SM-096 | H: Offline হয়ে আবার Online | Entry-র মাঝে DevTools → Network → Offline দিন। Reconnect message আসে। আবার Online দিলে page reconnect হয়, screen-এর data থাকে। |  |  |
| SM-097 | H: Offline অবস্থায় value বদল, পরে Save | Offline অবস্থায় একটা typed cell (যেমন Pan No) বদলে Tab দিন, Online করুন, reconnect-এর পর Save দিন। DB-তে screen-এর value-টাই save হয়, পুরোনো value না। |  |  |
| SM-098 | H: Offline অবস্থায় Save | Offline অবস্থায় Save দিলে কিছুই save হয় না, আধা-save হয় না। Online করে একবার Save দিলে ঠিকঠাক save হয়, duplicate হয় না। |  |  |
| SM-099 | H: Save চাপার পরেই network কাটা | Save চাপার সাথে সাথে Offline দিন, তারপর Online দিন। Open দিয়ে দেখুন: প্রতিটা row একবারই আছে। আবার Save দিলে নতুন duplicate row হয় না। |  | জানা ঝুঁকি: DB insert-এর পরে কিন্তু draft মোছার আগে circuit মরে গেলে reload করে আবার Save দিলে একই row দুইবার insert হতে পারে |
| SM-100 | H: Circuit মরে page reload | অনেকক্ষণ offline রেখে "Reload" দিতে হলে, reload-এর পর draft থেকে data ফেরত আসে। Save দেওয়ার আগে Open দিয়ে দেখে নিন আগে save হয়েছিল কিনা, যাতে duplicate না হয়। |  |  |
| SM-101 | H: Slow network-এ Save spinner | Slow network-এ Save দিলে পুরো সময় button "Saving..." দেখায় ও disable থাকে, শেষে আবার "Save"। |  |  |
| SM-102 | H: Slow network-এ Open | Slow network-এ Open দিলে load শেষ না হওয়া পর্যন্ত Open/Save disable থাকে, পরে সঠিক data আসে। |  |  |
| SM-103 | H: Slow network-এ dropdown | Slow network-এ Product of Shift বা অন্য dropdown বদলালে select করা value-টাই থাকে, আগের value-তে ফেরত যায় না। |  |  |
| SM-104 | H: Reconnect-এর পর machine data | Network কেটে আবার এলে machine cell-এ focus দিয়ে reading পাঠালে আবার value বসে (SignalR auto reconnect)। |  |  |
| SM-105 | H: Slow network-এ machine reading | Slow network-এ পরপর কয়েকটা reading পাঠালে শেষ reading-টাই cell-এ থাকে, অন্য row-এ যায় না। |  |  |
| SM-106 | H: অনেকক্ষণ idle | Page ৩০ মিনিট খোলা রেখে তারপর data দিয়ে Save দিলে ঠিকঠাক save হয়, না হলে পরিষ্কার message আসে। |  |  |
| SM-107 | I: Data ছাড়া Export | Grid-এ data না থাকলে Export দিলে "No data to export" আসে। |  |  |
| SM-108 | I: Export file | Data থাকলে "SMD_Moisture_yyyyMMdd_HHmmss.xlsx" নামে Excel download হয়, "Data exported successfully" আসে। |  |  |
| SM-109 | I: Export value | Excel-এর column আর value screen-এর সাথে মেলে, খালি শেষ row থাকে না। |  |  |

---

## 3. PMD Fill Value (PMD)

URL: `/pmd/pmdFillValue` · Table: `PMDFillValueDataEntry` · Draft key: `PmdFillValueDraft` · Device: `PMD_FillValue_DialReader (Dial Reading), PMD_FillValue_Balance (Weight)`

| Serial No | Test Name | Expectation | Result (Pass/Fail) | Comments |
| --- | --- | --- | --- | --- |
| FV-001 | A: Page খোলা | Menu থেকে PMD Fill Value খুললে (/pmd/pmdFillValue) page error ছাড়া load হয়। কোনো error toast আসে না। |  |  |
| FV-002 | A: Master data dropdown | Relay, Shift আর grid-এর সব dropdown (Blend ইত্যাদি) শুধু login করা user-এর branch-এর data দেখায়। |  |  |
| FV-003 | A: Default relay | Relay dropdown-এ চলতি relay নিজে থেকে select থাকে। |  |  |
| FV-004 | A: Live clock | Execution Date box-এ সময় প্রতি সেকেন্ডে বদলায়। |  |  |
| FV-005 | A: Night relay-তে search date | রাতের relay-তে (শেষ হয় পরের দিন) দুপুর 12টার আগে page খুললে Search by আগের দিনের তারিখ দেখায়। |  |  |
| FV-006 | A: Shift calendar: entry আছে | Shift Relay Calendar-এ এই তারিখ + relay-র entry থাকলে Shift নিজে থেকে select হয় আর dropdown disable (lock) থাকে। |  |  |
| FV-007 | A: Shift calendar: entry নেই | Calendar-এ entry না থাকলে Shift খালি ("---Choose Shift---") আর বদলানো যায়। |  |  |
| FV-008 | A: Relay বা date বদলালে shift | Relay বা Search by বদলালে Shift আবার calendar থেকে বসে বা খালি হয়। |  |  |
| FV-009 | A: প্রথম খালি row | Grid-এ অন্তত একটা খালি row থাকে। |  |  |
| FV-010 | A: Station select করা নেই | Navbar-এ station select না থাকলে Machine Data box-এ station-সংক্রান্ত message দেখায়। হাতে data দেওয়া যায়। |  |  |
| FV-011 | A: Device status | Dial reader আর balance দুইটার connected/not connected message দেখায়। |  |  |
| FV-012 | A: Navbar-এ station বদলানো | Page খোলা অবস্থায় navbar-এ station বদলালে নতুন station-এর device-এর data আসে, পুরোনোটার না। |  |  |
| FV-013 | B: Relay ছাড়া Open | Relay খালি রেখে Open দিলে "Select Relay" warning আসে। |  |  |
| FV-014 | B: Shift ছাড়া Open | Shift খালি রেখে Open দিলে "Select Shift" warning আসে। |  |  |
| FV-015 | B: Data আছে এমন relay Open | Relay + Shift + তারিখ দিয়ে Open দিলে সেই relay-এর সময়ের (start–end) সব row আসে, আর শেষে একটা খালি row। |  |  |
| FV-016 | B: Data নেই | Data না থাকলে "No Data Found" warning আসে, একটা খালি row থাকে। |  |  |
| FV-017 | B: Night relay window | রাতের relay-তে রাত 12টার পরে দেওয়া data আগের দিনের তারিখ দিয়ে Open করলে আসে। |  |  |
| FV-018 | B: অন্য branch-এর data | অন্য branch-এর data কখনো দেখায় না। |  |  |
| FV-019 | B: Unsaved data নিয়ে Open → Cancel | Data লিখে Save না দিয়ে Open দিলে confirm আসে: "Unsaved changes detected. Opening records now will discard your entries. Do you want to proceed?"। Cancel দিলে লেখা data থাকে। |  |  |
| FV-020 | B: Unsaved data নিয়ে Open → OK | OK দিলে লেখা data মুছে DB-র data load হয়। |  |  |
| FV-021 | B: Open দুইবার দ্রুত click | Open চলাকালীন Open ও Save button disable থাকে। দুইবার click-এ list দুইবার load হয় না, duplicate row দেখায় না। |  |  |
| FV-022 | B: Open-এর পর value মিল | Open-এর পর grid-এর প্রতিটা value DB-র সাথে মেলে (দশমিক সহ)। |  |  |
| FV-023 | C: নতুন row যোগ | শেষ row-এ Blend select করলে নিচে নতুন খালি row আসে। |  |  |
| FV-024 | C: Operation No prefill | খালি Operation No-তে click করলে চলতি yyMM (যেমন 2611) নিজে থেকে বসে। |  |  |
| FV-025 | C: Operation No শুধু digit | অক্ষর বা চিহ্ন লিখলে লেখার সময়ই মুছে যায়, শুধু digit থাকে। |  |  |
| FV-026 | C: Operation No সর্বোচ্চ 7 | ৭টার বেশি digit লেখা যায় না। |  |  |
| FV-027 | C: Operation No 7 না হলে হলুদ | ৭ digit-এর কম হলে box হলুদ (bg-warning) হয়। ৭ হলে স্বাভাবিক। |  |  |
| FV-028 | C: Operation No লেখা | Operation No-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| FV-029 | C: Fill Value Mean লেখা | Fill Value Mean-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| FV-030 | C: Fill Value SD লেখা | Fill Value SD-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| FV-031 | C: Remarks লেখা | Remarks-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| FV-032 | C: Remarks উপরের box-এ | Grid-এর Remarks-এ লিখলে উপরের Remarks box-এও দেখায়। |  |  |
| FV-033 | C: Machine cell-এ হাতে লেখা যায় না | Dial Reading, Sample Wt Actual MC(%) readonly। Keyboard দিয়ে লেখা যায় না। |  |  |
| FV-034 | C: Machine cell focus | Dial Reading-এ click করলে cell highlight (active-listening) হয়। |  |  |
| FV-035 | C: Machine reading: Dial Reading | Dial Reading-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| FV-036 | C: Machine reading: Sample Wt Actual MC(%) | Sample Wt Actual MC(%)-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| FV-037 | C: Focus ছাড়া reading | কোনো machine cell-এ focus না থাকলে device reading কোনো cell-এ বসে না। |  |  |
| FV-038 | C: অন্য device-এর reading | অন্য device type-এর data এলে এই page-এ বসে না (শুধু PMD_FillValue_DialReader (Dial Reading), PMD_FillValue_Balance (Weight))। |  |  |
| FV-039 | C: ভুল format-এর reading | ভাঙা/ভুল reading এলে cell বদলায় না, log-এ "Process Error" বা "parse error" দেখায়। |  |  |
| FV-040 | C: Reading পর cell বদলানো | এক cell-এ reading নিয়ে পরের cell-এ focus দিলে পরের reading পরের cell-এ বসে, আগেরটা বদলায় না। |  |  |
| FV-041 | C: Fill Value at Actual হিসাব | Dial 50, Weight 10 নিলে Fill Value at Actual = π×3×3×(50/10)/10 = 14.137। |  |  |
| FV-042 | C: Fill Value at Standard হিসাব | Moisture Mean M থাকলে Standard = Actual × (100−13.5)/(100−M) × (M/13.5)^0.8, ৩ দশমিক। |  |  |
| FV-043 | C: Moisture Id dropdown | Moisture Id dropdown-এ "--Select--" ছাড়া option নেই। Moisture %/SD খালি থাকে, তাই Fill Value at Standard 0 আসে। Business-এর সাথে মিলিয়ে দেখুন। |  |  |
| FV-044 | C: Dial বা Weight শূন্য | Dial বা Weight 0 হলে Fill Value হিসাব হয় না, error আসে না। |  |  |
| FV-045 | C: Fill Value Mean/SD decimal | Fill Value Mean 12.3, SD 0.4 লিখে save দিলে DB-তে ঠিক একই value। |  |  |
| FV-046 | C: Fill Value Mean/SD বদলালে confirm | Privileged user পুরোনো row-এর Fill Value Mean বা SD বদলালে key-field confirm আসে। |  |  |
| FV-047 | D: Relay বা Shift ছাড়া Save | Relay বা Shift খালি রেখে Save দিলে "Select Relay & Shift" আসে, কিছু save হয় না। |  |  |
| FV-048 | D: খালি grid Save | কোনো row-এ Blend না দিয়ে Save দিলে "No Data to save" বা "No data selected to save." আসে, কিছু save হয় না। |  |  |
| FV-049 | D: Required: Blend আছে, Sampling Point খালি | Save দিলে "Please select Sampling Point" আসে, কোনো row save হয় না। |  |  |
| FV-050 | D: Operation No 7 digit না | কোনো row-এ Operation No খালি বা ৭-এর কম হলে "Operation No must be exactly 7 digits for all entries!" আসে, কোনো row save হয় না। |  |  |
| FV-051 | D: Relay বদলে Save | Relay A-র data Open করে Relay B select করে Save দিলে "Selected Relay does not match the Relay of existing record(s). Relay cannot be changed. Please select the correct Relay and try again." আসে, কিছু save হয় না। |  |  |
| FV-052 | D: Validation fail-এর পর data থাকে | Validation message-এর পর screen-এর লেখা data মুছে যায় না, ঠিক করে আবার Save দেওয়া যায়। |  |  |
| FV-053 | E: নতুন row save | ৩টা নতুন row দিয়ে Save দিলে "3 created successfully." আসে। DB-র PMDFillValueDataEntry-এ ঠিক ৩টা নতুন row হয়। |  |  |
| FV-054 | E: Save value = screen value | Save-এর পর DB-র প্রতিটা column (Operation No, Fill Value Mean, Fill Value SD, Remarks, Dial Reading, Sample Wt Actual MC(%)) screen-এর value-এর সাথে হুবহু মেলে। |  |  |
| FV-055 | E: হিসাবের field save | হিসাব করা field (total, %, moisture ইত্যাদি) DB-তে screen-এর মতোই, দশমিক সহ। |  |  |
| FV-056 | E: Master column | নতুন row-এ RelayId, ShiftId, BranchId, CreatedBy (login user), Created (এখনকার সময়) ঠিক থাকে। |  |  |
| FV-057 | E: Update row | Open করে পুরোনো row-এর একটা editable value বদলে Save দিলে "1 updated successfully." আসে। DB-তে row-এর Id একই থাকে, row সংখ্যা বাড়ে না, LastModifiedBy/LastModified বসে। |  |  |
| FV-058 | E: নতুন + update একসাথে | Open করে ২টা পুরোনো row বদলে আর ১টা নতুন row দিয়ে Save দিলে "1 created & 2 updated successfully." আসে। |  |  |
| FV-059 | E: Duplicate: একই data দুইবার Save | Save-এর পর কিছু না বদলে আবার Save দিলে নতুন row তৈরি হয় না (শুধু update)। DB-তে row সংখ্যা একই থাকে। |  |  |
| FV-060 | E: Duplicate: Save দুইবার দ্রুত click | Save-এ দ্রুত দুইবার বা Enter চেপে ধরে রাখলে একবারই save হয়। Button "Saving..." দেখায় ও disable থাকে। DB-তে duplicate row হয় না। |  |  |
| FV-061 | E: Duplicate: Save-এর পর Open | Save-এর পর আবার Open দিলে প্রতিটা row একবারই দেখায়। |  |  |
| FV-062 | E: শেষ খালি row | শেষের খালি row কখনো DB-তে save হয় না। |  |  |
| FV-063 | E: Select uncheck করা row | Select checkbox uncheck করা row save বা update হয় না। |  |  |
| FV-064 | E: Save-এর পর list reload | Save-এর পর grid DB থেকে নতুন করে load হয়, নতুন row-গুলো এখন saved row হিসেবে দেখায়। |  |  |
| FV-065 | E: Save-এর পর draft মুছে যায় | Save-এর পর F5 দিলে আগের draft ফেরত আসে না (session storage key "PmdFillValueDraft" মুছে যায়)। |  |  |
| FV-066 | E: Success message-এর সময় | Success message list reload-এর আগে আসে, তাই কিছুক্ষণ button-এ "Saving..." থাকতে পারে। Slow network-এ দেখুন কতক্ষণ। |  | এই page-এ toast-এর সময় ঠিক করা হয়নি |
| FV-067 | E: User log | Save-এর পর UserLog-এ "Create"/"Update" entry আসে, TableName = PMDFillValueDataEntry, সংখ্যা ঠিক। |  |  |
| FV-068 | E: Change tracker | Save-এর পর ChangeTracker-এ Create/Update entry আসে। |  |  |
| FV-069 | E: Save error | DB বন্ধ বা service error হলে "Error: ..." বা "Save Error: ..." দেখায়, button আবার Save হয়ে যায়, screen-এর data থাকে। |  |  |
| FV-070 | E: দুই user একসাথে | User A আর B একই relay-তে আলাদা row দিয়ে Save দিলে দুজনের data-ই থাকে, কেউ কারও data মুছে দেয় না। পরে Open করলে সব row দেখায়। |  |  |
| FV-071 | E: Service/API data | Save-এর পর এই data যেসব report বা API (FetchAPI) ব্যবহার করে সেখানে নতুন/বদলানো value আসে। |  |  |
| FV-072 | F: নিজের data, চলতি relay | Normal user নিজের দেওয়া data চলতি relay-এর সময়ের মধ্যে Open করলে cell সাদা আর edit করা যায়। |  |  |
| FV-073 | F: অন্যের data | Normal user অন্যের দেওয়া data Open করলে cell হলুদ, readonly/disabled। |  |  |
| FV-074 | F: নিজের data, পুরোনো relay | Normal user নিজের data relay-এর সময় পার হওয়ার পরে Open করলে cell হলুদ, edit করা যায় না। |  |  |
| FV-075 | F: Lock করা machine cell-এ click | হলুদ machine cell-এ click করলে "You don't have permission to edit this row's data." আসে, reading বসে না। |  |  |
| FV-076 | F: খালি cell সবসময় খোলা | পুরোনো row-এর খালি cell normal user-ও পূরণ করতে পারে। |  |  |
| FV-077 | F: Privileged user সব edit | EditPermission আছে এমন user সব row, সব relay-এর data edit করতে পারে (কোনো হলুদ cell নেই)। |  |  |
| FV-078 | F: Privileged: machine data বদল, Remarks খালি | অন্যের বা পুরোনো row-এর machine data বদলে Remarks খালি রেখে Save দিলে "Remarks is mandatory when changing machine data (Dial Reading / Weight Actual MC%)." আসে, কিছু save হয় না। |  |  |
| FV-079 | F: Privileged: machine data বদল, Remarks সহ | Remarks দিয়ে Save দিলে update হয়। |  |  |
| FV-080 | F: Privileged: key field বদল → Cancel | Key field বদলে Save দিলে confirm আসে: "Key field(s) (Blend / Sampling Point / Operation No) have been changed. Do you want to update?"। Cancel দিলে "Update cancelled." আসে, কিছু save হয় না। |  |  |
| FV-081 | F: Privileged: key field বদল → OK | OK দিলে update হয়, email notification setting অনুযায়ী mail যায়। |  |  |
| FV-082 | F: Email setting নেই | Email notification setting না থাকলে "No active email notification setting found for PMDFillValue page. Email not sent." আসে, তবে data save হয়। |  |  |
| FV-083 | F: Email fail | SMTP fail করলে "Email send failed: ..." আসে, data save থাকে। |  |  |
| FV-084 | F: Normal user নিজের data বদল | Normal user নিজের চলতি relay-এর data বদলালে কোনো confirm বা email আসে না, সরাসরি update হয়। |  |  |
| FV-085 | G: F5 দিলে draft ফেরত | কয়েকটা row লিখে (cell commit করে) F5 দিলে row, Relay, Shift, তারিখ আবার ফেরত আসে। |  |  |
| FV-086 | G: শেষ cell commit না করে F5 | শেষ cell-এ লিখে Tab না দিয়ে সাথে সাথে F5 দিলে ওই শেষ value draft-এ না-ও থাকতে পারে। |  | জানা সীমা |
| FV-087 | G: নতুন tab-এ draft নেই | একই page নতুন tab-এ খুললে অন্য tab-এর draft আসে না (session storage tab অনুযায়ী)। |  |  |
| FV-088 | G: Draft সহ Close → Cancel | Draft থাকা অবস্থায় Close দিলে confirm আসে: "Unsaved changes detected. Closing now will discard your entries. Do you want to proceed?"। Cancel দিলে data থাকে। |  |  |
| FV-089 | G: Draft সহ Close → OK | OK দিলে draft মুছে page reload হয়, grid খালি। |  |  |
| FV-090 | G: Draft ছাড়া Close | কিছু না লিখে Close দিলে confirm ছাড়াই page reload হয়। |  |  |
| FV-091 | H: Operation No দ্রুত লেখা | Slow network-এ (latency 500–1000 ms) Operation No-তে "2611234" দ্রুত লিখে Tab দিন। Box-এ সব ৭ digit থাকে, কোনো digit হারায় বা ক্রম বদলায় না। Save-এর পর DB-তে "2611234"। |  | ঝুঁকি: এই page-এ Operation No এখনো প্রতি keystroke-এ bind হয় (oninput), PMD/SMD Moisture-এর মতো fix হয়নি |
| FV-092 | H: Fill Value Mean দ্রুত লেখা | Slow network-এ Fill Value Mean-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| FV-093 | H: Fill Value SD দ্রুত লেখা | Slow network-এ Fill Value SD-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| FV-094 | H: Remarks দ্রুত লেখা | Slow network-এ Remarks-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| FV-095 | H: অনেক row দ্রুত entry | Slow network-এ ২০টা row দ্রুত লিখে Save দিন। "20 created successfully." আসে, DB-তে ঠিক ২০টা row, প্রতিটার value screen-এর সাথে মেলে। |  |  |
| FV-096 | H: Offline হয়ে আবার Online | Entry-র মাঝে DevTools → Network → Offline দিন। Reconnect message আসে। আবার Online দিলে page reconnect হয়, screen-এর data থাকে। |  |  |
| FV-097 | H: Offline অবস্থায় value বদল, পরে Save | Offline অবস্থায় একটা typed cell বদলে Tab দিন, Online করুন, reconnect-এর পর Save দিন। DB-তে screen-এর value save হয় কিনা দেখুন। |  | ঝুঁকি: এই page-এ Save-এর আগে screen value sync নেই, পুরোনো value save হতে পারে |
| FV-098 | H: Offline অবস্থায় Save | Offline অবস্থায় Save দিলে কিছুই save হয় না, আধা-save হয় না। Online করে একবার Save দিলে ঠিকঠাক save হয়, duplicate হয় না। |  |  |
| FV-099 | H: Save চাপার পরেই network কাটা | Save চাপার সাথে সাথে Offline দিন, তারপর Online দিন। Open দিয়ে দেখুন: প্রতিটা row একবারই আছে। আবার Save দিলে নতুন duplicate row হয় না। |  | জানা ঝুঁকি: DB insert-এর পরে কিন্তু draft মোছার আগে circuit মরে গেলে reload করে আবার Save দিলে একই row দুইবার insert হতে পারে |
| FV-100 | H: Circuit মরে page reload | অনেকক্ষণ offline রেখে "Reload" দিতে হলে, reload-এর পর draft থেকে data ফেরত আসে। Save দেওয়ার আগে Open দিয়ে দেখে নিন আগে save হয়েছিল কিনা, যাতে duplicate না হয়। |  |  |
| FV-101 | H: Slow network-এ Save spinner | Slow network-এ Save দিলে পুরো সময় button "Saving..." দেখায় ও disable থাকে, শেষে আবার "Save"। |  |  |
| FV-102 | H: Slow network-এ Open | Slow network-এ Open দিলে load শেষ না হওয়া পর্যন্ত Open/Save disable থাকে, পরে সঠিক data আসে। |  |  |
| FV-103 | H: Slow network-এ dropdown | Slow network-এ Blend বা অন্য dropdown বদলালে select করা value-টাই থাকে, আগের value-তে ফেরত যায় না। |  |  |
| FV-104 | H: Reconnect-এর পর machine data | Network কেটে আবার এলে machine cell-এ focus দিয়ে reading পাঠালে আবার value বসে (SignalR auto reconnect)। |  |  |
| FV-105 | H: Slow network-এ machine reading | Slow network-এ পরপর কয়েকটা reading পাঠালে শেষ reading-টাই cell-এ থাকে, অন্য row-এ যায় না। |  |  |
| FV-106 | H: অনেকক্ষণ idle | Page ৩০ মিনিট খোলা রেখে তারপর data দিয়ে Save দিলে ঠিকঠাক save হয়, না হলে পরিষ্কার message আসে। |  |  |
| FV-107 | I: Data ছাড়া Export | Grid-এ data না থাকলে Export দিলে "No data to export" আসে। |  |  |
| FV-108 | I: Export file | Data থাকলে "PMD_FillValue_yyyyMMdd_HHmmss.xlsx" নামে Excel download হয়, "Data exported successfully" আসে। |  |  |
| FV-109 | I: Export value | Excel-এর column আর value screen-এর সাথে মেলে, খালি শেষ row থাকে না। |  |  |

---

## 4. PMD PSD (PMD)

URL: `/pmd/pmdPsd` · Table: `PMDPSDDataEntry` · Draft key: `PmdPsdDraft` · Device: `PMD_PSD_Balance`

| Serial No | Test Name | Expectation | Result (Pass/Fail) | Comments |
| --- | --- | --- | --- | --- |
| PS-001 | A: Page খোলা | Menu থেকে PMD PSD খুললে (/pmd/pmdPsd) page error ছাড়া load হয়। কোনো error toast আসে না। |  |  |
| PS-002 | A: Master data dropdown | Relay, Shift আর grid-এর সব dropdown (Blend ইত্যাদি) শুধু login করা user-এর branch-এর data দেখায়। |  |  |
| PS-003 | A: Default relay | Relay dropdown-এ চলতি relay নিজে থেকে select থাকে। |  |  |
| PS-004 | A: Live clock | Execution Date box-এ সময় প্রতি সেকেন্ডে বদলায়। |  |  |
| PS-005 | A: Night relay-তে search date | রাতের relay-তে (শেষ হয় পরের দিন) দুপুর 12টার আগে page খুললে Search by আগের দিনের তারিখ দেখায়। |  |  |
| PS-006 | A: Shift calendar: entry আছে | Shift Relay Calendar-এ এই তারিখ + relay-র entry থাকলে Shift নিজে থেকে select হয় আর dropdown disable (lock) থাকে। |  |  |
| PS-007 | A: Shift calendar: entry নেই | Calendar-এ entry না থাকলে Shift খালি ("---Choose Shift---") আর বদলানো যায়। |  |  |
| PS-008 | A: Relay বা date বদলালে shift | Relay বা Search by বদলালে Shift আবার calendar থেকে বসে বা খালি হয়। |  |  |
| PS-009 | A: প্রথম খালি row | Grid-এ অন্তত একটা খালি row থাকে। |  |  |
| PS-010 | A: Station select করা নেই | Navbar-এ station select না থাকলে Machine Data box-এ station-সংক্রান্ত message দেখায়। হাতে data দেওয়া যায়। |  |  |
| PS-011 | A: Device status | Balance connected/not connected message দেখায়। |  |  |
| PS-012 | A: Navbar-এ station বদলানো | Page খোলা অবস্থায় navbar-এ station বদলালে নতুন station-এর device-এর data আসে, পুরোনোটার না। |  |  |
| PS-013 | B: Relay ছাড়া Open | Relay খালি রেখে Open দিলে "Select Relay" warning আসে। |  |  |
| PS-014 | B: Shift ছাড়া Open | Shift খালি রেখে Open দিলে "Select Shift" warning আসে। |  |  |
| PS-015 | B: Data আছে এমন relay Open | Relay + Shift + তারিখ দিয়ে Open দিলে সেই relay-এর সময়ের (start–end) সব row আসে, আর শেষে একটা খালি row। |  |  |
| PS-016 | B: Data নেই | Data না থাকলে "No Data Found" warning আসে, একটা খালি row থাকে। |  |  |
| PS-017 | B: Night relay window | রাতের relay-তে রাত 12টার পরে দেওয়া data আগের দিনের তারিখ দিয়ে Open করলে আসে। |  |  |
| PS-018 | B: অন্য branch-এর data | অন্য branch-এর data কখনো দেখায় না। |  |  |
| PS-019 | B: Unsaved data নিয়ে Open → Cancel | Data লিখে Save না দিয়ে Open দিলে confirm আসে: "Unsaved changes detected. Opening records now will discard your entries. Do you want to proceed?"। Cancel দিলে লেখা data থাকে। |  |  |
| PS-020 | B: Unsaved data নিয়ে Open → OK | OK দিলে লেখা data মুছে DB-র data load হয়। |  |  |
| PS-021 | B: Open দুইবার দ্রুত click | Open চলাকালীন Open ও Save button disable থাকে। দুইবার click-এ list দুইবার load হয় না, duplicate row দেখায় না। |  |  |
| PS-022 | B: Open-এর পর value মিল | Open-এর পর grid-এর প্রতিটা value DB-র সাথে মেলে (দশমিক সহ)। |  |  |
| PS-023 | C: নতুন row যোগ | শেষ row-এ Blend select করলে নিচে নতুন খালি row আসে। |  |  |
| PS-024 | C: Operation No prefill | খালি Operation No-তে click করলে চলতি yyMM (যেমন 2611) নিজে থেকে বসে। |  |  |
| PS-025 | C: Operation No শুধু digit | অক্ষর বা চিহ্ন লিখলে লেখার সময়ই মুছে যায়, শুধু digit থাকে। |  |  |
| PS-026 | C: Operation No সর্বোচ্চ 7 | ৭টার বেশি digit লেখা যায় না। |  |  |
| PS-027 | C: Operation No 7 না হলে হলুদ | ৭ digit-এর কম হলে box হলুদ (bg-warning) হয়। ৭ হলে স্বাভাবিক। |  |  |
| PS-028 | C: Operation No লেখা | Operation No-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| PS-029 | C: Remarks লেখা | Remarks-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| PS-030 | C: Remarks উপরের box-এ | Grid-এর Remarks-এ লিখলে উপরের Remarks box-এও দেখায়। |  |  |
| PS-031 | C: Machine cell-এ হাতে লেখা যায় না | Above 2.8 mm, Above 2.0 mm, Above 1.4 mm, Above 1 mm, Above 0.71 mm, Above 0.50 mm, On Tray readonly। Keyboard দিয়ে লেখা যায় না। |  |  |
| PS-032 | C: Machine cell focus | Above 2.8 mm-এ click করলে cell highlight (active-listening) হয়। |  |  |
| PS-033 | C: Machine reading: Above 2.8 mm | Above 2.8 mm-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| PS-034 | C: Machine reading: Above 2.0 mm | Above 2.0 mm-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| PS-035 | C: Machine reading: Above 1.4 mm | Above 1.4 mm-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| PS-036 | C: Machine reading: Above 1 mm | Above 1 mm-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| PS-037 | C: Machine reading: Above 0.71 mm | Above 0.71 mm-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| PS-038 | C: Machine reading: Above 0.50 mm | Above 0.50 mm-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| PS-039 | C: Machine reading: On Tray | On Tray-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| PS-040 | C: Focus ছাড়া reading | কোনো machine cell-এ focus না থাকলে device reading কোনো cell-এ বসে না। |  |  |
| PS-041 | C: অন্য device-এর reading | অন্য device type-এর data এলে এই page-এ বসে না (শুধু PMD_PSD_Balance)। |  |  |
| PS-042 | C: ভুল format-এর reading | ভাঙা/ভুল reading এলে cell বদলায় না, log-এ "Process Error" বা "parse error" দেখায়। |  |  |
| PS-043 | C: Reading পর cell বদলানো | এক cell-এ reading নিয়ে পরের cell-এ focus দিলে পরের reading পরের cell-এ বসে, আগেরটা বদলায় না। |  |  |
| PS-044 | C: Total Sample হিসাব | ৭টা sieve: 10, 20, 30, 15, 10, 10, 5 দিলে Total Sample = 100। |  |  |
| PS-045 | C: Sieve % হিসাব | উপরের data-তে Above 2.8 mm (%) = 10, Above 2.0 mm (%) = 20, ... On Tray (%) = 5। |  |  |
| PS-046 | C: Quality Ratio | Quality Ratio (%) = (2.8 + 2.0 + 1.4)/Total ×100 = 60। |  |  |
| PS-047 | C: Less Than 1.0 mm (%) | = (0.71 + 0.50 + On Tray)/Total ×100 = 25। |  |  |
| PS-048 | C: Greater Than 2.0 mm (%) | = (2.8 + 2.0)/Total ×100 = 30। |  |  |
| PS-049 | C: সব sieve খালি | কোনো reading না থাকলে Total ও সব % খালি থাকে। |  |  |
| PS-050 | C: Reading round | Machine reading ৩ দশমিকে round হয়ে বসে। |  |  |
| PS-051 | D: Relay ছাড়া Save | Relay খালি রেখে Save দিলে "Select Relay" আসে, কিছু save হয় না। |  |  |
| PS-052 | D: Shift ছাড়া Save | Shift খালি রেখে Save দিলে "Select Shift" আসে, কিছু save হয় না। |  |  |
| PS-053 | D: খালি grid Save | কোনো row-এ Blend না দিয়ে Save দিলে "No Data to save" বা "No data selected to save." আসে, কিছু save হয় না। |  |  |
| PS-054 | D: Required: Blend আছে, Sampling Point খালি | Save দিলে "Please select Sampling Point" আসে, কোনো row save হয় না। |  |  |
| PS-055 | D: Operation No 7 digit না | কোনো row-এ Operation No খালি বা ৭-এর কম হলে "Operation No must be exactly 7 digits for all entries!" আসে, কোনো row save হয় না। |  |  |
| PS-056 | D: Relay বদলে Save | Relay A-র data Open করে Relay B select করে Save দিলে "Selected Relay does not match the Relay of existing record(s). Relay cannot be changed. Please select the correct Relay and try again." আসে, কিছু save হয় না। |  |  |
| PS-057 | D: Validation fail-এর পর data থাকে | Validation message-এর পর screen-এর লেখা data মুছে যায় না, ঠিক করে আবার Save দেওয়া যায়। |  |  |
| PS-058 | E: নতুন row save | ৩টা নতুন row দিয়ে Save দিলে "3 created successfully." আসে। DB-র PMDPSDDataEntry-এ ঠিক ৩টা নতুন row হয়। |  |  |
| PS-059 | E: Save value = screen value | Save-এর পর DB-র প্রতিটা column (Operation No, Remarks, Above 2.8 mm, Above 2.0 mm, Above 1.4 mm, Above 1 mm, Above 0.71 mm, Above 0.50 mm, On Tray) screen-এর value-এর সাথে হুবহু মেলে। |  |  |
| PS-060 | E: হিসাবের field save | হিসাব করা field (total, %, moisture ইত্যাদি) DB-তে screen-এর মতোই, দশমিক সহ। |  |  |
| PS-061 | E: Master column | নতুন row-এ RelayId, ShiftId, BranchId, CreatedBy (login user), Created (এখনকার সময়) ঠিক থাকে। |  |  |
| PS-062 | E: Update row | Open করে পুরোনো row-এর একটা editable value বদলে Save দিলে "1 updated successfully." আসে। DB-তে row-এর Id একই থাকে, row সংখ্যা বাড়ে না, LastModifiedBy/LastModified বসে। |  |  |
| PS-063 | E: নতুন + update একসাথে | Open করে ২টা পুরোনো row বদলে আর ১টা নতুন row দিয়ে Save দিলে "1 created & 2 updated successfully." আসে। |  |  |
| PS-064 | E: Duplicate: একই data দুইবার Save | Save-এর পর কিছু না বদলে আবার Save দিলে নতুন row তৈরি হয় না (শুধু update)। DB-তে row সংখ্যা একই থাকে। |  |  |
| PS-065 | E: Duplicate: Save দুইবার দ্রুত click | Save-এ দ্রুত দুইবার বা Enter চেপে ধরে রাখলে একবারই save হয়। Button "Saving..." দেখায় ও disable থাকে। DB-তে duplicate row হয় না। |  |  |
| PS-066 | E: Duplicate: Save-এর পর Open | Save-এর পর আবার Open দিলে প্রতিটা row একবারই দেখায়। |  |  |
| PS-067 | E: শেষ খালি row | শেষের খালি row কখনো DB-তে save হয় না। |  |  |
| PS-068 | E: Select uncheck করা row | Select checkbox uncheck করা row save বা update হয় না। |  |  |
| PS-069 | E: Save-এর পর list reload | Save-এর পর grid DB থেকে নতুন করে load হয়, নতুন row-গুলো এখন saved row হিসেবে দেখায়। |  |  |
| PS-070 | E: Save-এর পর draft মুছে যায় | Save-এর পর F5 দিলে আগের draft ফেরত আসে না (session storage key "PmdPsdDraft" মুছে যায়)। |  |  |
| PS-071 | E: Success message-এর সময় | Success message list reload-এর আগে আসে, তাই কিছুক্ষণ button-এ "Saving..." থাকতে পারে। Slow network-এ দেখুন কতক্ষণ। |  | এই page-এ toast-এর সময় ঠিক করা হয়নি |
| PS-072 | E: User log | Save-এর পর UserLog-এ "Create"/"Update" entry আসে, TableName = PMDPSDDataEntry, সংখ্যা ঠিক। |  |  |
| PS-073 | E: Change tracker | Save-এর পর ChangeTracker-এ Create/Update entry আসে। |  |  |
| PS-074 | E: Save error | DB বন্ধ বা service error হলে "Error: ..." বা "Save Error: ..." দেখায়, button আবার Save হয়ে যায়, screen-এর data থাকে। |  |  |
| PS-075 | E: দুই user একসাথে | User A আর B একই relay-তে আলাদা row দিয়ে Save দিলে দুজনের data-ই থাকে, কেউ কারও data মুছে দেয় না। পরে Open করলে সব row দেখায়। |  |  |
| PS-076 | E: Service/API data | Save-এর পর এই data যেসব report বা API (FetchAPI) ব্যবহার করে সেখানে নতুন/বদলানো value আসে। |  |  |
| PS-077 | F: নিজের data, চলতি relay | Normal user নিজের দেওয়া data চলতি relay-এর সময়ের মধ্যে Open করলে cell সাদা আর edit করা যায়। |  |  |
| PS-078 | F: অন্যের data | Normal user অন্যের দেওয়া data Open করলে cell হলুদ, readonly/disabled। |  |  |
| PS-079 | F: নিজের data, পুরোনো relay | Normal user নিজের data relay-এর সময় পার হওয়ার পরে Open করলে cell হলুদ, edit করা যায় না। |  |  |
| PS-080 | F: Lock করা machine cell-এ click | হলুদ machine cell-এ click করলে "You don't have permission to edit this row's data." আসে, reading বসে না। |  |  |
| PS-081 | F: খালি cell সবসময় খোলা | পুরোনো row-এর খালি cell normal user-ও পূরণ করতে পারে। |  |  |
| PS-082 | F: Privileged user সব edit | EditPermission আছে এমন user সব row, সব relay-এর data edit করতে পারে (কোনো হলুদ cell নেই)। |  |  |
| PS-083 | F: Privileged: machine data বদল, Remarks খালি | অন্যের বা পুরোনো row-এর machine data বদলে Remarks খালি রেখে Save দিলে "Remarks is mandatory when changing machine data (PSD readings)." আসে, কিছু save হয় না। |  |  |
| PS-084 | F: Privileged: machine data বদল, Remarks সহ | Remarks দিয়ে Save দিলে update হয়। |  |  |
| PS-085 | F: Privileged: key field বদল → Cancel | Key field বদলে Save দিলে confirm আসে: "Key field(s) (Blend / Sampling Point / Operation No) have been changed. Do you want to update?"। Cancel দিলে "Update cancelled." আসে, কিছু save হয় না। |  |  |
| PS-086 | F: Privileged: key field বদল → OK | OK দিলে update হয়, email notification setting অনুযায়ী mail যায়। |  |  |
| PS-087 | F: Email setting নেই | Email notification setting না থাকলে "No active email notification setting found for PMDPSD page. Email not sent." আসে, তবে data save হয়। |  |  |
| PS-088 | F: Email fail | SMTP fail করলে "Email send failed: ..." আসে, data save থাকে। |  |  |
| PS-089 | F: Normal user নিজের data বদল | Normal user নিজের চলতি relay-এর data বদলালে কোনো confirm বা email আসে না, সরাসরি update হয়। |  |  |
| PS-090 | G: F5 দিলে draft ফেরত | কয়েকটা row লিখে (cell commit করে) F5 দিলে row, Relay, Shift, তারিখ আবার ফেরত আসে। |  |  |
| PS-091 | G: শেষ cell commit না করে F5 | শেষ cell-এ লিখে Tab না দিয়ে সাথে সাথে F5 দিলে ওই শেষ value draft-এ না-ও থাকতে পারে। |  | জানা সীমা |
| PS-092 | G: নতুন tab-এ draft নেই | একই page নতুন tab-এ খুললে অন্য tab-এর draft আসে না (session storage tab অনুযায়ী)। |  |  |
| PS-093 | G: Draft সহ Close → Cancel | Draft থাকা অবস্থায় Close দিলে confirm আসে: "Unsaved changes detected. Closing now will discard your entries. Do you want to proceed?"। Cancel দিলে data থাকে। |  |  |
| PS-094 | G: Draft সহ Close → OK | OK দিলে draft মুছে page reload হয়, grid খালি। |  |  |
| PS-095 | G: Draft ছাড়া Close | কিছু না লিখে Close দিলে confirm ছাড়াই page reload হয়। |  |  |
| PS-096 | H: Operation No দ্রুত লেখা | Slow network-এ (latency 500–1000 ms) Operation No-তে "2611234" দ্রুত লিখে Tab দিন। Box-এ সব ৭ digit থাকে, কোনো digit হারায় বা ক্রম বদলায় না। Save-এর পর DB-তে "2611234"। |  | ঝুঁকি: এই page-এ Operation No এখনো প্রতি keystroke-এ bind হয় (oninput), PMD/SMD Moisture-এর মতো fix হয়নি |
| PS-097 | H: Remarks দ্রুত লেখা | Slow network-এ Remarks-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| PS-098 | H: অনেক row দ্রুত entry | Slow network-এ ২০টা row দ্রুত লিখে Save দিন। "20 created successfully." আসে, DB-তে ঠিক ২০টা row, প্রতিটার value screen-এর সাথে মেলে। |  |  |
| PS-099 | H: Offline হয়ে আবার Online | Entry-র মাঝে DevTools → Network → Offline দিন। Reconnect message আসে। আবার Online দিলে page reconnect হয়, screen-এর data থাকে। |  |  |
| PS-100 | H: Offline অবস্থায় value বদল, পরে Save | Offline অবস্থায় একটা typed cell বদলে Tab দিন, Online করুন, reconnect-এর পর Save দিন। DB-তে screen-এর value save হয় কিনা দেখুন। |  | ঝুঁকি: এই page-এ Save-এর আগে screen value sync নেই, পুরোনো value save হতে পারে |
| PS-101 | H: Offline অবস্থায় Save | Offline অবস্থায় Save দিলে কিছুই save হয় না, আধা-save হয় না। Online করে একবার Save দিলে ঠিকঠাক save হয়, duplicate হয় না। |  |  |
| PS-102 | H: Save চাপার পরেই network কাটা | Save চাপার সাথে সাথে Offline দিন, তারপর Online দিন। Open দিয়ে দেখুন: প্রতিটা row একবারই আছে। আবার Save দিলে নতুন duplicate row হয় না। |  | জানা ঝুঁকি: DB insert-এর পরে কিন্তু draft মোছার আগে circuit মরে গেলে reload করে আবার Save দিলে একই row দুইবার insert হতে পারে |
| PS-103 | H: Circuit মরে page reload | অনেকক্ষণ offline রেখে "Reload" দিতে হলে, reload-এর পর draft থেকে data ফেরত আসে। Save দেওয়ার আগে Open দিয়ে দেখে নিন আগে save হয়েছিল কিনা, যাতে duplicate না হয়। |  |  |
| PS-104 | H: Slow network-এ Save spinner | Slow network-এ Save দিলে পুরো সময় button "Saving..." দেখায় ও disable থাকে, শেষে আবার "Save"। |  |  |
| PS-105 | H: Slow network-এ Open | Slow network-এ Open দিলে load শেষ না হওয়া পর্যন্ত Open/Save disable থাকে, পরে সঠিক data আসে। |  |  |
| PS-106 | H: Slow network-এ dropdown | Slow network-এ Blend বা অন্য dropdown বদলালে select করা value-টাই থাকে, আগের value-তে ফেরত যায় না। |  |  |
| PS-107 | H: Reconnect-এর পর machine data | Network কেটে আবার এলে machine cell-এ focus দিয়ে reading পাঠালে আবার value বসে (SignalR auto reconnect)। |  |  |
| PS-108 | H: Slow network-এ machine reading | Slow network-এ পরপর কয়েকটা reading পাঠালে শেষ reading-টাই cell-এ থাকে, অন্য row-এ যায় না। |  |  |
| PS-109 | H: অনেকক্ষণ idle | Page ৩০ মিনিট খোলা রেখে তারপর data দিয়ে Save দিলে ঠিকঠাক save হয়, না হলে পরিষ্কার message আসে। |  |  |
| PS-110 | I: Data ছাড়া Export | Grid-এ data না থাকলে Export দিলে "No data to export" আসে। |  |  |
| PS-111 | I: Export file | Data থাকলে "PMD_PSD_yyyyMMdd_HHmmss.xlsx" নামে Excel download হয়, "Data exported successfully" আসে। |  |  |
| PS-112 | I: Export value | Excel-এর column আর value screen-এর সাথে মেলে, খালি শেষ row থাকে না। |  |  |

---

## 5. PMD PSD (SMD) (PMD)

URL: `/pmd/PmdPsdSmd` · Table: `PmdPsdSmdDataEntry` · Draft key: `PmdPsdSmdDraft` · Device: `SMD_PSD_Balance`

| Serial No | Test Name | Expectation | Result (Pass/Fail) | Comments |
| --- | --- | --- | --- | --- |
| PX-001 | A: Page খোলা | Menu থেকে PMD PSD (SMD) খুললে (/pmd/PmdPsdSmd) page error ছাড়া load হয়। কোনো error toast আসে না। |  |  |
| PX-002 | A: Master data dropdown | Relay, Shift আর grid-এর সব dropdown (Brand ইত্যাদি) শুধু login করা user-এর branch-এর data দেখায়। |  |  |
| PX-003 | A: Default relay | Relay dropdown-এ চলতি relay নিজে থেকে select থাকে। |  |  |
| PX-004 | A: Live clock | Execution Date box-এ সময় প্রতি সেকেন্ডে বদলায়। |  |  |
| PX-005 | A: Night relay-তে search date | রাতের relay-তে (শেষ হয় পরের দিন) দুপুর 12টার আগে page খুললে Search By Form আগের দিনের তারিখ দেখায়। |  |  |
| PX-006 | A: Shift calendar: entry আছে | Shift Relay Calendar-এ এই তারিখ + relay-র entry থাকলে Shift নিজে থেকে select হয় আর dropdown disable (lock) থাকে। |  |  |
| PX-007 | A: Shift calendar: entry নেই | Calendar-এ entry না থাকলে Shift খালি ("---Choose Shift---") আর বদলানো যায়। |  |  |
| PX-008 | A: Relay বা date বদলালে shift | Relay বা Search By Form বদলালে Shift আবার calendar থেকে বসে বা খালি হয়। |  |  |
| PX-009 | A: প্রথম খালি row | Grid-এ অন্তত একটা খালি row থাকে। |  |  |
| PX-010 | A: Station select করা নেই | Navbar-এ station select না থাকলে Machine Data box-এ station-সংক্রান্ত message দেখায়। হাতে data দেওয়া যায়। |  |  |
| PX-011 | A: Device status | Balance connected/not connected message দেখায়। |  |  |
| PX-012 | A: Navbar-এ station বদলানো | Page খোলা অবস্থায় navbar-এ station বদলালে নতুন station-এর device-এর data আসে, পুরোনোটার না। |  |  |
| PX-013 | B: Relay ছাড়া Open | Relay খালি রেখে Open দিলে "Select Relay" warning আসে। |  |  |
| PX-014 | B: Shift ছাড়া Open | Shift খালি রেখে Open দিলে "Select Shift" warning আসে। |  |  |
| PX-015 | B: Data আছে এমন relay Open | Relay + Shift + তারিখ দিয়ে Open দিলে সেই relay-এর সময়ের (start–end) সব row আসে, আর শেষে একটা খালি row। |  |  |
| PX-016 | B: Data নেই | Data না থাকলে "No Data Found" warning আসে, একটা খালি row থাকে। |  |  |
| PX-017 | B: Night relay window | রাতের relay-তে রাত 12টার পরে দেওয়া data আগের দিনের তারিখ দিয়ে Open করলে আসে। |  |  |
| PX-018 | B: অন্য branch-এর data | অন্য branch-এর data কখনো দেখায় না। |  |  |
| PX-019 | B: Unsaved data নিয়ে Open → Cancel | Data লিখে Save না দিয়ে Open দিলে confirm আসে: "Unsaved changes detected. Opening records now will discard your entries. Do you want to proceed?"। Cancel দিলে লেখা data থাকে। |  |  |
| PX-020 | B: Unsaved data নিয়ে Open → OK | OK দিলে লেখা data মুছে DB-র data load হয়। |  |  |
| PX-021 | B: Open দুইবার দ্রুত click | Open চলাকালীন Open ও Save button disable থাকে। দুইবার click-এ list দুইবার load হয় না, duplicate row দেখায় না। |  |  |
| PX-022 | B: Open-এর পর value মিল | Open-এর পর grid-এর প্রতিটা value DB-র সাথে মেলে (দশমিক সহ)। |  |  |
| PX-023 | C: নতুন row যোগ | শেষ row-এ Brand select করলে নিচে নতুন খালি row আসে। |  |  |
| PX-024 | C: Operation No prefill | খালি Operation No-তে click করলে চলতি yyMM (যেমন 2611) নিজে থেকে বসে। |  |  |
| PX-025 | C: Operation No শুধু digit | অক্ষর বা চিহ্ন লিখলে লেখার সময়ই মুছে যায়, শুধু digit থাকে। |  |  |
| PX-026 | C: Operation No সর্বোচ্চ 7 | ৭টার বেশি digit লেখা যায় না। |  |  |
| PX-027 | C: Operation No 7 না হলে হলুদ | ৭ digit-এর কম হলে box হলুদ (bg-warning) হয়। ৭ হলে স্বাভাবিক। |  |  |
| PX-028 | C: Operation No লেখা | Operation No-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| PX-029 | C: Remarks লেখা | Remarks-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| PX-030 | C: Remarks উপরের box-এ | Grid-এর Remarks-এ লিখলে উপরের Remarks box-এও দেখায়। |  |  |
| PX-031 | C: Machine cell-এ হাতে লেখা যায় না | Above 2.8 mm, Above 2.0 mm, Above 1.4 mm, Above 1 mm, Above 0.71 mm, Above 0.50 mm, On Tray readonly। Keyboard দিয়ে লেখা যায় না। |  |  |
| PX-032 | C: Machine cell focus | Above 2.8 mm-এ click করলে cell highlight (active-listening) হয়। |  |  |
| PX-033 | C: Machine reading: Above 2.8 mm | Above 2.8 mm-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| PX-034 | C: Machine reading: Above 2.0 mm | Above 2.0 mm-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| PX-035 | C: Machine reading: Above 1.4 mm | Above 1.4 mm-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| PX-036 | C: Machine reading: Above 1 mm | Above 1 mm-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| PX-037 | C: Machine reading: Above 0.71 mm | Above 0.71 mm-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| PX-038 | C: Machine reading: Above 0.50 mm | Above 0.50 mm-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| PX-039 | C: Machine reading: On Tray | On Tray-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| PX-040 | C: Focus ছাড়া reading | কোনো machine cell-এ focus না থাকলে device reading কোনো cell-এ বসে না। |  |  |
| PX-041 | C: অন্য device-এর reading | অন্য device type-এর data এলে এই page-এ বসে না (শুধু SMD_PSD_Balance)। |  |  |
| PX-042 | C: ভুল format-এর reading | ভাঙা/ভুল reading এলে cell বদলায় না, log-এ "Process Error" বা "parse error" দেখায়। |  |  |
| PX-043 | C: Reading পর cell বদলানো | এক cell-এ reading নিয়ে পরের cell-এ focus দিলে পরের reading পরের cell-এ বসে, আগেরটা বদলায় না। |  |  |
| PX-044 | C: Total Sample ও % হিসাব | ৭টা sieve: 10, 20, 30, 15, 10, 10, 5 দিলে Total = 100, প্রতিটা % = নিজের value। |  |  |
| PX-045 | C: Quality Ratio / <1.0 / >2.0 | Quality Ratio = 60, Less Than 1.0 mm = 25, Greater Than 2.0 mm = 30। |  |  |
| PX-046 | C: Moisture Id dropdown | Moisture Id-তে "--Select--" ছাড়া option নেই। Moisture %, Moisture SD খালি থাকে। Business-এর সাথে মিলিয়ে দেখুন। |  |  |
| PX-047 | C: Validation-এর ক্রম | Operation No ভুল আর Module খালি একসাথে থাকলে আগে Operation No-এর message আসে। |  |  |
| PX-048 | C: Moisture %/Mean round | Open করলে DB-র Moisture %/Mean ৩ দশমিকে দেখায়। |  |  |
| PX-049 | D: Relay ছাড়া Save | Relay খালি রেখে Save দিলে "Select Relay" আসে, কিছু save হয় না। |  |  |
| PX-050 | D: Shift ছাড়া Save | Shift খালি রেখে Save দিলে "Select Shift" আসে, কিছু save হয় না। |  |  |
| PX-051 | D: খালি grid Save | কোনো row-এ Brand না দিয়ে Save দিলে "No Data to save" বা "No data selected to save." আসে, কিছু save হয় না। |  |  |
| PX-052 | D: Required: Brand আছে, Module বা Sampling Point খালি | Save দিলে "Please select Module and Sampling Point" আসে, কোনো row save হয় না। |  |  |
| PX-053 | D: Operation No 7 digit না | কোনো row-এ Operation No খালি বা ৭-এর কম হলে "Operation No must be exactly 7 digits for all entries!" আসে, কোনো row save হয় না। |  |  |
| PX-054 | D: Relay বদলে Save | Relay A-র data Open করে Relay B select করে Save দিলে "Selected Relay does not match the Relay of existing record(s). Relay cannot be changed. Please select the correct Relay and try again." আসে, কিছু save হয় না। |  |  |
| PX-055 | D: Validation fail-এর পর data থাকে | Validation message-এর পর screen-এর লেখা data মুছে যায় না, ঠিক করে আবার Save দেওয়া যায়। |  |  |
| PX-056 | E: নতুন row save | ৩টা নতুন row দিয়ে Save দিলে "3 created successfully." আসে। DB-র PmdPsdSmdDataEntry-এ ঠিক ৩টা নতুন row হয়। |  |  |
| PX-057 | E: Save value = screen value | Save-এর পর DB-র প্রতিটা column (Operation No, Remarks, Above 2.8 mm, Above 2.0 mm, Above 1.4 mm, Above 1 mm, Above 0.71 mm, Above 0.50 mm, On Tray) screen-এর value-এর সাথে হুবহু মেলে। |  |  |
| PX-058 | E: হিসাবের field save | হিসাব করা field (total, %, moisture ইত্যাদি) DB-তে screen-এর মতোই, দশমিক সহ। |  |  |
| PX-059 | E: Master column | নতুন row-এ RelayId, ShiftId, BranchId, CreatedBy (login user), Created (এখনকার সময়) ঠিক থাকে। |  |  |
| PX-060 | E: Update row | Open করে পুরোনো row-এর একটা editable value বদলে Save দিলে "1 updated successfully." আসে। DB-তে row-এর Id একই থাকে, row সংখ্যা বাড়ে না, LastModifiedBy/LastModified বসে। |  |  |
| PX-061 | E: নতুন + update একসাথে | Open করে ২টা পুরোনো row বদলে আর ১টা নতুন row দিয়ে Save দিলে "1 created & 2 updated successfully." আসে। |  |  |
| PX-062 | E: Duplicate: একই data দুইবার Save | Save-এর পর কিছু না বদলে আবার Save দিলে নতুন row তৈরি হয় না (শুধু update)। DB-তে row সংখ্যা একই থাকে। |  |  |
| PX-063 | E: Duplicate: Save দুইবার দ্রুত click | Save-এ দ্রুত দুইবার বা Enter চেপে ধরে রাখলে একবারই save হয়। Button "Saving..." দেখায় ও disable থাকে। DB-তে duplicate row হয় না। |  |  |
| PX-064 | E: Duplicate: Save-এর পর Open | Save-এর পর আবার Open দিলে প্রতিটা row একবারই দেখায়। |  |  |
| PX-065 | E: শেষ খালি row | শেষের খালি row কখনো DB-তে save হয় না। |  |  |
| PX-066 | E: Select uncheck করা row | Select checkbox uncheck করা row save বা update হয় না। |  |  |
| PX-067 | E: Save-এর পর list reload | Save-এর পর grid DB থেকে নতুন করে load হয়, নতুন row-গুলো এখন saved row হিসেবে দেখায়। |  |  |
| PX-068 | E: Save-এর পর draft মুছে যায় | Save-এর পর F5 দিলে আগের draft ফেরত আসে না (session storage key "PmdPsdSmdDraft" মুছে যায়)। |  |  |
| PX-069 | E: Success message-এর সময় | Success message list reload-এর আগে আসে, তাই কিছুক্ষণ button-এ "Saving..." থাকতে পারে। Slow network-এ দেখুন কতক্ষণ। |  | এই page-এ toast-এর সময় ঠিক করা হয়নি |
| PX-070 | E: User log | Save-এর পর UserLog-এ "Create"/"Update" entry আসে, TableName = PmdPsdSmdDataEntry, সংখ্যা ঠিক। |  |  |
| PX-071 | E: Change tracker | Save-এর পর ChangeTracker-এ Create/Update entry আসে। |  |  |
| PX-072 | E: Save error | DB বন্ধ বা service error হলে "Error: ..." বা "Save Error: ..." দেখায়, button আবার Save হয়ে যায়, screen-এর data থাকে। |  |  |
| PX-073 | E: দুই user একসাথে | User A আর B একই relay-তে আলাদা row দিয়ে Save দিলে দুজনের data-ই থাকে, কেউ কারও data মুছে দেয় না। পরে Open করলে সব row দেখায়। |  |  |
| PX-074 | E: Service/API data | Save-এর পর এই data যেসব report বা API (FetchAPI) ব্যবহার করে সেখানে নতুন/বদলানো value আসে। |  |  |
| PX-075 | F: নিজের data, চলতি relay | Normal user নিজের দেওয়া data চলতি relay-এর সময়ের মধ্যে Open করলে cell সাদা আর edit করা যায়। |  |  |
| PX-076 | F: অন্যের data | Normal user অন্যের দেওয়া data Open করলে cell হলুদ, readonly/disabled। |  |  |
| PX-077 | F: নিজের data, পুরোনো relay | Normal user নিজের data relay-এর সময় পার হওয়ার পরে Open করলে cell হলুদ, edit করা যায় না। |  |  |
| PX-078 | F: Lock করা machine cell-এ click | হলুদ machine cell-এ click করলে "You don't have permission to edit this row's data." আসে, reading বসে না। |  |  |
| PX-079 | F: খালি cell সবসময় খোলা | পুরোনো row-এর খালি cell normal user-ও পূরণ করতে পারে। |  |  |
| PX-080 | F: Privileged user সব edit | EditPermission আছে এমন user সব row, সব relay-এর data edit করতে পারে (কোনো হলুদ cell নেই)। |  |  |
| PX-081 | F: Privileged: machine data বদল, Remarks খালি | অন্যের বা পুরোনো row-এর machine data বদলে Remarks খালি রেখে Save দিলে "Remarks is mandatory when changing machine data (PSD readings)." আসে, কিছু save হয় না। |  |  |
| PX-082 | F: Privileged: machine data বদল, Remarks সহ | Remarks দিয়ে Save দিলে update হয়। |  |  |
| PX-083 | F: Privileged: key field বদল → Cancel | Key field বদলে Save দিলে confirm আসে: "Key field(s) (Brand / Module / Sampling Point / Operation No) have been changed. Do you want to update?"। Cancel দিলে "Update cancelled." আসে, কিছু save হয় না। |  |  |
| PX-084 | F: Privileged: key field বদল → OK | OK দিলে update হয়, email notification setting অনুযায়ী mail যায়। |  |  |
| PX-085 | F: Email setting নেই | Email notification setting না থাকলে "No active email notification setting found for PMDPSDSMD page. Email not sent." আসে, তবে data save হয়। |  |  |
| PX-086 | F: Email fail | SMTP fail করলে "Email send failed: ..." আসে, data save থাকে। |  |  |
| PX-087 | F: Normal user নিজের data বদল | Normal user নিজের চলতি relay-এর data বদলালে কোনো confirm বা email আসে না, সরাসরি update হয়। |  |  |
| PX-088 | G: F5 দিলে draft ফেরত | কয়েকটা row লিখে (cell commit করে) F5 দিলে row, Relay, Shift, তারিখ আবার ফেরত আসে। |  |  |
| PX-089 | G: শেষ cell commit না করে F5 | শেষ cell-এ লিখে Tab না দিয়ে সাথে সাথে F5 দিলে ওই শেষ value draft-এ না-ও থাকতে পারে। |  | জানা সীমা |
| PX-090 | G: নতুন tab-এ draft নেই | একই page নতুন tab-এ খুললে অন্য tab-এর draft আসে না (session storage tab অনুযায়ী)। |  |  |
| PX-091 | G: Draft সহ Close → Cancel | Draft থাকা অবস্থায় Close দিলে confirm আসে: "Unsaved changes detected. Closing now will discard your entries. Do you want to proceed?"। Cancel দিলে data থাকে। |  |  |
| PX-092 | G: Draft সহ Close → OK | OK দিলে draft মুছে page reload হয়, grid খালি। |  |  |
| PX-093 | G: Draft ছাড়া Close | কিছু না লিখে Close দিলে confirm ছাড়াই page reload হয়। |  |  |
| PX-094 | H: Operation No দ্রুত লেখা | Slow network-এ (latency 500–1000 ms) Operation No-তে "2611234" দ্রুত লিখে Tab দিন। Box-এ সব ৭ digit থাকে, কোনো digit হারায় বা ক্রম বদলায় না। Save-এর পর DB-তে "2611234"। |  | ঝুঁকি: এই page-এ Operation No এখনো প্রতি keystroke-এ bind হয় (oninput), PMD/SMD Moisture-এর মতো fix হয়নি |
| PX-095 | H: Remarks দ্রুত লেখা | Slow network-এ Remarks-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| PX-096 | H: অনেক row দ্রুত entry | Slow network-এ ২০টা row দ্রুত লিখে Save দিন। "20 created successfully." আসে, DB-তে ঠিক ২০টা row, প্রতিটার value screen-এর সাথে মেলে। |  |  |
| PX-097 | H: Offline হয়ে আবার Online | Entry-র মাঝে DevTools → Network → Offline দিন। Reconnect message আসে। আবার Online দিলে page reconnect হয়, screen-এর data থাকে। |  |  |
| PX-098 | H: Offline অবস্থায় value বদল, পরে Save | Offline অবস্থায় একটা typed cell বদলে Tab দিন, Online করুন, reconnect-এর পর Save দিন। DB-তে screen-এর value save হয় কিনা দেখুন। |  | ঝুঁকি: এই page-এ Save-এর আগে screen value sync নেই, পুরোনো value save হতে পারে |
| PX-099 | H: Offline অবস্থায় Save | Offline অবস্থায় Save দিলে কিছুই save হয় না, আধা-save হয় না। Online করে একবার Save দিলে ঠিকঠাক save হয়, duplicate হয় না। |  |  |
| PX-100 | H: Save চাপার পরেই network কাটা | Save চাপার সাথে সাথে Offline দিন, তারপর Online দিন। Open দিয়ে দেখুন: প্রতিটা row একবারই আছে। আবার Save দিলে নতুন duplicate row হয় না। |  | জানা ঝুঁকি: DB insert-এর পরে কিন্তু draft মোছার আগে circuit মরে গেলে reload করে আবার Save দিলে একই row দুইবার insert হতে পারে |
| PX-101 | H: Circuit মরে page reload | অনেকক্ষণ offline রেখে "Reload" দিতে হলে, reload-এর পর draft থেকে data ফেরত আসে। Save দেওয়ার আগে Open দিয়ে দেখে নিন আগে save হয়েছিল কিনা, যাতে duplicate না হয়। |  |  |
| PX-102 | H: Slow network-এ Save spinner | Slow network-এ Save দিলে পুরো সময় button "Saving..." দেখায় ও disable থাকে, শেষে আবার "Save"। |  |  |
| PX-103 | H: Slow network-এ Open | Slow network-এ Open দিলে load শেষ না হওয়া পর্যন্ত Open/Save disable থাকে, পরে সঠিক data আসে। |  |  |
| PX-104 | H: Slow network-এ dropdown | Slow network-এ Brand বা অন্য dropdown বদলালে select করা value-টাই থাকে, আগের value-তে ফেরত যায় না। |  |  |
| PX-105 | H: Reconnect-এর পর machine data | Network কেটে আবার এলে machine cell-এ focus দিয়ে reading পাঠালে আবার value বসে (SignalR auto reconnect)। |  |  |
| PX-106 | H: Slow network-এ machine reading | Slow network-এ পরপর কয়েকটা reading পাঠালে শেষ reading-টাই cell-এ থাকে, অন্য row-এ যায় না। |  |  |
| PX-107 | H: অনেকক্ষণ idle | Page ৩০ মিনিট খোলা রেখে তারপর data দিয়ে Save দিলে ঠিকঠাক save হয়, না হলে পরিষ্কার message আসে। |  |  |
| PX-108 | I: Data ছাড়া Export | Grid-এ data না থাকলে Export দিলে "No data to export" আসে। |  |  |
| PX-109 | I: Export file | Data থাকলে "PMD_PSD_SMD_yyyyMMdd_HHmmss.xlsx" নামে Excel download হয়, "Data exported successfully" আসে। |  |  |
| PX-110 | I: Export value | Excel-এর column আর value screen-এর সাথে মেলে, খালি শেষ row থাকে না। |  |  |

---

## 6. SMD Firmness (SMD)

URL: `/smd/firmness` · Table: `FirmnessDataEntry` · Draft key: `SmdFirmnessDraft` · Device: `SMD_Firmness_DialReader (Dial), SMD_Firmness_Balance (Weight)`

| Serial No | Test Name | Expectation | Result (Pass/Fail) | Comments |
| --- | --- | --- | --- | --- |
| FI-001 | A: Page খোলা | Menu থেকে SMD Firmness খুললে (/smd/firmness) page error ছাড়া load হয়। কোনো error toast আসে না। |  |  |
| FI-002 | A: Master data dropdown | Relay, Shift আর grid-এর সব dropdown (Brand + Module Name ইত্যাদি) শুধু login করা user-এর branch-এর data দেখায়। |  |  |
| FI-003 | A: Default relay | Relay dropdown-এ চলতি relay নিজে থেকে select থাকে। |  |  |
| FI-004 | A: Live clock | Execution Date box-এ সময় প্রতি সেকেন্ডে বদলায়। |  |  |
| FI-005 | A: Night relay-তে search date | রাতের relay-তে (শেষ হয় পরের দিন) দুপুর 12টার আগে page খুললে Search by আগের দিনের তারিখ দেখায়। |  |  |
| FI-006 | A: Shift calendar: entry আছে | Shift Relay Calendar-এ এই তারিখ + relay-র entry থাকলে Shift নিজে থেকে select হয় আর dropdown disable (lock) থাকে। |  |  |
| FI-007 | A: Shift calendar: entry নেই | Calendar-এ entry না থাকলে Shift খালি ("---Choose Shift---") আর বদলানো যায়। |  |  |
| FI-008 | A: Relay বা date বদলালে shift | Relay বা Search by বদলালে Shift আবার calendar থেকে বসে বা খালি হয়। |  |  |
| FI-009 | A: প্রথম খালি row | Grid-এ অন্তত একটা খালি row থাকে। |  |  |
| FI-010 | A: Station select করা নেই | Navbar-এ station select না থাকলে Machine Data box-এ station-সংক্রান্ত message দেখায়। হাতে data দেওয়া যায়। |  |  |
| FI-011 | A: Device status | Dial reader আর balance-এর connected/not connected message দেখায়। |  |  |
| FI-012 | A: Navbar-এ station বদলানো | Page খোলা অবস্থায় navbar-এ station বদলালে নতুন station-এর device-এর data আসে, পুরোনোটার না। |  |  |
| FI-013 | B: Relay ছাড়া Open | Relay খালি রেখে Open দিলে "Select Relay" warning আসে। |  |  |
| FI-014 | B: Shift ছাড়া Open | Shift খালি রেখে Open দিলে "Select Shift" warning আসে। |  |  |
| FI-015 | B: Data আছে এমন relay Open | Relay + Shift + তারিখ দিয়ে Open দিলে সেই relay-এর সময়ের (start–end) সব row আসে, আর শেষে একটা খালি row। |  |  |
| FI-016 | B: Data নেই | Data না থাকলে "No Data Found" বা "No existing data found. Starting with new entry." আসে, একটা খালি row থাকে। |  |  |
| FI-017 | B: Night relay window | রাতের relay-তে রাত 12টার পরে দেওয়া data আগের দিনের তারিখ দিয়ে Open করলে আসে। |  |  |
| FI-018 | B: অন্য branch-এর data | অন্য branch-এর data কখনো দেখায় না। |  |  |
| FI-019 | B: Unsaved data নিয়ে Open → Cancel | Data লিখে Save না দিয়ে Open দিলে confirm আসে: "Unsaved changes detected. Opening records now will discard your entries. Do you want to proceed?"। Cancel দিলে লেখা data থাকে। |  |  |
| FI-020 | B: Unsaved data নিয়ে Open → OK | OK দিলে লেখা data মুছে DB-র data load হয়। |  |  |
| FI-021 | B: Open দুইবার দ্রুত click | Open চলাকালীন Open ও Save button disable থাকে। দুইবার click-এ list দুইবার load হয় না, duplicate row দেখায় না। |  |  |
| FI-022 | B: Open-এর পর value মিল | Open-এর পর grid-এর প্রতিটা value DB-র সাথে মেলে (দশমিক সহ)। |  |  |
| FI-023 | C: নতুন row যোগ | শেষ row-এ Module Name select করলে নিচে নতুন খালি row আসে। |  |  |
| FI-024 | C: Operation No prefill | খালি Operation No-তে click করলে চলতি yyMM (যেমন 2611) নিজে থেকে বসে। |  |  |
| FI-025 | C: Operation No শুধু digit | অক্ষর বা চিহ্ন লিখলে লেখার সময়ই মুছে যায়, শুধু digit থাকে। |  |  |
| FI-026 | C: Operation No সর্বোচ্চ 7 | ৭টার বেশি digit লেখা যায় না। |  |  |
| FI-027 | C: Operation No 7 না হলে হলুদ | ৭ digit-এর কম হলে box হলুদ (bg-warning) হয়। ৭ হলে স্বাভাবিক। |  |  |
| FI-028 | C: Operation No লেখা | Operation No-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| FI-029 | C: Circumference Mean (mm) লেখা | Circumference Mean (mm)-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| FI-030 | C: Circumference SD (mm) লেখা | Circumference SD (mm)-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| FI-031 | C: Remarks লেখা | Remarks-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| FI-032 | C: Remarks উপরের box-এ | Grid-এর Remarks-এ লিখলে উপরের Remarks box-এ দেখায় কিনা দেখুন। |  |  |
| FI-033 | C: Machine cell-এ হাতে লেখা যায় না | Dial Reading, Non Tobacco Weight (g/10 Sticks) readonly। Keyboard দিয়ে লেখা যায় না। |  |  |
| FI-034 | C: Machine cell focus | Dial Reading-এ click করলে cell highlight (active-listening) হয়। |  |  |
| FI-035 | C: Machine reading: Dial Reading | Dial Reading-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| FI-036 | C: Machine reading: Non Tobacco Weight (g/10 Sticks) | Non Tobacco Weight (g/10 Sticks)-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| FI-037 | C: Focus ছাড়া reading | কোনো machine cell-এ focus না থাকলে device reading কোনো cell-এ বসে না। |  |  |
| FI-038 | C: অন্য device-এর reading | অন্য device type-এর data এলে এই page-এ বসে না (শুধু SMD_Firmness_DialReader (Dial), SMD_Firmness_Balance (Weight))। |  |  |
| FI-039 | C: ভুল format-এর reading | ভাঙা/ভুল reading এলে cell বদলায় না, log-এ "Process Error" বা "parse error" দেখায়। |  |  |
| FI-040 | C: Reading পর cell বদলানো | এক cell-এ reading নিয়ে পরের cell-এ focus দিলে পরের reading পরের cell-এ বসে, আগেরটা বদলায় না। |  |  |
| FI-041 | C: Firmness at Actual হিসাব | Dial 5, Circumference Mean 24.5 নিলে Firmness Actual = 5×100/(24.5/π) = 64.114। |  |  |
| FI-042 | C: Firmness at Standard হিসাব | Moisture Mean M > 0 হলে Standard = 100 − (100 − Actual) × (M/13.5)^−1.6, ৩ দশমিক। M = 0 হলে 0। |  |  |
| FI-043 | C: Non tobacco mg/stick | Non Tobacco Weight 0.85 g/10 sticks হলে mg/stick = 85.0। |  |  |
| FI-044 | C: Circumference বদলালে হিসাব | Circumference Mean বদলে Tab দিলে Firmness আবার হিসাব হয়। |  |  |
| FI-045 | C: Dial বা Circumference 0 | Firmness Actual = 0 দেখায়, error আসে না। |  |  |
| FI-046 | C: Cigs M.C.Id dropdown | Cigs M.C.Id-এ option আসে কিনা আর Moisture Mean/SD বসে কিনা দেখুন। |  |  |
| FI-047 | C: Open-এ data নেই | "No Data Found" বা "No existing data found. Starting with new entry." আসে, আর একটা খালি row থাকে। |  |  |
| FI-048 | D: Relay ছাড়া Save | Relay খালি রেখে Save দিলে "Select Relay" আসে, কিছু save হয় না। |  |  |
| FI-049 | D: Shift ছাড়া Save | Shift খালি রেখে Save দিলে "Select Shift" আসে, কিছু save হয় না। |  |  |
| FI-050 | D: খালি grid Save | কোনো row-এ Brand + Module Name না দিয়ে Save দিলে "No data to save" বা "No data selected to save." আসে, কিছু save হয় না। |  |  |
| FI-051 | D: Required: Module আছে, Brand খালি | Save দিলে "Please select Brand" আসে, কোনো row save হয় না। |  |  |
| FI-052 | D: Required: Brand আছে, Module Name খালি | Save দিলে "Please select Module Name" আসে, কোনো row save হয় না। |  |  |
| FI-053 | D: Operation No 7 digit না | কোনো row-এ Operation No খালি বা ৭-এর কম হলে "Operation No must be exactly 7 digits for all entries!" আসে, কোনো row save হয় না। |  |  |
| FI-054 | D: Relay বদলে Save | Relay A-র data Open করে Relay B select করে Save দিলে "Selected Relay does not match the Relay of existing record(s). Relay cannot be changed. Please select the correct Relay and try again." আসে, কিছু save হয় না। |  |  |
| FI-055 | D: Validation fail-এর পর data থাকে | Validation message-এর পর screen-এর লেখা data মুছে যায় না, ঠিক করে আবার Save দেওয়া যায়। |  |  |
| FI-056 | E: নতুন row save | ৩টা নতুন row দিয়ে Save দিলে "3 created successfully." আসে। DB-র FirmnessDataEntry-এ ঠিক ৩টা নতুন row হয়। |  |  |
| FI-057 | E: Save value = screen value | Save-এর পর DB-র প্রতিটা column (Operation No, Circumference Mean (mm), Circumference SD (mm), Remarks, Dial Reading, Non Tobacco Weight (g/10 Sticks)) screen-এর value-এর সাথে হুবহু মেলে। |  |  |
| FI-058 | E: হিসাবের field save | হিসাব করা field (total, %, moisture ইত্যাদি) DB-তে screen-এর মতোই, দশমিক সহ। |  |  |
| FI-059 | E: Master column | নতুন row-এ RelayId, ShiftId, BranchId, CreatedBy (login user), Created (এখনকার সময়) ঠিক থাকে। |  |  |
| FI-060 | E: Update row | Open করে পুরোনো row-এর একটা editable value বদলে Save দিলে "1 updated successfully." আসে। DB-তে row-এর Id একই থাকে, row সংখ্যা বাড়ে না, LastModifiedBy/LastModified বসে। |  |  |
| FI-061 | E: নতুন + update একসাথে | Open করে ২টা পুরোনো row বদলে আর ১টা নতুন row দিয়ে Save দিলে "1 created & 2 updated successfully." আসে। |  |  |
| FI-062 | E: Duplicate: একই data দুইবার Save | Save-এর পর কিছু না বদলে আবার Save দিলে নতুন row তৈরি হয় না (শুধু update)। DB-তে row সংখ্যা একই থাকে। |  |  |
| FI-063 | E: Duplicate: Save দুইবার দ্রুত click | Save-এ দ্রুত দুইবার বা Enter চেপে ধরে রাখলে একবারই save হয়। Button "Saving..." দেখায় ও disable থাকে। DB-তে duplicate row হয় না। |  |  |
| FI-064 | E: Duplicate: Save-এর পর Open | Save-এর পর আবার Open দিলে প্রতিটা row একবারই দেখায়। |  |  |
| FI-065 | E: শেষ খালি row | শেষের খালি row কখনো DB-তে save হয় না। |  |  |
| FI-066 | E: Select uncheck করা row | Select checkbox uncheck করা row save বা update হয় না। |  |  |
| FI-067 | E: Save-এর পর list reload | Save-এর পর grid DB থেকে নতুন করে load হয়, নতুন row-গুলো এখন saved row হিসেবে দেখায়। |  |  |
| FI-068 | E: Save-এর পর draft মুছে যায় | Save-এর পর F5 দিলে আগের draft ফেরত আসে না (session storage key "SmdFirmnessDraft" মুছে যায়)। |  |  |
| FI-069 | E: Success message-এর সময় | Success message list reload-এর আগে আসে, তাই কিছুক্ষণ button-এ "Saving..." থাকতে পারে। Slow network-এ দেখুন কতক্ষণ। |  | এই page-এ toast-এর সময় ঠিক করা হয়নি |
| FI-070 | E: User log | Save-এর পর UserLog-এ "Create"/"Update" entry আসে, TableName = FirmnessDataEntry, সংখ্যা ঠিক। |  |  |
| FI-071 | E: Change tracker | Save-এর পর ChangeTracker-এ Create/Update entry আসে। |  |  |
| FI-072 | E: Save error | DB বন্ধ বা service error হলে "Error: ..." বা "Save Error: ..." দেখায়, button আবার Save হয়ে যায়, screen-এর data থাকে। |  |  |
| FI-073 | E: দুই user একসাথে | User A আর B একই relay-তে আলাদা row দিয়ে Save দিলে দুজনের data-ই থাকে, কেউ কারও data মুছে দেয় না। পরে Open করলে সব row দেখায়। |  |  |
| FI-074 | E: Service/API data | Save-এর পর এই data যেসব report বা API (FetchAPI) ব্যবহার করে সেখানে নতুন/বদলানো value আসে। |  |  |
| FI-075 | F: নিজের data, চলতি relay | Normal user নিজের দেওয়া data চলতি relay-এর সময়ের মধ্যে Open করলে cell সাদা আর edit করা যায়। |  |  |
| FI-076 | F: অন্যের data | Normal user অন্যের দেওয়া data Open করলে cell হলুদ, readonly/disabled। |  |  |
| FI-077 | F: নিজের data, পুরোনো relay | Normal user নিজের data relay-এর সময় পার হওয়ার পরে Open করলে cell হলুদ, edit করা যায় না। |  |  |
| FI-078 | F: Lock করা machine cell-এ click | হলুদ machine cell-এ click করলে "You don't have permission to edit this row's data." আসে, reading বসে না। |  |  |
| FI-079 | F: খালি cell সবসময় খোলা | পুরোনো row-এর খালি cell normal user-ও পূরণ করতে পারে। |  |  |
| FI-080 | F: Privileged user সব edit | EditPermission আছে এমন user সব row, সব relay-এর data edit করতে পারে (কোনো হলুদ cell নেই)। |  |  |
| FI-081 | F: Privileged: machine data বদল, Remarks খালি | অন্যের বা পুরোনো row-এর machine data বদলে Remarks খালি রেখে Save দিলে "Remarks is mandatory when changing machine data (Circumference Mean / Circumference SD / Dial Reading / Non Tobacco Weight)." আসে, কিছু save হয় না। |  |  |
| FI-082 | F: Privileged: machine data বদল, Remarks সহ | Remarks দিয়ে Save দিলে update হয়। |  |  |
| FI-083 | F: Privileged: key field বদল → Cancel | Key field বদলে Save দিলে confirm আসে: "Key field(s) (Brand / Module / Operation No) have been changed. Do you want to update?"। Cancel দিলে "Update cancelled." আসে, কিছু save হয় না। |  |  |
| FI-084 | F: Privileged: key field বদল → OK | OK দিলে update হয়, email notification setting অনুযায়ী mail যায়। |  |  |
| FI-085 | F: Email setting নেই | Email notification setting না থাকলে "No active email notification setting found for SMDFirmness page. Email not sent." আসে, তবে data save হয়। |  |  |
| FI-086 | F: Email fail | SMTP fail করলে "Email send failed: ..." আসে, data save থাকে। |  |  |
| FI-087 | F: Normal user নিজের data বদল | Normal user নিজের চলতি relay-এর data বদলালে কোনো confirm বা email আসে না, সরাসরি update হয়। |  |  |
| FI-088 | G: F5 দিলে draft ফেরত | কয়েকটা row লিখে (cell commit করে) F5 দিলে row, Relay, Shift, তারিখ আবার ফেরত আসে। |  |  |
| FI-089 | G: শেষ cell commit না করে F5 | শেষ cell-এ লিখে Tab না দিয়ে সাথে সাথে F5 দিলে ওই শেষ value draft-এ না-ও থাকতে পারে। |  | জানা সীমা |
| FI-090 | G: নতুন tab-এ draft নেই | একই page নতুন tab-এ খুললে অন্য tab-এর draft আসে না (session storage tab অনুযায়ী)। |  |  |
| FI-091 | G: Draft সহ Close → Cancel | Draft থাকা অবস্থায় Close দিলে confirm আসে: "Unsaved changes detected. Closing now will discard your entries. Do you want to proceed?"। Cancel দিলে data থাকে। |  |  |
| FI-092 | G: Draft সহ Close → OK | OK দিলে draft মুছে page reload হয়, grid খালি। |  |  |
| FI-093 | G: Draft ছাড়া Close | কিছু না লিখে Close দিলে confirm ছাড়াই page reload হয়। |  |  |
| FI-094 | H: Operation No দ্রুত লেখা | Slow network-এ (latency 500–1000 ms) Operation No-তে "2611234" দ্রুত লিখে Tab দিন। Box-এ সব ৭ digit থাকে, কোনো digit হারায় বা ক্রম বদলায় না। Save-এর পর DB-তে "2611234"। |  | ঝুঁকি: এই page-এ Operation No এখনো প্রতি keystroke-এ bind হয় (oninput), PMD/SMD Moisture-এর মতো fix হয়নি |
| FI-095 | H: Circumference Mean (mm) দ্রুত লেখা | Slow network-এ Circumference Mean (mm)-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| FI-096 | H: Circumference SD (mm) দ্রুত লেখা | Slow network-এ Circumference SD (mm)-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| FI-097 | H: Remarks দ্রুত লেখা | Slow network-এ Remarks-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| FI-098 | H: অনেক row দ্রুত entry | Slow network-এ ২০টা row দ্রুত লিখে Save দিন। "20 created successfully." আসে, DB-তে ঠিক ২০টা row, প্রতিটার value screen-এর সাথে মেলে। |  |  |
| FI-099 | H: Offline হয়ে আবার Online | Entry-র মাঝে DevTools → Network → Offline দিন। Reconnect message আসে। আবার Online দিলে page reconnect হয়, screen-এর data থাকে। |  |  |
| FI-100 | H: Offline অবস্থায় value বদল, পরে Save | Offline অবস্থায় একটা typed cell বদলে Tab দিন, Online করুন, reconnect-এর পর Save দিন। DB-তে screen-এর value save হয় কিনা দেখুন। |  | ঝুঁকি: এই page-এ Save-এর আগে screen value sync নেই, পুরোনো value save হতে পারে |
| FI-101 | H: Offline অবস্থায় Save | Offline অবস্থায় Save দিলে কিছুই save হয় না, আধা-save হয় না। Online করে একবার Save দিলে ঠিকঠাক save হয়, duplicate হয় না। |  |  |
| FI-102 | H: Save চাপার পরেই network কাটা | Save চাপার সাথে সাথে Offline দিন, তারপর Online দিন। Open দিয়ে দেখুন: প্রতিটা row একবারই আছে। আবার Save দিলে নতুন duplicate row হয় না। |  | জানা ঝুঁকি: DB insert-এর পরে কিন্তু draft মোছার আগে circuit মরে গেলে reload করে আবার Save দিলে একই row দুইবার insert হতে পারে |
| FI-103 | H: Circuit মরে page reload | অনেকক্ষণ offline রেখে "Reload" দিতে হলে, reload-এর পর draft থেকে data ফেরত আসে। Save দেওয়ার আগে Open দিয়ে দেখে নিন আগে save হয়েছিল কিনা, যাতে duplicate না হয়। |  |  |
| FI-104 | H: Slow network-এ Save spinner | Slow network-এ Save দিলে পুরো সময় button "Saving..." দেখায় ও disable থাকে, শেষে আবার "Save"। |  |  |
| FI-105 | H: Slow network-এ Open | Slow network-এ Open দিলে load শেষ না হওয়া পর্যন্ত Open/Save disable থাকে, পরে সঠিক data আসে। |  |  |
| FI-106 | H: Slow network-এ dropdown | Slow network-এ Brand + Module Name বা অন্য dropdown বদলালে select করা value-টাই থাকে, আগের value-তে ফেরত যায় না। |  |  |
| FI-107 | H: Reconnect-এর পর machine data | Network কেটে আবার এলে machine cell-এ focus দিয়ে reading পাঠালে আবার value বসে (SignalR auto reconnect)। |  |  |
| FI-108 | H: Slow network-এ machine reading | Slow network-এ পরপর কয়েকটা reading পাঠালে শেষ reading-টাই cell-এ থাকে, অন্য row-এ যায় না। |  |  |
| FI-109 | H: অনেকক্ষণ idle | Page ৩০ মিনিট খোলা রেখে তারপর data দিয়ে Save দিলে ঠিকঠাক save হয়, না হলে পরিষ্কার message আসে। |  |  |
| FI-110 | I: Data ছাড়া Export | Grid-এ data না থাকলে Export দিলে "No data to export" আসে। |  |  |
| FI-111 | I: Export file | Data থাকলে "SMD_Firmness_yyyyMMdd_HHmmss.xlsx" নামে Excel download হয়, "Data exported successfully" আসে। |  |  |
| FI-112 | I: Export value | Excel-এর column আর value screen-এর সাথে মেলে, খালি শেষ row থাকে না। |  |  |

---

## 7. SMD Pack Seal (SMD)

URL: `/smd/packseal` · Table: `PackSealDataEntry` · Draft key: `SmdPackSealDraft` · Device: `SMD_PackSeal_Balance`

| Serial No | Test Name | Expectation | Result (Pass/Fail) | Comments |
| --- | --- | --- | --- | --- |
| PK-001 | A: Page খোলা | Menu থেকে SMD Pack Seal খুললে (/smd/packseal) page error ছাড়া load হয়। কোনো error toast আসে না। |  |  |
| PK-002 | A: Master data dropdown | Relay, Shift আর grid-এর সব dropdown (Brand + Module Name ইত্যাদি) শুধু login করা user-এর branch-এর data দেখায়। |  |  |
| PK-003 | A: Default relay | Relay dropdown-এ চলতি relay নিজে থেকে select থাকে। |  |  |
| PK-004 | A: Live clock | Execution Date box-এ সময় প্রতি সেকেন্ডে বদলায়। |  |  |
| PK-005 | A: Night relay-তে search date | রাতের relay-তে (শেষ হয় পরের দিন) দুপুর 12টার আগে page খুললে Search by আগের দিনের তারিখ দেখায়। |  |  |
| PK-006 | A: Shift calendar: entry আছে | Shift Relay Calendar-এ এই তারিখ + relay-র entry থাকলে Shift নিজে থেকে select হয় আর dropdown disable (lock) থাকে। |  |  |
| PK-007 | A: Shift calendar: entry নেই | Calendar-এ entry না থাকলে Shift খালি ("---Choose Shift---") আর বদলানো যায়। |  |  |
| PK-008 | A: Relay বা date বদলালে shift | Relay বা Search by বদলালে Shift আবার calendar থেকে বসে বা খালি হয়। |  |  |
| PK-009 | A: প্রথম খালি row | Grid-এ অন্তত একটা খালি row থাকে। |  |  |
| PK-010 | A: Station select করা নেই | Navbar-এ station select না থাকলে Machine Data box-এ station-সংক্রান্ত message দেখায়। হাতে data দেওয়া যায়। |  |  |
| PK-011 | A: Device status | Pack seal machine-এর connected/not connected message দেখায়। |  |  |
| PK-012 | A: Navbar-এ station বদলানো | Page খোলা অবস্থায় navbar-এ station বদলালে নতুন station-এর device-এর data আসে, পুরোনোটার না। |  |  |
| PK-013 | B: Relay ছাড়া Open | Relay খালি রেখে Open দিলে "Select Relay" warning আসে। |  |  |
| PK-014 | B: Shift ছাড়া Open | Shift খালি রেখে Open দিলে "Select Shift" warning আসে। |  |  |
| PK-015 | B: Data আছে এমন relay Open | Relay + Shift + তারিখ দিয়ে Open দিলে সেই relay-এর সময়ের (start–end) সব row আসে, আর শেষে একটা খালি row। |  |  |
| PK-016 | B: Data নেই | Data না থাকলে "No Data Found" warning আসে, একটা খালি row থাকে। |  |  |
| PK-017 | B: Night relay window | রাতের relay-তে রাত 12টার পরে দেওয়া data আগের দিনের তারিখ দিয়ে Open করলে আসে। |  |  |
| PK-018 | B: অন্য branch-এর data | অন্য branch-এর data কখনো দেখায় না। |  |  |
| PK-019 | B: Unsaved data নিয়ে Open → Cancel | Data লিখে Save না দিয়ে Open দিলে confirm আসে: "Unsaved changes detected. Opening records now will discard your entries. Do you want to proceed?"। Cancel দিলে লেখা data থাকে। |  |  |
| PK-020 | B: Unsaved data নিয়ে Open → OK | OK দিলে লেখা data মুছে DB-র data load হয়। |  |  |
| PK-021 | B: Open দুইবার দ্রুত click | Open চলাকালীন Open ও Save button disable থাকে। দুইবার click-এ list দুইবার load হয় না, duplicate row দেখায় না। |  |  |
| PK-022 | B: Open-এর পর value মিল | Open-এর পর grid-এর প্রতিটা value DB-র সাথে মেলে (দশমিক সহ)। |  |  |
| PK-023 | C: নতুন row যোগ | শেষ row-এ Module Name select করলে নিচে নতুন খালি row আসে। |  |  |
| PK-024 | C: No of Obs লেখা | No of Obs-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| PK-025 | C: No of Defect লেখা | No of Defect-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| PK-026 | C: Remarks লেখা | Remarks-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| PK-027 | C: Remarks উপরের box-এ | Grid-এর Remarks-এ লিখলে উপরের Remarks box-এ দেখায় কিনা দেখুন। |  |  |
| PK-028 | C: Machine cell-এ হাতে লেখা যায় না | Pack Seal % readonly। Keyboard দিয়ে লেখা যায় না। |  |  |
| PK-029 | C: Machine cell focus | Pack Seal %-এ click করলে cell highlight (active-listening) হয়। |  |  |
| PK-030 | C: Machine reading: Pack Seal % | Pack Seal %-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| PK-031 | C: Focus ছাড়া reading | কোনো machine cell-এ focus না থাকলে device reading কোনো cell-এ বসে না। |  |  |
| PK-032 | C: অন্য device-এর reading | অন্য device type-এর data এলে এই page-এ বসে না (শুধু SMD_PackSeal_Balance)। |  |  |
| PK-033 | C: ভুল format-এর reading | ভাঙা/ভুল reading এলে cell বদলায় না, log-এ "Process Error" বা "parse error" দেখায়। |  |  |
| PK-034 | C: Reading পর cell বদলানো | এক cell-এ reading নিয়ে পরের cell-এ focus দিলে পরের reading পরের cell-এ বসে, আগেরটা বদলায় না। |  |  |
| PK-035 | C: Pack Seal machine data পুরো block | Machine "PRESmmWg   FLOWml" থেকে "No more packs... n =" পর্যন্ত পাঠালে তবেই Pack Seal %, No of Obs, No of Defect বসে। অর্ধেক data এলে কিছু বসে না, শুধু log-এ দেখায়। |  |  |
| PK-036 | C: Pack Seal % হিসাব | ১০টা reading, তার ৪টা 150-এর কম হলে Pack Seal % = 40, No of Obs = 10, No of Defect = 6। |  |  |
| PK-037 | C: PRESmmWG (বড় G) | "PRESmmWG" header-এর data-ও একইভাবে process হয়। |  |  |
| PK-038 | C: ভাঙা data | Block-এ header না থাকলে "Error processing Pack Seal data" log-এ আসে, cell বদলায় না। |  |  |
| PK-039 | C: Slow network-এ block ভেঙে আসা | Machine data কয়েক টুকরায় এলে সব টুকরা জুড়ে একবারই হিসাব হয়। মাঝে অন্য cell-এ focus দিলে buffer মুছে যায়। |  |  |
| PK-040 | C: No of Obs / Defect হাতে লেখা | No of Obs, No of Defect হাতে বদলে save দিলে DB-তে সেই value। |  |  |
| PK-041 | C: Operation No নেই | এই page-এ Operation No column নেই, তাই Operation No-এর validation আসে না। |  |  |
| PK-042 | D: Relay ছাড়া Save | Relay খালি রেখে Save দিলে "Select Relay" আসে, কিছু save হয় না। |  |  |
| PK-043 | D: Shift ছাড়া Save | Shift খালি রেখে Save দিলে "Select Shift" আসে, কিছু save হয় না। |  |  |
| PK-044 | D: খালি grid Save | কোনো row-এ Brand + Module Name না দিয়ে Save দিলে "No data to save" বা "No data selected to save." আসে, কিছু save হয় না। |  |  |
| PK-045 | D: Required: Module আছে, Brand খালি | Save দিলে "Please select Brand" আসে, কোনো row save হয় না। |  |  |
| PK-046 | D: Required: Brand আছে, Module Name খালি | Save দিলে "Please select Module Name" আসে, কোনো row save হয় না। |  |  |
| PK-047 | D: Relay বদলে Save | Relay A-র data Open করে Relay B select করে Save দিলে "Selected Relay does not match the Relay of existing record(s). Relay cannot be changed. Please select the correct Relay and try again." আসে, কিছু save হয় না। |  |  |
| PK-048 | D: Validation fail-এর পর data থাকে | Validation message-এর পর screen-এর লেখা data মুছে যায় না, ঠিক করে আবার Save দেওয়া যায়। |  |  |
| PK-049 | E: নতুন row save | ৩টা নতুন row দিয়ে Save দিলে "3 created successfully." আসে। DB-র PackSealDataEntry-এ ঠিক ৩টা নতুন row হয়। |  |  |
| PK-050 | E: Save value = screen value | Save-এর পর DB-র প্রতিটা column (No of Obs, No of Defect, Remarks, Pack Seal %) screen-এর value-এর সাথে হুবহু মেলে। |  |  |
| PK-051 | E: হিসাবের field save | হিসাব করা field (total, %, moisture ইত্যাদি) DB-তে screen-এর মতোই, দশমিক সহ। |  |  |
| PK-052 | E: Master column | নতুন row-এ RelayId, ShiftId, BranchId, CreatedBy (login user), Created (এখনকার সময়) ঠিক থাকে। |  |  |
| PK-053 | E: Update row | Open করে পুরোনো row-এর একটা editable value বদলে Save দিলে "1 updated successfully." আসে। DB-তে row-এর Id একই থাকে, row সংখ্যা বাড়ে না, LastModifiedBy/LastModified বসে। |  |  |
| PK-054 | E: নতুন + update একসাথে | Open করে ২টা পুরোনো row বদলে আর ১টা নতুন row দিয়ে Save দিলে "1 created & 2 updated successfully." আসে। |  |  |
| PK-055 | E: Duplicate: একই data দুইবার Save | Save-এর পর কিছু না বদলে আবার Save দিলে নতুন row তৈরি হয় না (শুধু update)। DB-তে row সংখ্যা একই থাকে। |  |  |
| PK-056 | E: Duplicate: Save দুইবার দ্রুত click | Save-এ দ্রুত দুইবার বা Enter চেপে ধরে রাখলে একবারই save হয়। Button "Saving..." দেখায় ও disable থাকে। DB-তে duplicate row হয় না। |  |  |
| PK-057 | E: Duplicate: Save-এর পর Open | Save-এর পর আবার Open দিলে প্রতিটা row একবারই দেখায়। |  |  |
| PK-058 | E: শেষ খালি row | শেষের খালি row কখনো DB-তে save হয় না। |  |  |
| PK-059 | E: Select uncheck করা row | Select checkbox uncheck করা row save বা update হয় না। |  |  |
| PK-060 | E: Save-এর পর list reload | Save-এর পর grid DB থেকে নতুন করে load হয়, নতুন row-গুলো এখন saved row হিসেবে দেখায়। |  |  |
| PK-061 | E: Save-এর পর draft মুছে যায় | Save-এর পর F5 দিলে আগের draft ফেরত আসে না (session storage key "SmdPackSealDraft" মুছে যায়)। |  |  |
| PK-062 | E: Success message-এর সময় | Success message list reload-এর আগে আসে, তাই কিছুক্ষণ button-এ "Saving..." থাকতে পারে। Slow network-এ দেখুন কতক্ষণ। |  | এই page-এ toast-এর সময় ঠিক করা হয়নি |
| PK-063 | E: User log | Save-এর পর UserLog-এ "Create"/"Update" entry আসে, TableName = PackSealDataEntry, সংখ্যা ঠিক। |  |  |
| PK-064 | E: Change tracker | Save-এর পর ChangeTracker-এ Create/Update entry আসে। |  |  |
| PK-065 | E: Save error | DB বন্ধ বা service error হলে "Error: ..." বা "Save Error: ..." দেখায়, button আবার Save হয়ে যায়, screen-এর data থাকে। |  |  |
| PK-066 | E: দুই user একসাথে | User A আর B একই relay-তে আলাদা row দিয়ে Save দিলে দুজনের data-ই থাকে, কেউ কারও data মুছে দেয় না। পরে Open করলে সব row দেখায়। |  |  |
| PK-067 | E: Service/API data | Save-এর পর এই data যেসব report বা API (FetchAPI) ব্যবহার করে সেখানে নতুন/বদলানো value আসে। |  |  |
| PK-068 | F: নিজের data, চলতি relay | Normal user নিজের দেওয়া data চলতি relay-এর সময়ের মধ্যে Open করলে cell সাদা আর edit করা যায়। |  |  |
| PK-069 | F: অন্যের data | Normal user অন্যের দেওয়া data Open করলে cell হলুদ, readonly/disabled। |  |  |
| PK-070 | F: নিজের data, পুরোনো relay | Normal user নিজের data relay-এর সময় পার হওয়ার পরে Open করলে cell হলুদ, edit করা যায় না। |  |  |
| PK-071 | F: Lock করা machine cell-এ click | হলুদ machine cell-এ click করলে "You don't have permission to edit this row's data." আসে, reading বসে না। |  |  |
| PK-072 | F: খালি cell সবসময় খোলা | পুরোনো row-এর খালি cell normal user-ও পূরণ করতে পারে। |  |  |
| PK-073 | F: Privileged user সব edit | EditPermission আছে এমন user সব row, সব relay-এর data edit করতে পারে (কোনো হলুদ cell নেই)। |  |  |
| PK-074 | F: Privileged: machine data বদল, Remarks খালি | অন্যের বা পুরোনো row-এর machine data বদলে Remarks খালি রেখে Save দিলে "Remarks is mandatory when changing machine data (Pack Seal % / Obs / Defect)." আসে, কিছু save হয় না। |  |  |
| PK-075 | F: Privileged: machine data বদল, Remarks সহ | Remarks দিয়ে Save দিলে update হয়। |  |  |
| PK-076 | F: Privileged: key field বদল → Cancel | Key field বদলে Save দিলে confirm আসে: "Key field(s) (Brand / Module) have been changed. Do you want to update?"। Cancel দিলে "Update cancelled." আসে, কিছু save হয় না। |  |  |
| PK-077 | F: Privileged: key field বদল → OK | OK দিলে update হয়, email notification setting অনুযায়ী mail যায়। |  |  |
| PK-078 | F: Email setting নেই | Email notification setting না থাকলে "No active email notification setting found for PackSeal page. Email not sent." আসে, তবে data save হয়। |  |  |
| PK-079 | F: Email fail | SMTP fail করলে "Email send failed: ..." আসে, data save থাকে। |  |  |
| PK-080 | F: Normal user নিজের data বদল | Normal user নিজের চলতি relay-এর data বদলালে কোনো confirm বা email আসে না, সরাসরি update হয়। |  |  |
| PK-081 | G: F5 দিলে draft ফেরত | কয়েকটা row লিখে (cell commit করে) F5 দিলে row, Relay, Shift, তারিখ আবার ফেরত আসে। |  |  |
| PK-082 | G: শেষ cell commit না করে F5 | শেষ cell-এ লিখে Tab না দিয়ে সাথে সাথে F5 দিলে ওই শেষ value draft-এ না-ও থাকতে পারে। |  | জানা সীমা |
| PK-083 | G: নতুন tab-এ draft নেই | একই page নতুন tab-এ খুললে অন্য tab-এর draft আসে না (session storage tab অনুযায়ী)। |  |  |
| PK-084 | G: Draft সহ Close → Cancel | Draft থাকা অবস্থায় Close দিলে confirm আসে: "Unsaved changes detected. Closing now will discard your entries. Do you want to proceed?"। Cancel দিলে data থাকে। |  |  |
| PK-085 | G: Draft সহ Close → OK | OK দিলে draft মুছে page reload হয়, grid খালি। |  |  |
| PK-086 | G: Draft ছাড়া Close | কিছু না লিখে Close দিলে confirm ছাড়াই page reload হয়। |  |  |
| PK-087 | H: No of Obs দ্রুত লেখা | Slow network-এ No of Obs-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| PK-088 | H: No of Defect দ্রুত লেখা | Slow network-এ No of Defect-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| PK-089 | H: Remarks দ্রুত লেখা | Slow network-এ Remarks-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| PK-090 | H: অনেক row দ্রুত entry | Slow network-এ ২০টা row দ্রুত লিখে Save দিন। "20 created successfully." আসে, DB-তে ঠিক ২০টা row, প্রতিটার value screen-এর সাথে মেলে। |  |  |
| PK-091 | H: Offline হয়ে আবার Online | Entry-র মাঝে DevTools → Network → Offline দিন। Reconnect message আসে। আবার Online দিলে page reconnect হয়, screen-এর data থাকে। |  |  |
| PK-092 | H: Offline অবস্থায় value বদল, পরে Save | Offline অবস্থায় একটা typed cell বদলে Tab দিন, Online করুন, reconnect-এর পর Save দিন। DB-তে screen-এর value save হয় কিনা দেখুন। |  | ঝুঁকি: এই page-এ Save-এর আগে screen value sync নেই, পুরোনো value save হতে পারে |
| PK-093 | H: Offline অবস্থায় Save | Offline অবস্থায় Save দিলে কিছুই save হয় না, আধা-save হয় না। Online করে একবার Save দিলে ঠিকঠাক save হয়, duplicate হয় না। |  |  |
| PK-094 | H: Save চাপার পরেই network কাটা | Save চাপার সাথে সাথে Offline দিন, তারপর Online দিন। Open দিয়ে দেখুন: প্রতিটা row একবারই আছে। আবার Save দিলে নতুন duplicate row হয় না। |  | জানা ঝুঁকি: DB insert-এর পরে কিন্তু draft মোছার আগে circuit মরে গেলে reload করে আবার Save দিলে একই row দুইবার insert হতে পারে |
| PK-095 | H: Circuit মরে page reload | অনেকক্ষণ offline রেখে "Reload" দিতে হলে, reload-এর পর draft থেকে data ফেরত আসে। Save দেওয়ার আগে Open দিয়ে দেখে নিন আগে save হয়েছিল কিনা, যাতে duplicate না হয়। |  |  |
| PK-096 | H: Slow network-এ Save spinner | Slow network-এ Save দিলে পুরো সময় button "Saving..." দেখায় ও disable থাকে, শেষে আবার "Save"। |  |  |
| PK-097 | H: Slow network-এ Open | Slow network-এ Open দিলে load শেষ না হওয়া পর্যন্ত Open/Save disable থাকে, পরে সঠিক data আসে। |  |  |
| PK-098 | H: Slow network-এ dropdown | Slow network-এ Brand + Module Name বা অন্য dropdown বদলালে select করা value-টাই থাকে, আগের value-তে ফেরত যায় না। |  |  |
| PK-099 | H: Reconnect-এর পর machine data | Network কেটে আবার এলে machine cell-এ focus দিয়ে reading পাঠালে আবার value বসে (SignalR auto reconnect)। |  |  |
| PK-100 | H: Slow network-এ machine reading | Slow network-এ পরপর কয়েকটা reading পাঠালে শেষ reading-টাই cell-এ থাকে, অন্য row-এ যায় না। |  |  |
| PK-101 | H: অনেকক্ষণ idle | Page ৩০ মিনিট খোলা রেখে তারপর data দিয়ে Save দিলে ঠিকঠাক save হয়, না হলে পরিষ্কার message আসে। |  |  |
| PK-102 | I: Data ছাড়া Export | Grid-এ data না থাকলে Export দিলে "No data to export" আসে। |  |  |
| PK-103 | I: Export file | Data থাকলে "SMD_PackSeal_yyyyMMdd_HHmmss.xlsx" নামে Excel download হয়, "Data exported successfully" আসে। |  |  |
| PK-104 | I: Export value | Excel-এর column আর value screen-এর সাথে মেলে, খালি শেষ row থাকে না। |  |  |

---

## 8. SMD EFO (Ends Fall Out) (SMD)

URL: `/smd/efo` · Table: `SMDEFODataEntry` · Draft key: `SmdSMDEFODraft` · Device: `SMD_EFO_Balance`

| Serial No | Test Name | Expectation | Result (Pass/Fail) | Comments |
| --- | --- | --- | --- | --- |
| EF-001 | A: Page খোলা | Menu থেকে SMD EFO (Ends Fall Out) খুললে (/smd/efo) page error ছাড়া load হয়। কোনো error toast আসে না। |  |  |
| EF-002 | A: Master data dropdown | Relay, Shift আর grid-এর সব dropdown (Brand + Module Name ইত্যাদি) শুধু login করা user-এর branch-এর data দেখায়। |  |  |
| EF-003 | A: Default relay | Relay dropdown-এ চলতি relay নিজে থেকে select থাকে। |  |  |
| EF-004 | A: Live clock | Execution Date box-এ সময় প্রতি সেকেন্ডে বদলায়। |  |  |
| EF-005 | A: Night relay-তে search date | রাতের relay-তে (শেষ হয় পরের দিন) দুপুর 12টার আগে page খুললে Search by আগের দিনের তারিখ দেখায়। |  |  |
| EF-006 | A: Shift calendar: entry আছে | Shift Relay Calendar-এ এই তারিখ + relay-র entry থাকলে Shift নিজে থেকে select হয় আর dropdown disable (lock) থাকে। |  |  |
| EF-007 | A: Shift calendar: entry নেই | Calendar-এ entry না থাকলে Shift খালি ("---Choose Shift---") আর বদলানো যায়। |  |  |
| EF-008 | A: Relay বা date বদলালে shift | Relay বা Search by বদলালে Shift আবার calendar থেকে বসে বা খালি হয়। |  |  |
| EF-009 | A: প্রথম খালি row | Grid-এ অন্তত একটা খালি row থাকে। |  |  |
| EF-010 | A: Station select করা নেই | Navbar-এ station select না থাকলে Machine Data box-এ station-সংক্রান্ত message দেখায়। হাতে data দেওয়া যায়। |  |  |
| EF-011 | A: Device status | Balance connected/not connected message দেখায়। |  |  |
| EF-012 | A: Navbar-এ station বদলানো | Page খোলা অবস্থায় navbar-এ station বদলালে নতুন station-এর device-এর data আসে, পুরোনোটার না। |  |  |
| EF-013 | B: Relay ছাড়া Open | Relay খালি রেখে Open দিলে "Select Relay" warning আসে। |  |  |
| EF-014 | B: Shift ছাড়া Open | Shift খালি রেখে Open দিলে "Select Shift" warning আসে। |  |  |
| EF-015 | B: Data আছে এমন relay Open | Relay + Shift + তারিখ দিয়ে Open দিলে সেই relay-এর সময়ের (start–end) সব row আসে, আর শেষে একটা খালি row। |  |  |
| EF-016 | B: Data নেই | Data না থাকলে "No Data Found" warning আসে, একটা খালি row থাকে। |  |  |
| EF-017 | B: Night relay window | রাতের relay-তে রাত 12টার পরে দেওয়া data আগের দিনের তারিখ দিয়ে Open করলে আসে। |  |  |
| EF-018 | B: অন্য branch-এর data | অন্য branch-এর data কখনো দেখায় না। |  |  |
| EF-019 | B: Unsaved data নিয়ে Open → Cancel | Data লিখে Save না দিয়ে Open দিলে confirm আসে: "Unsaved changes detected. Opening records now will discard your entries. Do you want to proceed?"। Cancel দিলে লেখা data থাকে। |  |  |
| EF-020 | B: Unsaved data নিয়ে Open → OK | OK দিলে লেখা data মুছে DB-র data load হয়। |  |  |
| EF-021 | B: Open দুইবার দ্রুত click | Open চলাকালীন Open ও Save button disable থাকে। দুইবার click-এ list দুইবার load হয় না, duplicate row দেখায় না। |  |  |
| EF-022 | B: Open-এর পর value মিল | Open-এর পর grid-এর প্রতিটা value DB-র সাথে মেলে (দশমিক সহ)। |  |  |
| EF-023 | C: নতুন row যোগ | শেষ row-এ Module Name select করলে নিচে নতুন খালি row আসে। |  |  |
| EF-024 | C: Operation No prefill | খালি Operation No-তে click করলে চলতি yyMM (যেমন 2611) নিজে থেকে বসে। |  |  |
| EF-025 | C: Operation No শুধু digit | অক্ষর বা চিহ্ন লিখলে লেখার সময়ই মুছে যায়, শুধু digit থাকে। |  |  |
| EF-026 | C: Operation No সর্বোচ্চ 7 | ৭টার বেশি digit লেখা যায় না। |  |  |
| EF-027 | C: Operation No 7 না হলে হলুদ | ৭ digit-এর কম হলে box হলুদ (bg-warning) হয়। ৭ হলে স্বাভাবিক। |  |  |
| EF-028 | C: Operation No লেখা | Operation No-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| EF-029 | C: No Of Defect লেখা | No Of Defect-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| EF-030 | C: Remarks লেখা | Remarks-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| EF-031 | C: Remarks উপরের box-এ | Grid-এর Remarks-এ লিখলে উপরের Remarks box-এ দেখায় কিনা দেখুন। |  |  |
| EF-032 | C: Machine cell-এ হাতে লেখা যায় না | Empty Tray Weight, Tray with 50 Cigarettes Weight, Pan with Tobacco Weight readonly। Keyboard দিয়ে লেখা যায় না। |  |  |
| EF-033 | C: Machine cell focus | Empty Tray Weight-এ click করলে cell highlight (active-listening) হয়। |  |  |
| EF-034 | C: Machine reading: Empty Tray Weight | Empty Tray Weight-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| EF-035 | C: Machine reading: Tray with 50 Cigarettes Weight | Tray with 50 Cigarettes Weight-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| EF-036 | C: Machine reading: Pan with Tobacco Weight | Pan with Tobacco Weight-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| EF-037 | C: Focus ছাড়া reading | কোনো machine cell-এ focus না থাকলে device reading কোনো cell-এ বসে না। |  |  |
| EF-038 | C: অন্য device-এর reading | অন্য device type-এর data এলে এই page-এ বসে না (শুধু SMD_EFO_Balance)। |  |  |
| EF-039 | C: ভুল format-এর reading | ভাঙা/ভুল reading এলে cell বদলায় না, log-এ "Process Error" বা "parse error" দেখায়। |  |  |
| EF-040 | C: Reading পর cell বদলানো | এক cell-এ reading নিয়ে পরের cell-এ focus দিলে পরের reading পরের cell-এ বসে, আগেরটা বদলায় না। |  |  |
| EF-041 | C: Target Weight auto | Brand select করলে Target Weight সেই brand-এর target (CigsWtMgt) দিয়ে বসে। Target না থাকলে 0। |  |  |
| EF-042 | C: Empty Pan ID → Empty Pan Weight | Empty Pan ID select করলে Empty Pan Weight সেই pan-এর Initial Weight দিয়ে বসে। "--Select--" দিলে 0। |  |  |
| EF-043 | C: Weight of 50 Cigarettes | = Tray with 50 Cigs − Empty Tray। যেমন 60.000 − 10.000 = 50.000। |  |  |
| EF-044 | C: Cig Weight / Stick | = Weight of 50 Cigs / 50 × 1000। 50 গ্রাম হলে 1000 mg। |  |  |
| EF-045 | C: Net Tobacco Weight | = Pan with Tobacco − Empty Pan Weight। |  |  |
| EF-046 | C: Ends Stability | = Net Tobacco Weight × 20। |  |  |
| EF-047 | C: Pan বদলালে confirm | Privileged user পুরোনো row-এর Empty Pan ID বদলালে key-field confirm আসে। |  |  |
| EF-048 | D: Relay ছাড়া Save | Relay খালি রেখে Save দিলে "Select Relay" আসে, কিছু save হয় না। |  |  |
| EF-049 | D: Shift ছাড়া Save | Shift খালি রেখে Save দিলে "Select Shift" আসে, কিছু save হয় না। |  |  |
| EF-050 | D: খালি grid Save | কোনো row-এ Brand + Module Name না দিয়ে Save দিলে "No data to save" বা "No data selected to save." আসে, কিছু save হয় না। |  |  |
| EF-051 | D: Required: Module আছে, Brand খালি | Save দিলে "Please select Brand" আসে, কোনো row save হয় না। |  |  |
| EF-052 | D: Required: Brand আছে, Module Name খালি | Save দিলে "Please select Module Name" আসে, কোনো row save হয় না। |  |  |
| EF-053 | D: Operation No 7 digit না | কোনো row-এ Operation No খালি বা ৭-এর কম হলে "Operation No must be exactly 7 digits for all entries!" আসে, কোনো row save হয় না। |  |  |
| EF-054 | D: Relay বদলে Save | Relay A-র data Open করে Relay B select করে Save দিলে "Selected Relay does not match the Relay of existing record(s). Relay cannot be changed. Please select the correct Relay and try again." আসে, কিছু save হয় না। |  |  |
| EF-055 | D: Validation fail-এর পর data থাকে | Validation message-এর পর screen-এর লেখা data মুছে যায় না, ঠিক করে আবার Save দেওয়া যায়। |  |  |
| EF-056 | E: নতুন row save | ৩টা নতুন row দিয়ে Save দিলে "3 created successfully." আসে। DB-র SMDEFODataEntry-এ ঠিক ৩টা নতুন row হয়। |  |  |
| EF-057 | E: Save value = screen value | Save-এর পর DB-র প্রতিটা column (Operation No, No Of Defect, Remarks, Empty Tray Weight, Tray with 50 Cigarettes Weight, Pan with Tobacco Weight) screen-এর value-এর সাথে হুবহু মেলে। |  |  |
| EF-058 | E: হিসাবের field save | হিসাব করা field (total, %, moisture ইত্যাদি) DB-তে screen-এর মতোই, দশমিক সহ। |  |  |
| EF-059 | E: Master column | নতুন row-এ RelayId, ShiftId, BranchId, CreatedBy (login user), Created (এখনকার সময়) ঠিক থাকে। |  |  |
| EF-060 | E: Update row | Open করে পুরোনো row-এর একটা editable value বদলে Save দিলে "1 updated successfully." আসে। DB-তে row-এর Id একই থাকে, row সংখ্যা বাড়ে না, LastModifiedBy/LastModified বসে। |  |  |
| EF-061 | E: নতুন + update একসাথে | Open করে ২টা পুরোনো row বদলে আর ১টা নতুন row দিয়ে Save দিলে "1 created & 2 updated successfully." আসে। |  |  |
| EF-062 | E: Duplicate: একই data দুইবার Save | Save-এর পর কিছু না বদলে আবার Save দিলে নতুন row তৈরি হয় না (শুধু update)। DB-তে row সংখ্যা একই থাকে। |  |  |
| EF-063 | E: Duplicate: Save দুইবার দ্রুত click | Save-এ দ্রুত দুইবার বা Enter চেপে ধরে রাখলে একবারই save হয়। Button "Saving..." দেখায় ও disable থাকে। DB-তে duplicate row হয় না। |  |  |
| EF-064 | E: Duplicate: Save-এর পর Open | Save-এর পর আবার Open দিলে প্রতিটা row একবারই দেখায়। |  |  |
| EF-065 | E: শেষ খালি row | শেষের খালি row কখনো DB-তে save হয় না। |  |  |
| EF-066 | E: Select uncheck করা row | Select checkbox uncheck করা row save বা update হয় না। |  |  |
| EF-067 | E: Save-এর পর list reload | Save-এর পর grid DB থেকে নতুন করে load হয়, নতুন row-গুলো এখন saved row হিসেবে দেখায়। |  |  |
| EF-068 | E: Save-এর পর draft মুছে যায় | Save-এর পর F5 দিলে আগের draft ফেরত আসে না (session storage key "SmdSMDEFODraft" মুছে যায়)। |  |  |
| EF-069 | E: Success message-এর সময় | Success message list reload-এর আগে আসে, তাই কিছুক্ষণ button-এ "Saving..." থাকতে পারে। Slow network-এ দেখুন কতক্ষণ। |  | এই page-এ toast-এর সময় ঠিক করা হয়নি |
| EF-070 | E: User log | Save-এর পর UserLog-এ "Create"/"Update" entry আসে, TableName = SMDEFODataEntry, সংখ্যা ঠিক। |  |  |
| EF-071 | E: Change tracker | Save-এর পর ChangeTracker-এ Create/Update entry আসে। |  |  |
| EF-072 | E: Save error | DB বন্ধ বা service error হলে "Error: ..." বা "Save Error: ..." দেখায়, button আবার Save হয়ে যায়, screen-এর data থাকে। |  |  |
| EF-073 | E: দুই user একসাথে | User A আর B একই relay-তে আলাদা row দিয়ে Save দিলে দুজনের data-ই থাকে, কেউ কারও data মুছে দেয় না। পরে Open করলে সব row দেখায়। |  |  |
| EF-074 | E: Service/API data | Save-এর পর এই data যেসব report বা API (FetchAPI) ব্যবহার করে সেখানে নতুন/বদলানো value আসে। |  |  |
| EF-075 | F: নিজের data, চলতি relay | Normal user নিজের দেওয়া data চলতি relay-এর সময়ের মধ্যে Open করলে cell সাদা আর edit করা যায়। |  |  |
| EF-076 | F: অন্যের data | Normal user অন্যের দেওয়া data Open করলে cell হলুদ, readonly/disabled। |  |  |
| EF-077 | F: নিজের data, পুরোনো relay | Normal user নিজের data relay-এর সময় পার হওয়ার পরে Open করলে cell হলুদ, edit করা যায় না। |  |  |
| EF-078 | F: Lock করা machine cell-এ click | হলুদ machine cell-এ click করলে "You don't have permission to edit this row's data." আসে, reading বসে না। |  |  |
| EF-079 | F: খালি cell সবসময় খোলা | পুরোনো row-এর খালি cell normal user-ও পূরণ করতে পারে। |  |  |
| EF-080 | F: Privileged user সব edit | EditPermission আছে এমন user সব row, সব relay-এর data edit করতে পারে (কোনো হলুদ cell নেই)। |  |  |
| EF-081 | F: Privileged: machine data বদল, Remarks খালি | অন্যের বা পুরোনো row-এর machine data বদলে Remarks খালি রেখে Save দিলে "Remarks is mandatory when changing machine data (Tray / Pan weight readings)." আসে, কিছু save হয় না। |  |  |
| EF-082 | F: Privileged: machine data বদল, Remarks সহ | Remarks দিয়ে Save দিলে update হয়। |  |  |
| EF-083 | F: Privileged: key field বদল → Cancel | Key field বদলে Save দিলে confirm আসে: "Key field(s) (Brand / Module / Pan / Operation No) have been changed. Do you want to update?"। Cancel দিলে "Update cancelled." আসে, কিছু save হয় না। |  |  |
| EF-084 | F: Privileged: key field বদল → OK | OK দিলে update হয়, email notification setting অনুযায়ী mail যায়। |  |  |
| EF-085 | F: Email setting নেই | Email notification setting না থাকলে "No active email notification setting found for SMDEFO page. Email not sent." আসে, তবে data save হয়। |  |  |
| EF-086 | F: Email fail | SMTP fail করলে "Email send failed: ..." আসে, data save থাকে। |  |  |
| EF-087 | F: Normal user নিজের data বদল | Normal user নিজের চলতি relay-এর data বদলালে কোনো confirm বা email আসে না, সরাসরি update হয়। |  |  |
| EF-088 | G: F5 দিলে draft ফেরত | কয়েকটা row লিখে (cell commit করে) F5 দিলে row, Relay, Shift, তারিখ আবার ফেরত আসে। |  |  |
| EF-089 | G: শেষ cell commit না করে F5 | শেষ cell-এ লিখে Tab না দিয়ে সাথে সাথে F5 দিলে ওই শেষ value draft-এ না-ও থাকতে পারে। |  | জানা সীমা |
| EF-090 | G: নতুন tab-এ draft নেই | একই page নতুন tab-এ খুললে অন্য tab-এর draft আসে না (session storage tab অনুযায়ী)। |  |  |
| EF-091 | G: Draft সহ Close → Cancel | Draft থাকা অবস্থায় Close দিলে confirm আসে: "Unsaved changes detected. Closing now will discard your entries. Do you want to proceed?"। Cancel দিলে data থাকে। |  |  |
| EF-092 | G: Draft সহ Close → OK | OK দিলে draft মুছে page reload হয়, grid খালি। |  |  |
| EF-093 | G: Draft ছাড়া Close | কিছু না লিখে Close দিলে confirm ছাড়াই page reload হয়। |  |  |
| EF-094 | H: Operation No দ্রুত লেখা | Slow network-এ (latency 500–1000 ms) Operation No-তে "2611234" দ্রুত লিখে Tab দিন। Box-এ সব ৭ digit থাকে, কোনো digit হারায় বা ক্রম বদলায় না। Save-এর পর DB-তে "2611234"। |  | ঝুঁকি: এই page-এ Operation No এখনো প্রতি keystroke-এ bind হয় (oninput), PMD/SMD Moisture-এর মতো fix হয়নি |
| EF-095 | H: No Of Defect দ্রুত লেখা | Slow network-এ No Of Defect-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| EF-096 | H: Remarks দ্রুত লেখা | Slow network-এ Remarks-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| EF-097 | H: অনেক row দ্রুত entry | Slow network-এ ২০টা row দ্রুত লিখে Save দিন। "20 created successfully." আসে, DB-তে ঠিক ২০টা row, প্রতিটার value screen-এর সাথে মেলে। |  |  |
| EF-098 | H: Offline হয়ে আবার Online | Entry-র মাঝে DevTools → Network → Offline দিন। Reconnect message আসে। আবার Online দিলে page reconnect হয়, screen-এর data থাকে। |  |  |
| EF-099 | H: Offline অবস্থায় value বদল, পরে Save | Offline অবস্থায় একটা typed cell বদলে Tab দিন, Online করুন, reconnect-এর পর Save দিন। DB-তে screen-এর value save হয় কিনা দেখুন। |  | ঝুঁকি: এই page-এ Save-এর আগে screen value sync নেই, পুরোনো value save হতে পারে |
| EF-100 | H: Offline অবস্থায় Save | Offline অবস্থায় Save দিলে কিছুই save হয় না, আধা-save হয় না। Online করে একবার Save দিলে ঠিকঠাক save হয়, duplicate হয় না। |  |  |
| EF-101 | H: Save চাপার পরেই network কাটা | Save চাপার সাথে সাথে Offline দিন, তারপর Online দিন। Open দিয়ে দেখুন: প্রতিটা row একবারই আছে। আবার Save দিলে নতুন duplicate row হয় না। |  | জানা ঝুঁকি: DB insert-এর পরে কিন্তু draft মোছার আগে circuit মরে গেলে reload করে আবার Save দিলে একই row দুইবার insert হতে পারে |
| EF-102 | H: Circuit মরে page reload | অনেকক্ষণ offline রেখে "Reload" দিতে হলে, reload-এর পর draft থেকে data ফেরত আসে। Save দেওয়ার আগে Open দিয়ে দেখে নিন আগে save হয়েছিল কিনা, যাতে duplicate না হয়। |  |  |
| EF-103 | H: Slow network-এ Save spinner | Slow network-এ Save দিলে পুরো সময় button "Saving..." দেখায় ও disable থাকে, শেষে আবার "Save"। |  |  |
| EF-104 | H: Slow network-এ Open | Slow network-এ Open দিলে load শেষ না হওয়া পর্যন্ত Open/Save disable থাকে, পরে সঠিক data আসে। |  |  |
| EF-105 | H: Slow network-এ dropdown | Slow network-এ Brand + Module Name বা অন্য dropdown বদলালে select করা value-টাই থাকে, আগের value-তে ফেরত যায় না। |  |  |
| EF-106 | H: Reconnect-এর পর machine data | Network কেটে আবার এলে machine cell-এ focus দিয়ে reading পাঠালে আবার value বসে (SignalR auto reconnect)। |  |  |
| EF-107 | H: Slow network-এ machine reading | Slow network-এ পরপর কয়েকটা reading পাঠালে শেষ reading-টাই cell-এ থাকে, অন্য row-এ যায় না। |  |  |
| EF-108 | H: অনেকক্ষণ idle | Page ৩০ মিনিট খোলা রেখে তারপর data দিয়ে Save দিলে ঠিকঠাক save হয়, না হলে পরিষ্কার message আসে। |  |  |
| EF-109 | I: Data ছাড়া Export | Grid-এ data না থাকলে Export দিলে "No data to export" আসে। |  |  |
| EF-110 | I: Export file | Data থাকলে "SMD_EFO_yyyyMMdd_HHmmss.xlsx" নামে Excel download হয়, "Data exported successfully" আসে। |  |  |
| EF-111 | I: Export value | Excel-এর column আর value screen-এর সাথে মেলে, খালি শেষ row থাকে না। |  |  |

---

## 9. FMD Data (FRD Data Entry) (FMD)

URL: `/fmd/fmddata` · Table: `FRDDataEntry` · Draft key: `FMDDataDraft` · Device: `FMD_Balance (Wet/Dry Wt), FMD_DialReader (Dial)`

| Serial No | Test Name | Expectation | Result (Pass/Fail) | Comments |
| --- | --- | --- | --- | --- |
| FR-001 | A: Page খোলা | Menu থেকে FMD Data (FRD Data Entry) খুললে (/fmd/fmddata) page error ছাড়া load হয়। কোনো error toast আসে না। |  |  |
| FR-002 | A: Master data dropdown | Relay, Shift আর grid-এর সব dropdown (Filter Code ইত্যাদি) শুধু login করা user-এর branch-এর data দেখায়। |  |  |
| FR-003 | A: Default relay | Relay dropdown-এ চলতি relay নিজে থেকে select থাকে। |  |  |
| FR-004 | A: Live clock | Execution Date box-এ সময় প্রতি সেকেন্ডে বদলায়। |  |  |
| FR-005 | A: Night relay-তে search date | রাতের relay-তে (শেষ হয় পরের দিন) দুপুর 12টার আগে page খুললে Search by আগের দিনের তারিখ দেখায়। |  |  |
| FR-006 | A: Shift calendar: entry আছে | Shift Relay Calendar-এ এই তারিখ + relay-র entry থাকলে Shift নিজে থেকে select হয় আর dropdown disable (lock) থাকে। |  |  |
| FR-007 | A: Shift calendar: entry নেই | Calendar-এ entry না থাকলে Shift খালি ("---Choose Shift---") আর বদলানো যায়। |  |  |
| FR-008 | A: Relay বা date বদলালে shift | Relay বা Search by বদলালে Shift আবার calendar থেকে বসে বা খালি হয়। |  |  |
| FR-009 | A: প্রথম খালি row | Grid-এ অন্তত একটা খালি row থাকে। |  |  |
| FR-010 | A: Station select করা নেই | Navbar-এ station select না থাকলে Machine Data box-এ station-সংক্রান্ত message দেখায়। হাতে data দেওয়া যায়। |  |  |
| FR-011 | A: Device status | Balance আর dial reader-এর connected/not connected message দেখায়। |  |  |
| FR-012 | A: Navbar-এ station বদলানো | Page খোলা অবস্থায় navbar-এ station বদলালে নতুন station-এর device-এর data আসে, পুরোনোটার না। |  |  |
| FR-013 | B: Relay ছাড়া Open | Relay খালি রেখে Open দিলে "Select Relay" warning আসে। |  |  |
| FR-014 | B: Shift ছাড়া Open | Shift খালি রেখে Open দিলে "Select Shift" warning আসে। |  |  |
| FR-015 | B: Data আছে এমন relay Open | Relay + Shift + তারিখ দিয়ে Open দিলে সেই relay-এর সময়ের (start–end) সব row আসে, আর শেষে একটা খালি row। |  |  |
| FR-016 | B: Data নেই | Data না থাকলে "No Data Found" বা "No existing data found. Starting with new entry." আসে, একটা খালি row থাকে। |  |  |
| FR-017 | B: Night relay window | রাতের relay-তে রাত 12টার পরে দেওয়া data আগের দিনের তারিখ দিয়ে Open করলে আসে। |  |  |
| FR-018 | B: অন্য branch-এর data | অন্য branch-এর data কখনো দেখায় না। |  |  |
| FR-019 | B: Unsaved data নিয়ে Open → Cancel | Data লিখে Save না দিয়ে Open দিলে confirm আসে: "Unsaved changes detected. Opening records now will discard your entries. Do you want to proceed?"। Cancel দিলে লেখা data থাকে। |  |  |
| FR-020 | B: Unsaved data নিয়ে Open → OK | OK দিলে লেখা data মুছে DB-র data load হয়। |  |  |
| FR-021 | B: Open দুইবার দ্রুত click | Open চলাকালীন Open ও Save button disable থাকে। দুইবার click-এ list দুইবার load হয় না, duplicate row দেখায় না। |  |  |
| FR-022 | B: Open-এর পর value মিল | Open-এর পর grid-এর প্রতিটা value DB-র সাথে মেলে (দশমিক সহ)। |  |  |
| FR-023 | C: নতুন row যোগ | শেষ row-এ Filter Code select করলে নিচে নতুন খালি row আসে। |  |  |
| FR-024 | C: Lot No লেখা | Lot No-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| FR-025 | C: Bale No লেখা | Bale No-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| FR-026 | C: Triacetine লেখা | Triacetine-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| FR-027 | C: Weight Mean লেখা | Weight Mean-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| FR-028 | C: Cir.Mean (mm) লেখা | Cir.Mean (mm)-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| FR-029 | C: P.Drop Mean লেখা | P.Drop Mean-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| FR-030 | C: Remarks লেখা | Remarks-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| FR-031 | C: Remarks উপরের box-এ | Grid-এর Remarks-এ লিখলে উপরের Remarks box-এ দেখায় কিনা দেখুন। |  |  |
| FR-032 | C: Machine cell-এ হাতে লেখা যায় না | Wet Wt 100 Rods, Dry Wt 100 Rods, Dial Reading readonly। Keyboard দিয়ে লেখা যায় না। |  |  |
| FR-033 | C: Machine cell focus | Wet Wt 100 Rods-এ click করলে cell highlight (active-listening) হয়। |  |  |
| FR-034 | C: Machine reading: Wet Wt 100 Rods | Wet Wt 100 Rods-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| FR-035 | C: Machine reading: Dry Wt 100 Rods | Dry Wt 100 Rods-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| FR-036 | C: Machine reading: Dial Reading | Dial Reading-এ focus রেখে device থেকে reading পাঠালে শুধু ওই row-এর ওই cell-এ value বসে, Machine Data log-এ সময়সহ দেখায়, Execution Time বসে। |  |  |
| FR-037 | C: Focus ছাড়া reading | কোনো machine cell-এ focus না থাকলে device reading কোনো cell-এ বসে না। |  |  |
| FR-038 | C: অন্য device-এর reading | অন্য device type-এর data এলে এই page-এ বসে না (শুধু FMD_Balance (Wet/Dry Wt), FMD_DialReader (Dial))। |  |  |
| FR-039 | C: ভুল format-এর reading | ভাঙা/ভুল reading এলে cell বদলায় না, log-এ "Process Error" বা "parse error" দেখায়। |  |  |
| FR-040 | C: Reading পর cell বদলানো | এক cell-এ reading নিয়ে পরের cell-এ focus দিলে পরের reading পরের cell-এ বসে, আগেরটা বদলায় না। |  |  |
| FR-041 | C: Dry Wt Target auto | Filter Code select করলে Dry Wt Target সেই filter-এর target দিয়ে বসে। Target না থাকলে 0। |  |  |
| FR-042 | C: Pz (mg) | Wet 70.000, Dry 65.000 নিলে Pz (mg) = (70−65)×10 = 50.000। |  |  |
| FR-043 | C: Pz (%) | = (Wet − Dry)/Dry × 100 = 7.692। |  |  |
| FR-044 | C: Hardness (%) | Dial 20, Cir.Mean 24.5 নিলে Hardness = 20×100/(24.5/π) = 256.455। |  |  |
| FR-045 | C: Cir.Mean দ্রুত লেখা (slow network) | Cir.Mean প্রতি keystroke-এ bind হয় (oninput)। Slow network-এ "24.55" দ্রুত লিখলে সব digit থাকে কিনা আর DB-তে 24.55 যায় কিনা দেখুন। ঝুঁকি: digit হারাতে পারে। |  |  |
| FR-046 | C: Weight Mean বদলালে confirm (সম্ভাব্য bug) | Privileged user শুধু Weight Mean বদলালে key-field confirm আসা উচিত। Code নিজের সাথে নিজেকে তুলনা করে, তাই confirm না-ও আসতে পারে। |  |  |
| FR-047 | C: Lot / Bale / Triacetine | Lot No, Bale No, Triacetine লিখে save দিলে DB-তে ঠিক একই text। |  |  |
| FR-048 | C: Operation No নেই | এই page-এ Operation No column নেই। |  |  |
| FR-049 | D: Relay ছাড়া Save | Relay খালি রেখে Save দিলে "Select Relay" আসে, কিছু save হয় না। |  |  |
| FR-050 | D: Shift ছাড়া Save | Shift খালি রেখে Save দিলে "Select Shift" আসে, কিছু save হয় না। |  |  |
| FR-051 | D: খালি grid Save | কোনো row-এ Filter Code না দিয়ে Save দিলে "No data to save" বা "No data selected to save." আসে, কিছু save হয় না। |  |  |
| FR-052 | D: Required: Filter Code আছে, M/C Id বা Tow Type খালি | Save দিলে "Please select M/C Id, Tow Type" আসে, কোনো row save হয় না। |  |  |
| FR-053 | D: Relay বদলে Save | Relay A-র data Open করে Relay B select করে Save দিলে "Selected Relay does not match the Relay of existing record(s). Relay cannot be changed. Please select the correct Relay and try again." আসে, কিছু save হয় না। |  |  |
| FR-054 | D: Validation fail-এর পর data থাকে | Validation message-এর পর screen-এর লেখা data মুছে যায় না, ঠিক করে আবার Save দেওয়া যায়। |  |  |
| FR-055 | E: নতুন row save | ৩টা নতুন row দিয়ে Save দিলে "3 created successfully." আসে। DB-র FRDDataEntry-এ ঠিক ৩টা নতুন row হয়। |  |  |
| FR-056 | E: Save value = screen value | Save-এর পর DB-র প্রতিটা column (Lot No, Bale No, Triacetine, Weight Mean, Cir.Mean (mm), P.Drop Mean, Remarks, Wet Wt 100 Rods, Dry Wt 100 Rods, Dial Reading) screen-এর value-এর সাথে হুবহু মেলে। |  |  |
| FR-057 | E: হিসাবের field save | হিসাব করা field (total, %, moisture ইত্যাদি) DB-তে screen-এর মতোই, দশমিক সহ। |  |  |
| FR-058 | E: Master column | নতুন row-এ RelayId, ShiftId, BranchId, CreatedBy (login user), Created (এখনকার সময়) ঠিক থাকে। |  |  |
| FR-059 | E: Update row | Open করে পুরোনো row-এর একটা editable value বদলে Save দিলে "1 updated successfully." আসে। DB-তে row-এর Id একই থাকে, row সংখ্যা বাড়ে না, LastModifiedBy/LastModified বসে। |  |  |
| FR-060 | E: নতুন + update একসাথে | Open করে ২টা পুরোনো row বদলে আর ১টা নতুন row দিয়ে Save দিলে "1 created & 2 updated successfully." আসে। |  |  |
| FR-061 | E: Duplicate: একই data দুইবার Save | Save-এর পর কিছু না বদলে আবার Save দিলে নতুন row তৈরি হয় না (শুধু update)। DB-তে row সংখ্যা একই থাকে। |  |  |
| FR-062 | E: Duplicate: Save দুইবার দ্রুত click | Save-এ দ্রুত দুইবার বা Enter চেপে ধরে রাখলে একবারই save হয়। Button "Saving..." দেখায় ও disable থাকে। DB-তে duplicate row হয় না। |  |  |
| FR-063 | E: Duplicate: Save-এর পর Open | Save-এর পর আবার Open দিলে প্রতিটা row একবারই দেখায়। |  |  |
| FR-064 | E: শেষ খালি row | শেষের খালি row কখনো DB-তে save হয় না। |  |  |
| FR-065 | E: Select uncheck করা row | Select checkbox uncheck করা row save বা update হয় না। |  |  |
| FR-066 | E: Save-এর পর list reload | Save-এর পর grid DB থেকে নতুন করে load হয়, নতুন row-গুলো এখন saved row হিসেবে দেখায়। |  |  |
| FR-067 | E: Save-এর পর draft মুছে যায় | Save-এর পর F5 দিলে আগের draft ফেরত আসে না (session storage key "FMDDataDraft" মুছে যায়)। |  |  |
| FR-068 | E: Success message-এর সময় | Success message list reload-এর আগে আসে, তাই কিছুক্ষণ button-এ "Saving..." থাকতে পারে। Slow network-এ দেখুন কতক্ষণ। |  | এই page-এ toast-এর সময় ঠিক করা হয়নি |
| FR-069 | E: User log | Save-এর পর UserLog-এ "Create"/"Update" entry আসে, TableName = FRDDataEntry, সংখ্যা ঠিক। |  |  |
| FR-070 | E: Change tracker | Save-এর পর ChangeTracker-এ Create/Update entry আসে। |  |  |
| FR-071 | E: Save error | DB বন্ধ বা service error হলে "Error: ..." বা "Save Error: ..." দেখায়, button আবার Save হয়ে যায়, screen-এর data থাকে। |  |  |
| FR-072 | E: দুই user একসাথে | User A আর B একই relay-তে আলাদা row দিয়ে Save দিলে দুজনের data-ই থাকে, কেউ কারও data মুছে দেয় না। পরে Open করলে সব row দেখায়। |  |  |
| FR-073 | E: Service/API data | Save-এর পর এই data যেসব report বা API (FetchAPI) ব্যবহার করে সেখানে নতুন/বদলানো value আসে। |  |  |
| FR-074 | F: নিজের data, চলতি relay | Normal user নিজের দেওয়া data চলতি relay-এর সময়ের মধ্যে Open করলে cell সাদা আর edit করা যায়। |  |  |
| FR-075 | F: অন্যের data | Normal user অন্যের দেওয়া data Open করলে cell হলুদ, readonly/disabled। |  |  |
| FR-076 | F: নিজের data, পুরোনো relay | Normal user নিজের data relay-এর সময় পার হওয়ার পরে Open করলে cell হলুদ, edit করা যায় না। |  |  |
| FR-077 | F: Lock করা machine cell-এ click | হলুদ machine cell-এ click করলে "You don't have permission to edit this row's data." আসে, reading বসে না। |  |  |
| FR-078 | F: খালি cell সবসময় খোলা | পুরোনো row-এর খালি cell normal user-ও পূরণ করতে পারে। |  |  |
| FR-079 | F: Privileged user সব edit | EditPermission আছে এমন user সব row, সব relay-এর data edit করতে পারে (কোনো হলুদ cell নেই)। |  |  |
| FR-080 | F: Privileged: machine data বদল, Remarks খালি | অন্যের বা পুরোনো row-এর machine data বদলে Remarks খালি রেখে Save দিলে "Remarks is mandatory when changing machine data (Wet/Dry Weight or Dial Reading)." আসে, কিছু save হয় না। |  |  |
| FR-081 | F: Privileged: machine data বদল, Remarks সহ | Remarks দিয়ে Save দিলে update হয়। |  |  |
| FR-082 | F: Privileged: key field বদল → Cancel | Key field বদলে Save দিলে confirm আসে: "Key field(s) (Filter / M/C Id / Tow Type / Source) have been changed. Do you want to update?"। Cancel দিলে "Update cancelled." আসে, কিছু save হয় না। |  |  |
| FR-083 | F: Privileged: key field বদল → OK | OK দিলে update হয়, email notification setting অনুযায়ী mail যায়। |  |  |
| FR-084 | F: Email setting নেই | Email notification setting না থাকলে "No active email notification setting found for FMDData page. Email not sent." আসে, তবে data save হয়। |  |  |
| FR-085 | F: Email fail | SMTP fail করলে "Email send failed: ..." আসে, data save থাকে। |  |  |
| FR-086 | F: Normal user নিজের data বদল | Normal user নিজের চলতি relay-এর data বদলালে কোনো confirm বা email আসে না, সরাসরি update হয়। |  |  |
| FR-087 | G: F5 দিলে draft ফেরত | কয়েকটা row লিখে (cell commit করে) F5 দিলে row, Relay, Shift, তারিখ আবার ফেরত আসে। |  |  |
| FR-088 | G: শেষ cell commit না করে F5 | শেষ cell-এ লিখে Tab না দিয়ে সাথে সাথে F5 দিলে ওই শেষ value draft-এ না-ও থাকতে পারে। |  | জানা সীমা |
| FR-089 | G: নতুন tab-এ draft নেই | একই page নতুন tab-এ খুললে অন্য tab-এর draft আসে না (session storage tab অনুযায়ী)। |  |  |
| FR-090 | G: Draft সহ Close → Cancel | Draft থাকা অবস্থায় Close দিলে confirm আসে: "Unsaved changes detected. Closing now will discard your entries. Do you want to proceed?"। Cancel দিলে data থাকে। |  |  |
| FR-091 | G: Draft সহ Close → OK | OK দিলে draft মুছে page reload হয়, grid খালি। |  |  |
| FR-092 | G: Draft ছাড়া Close | কিছু না লিখে Close দিলে confirm ছাড়াই page reload হয়। |  |  |
| FR-093 | H: Lot No দ্রুত লেখা | Slow network-এ Lot No-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| FR-094 | H: Bale No দ্রুত লেখা | Slow network-এ Bale No-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| FR-095 | H: Triacetine দ্রুত লেখা | Slow network-এ Triacetine-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| FR-096 | H: Weight Mean দ্রুত লেখা | Slow network-এ Weight Mean-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| FR-097 | H: Cir.Mean (mm) দ্রুত লেখা | Slow network-এ Cir.Mean (mm)-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  | ঝুঁকি: Cir.Mean oninput-এ bind হয় |
| FR-098 | H: P.Drop Mean দ্রুত লেখা | Slow network-এ P.Drop Mean-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| FR-099 | H: Remarks দ্রুত লেখা | Slow network-এ Remarks-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| FR-100 | H: অনেক row দ্রুত entry | Slow network-এ ২০টা row দ্রুত লিখে Save দিন। "20 created successfully." আসে, DB-তে ঠিক ২০টা row, প্রতিটার value screen-এর সাথে মেলে। |  |  |
| FR-101 | H: Offline হয়ে আবার Online | Entry-র মাঝে DevTools → Network → Offline দিন। Reconnect message আসে। আবার Online দিলে page reconnect হয়, screen-এর data থাকে। |  |  |
| FR-102 | H: Offline অবস্থায় value বদল, পরে Save | Offline অবস্থায় একটা typed cell বদলে Tab দিন, Online করুন, reconnect-এর পর Save দিন। DB-তে screen-এর value save হয় কিনা দেখুন। |  | ঝুঁকি: এই page-এ Save-এর আগে screen value sync নেই, পুরোনো value save হতে পারে |
| FR-103 | H: Offline অবস্থায় Save | Offline অবস্থায় Save দিলে কিছুই save হয় না, আধা-save হয় না। Online করে একবার Save দিলে ঠিকঠাক save হয়, duplicate হয় না। |  |  |
| FR-104 | H: Save চাপার পরেই network কাটা | Save চাপার সাথে সাথে Offline দিন, তারপর Online দিন। Open দিয়ে দেখুন: প্রতিটা row একবারই আছে। আবার Save দিলে নতুন duplicate row হয় না। |  | জানা ঝুঁকি: DB insert-এর পরে কিন্তু draft মোছার আগে circuit মরে গেলে reload করে আবার Save দিলে একই row দুইবার insert হতে পারে |
| FR-105 | H: Circuit মরে page reload | অনেকক্ষণ offline রেখে "Reload" দিতে হলে, reload-এর পর draft থেকে data ফেরত আসে। Save দেওয়ার আগে Open দিয়ে দেখে নিন আগে save হয়েছিল কিনা, যাতে duplicate না হয়। |  |  |
| FR-106 | H: Slow network-এ Save spinner | Slow network-এ Save দিলে পুরো সময় button "Saving..." দেখায় ও disable থাকে, শেষে আবার "Save"। |  |  |
| FR-107 | H: Slow network-এ Open | Slow network-এ Open দিলে load শেষ না হওয়া পর্যন্ত Open/Save disable থাকে, পরে সঠিক data আসে। |  |  |
| FR-108 | H: Slow network-এ dropdown | Slow network-এ Filter Code বা অন্য dropdown বদলালে select করা value-টাই থাকে, আগের value-তে ফেরত যায় না। |  |  |
| FR-109 | H: Reconnect-এর পর machine data | Network কেটে আবার এলে machine cell-এ focus দিয়ে reading পাঠালে আবার value বসে (SignalR auto reconnect)। |  |  |
| FR-110 | H: Slow network-এ machine reading | Slow network-এ পরপর কয়েকটা reading পাঠালে শেষ reading-টাই cell-এ থাকে, অন্য row-এ যায় না। |  |  |
| FR-111 | H: অনেকক্ষণ idle | Page ৩০ মিনিট খোলা রেখে তারপর data দিয়ে Save দিলে ঠিকঠাক save হয়, না হলে পরিষ্কার message আসে। |  |  |
| FR-112 | I: Data ছাড়া Export | Grid-এ data না থাকলে Export দিলে "No data to export" আসে। |  |  |
| FR-113 | I: Export file | Data থাকলে "FMD_Data_yyyyMMdd_HHmmss.xlsx" নামে Excel download হয়, "Data exported successfully" আসে। |  |  |
| FR-114 | I: Export value | Excel-এর column আর value screen-এর সাথে মেলে, খালি শেষ row থাকে না। |  |  |

---

## 10. FMD Filter Visual Check (FMD)

URL: `/fmd/filtervisualcheck` · Table: `FilterVisualCheckDataEntry` · Draft key: `FmdFilterVisualCheckDraft`

| Serial No | Test Name | Expectation | Result (Pass/Fail) | Comments |
| --- | --- | --- | --- | --- |
| VC-001 | A: Page খোলা | Menu থেকে FMD Filter Visual Check খুললে (/fmd/filtervisualcheck) page error ছাড়া load হয়। কোনো error toast আসে না। |  |  |
| VC-002 | A: Master data dropdown | Relay, Shift আর grid-এর সব dropdown (Filter Code ইত্যাদি) শুধু login করা user-এর branch-এর data দেখায়। |  |  |
| VC-003 | A: Default relay | Relay dropdown-এ চলতি relay নিজে থেকে select থাকে। |  |  |
| VC-004 | A: Live clock | Execution Date box-এ সময় প্রতি সেকেন্ডে বদলায়। |  |  |
| VC-005 | A: Night relay-তে search date | রাতের relay-তে (শেষ হয় পরের দিন) দুপুর 12টার আগে page খুললে Search by আগের দিনের তারিখ দেখায়। |  |  |
| VC-006 | A: Shift calendar: entry আছে | Shift Relay Calendar-এ এই তারিখ + relay-র entry থাকলে Shift নিজে থেকে select হয় আর dropdown disable (lock) থাকে। |  |  |
| VC-007 | A: Shift calendar: entry নেই | Calendar-এ entry না থাকলে Shift খালি ("---Choose Shift---") আর বদলানো যায়। |  |  |
| VC-008 | A: Relay বা date বদলালে shift | Relay বা Search by বদলালে Shift আবার calendar থেকে বসে বা খালি হয়। |  |  |
| VC-009 | A: প্রথম খালি row | Grid-এ অন্তত একটা খালি row থাকে। |  |  |
| VC-010 | B: Relay ছাড়া Open | Relay খালি রেখে Open দিলে "Select Relay" warning আসে। |  |  |
| VC-011 | B: Shift ছাড়া Open | Shift খালি রেখে Open দিলে "Select Shift" warning আসে। |  |  |
| VC-012 | B: Data আছে এমন relay Open | Relay + Shift + তারিখ দিয়ে Open দিলে সেই relay-এর সময়ের (start–end) সব row আসে, আর শেষে একটা খালি row। |  |  |
| VC-013 | B: Data নেই | Data না থাকলে "No Data Found" warning আসে, একটা খালি row থাকে। |  |  |
| VC-014 | B: Night relay window | রাতের relay-তে রাত 12টার পরে দেওয়া data আগের দিনের তারিখ দিয়ে Open করলে আসে। |  |  |
| VC-015 | B: অন্য branch-এর data | অন্য branch-এর data কখনো দেখায় না। |  |  |
| VC-016 | B: Unsaved data নিয়ে Open → Cancel | Data লিখে Save না দিয়ে Open দিলে confirm আসে: "Unsaved changes detected. Opening records now will discard your entries. Do you want to proceed?"। Cancel দিলে লেখা data থাকে। |  |  |
| VC-017 | B: Unsaved data নিয়ে Open → OK | OK দিলে লেখা data মুছে DB-র data load হয়। |  |  |
| VC-018 | B: Open দুইবার দ্রুত click | Open চলাকালীন Open ও Save button disable থাকে। দুইবার click-এ list দুইবার load হয় না, duplicate row দেখায় না। |  |  |
| VC-019 | B: Open-এর পর value মিল | Open-এর পর grid-এর প্রতিটা value DB-র সাথে মেলে (দশমিক সহ)। |  |  |
| VC-020 | C: নতুন row যোগ | শেষ row-এ Filter Code select করলে নিচে নতুন খালি row আসে। |  |  |
| VC-021 | C: No of Defects লেখা | No of Defects-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| VC-022 | C: Remarks লেখা | Remarks-এ value লিখে Tab দিলে box-এ সেই value থাকে, অন্য কোনো cell বদলায় না। |  |  |
| VC-023 | C: Remarks উপরের box-এ | Grid-এর Remarks-এ লিখলে উপরের Remarks box-এ দেখায় কিনা দেখুন। |  |  |
| VC-024 | C: Fault ID → Fault Desc | Fault ID select করলে Fault Desc নিজে থেকে বসে। |  |  |
| VC-025 | C: Filter select-এ Execution Time | Filter Code select করলে Execution Time বর্তমান সময়ে বসে। |  |  |
| VC-026 | C: No of Defects বদলালে confirm | Privileged user পুরোনো row-এর No of Defects বদলালে key-field confirm আসে। |  |  |
| VC-027 | C: Machine data নেই | এই page-এ machine data box ও SignalR নেই। সব data হাতে দেওয়া হয়। |  |  |
| VC-028 | C: Remarks mandatory নিয়ম নেই | Machine data নেই বলে "Remarks is mandatory" message আসে না। |  |  |
| VC-029 | D: Relay ছাড়া Save | Relay খালি রেখে Save দিলে "Select Relay" আসে, কিছু save হয় না। |  |  |
| VC-030 | D: Shift ছাড়া Save | Shift খালি রেখে Save দিলে "Select Shift" আসে, কিছু save হয় না। |  |  |
| VC-031 | D: খালি grid Save | কোনো row-এ Filter Code না দিয়ে Save দিলে "No data to save" বা "No data selected to save." আসে, কিছু save হয় না। |  |  |
| VC-032 | D: Required: Filter Code আছে, M/C Id খালি | Save দিলে "Please select FRDMachine ID" আসে, কোনো row save হয় না। |  |  |
| VC-033 | D: Relay বদলে Save | Relay A-র data Open করে Relay B select করে Save দিলে "Selected Relay does not match the Relay of existing record(s). Relay cannot be changed. Please select the correct Relay and try again." আসে, কিছু save হয় না। |  |  |
| VC-034 | D: Validation fail-এর পর data থাকে | Validation message-এর পর screen-এর লেখা data মুছে যায় না, ঠিক করে আবার Save দেওয়া যায়। |  |  |
| VC-035 | E: নতুন row save | ৩টা নতুন row দিয়ে Save দিলে "3 created successfully." আসে। DB-র FilterVisualCheckDataEntry-এ ঠিক ৩টা নতুন row হয়। |  |  |
| VC-036 | E: Save value = screen value | Save-এর পর DB-র প্রতিটা column (No of Defects, Remarks) screen-এর value-এর সাথে হুবহু মেলে। |  |  |
| VC-037 | E: হিসাবের field save | হিসাব করা field (total, %, moisture ইত্যাদি) DB-তে screen-এর মতোই, দশমিক সহ। |  |  |
| VC-038 | E: Master column | নতুন row-এ RelayId, ShiftId, BranchId, CreatedBy (login user), Created (এখনকার সময়) ঠিক থাকে। |  |  |
| VC-039 | E: Update row | Open করে পুরোনো row-এর একটা editable value বদলে Save দিলে "1 updated successfully." আসে। DB-তে row-এর Id একই থাকে, row সংখ্যা বাড়ে না, LastModifiedBy/LastModified বসে। |  |  |
| VC-040 | E: নতুন + update একসাথে | Open করে ২টা পুরোনো row বদলে আর ১টা নতুন row দিয়ে Save দিলে "1 created & 2 updated successfully." আসে। |  |  |
| VC-041 | E: Duplicate: একই data দুইবার Save | Save-এর পর কিছু না বদলে আবার Save দিলে নতুন row তৈরি হয় না (শুধু update)। DB-তে row সংখ্যা একই থাকে। |  |  |
| VC-042 | E: Duplicate: Save দুইবার দ্রুত click | Save-এ দ্রুত দুইবার বা Enter চেপে ধরে রাখলে একবারই save হয়। Button "Saving..." দেখায় ও disable থাকে। DB-তে duplicate row হয় না। |  |  |
| VC-043 | E: Duplicate: Save-এর পর Open | Save-এর পর আবার Open দিলে প্রতিটা row একবারই দেখায়। |  |  |
| VC-044 | E: শেষ খালি row | শেষের খালি row কখনো DB-তে save হয় না। |  |  |
| VC-045 | E: Select uncheck করা row | Select checkbox uncheck করা row save বা update হয় না। |  |  |
| VC-046 | E: Save-এর পর list reload | Save-এর পর grid DB থেকে নতুন করে load হয়, নতুন row-গুলো এখন saved row হিসেবে দেখায়। |  |  |
| VC-047 | E: Save-এর পর draft মুছে যায় | Save-এর পর F5 দিলে আগের draft ফেরত আসে না (session storage key "FmdFilterVisualCheckDraft" মুছে যায়)। |  |  |
| VC-048 | E: Success message-এর সময় | Success message list reload-এর আগে আসে, তাই কিছুক্ষণ button-এ "Saving..." থাকতে পারে। Slow network-এ দেখুন কতক্ষণ। |  | এই page-এ toast-এর সময় ঠিক করা হয়নি |
| VC-049 | E: User log | Save-এর পর UserLog-এ "Create"/"Update" entry আসে, TableName = FilterVisualCheckDataEntry, সংখ্যা ঠিক। |  |  |
| VC-050 | E: Change tracker | Save-এর পর ChangeTracker-এ Create/Update entry আসে। |  |  |
| VC-051 | E: Save error | DB বন্ধ বা service error হলে "Error: ..." বা "Save Error: ..." দেখায়, button আবার Save হয়ে যায়, screen-এর data থাকে। |  |  |
| VC-052 | E: দুই user একসাথে | User A আর B একই relay-তে আলাদা row দিয়ে Save দিলে দুজনের data-ই থাকে, কেউ কারও data মুছে দেয় না। পরে Open করলে সব row দেখায়। |  |  |
| VC-053 | E: Service/API data | Save-এর পর এই data যেসব report বা API (FetchAPI) ব্যবহার করে সেখানে নতুন/বদলানো value আসে। |  |  |
| VC-054 | F: নিজের data, চলতি relay | Normal user নিজের দেওয়া data চলতি relay-এর সময়ের মধ্যে Open করলে cell সাদা আর edit করা যায়। |  |  |
| VC-055 | F: অন্যের data | Normal user অন্যের দেওয়া data Open করলে cell হলুদ, readonly/disabled। |  |  |
| VC-056 | F: নিজের data, পুরোনো relay | Normal user নিজের data relay-এর সময় পার হওয়ার পরে Open করলে cell হলুদ, edit করা যায় না। |  |  |
| VC-057 | F: খালি cell সবসময় খোলা | পুরোনো row-এর খালি cell normal user-ও পূরণ করতে পারে। |  |  |
| VC-058 | F: Privileged user সব edit | EditPermission আছে এমন user সব row, সব relay-এর data edit করতে পারে (কোনো হলুদ cell নেই)। |  |  |
| VC-059 | F: Privileged: key field বদল → Cancel | Key field বদলে Save দিলে confirm আসে: "Key field(s) (Filter / M/C Id / Fault) have been changed. Do you want to update?"। Cancel দিলে "Update cancelled." আসে, কিছু save হয় না। |  |  |
| VC-060 | F: Privileged: key field বদল → OK | OK দিলে update হয়, email notification setting অনুযায়ী mail যায়। |  |  |
| VC-061 | F: Email setting নেই | Email notification setting না থাকলে "No active email notification setting found for FilterVisualCheck page. Email not sent." আসে, তবে data save হয়। |  |  |
| VC-062 | F: Email fail | SMTP fail করলে "Email send failed: ..." আসে, data save থাকে। |  |  |
| VC-063 | F: Normal user নিজের data বদল | Normal user নিজের চলতি relay-এর data বদলালে কোনো confirm বা email আসে না, সরাসরি update হয়। |  |  |
| VC-064 | G: F5 দিলে draft ফেরত | কয়েকটা row লিখে (cell commit করে) F5 দিলে row, Relay, Shift, তারিখ আবার ফেরত আসে। |  |  |
| VC-065 | G: শেষ cell commit না করে F5 | শেষ cell-এ লিখে Tab না দিয়ে সাথে সাথে F5 দিলে ওই শেষ value draft-এ না-ও থাকতে পারে। |  | জানা সীমা |
| VC-066 | G: নতুন tab-এ draft নেই | একই page নতুন tab-এ খুললে অন্য tab-এর draft আসে না (session storage tab অনুযায়ী)। |  |  |
| VC-067 | G: Draft সহ Close → Cancel | Draft থাকা অবস্থায় Close দিলে confirm আসে: "Unsaved changes detected. Closing now will discard your entries. Do you want to proceed?"। Cancel দিলে data থাকে। |  |  |
| VC-068 | G: Draft সহ Close → OK | OK দিলে draft মুছে page reload হয়, grid খালি। |  |  |
| VC-069 | G: Draft ছাড়া Close | কিছু না লিখে Close দিলে confirm ছাড়াই page reload হয়। |  |  |
| VC-070 | H: No of Defects দ্রুত লেখা | Slow network-এ No of Defects-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| VC-071 | H: Remarks দ্রুত লেখা | Slow network-এ Remarks-এ দ্রুত লিখে (যেমন "98" বা লম্বা text) Tab দিন। Box-এ পুরো value থাকে, Save-এর পর DB-তে হুবহু একই। |  |  |
| VC-072 | H: অনেক row দ্রুত entry | Slow network-এ ২০টা row দ্রুত লিখে Save দিন। "20 created successfully." আসে, DB-তে ঠিক ২০টা row, প্রতিটার value screen-এর সাথে মেলে। |  |  |
| VC-073 | H: Offline হয়ে আবার Online | Entry-র মাঝে DevTools → Network → Offline দিন। Reconnect message আসে। আবার Online দিলে page reconnect হয়, screen-এর data থাকে। |  |  |
| VC-074 | H: Offline অবস্থায় value বদল, পরে Save | Offline অবস্থায় একটা typed cell বদলে Tab দিন, Online করুন, reconnect-এর পর Save দিন। DB-তে screen-এর value save হয় কিনা দেখুন। |  | ঝুঁকি: এই page-এ Save-এর আগে screen value sync নেই, পুরোনো value save হতে পারে |
| VC-075 | H: Offline অবস্থায় Save | Offline অবস্থায় Save দিলে কিছুই save হয় না, আধা-save হয় না। Online করে একবার Save দিলে ঠিকঠাক save হয়, duplicate হয় না। |  |  |
| VC-076 | H: Save চাপার পরেই network কাটা | Save চাপার সাথে সাথে Offline দিন, তারপর Online দিন। Open দিয়ে দেখুন: প্রতিটা row একবারই আছে। আবার Save দিলে নতুন duplicate row হয় না। |  | জানা ঝুঁকি: DB insert-এর পরে কিন্তু draft মোছার আগে circuit মরে গেলে reload করে আবার Save দিলে একই row দুইবার insert হতে পারে |
| VC-077 | H: Circuit মরে page reload | অনেকক্ষণ offline রেখে "Reload" দিতে হলে, reload-এর পর draft থেকে data ফেরত আসে। Save দেওয়ার আগে Open দিয়ে দেখে নিন আগে save হয়েছিল কিনা, যাতে duplicate না হয়। |  |  |
| VC-078 | H: Slow network-এ Save spinner | Slow network-এ Save দিলে পুরো সময় button "Saving..." দেখায় ও disable থাকে, শেষে আবার "Save"। |  |  |
| VC-079 | H: Slow network-এ Open | Slow network-এ Open দিলে load শেষ না হওয়া পর্যন্ত Open/Save disable থাকে, পরে সঠিক data আসে। |  |  |
| VC-080 | H: Slow network-এ dropdown | Slow network-এ Filter Code বা অন্য dropdown বদলালে select করা value-টাই থাকে, আগের value-তে ফেরত যায় না। |  |  |
| VC-081 | H: অনেকক্ষণ idle | Page ৩০ মিনিট খোলা রেখে তারপর data দিয়ে Save দিলে ঠিকঠাক save হয়, না হলে পরিষ্কার message আসে। |  |  |
| VC-082 | I: Data ছাড়া Export | Grid-এ data না থাকলে Export দিলে "No data to export" আসে। |  |  |
| VC-083 | I: Export file | Data থাকলে "FMD_FilterVisualCheck_yyyyMMdd_HHmmss.xlsx" নামে Excel download হয়, "Data exported successfully" আসে। |  |  |
| VC-084 | I: Export value | Excel-এর column আর value screen-এর সাথে মেলে, খালি শেষ row থাকে না। |  |  |

---

## সারাংশ

| Page | মোট test | Pass | Fail | N/A |
| --- | --- | --- | --- | --- |
| PMD Moisture | 110 |  |  |  |
| SMD Moisture | 109 |  |  |  |
| PMD Fill Value | 109 |  |  |  |
| PMD PSD | 112 |  |  |  |
| PMD PSD (SMD) | 110 |  |  |  |
| SMD Firmness | 112 |  |  |  |
| SMD Pack Seal | 104 |  |  |  |
| SMD EFO (Ends Fall Out) | 111 |  |  |  |
| FMD Data (FRD Data Entry) | 114 |  |  |  |
| FMD Filter Visual Check | 84 |  |  |  |
| **মোট** | **1075** |  |  |  |

Tester: ____________ · তারিখ: ____________ · Build/Commit: ____________
