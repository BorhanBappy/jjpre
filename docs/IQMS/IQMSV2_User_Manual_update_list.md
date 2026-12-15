# IQMSV2 User Manual: প্রয়োজনীয় update-এর তালিকা

যাচাই করা ফাইল: `D:\usermanual\IQMSV2_User_Manual_Updated_v2.docx`
Code: branch `feat/210-pmd-smd-row-render-speed-02-12-2026`
তারিখ: ১৩ ডিসেম্বর ২০২৬

## ক. নতুন feature, যা manual-এ নেই

1. **PC Station নির্বাচন।** Browser-এ station save করা না থাকলে menu-র জায়গায় "Select this PC's station:" dropdown আসে। Station বা "Not a station" বেছে নিলে তবেই menu দেখা যায়। উপরে ডানে station-এর নাম থাকে; সেখানে click করে (confirm দিয়ে) মুছে আবার বেছে নেওয়া যায়।
2. **Page Station Mapping** (User Management menu, `/pagestationmappings`, permission `UserManagement.StationMapping`)। কলাম: Sl, Page, Station, Action। একাধিক station semicolon দিয়ে লিখতে হয়।
3. **Station অনুযায়ী machine data।** PC-র station ওই page-এ mapped না থাকলে instrument reading আসে না; Machine Data box-এ কারণ লেখা থাকে। হাতে entry করা যায়। Filter Visual Check বাদে সব data-entry page-এ প্রযোজ্য।
4. **Desktop SyncForm setup।** `App.config`-এর `WssServer` URL-এ `?station=PC1` দিতে হয়। প্রতি PC-তে আলাদা, এবং web-এর station-এর সাথে হুবহু মিল থাকতে হবে।
5. **User Details page** (`/user/details/{id}`)। User List-এ UPN-এ click করলে খোলে। Profile, contact, role, branch, Active/Inactive status, inactivation remarks দেখায়।
6. **User List-এ Export button।**
7. **User Activity** (`/userlogs`)-এ নতুন date filter। কলাম: User Name, Activity, Event Type, User Role, Table Name, Date & Time।

## খ. Manual-এ ভুল বা পুরোনো তথ্য

| Section | Manual-এ আছে | Code-এ আছে |
|---|---|---|
| 3.3.1, 3.3.2 | "User Name" (column, filter, field) | "UPN"। Filter: Full Name, ONE ID, UPN |
| 3.3.1 | "Creation Date" | "Create Date" |
| 4.1, 4.2 ও সব master | Classic List → Add → Edit মূল পদ্ধতি হিসেবে | Menu শুধু combined page খোলে (`/departments`, `/blends`, `/pan` ইত্যাদি)। Combined page দিয়ে লেখা উচিত |
| 4.3, 4.6 | "Configuration" menu; IQMS Module, Pan Weight, Dry Weight | Menu-র নাম "Master/Config"; item-এর নাম Module, Ends Tester Pan, Dry-Weight Target, TowType |
| 4.6 | E-mail Notification Configuration-এর অধীনে | User Management menu-তে, permission-ও `UserManagement` group-এ |
| 6.1.1 Open | "Do you want to open … entry?" | "Unsaved changes detected. Opening records now will discard your entries. Do you want to proceed?" |
| 6.1.1 Close | সবসময় "Do you really want to close entry?" | Unsaved data থাকলে "Unsaved changes detected. Closing now will discard your entries. Do you want to proceed?"; না থাকলে সরাসরি reload |
| 8.2.1 | Machine Data box আছে | Filter Visual Check-এ শুধু Remarks আছে |
| 2.3 | Switch Branch কীভাবে খুলবে, তা নেই | Footer-এ Branch নামের পাশের refresh icon |
| 2.1 | সবসময় SSO, logout-এর কথা নেই | SSO বন্ধ থাকলে (`SSOSettings:Enable = false`) logout icon দেখায়। Client-এর production setting জেনে লিখতে হবে |

## গ. Document-এর নিজস্ব সমস্যা

- Section **3.4 User Activity নেই**, অথচ 6.1.3 থেকে reference দেওয়া আছে এবং Module Overview-তেও নাম আছে।
- Section **1.3 ও 4.5 নেই** (numbering gap)।
- **Device List** ও **Test Mail**-এর section নেই, অথচ Module Overview-তে নাম আছে। Device List এখন User Management menu-তে।
- Introduction-এ "view and export reports" লেখা, কিন্তু Report section নেই এবং menu-তেও Report নেই। বাক্যটি বদলাতে হবে।
- Cover-এ Version 2.0, Document Control-এ 1.0।
- 5.x Target section-গুলোতে field-এর কোনো বর্ণনা নেই, শুধু "Select the item and enter the target values"।

## ঘ. Screenshot

- Menu বা header-ওয়ালা screenshot-এ station indicator নেই। নতুন করে নিতে হবে।
- User List screenshot-এ পুরোনো "User Name" / "User Code" আছে।
- কিছু screenshot-এ personal Gmail address, আসল কর্মীদের নাম ও email, browser bookmark এবং Windows taskbar দেখা যাচ্ছে। Client-কে দেওয়ার আগে বদলানো দরকার।
- নতুন লাগবে: station dropdown, Page Station Mapping, User Details।

৩২টি ছবির মধ্যে ৪টি খুলে দেখা হয়েছে (Home, PMD Moisture, User List, E-mail Notification)।

## ঙ. যা যাচাই করা হয়নি

- Master ও Target form-এর field, Shift Relay Calendar, User Role screen, calculation formula code-এর সাথে line ধরে মেলানো হয়নি। git diff অনুযায়ী ১২ অক্টোবরের পর master ও calendar page বদলায়নি; target-এ শুধু SMD Target edit-এর title ও button ("Update") বদলেছে।
- SMD Moisture night relay: commit `c11e577` অনুযায়ী search relay time ধরে হয় এবং আসল date save হয়। আচরণটি চালিয়ে দেখে 6.3-এ লেখা দরকার কি না ঠিক করতে হবে।
- Application চালিয়ে কিছু পরীক্ষা করা হয়নি; সব তথ্য code পড়ে নেওয়া।
