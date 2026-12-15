# PMD/SMD Moisture: Data Missing Fix — Code Changes

তারিখ: 2026-11-29
Branch: `feat/210-pmd-smd-typing-fix-29-11-2026` (base: `feat/210-data-missing-update11-10-2026`)

## সারসংক্ষেপ

PMD আর SMD Moisture page-এ save করার পর কখনো কখনো screen-এর value আর DB-তে save হওয়া value মিলত না। যেমন screen-এ Pan No "98", কিন্তু DB-তে "9"। তিনটা পরিবর্তন দিয়ে এটা ঠিক করা হয়েছে। DB-তে কোনো পরিবর্তন বা migration লাগেনি।

| # | পরিবর্তন | কোন সমস্যা ঠিক করে | অবস্থা |
| --- | --- | --- | --- |
| 1 | Operation No / Pan No: `@oninput` → `@bind` | Slow network-এ দ্রুত type করলে digit হারানো | Commit `3666dc4` |
| 2 | Save-এর আগে screen value sync | Network-এ event হারালে screen-এ এক value, save হয় আরেক value | Uncommitted |
| 3 | Success toast list reload-এর পরে | Save button "Saving..." দেখাচ্ছে, অথচ success message আগেই চলে এসেছে | Uncommitted |

বদলানো file:

| File | কী বদলেছে |
| --- | --- |
| `IQMSV2.Web/Pages/Pmd/PmdMoisture.razor` | 1, 2, 3 |
| `IQMSV2.Web/Pages/Pmd/SmdMoisture.razor` | 1, 2, 3 |
| `IQMSV2.Web/wwwroot/js/gridInputSync.js` (নতুন) | 2 |
| `IQMSV2.Web/Pages/_Host.cshtml` | 2 (script tag) |

## Change 1: Operation No / Pan No typing fix

Operation No আর Pan No এখন Enter, Tab বা blur-এ একবার set হয়, প্রতি keystroke-এ না। এতে slow network-এ দ্রুত type করলে digit হারানো বন্ধ হয়েছে।

**কারণ:** আগে `@oninput` প্রতি keystroke-এ `row.PanNo` / `row.OperationNo` set করত, আর `StateHasChanged()` চালাত। Slow network-এ server-এর পুরোনো value render হয়ে box-এ ফেরত আসত, আর user-এর নতুন typing overwrite করত।

Markup (Operation No), before:

```html
value="@row.OperationNo"
@oninput="@(e => OnOperationNoInput(row, e))"
```

After:

```html
@bind="row.OperationNo"
@bind:after="() => OnOperationNoChanged(row)"
```

Markup (Pan No): `@bind:after="SaveToLocalStorageAsync"` যোগ হয়েছে। `@oninput="OnPanNoInput"` এখনও আছে, তবে শুধু প্রথম keystroke-এ আগের row থেকে data copy করার জন্য।

C# — `OnPanNoInput` থেকে এই দুই লাইন সরানো হয়েছে:

```csharp
currentRow.PanNo = e.Value?.ToString();
_ = SaveToLocalStorageAsync();
```

C# — `OnOperationNoInput` → `OnOperationNoChanged`:

```csharp
private async Task OnOperationNoChanged(PmdDataDto row)
{
    var value = row.OperationNo ?? "";
    var digitsOnly = new string(value.Where(char.IsDigit).ToArray());
    if (digitsOnly.Length > 7) digitsOnly = digitsOnly.Substring(0, 7);
    row.OperationNo = digitsOnly;
    await SaveToLocalStorageAsync();   // StateHasChanged() সরানো হয়েছে
}
```

আচরণের পার্থক্য:

- Operation No-এর digit filter এখন blur-এ লাগে, typing-এর সময় না।
- Draft এখন cell commit হলে লেখা হয়। Commit না হওয়া শেষ cell-এর value page refresh করলে draft-এ থাকে না।
- Save button-এ click করলে আগে blur হয়। তাই Enter না দিলেও শেষ Pan No save হয়।

## Change 2: Save-এর আগে screen value sync

Save চাপলে, validation-এর আগে, screen-এর input-এ যা লেখা আছে সেটা `Rows`-এ বসানো হয়। তারপর আগের মতোই save হয়।

**কারণ:** Blazor Server-এ network এক মুহূর্ত কাটলে input-এর `change` event server-এ পৌঁছায় না। Blazor সেটা আবার পাঠায় না, আর DOM-ও ঠিক করে না, কারণ সে DOM-এর সাথে না, আগের render-এর সাথে তুলনা করে। ফলে screen নতুন value দেখায়, কিন্তু server পুরোনো value রাখে, আর Save সেটাই DB-তে লেখে। Draft এটা ধরতে পারে না, কারণ draft-ও server-এর `Rows` থেকেই লেখা হয়।

### JS: `wwwroot/js/gridInputSync.js` (নতুন)

`window.readGridInputValues(gridName)` চিহ্নিত input-গুলোর আসল DOM value পড়ে:

```js
// returns { rowCount, values: [{ row, field, value }] }
grid.querySelectorAll('input[data-sync-row][data-sync-field]').forEach(function (el) {
    if (el.readOnly || el.disabled) return;   // readonly cell বাদ
    values.push({ row: parseInt(el.dataset.syncRow, 10), field: el.dataset.syncField, value: el.value });
});
return { rowCount: grid.querySelectorAll(':scope > tr').length, values: values };
```

