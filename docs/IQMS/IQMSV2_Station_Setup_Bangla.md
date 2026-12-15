# IQMSV2: PC Station Setup (বাংলা)

## ২.১.১ Login-এর পর এই PC-র Station নির্বাচন

Station হলো একটি PC-র নাম, যেমন PC1। কোন PC-র সাথে যুক্ত যন্ত্রের reading যেন শুধু সেই PC-তেই আসে, সেজন্য IQMSV2 station ব্যবহার করে। Browser-এ station save করা না থাকলে login-এর পর উপরের menu দেখা যায় না; আগে station বেছে নিতে হয়।

1. Login করার পর উপরের bar-এ “Select this PC’s station:” লেখাটি দেখুন।
2. “---Choose Station---” list খুলে এই PC-র station বেছে নিন।
3. এবার menu দেখা যাবে, আর উপরে ডানে user-এর নামের পাশে station-এর নাম থাকবে।

*[ Screenshot 1: Station list খোলা অবস্থায় উপরের bar ]*

*[ Screenshot 2: Menu এবং উপরে ডানে station-এর নাম ]*

| কী বেছে নেবেন | কখন |
|---|---|
| Station-এর নাম (PC1, PC2 …) | যে PC-তে যন্ত্র যুক্ত আছে এবং data entry হয়। |
| Not a station | যে PC-তে শুধু দেখা বা হাতে লেখা হয়। এখানে machine data আসে না। |

> Station একবার বেছে নিলেই হয়; সেটি ওই browser-এ save থাকে। অন্য browser ব্যবহার করলে বা browser data মুছলে আবার বেছে নিতে হবে।

## ২.১.২ Station পরিবর্তন

1. উপরে ডানে station-এর নামে click করুন।
2. “Do you want to clear this PC’s station (PC1)? You will need to select the station again.” message-টি confirm করুন।
3. List থেকে নতুন station বেছে নিন।

## ২.১.৩ Page Station Mapping (Administrator)

| বিষয় | তথ্য |
|---|---|
| Menu | User Management → Page Station Mapping |
| Page Address (URL path) | /pagestationmappings |
| Permission | UserManagement.StationMapping (অথবা Super Admin) |
| কাজ | কোন data-entry page-এ কোন কোন station machine data পাবে তা ঠিক করে। উপরের bar-এর station list এখানে লেখা নামগুলো দিয়েই তৈরি হয়। |

1. Page Station Mapping খুলুন। একটি page আলাদা করে দেখতে All Pages list ব্যবহার করুন।
2. যে page-এর station দেবেন তার edit icon-এ click করুন।
3. Station ঘরে নামগুলো semicolon দিয়ে লিখুন, যেমন PC1; PC2।
4. Update-এ click করুন। “Updated” message আসবে।

Station-এর নামে শুধু ইংরেজি অক্ষর, সংখ্যা, hyphen (-), underscore (_) ও dot (.) দেওয়া যায়; কোনো space নয়। ছোট ও বড় হাতের অক্ষর আলাদা: PC1 আর pc1 দুটি ভিন্ন station। ঘর খালি রাখলে “Station is required.” এবং ভুল নাম দিলে “Invalid station name: …” দেখায়।

*[ Screenshot 3: Page Station Mapping list ]*

*[ Screenshot 4: Update Page Station Mapping box ]*

| Mapping list-এর Page | Data-entry menu |
|---|---|
| PMDMoisture | PMD → Moisture-PMD |
| SMDMoisture | PMD → Moisture-SMD |
| PMDFillValue | PMD → Fill Value |
| PMDPSD | PMD → PSD-PMD |
| PMDPSDSMD | PMD → PSD-SMD |
| SMDEFO | SMD → EFO(End Fall Out) |
| PackSeal | SMD → Pack Seal |
| Firmness | SMD → Firmness |
| FRD | FMD → FMD Data |

> প্রথমবার setup: কোনো station যোগ করার আগে list-এ শুধু “Not a station” থাকে। Administrator সেটি বেছে নিয়ে Page Station Mapping-এ station যোগ করবেন, তারপর উপরে ডানে “Not a station”-এ click করে আসল station বেছে নেবেন।

## ২.১.৪ যন্ত্রের PC-তে SyncForm setup

SyncForm হলো desktop program, যা যন্ত্র থেকে reading নিয়ে IQMSV2-তে পাঠায়। প্রতিটি যন্ত্রের PC-তে SyncForm-এর configuration file-এ (App.config; install করা অবস্থায় program-এর পাশের .exe.config file) নিজস্ব station নাম দিতে হয়।

```xml
<add key="WssServer" value="https://<IQMSV2 address>/device?station=PC1" />
```

1. Configuration file খুলে WssServer লাইনটি বের করুন।
2. IQMSV2 server-এর address দিন এবং ?station=-এর পরে এই PC-র station লিখুন।
3. File save করে SyncForm বন্ধ করে আবার চালু করুন।

> তিন জায়গায় হুবহু একই station নাম হতে হবে: SyncForm, Page Station Mapping এবং browser-এর উপরের bar। প্রতিটি PC-র নাম আলাদা হবে।

*[ Screenshot 5: ?station= সহ SyncForm configuration ]*

## ২.১.৫ Station কীভাবে কাজ করে এবং Machine Data message

ধাপ: যন্ত্র reading দেয় SyncForm-কে → SyncForm নিজের station নামসহ সেটি IQMSV2-তে পাঠায় → শুধু একই station-এর browser সেটি পায়, এবং সেই page-এ যেখানে station-টি mapped আছে।

| Machine Data ঘরের message | করণীয় |
|---|---|
| Station is not set. Select this PC’s station in the top bar to receive machine data. | Station বেছে নিন (২.১.১)। |
| Not a station: machine data is not received on this PC. | এই PC-তে যন্ত্র যুক্ত থাকলে station বদলান (২.১.২)। |
| Station PC1 is not mapped to this page. Machine data is not received. | Page-টিতে station যোগ করুন (২.১.৩), তারপর data-entry page reload করুন। |
| Weight is not connected at COM2. (page অনুযায়ী device ও port আলাদা) | একই station দিয়ে SyncForm চলছে কি না, cable ও port ঠিক আছে কি না দেখুন। |
| SignalR connection failed. | Network দেখে page reload করুন। |

> Machine data না এলেও হাতে value লেখা যায়। Filter Visual Check যন্ত্র থেকে reading নেয় না।