`_Host.cshtml`-এ load হয়:

```html
<script src="js/gridInputSync.js?v=@v"></script>
```

### Markup

```razor
<tbody data-sync-grid="pmd-moisture">          @* SMD: "smd-moisture" *@
    @foreach (var row in Rows)
    {
        var rowIndex = Rows.IndexOf(row);
        ...
        <input ... data-sync-row="@rowIndex" data-sync-field="PanNo" />
```

চিহ্নিত field:

| Page | Field |
| --- | --- |
| PMD | OperationNo, PanNo, TM710Moisture, Remarks |
| SMD | OperationNo, PanNo, Remarks |

### C#: `SyncTypedValuesFromScreenAsync()`

Save method-এর (`AddPMDMoistureData` / `AddSMDMoistureData`) শুরুতে, `_isSaving = true`-এর পরে চলে:

```csharp
_isSaving = true;

// save what the user sees on screen, even if a typing event was lost on the network
await SyncTypedValuesFromScreenAsync();
```

মূল logic:

```csharp
screen = await JS.InvokeAsync<GridInputValues>("readGridInputValues", "pmd-moisture");
if (screen?.Values == null || screen.RowCount != Rows.Count) return;

foreach (var cell in screen.Values)
{
    if (string.IsNullOrWhiteSpace(cell.Value)) continue;
    var row = Rows[cell.Row];
    switch (cell.Field)
    {
        case "OperationNo": /* digits only, max 7 */ break;
        case "PanNo":        row.PanNo = cell.Value; break;
        case "Remarks":      row.Remarks = cell.Value; break;
        case "TM710Moisture": /* decimal.TryParse, InvariantCulture */ break;
    }
}
```

### Safeguard

- Screen আর server-এর row সংখ্যা না মিললে sync পুরো বাদ যায়, আর আগের মতো save হয়।
- খালি screen value দিয়ে server-এর value overwrite হয় না।
- Readonly বা disabled cell বাদ যায়।
- OperationNo-তে digit filter আর ৭ অক্ষরের limit থাকে। TM710 number না হলে বাদ যায়।
- JS call fail করলে আগের মতো save হয়।
- Weight field আর dropdown (Blend, Sampling Point, Brand, Module, Shift) ছোঁয়া হয় না।

### Insert / update-এর উপর প্রভাব

- Id, `toAdd` / `toUpdate` বাছাই, validation, relay check, privilege, email, log কিছুই বদলায়নি।
- যে cell user বদলায়নি, সেখানে screen আর server-এর value একই। তাই sync একই value বসায়, কিছু বদলায় না।
- Event হারানোর ক্ষেত্রে এখন server-এর পুরোনো value-এর বদলে screen-এর value save বা update হয়।

## Change 3: Success toast list reload-এর পরে

Success toast এখন `LoadPMDDataList()` / `LoadSMDDataList()` শেষ হওয়ার পরে দেখায়। ফলে message আর Save button ফিরে আসা প্রায় একসাথে হয়।

**কারণ:** আগে toast দেখাত DB save-এর ঠিক পরে। তারপর list reload হতো (সব row আর dropdown নতুন করে render), আর শেষে `finally`-তে spinner বন্ধ হতো। তাই "20 created & 26 updated successfully" দেখানোর সময়ও button-এ "Saving..." থাকত।

Before:

```csharp
_toastService.ShowSuccess(string.Join(" & ", parts) + " successfully.");
await ClearLocalStorageAsync();
IsOpenClicked = true;
await LoadSMDDataList();
```

After:

```csharp
await ClearLocalStorageAsync();
IsOpenClicked = true;
await LoadSMDDataList();
// show the message after the list is reloaded, so it appears together with the
// Save button coming back (not while it still shows "Saving...")
_toastService.ShowSuccess(string.Join(" & ", parts) + " successfully.");
```

PMD-তেও একই পরিবর্তন। Toast এখন reload যতক্ষণ লাগে ততক্ষণ পরে আসে।

## যা বদলায়নি ও সীমা

- DB schema, repository, service কিছুই বদলায়নি।
- Save না দিয়ে page refresh করলে commit না হওয়া শেষ cell-এর value draft-এ থাকে না।
- Save চাপার মুহূর্তে connection না থাকলে কিছুই save হয় না, আগের মতোই।
- পুরোনো ঝুঁকি, এখনো ঠিক করা হয়নি: DB insert-এর পরে কিন্তু draft মোছার আগে circuit মরে গেলে, reload করে আবার Save দিলে একই row দুইবার insert হতে পারে।
- পুরোনো bug, এখনো ঠিক করা হয়নি: `SmdMoisture.razor`-এ `Rows.Add(new SMDMoistureDataEntry())` (`OnInitializedAsync` আর draft load) entity constructor থেকে random `Id` পায়। তাই ওই row নতুন row হিসেবে ধরা হয় না।

## Test করার উপায়

1. কয়েকটা row লেখো।
2. DevTools → Network → **Offline** করো, একটা Pan No বদলাও, তারপর Tab দাও।
3. আবার **Online** করো। Reconnect হওয়ার পর Save দাও।
4. Save-এর পর list-এ screen-এর value-টাই দেখানো উচিত।
5. Save দিলে success message আর Save button ফিরে আসা প্রায় একসাথে হওয়া উচিত।
