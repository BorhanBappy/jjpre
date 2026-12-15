# PMD/SMD Moisture: অনেক row-এ page slow — Fix

তারিখ: 2026-12-02
Branch: `feat/210-pmd-smd-row-render-speed-02-12-2026` (base: `feat/210-pmd-smd-typing-fix-29-11-2026`)
Commit: `8d7df6e` — `perf(pmd-smd-moisture): re-draw only changed grid rows`

## সারসংক্ষেপ

PMD আর SMD Moisture page-এ প্রায় ১৫০টা row নিয়ে কাজ হয়। User জানিয়েছেন, row বাড়লে page slow হয়ে যায়: টাইপ করা, cell বদলানো আর Pan No copy সব ধীর হয়ে যায়।

**কারণ:** যেকোনো event-এ পুরো table-এর সব row আবার render হতো।

**সমাধান:** নতুন একটা ছোট component `RowRenderGate` প্রতিটা row-কে মুড়ে রাখে। কোনো row-এর data না বদলালে সেই row আর আবার render হয় না। ফলে একটা event-এ এখন ১৫০টার বদলে মাত্র ০-২টা row render হয়।

- কোনো logic বদলানো হয়নি: machine data, calculation, copy previous row, Save, validation, email সব আগের মতো।
- DB-তে কোনো পরিবর্তন বা migration লাগেনি।

বদলানো file:

| File | কী বদলেছে |
| --- | --- |
| `IQMSV2.Web/Shared/RowRenderGate.razor` (নতুন) | Row-কে দরকার ছাড়া আবার render হতে দেয় না |
| `IQMSV2.Web/Pages/Pmd/PmdMoisture.razor` | `<tr>`-কে `RowRenderGate` দিয়ে মোড়ানো + `RowSnapshot()` method |
| `IQMSV2.Web/Pages/Pmd/SmdMoisture.razor` | একই পরিবর্তন (SMD-এর column অনুযায়ী) |

## সমস্যা কোথায় ছিল

### Blazor Server কীভাবে render করে

PMD আর SMD page দুটোই একটা করে বড় Blazor component, আর পুরো table সেই component-এর ভেতরে। Blazor Server-এ যেকোনো event handler (`@oninput`, `@onfocus`, `@bind` ইত্যাদি) চলার পর component নিজে থেকেই `StateHasChanged()` হয়। তখন যা যা ঘটে:

1. Server পুরো component-এর markup আবার বানায়, মানে ১৫০ row × ১৩ cell।
2. আগের render-এর সাথে তুলনা (diff) করে কী বদলেছে বের করে।
3. শুধু পরিবর্তনটুকু SignalR দিয়ে browser-এ পাঠায়।

শেষে পাঠানো পরিবর্তন ছোট হলেও ধাপ ১ আর ২ প্রতিবার পুরো table-এর উপর চলে। তাই row যত বাড়ে, প্রতিটা event তত ভারী হয়।

### সবচেয়ে বড় খরচ: dropdown option

প্রতিটা row-এ dropdown-এর পুরো option list render হয়:

```razor
<select @bind="row.BlendId" ...>
    <option value="@Guid.Empty">-Select-</option>
    @foreach (var blend in blendList)
    {
        <option value="@blend.Id" style="width:@($"{blend.BlendName?.Length * 10 + 20}px")">@blend.BlendName</option>
    }
</select>
```

Blend ১০০টা হলে শুধু Blend column-এই ১৫০ × ১০০ = ১৫,০০০টা `<option>` হয়, আর Sampling Point-এর option আলাদা। প্রতিটা keystroke-এ এগুলো সব আবার বানানো আর diff করা হতো। SMD-এ Product of Shift, Brand আর Module তিনটা dropdown আছে।

### যেসব event পুরো table render করাত

| Event | Code | কতবার হয় |
| --- | --- | --- |
| Pan No টাইপ | `@oninput="@(e => OnPanNoInput(row, e))"` | প্রতিটা keystroke-এ |
| Remarks টাইপ | `@oninput="@(e => showRemarks(e))"` | প্রতিটা keystroke-এ |
| Weight cell-এ focus/blur | `@onfocus="StartListening(...)"`, `@onblur="ClearActiveColumn()"` | Enter/Arrow দিয়ে cell বদলালেই ২ বার |
| Machine data আসা | `DataManage` → `InvokeAsync(StateHasChanged)` | প্রতিটা reading-এ |
| Draft save | `@bind:after="SaveToLocalStorageAsync"` (ভেতরে `Task.Delay(500)`) | Handler শেষ হলে আরেকবার |

`OnPanNoInput` আসলে কাজ করে শুধু প্রথম keystroke-এ (আগের row copy করার সময়)। কিন্তু পুরো table-এর render হতো প্রতিটা keystroke-এ।

## সমাধানের ধারণা

প্রতিটা `<tr>`-কে একটা child component-এর ভেতরে রাখা হয়েছে। Page re-render হলে প্রতিটা row-এর component নিজে ঠিক করে আবার render হবে কিনা:

- Row-এর data বদলালে: render হবে।
- না বদলালে: skip হবে, browser-এ আগের DOM যেমন ছিল তেমনই থাকে।

"Data বদলেছে কিনা" বোঝার জন্য page প্রতিটা row-এর একটা **snapshot** পাঠায়। Snapshot হলো row যা যা দেখায় তার সব value জুড়ে বানানো একটা text। আগের render-এর snapshot আর এখনকারটা একই হলে row বদলায়নি।

## Change 1: নতুন component `RowRenderGate`

File: `IQMSV2.Web/Shared/RowRenderGate.razor`

```razor
@{
    _renderedItem = Item;
    _renderedSnapshot = Snapshot;
}
@ChildContent

@code {
    [Parameter, EditorRequired] public object Item { get; set; }
    [Parameter, EditorRequired] public string Snapshot { get; set; }
    [Parameter] public RenderFragment ChildContent { get; set; }

    private object _renderedItem;
    private string _renderedSnapshot;

    // Not called for the first render (Blazor always draws a component the first time).
    protected override bool ShouldRender() =>
        !ReferenceEquals(Item, _renderedItem) || Snapshot != _renderedSnapshot;
}
```

### প্রতিটা অংশ কী করে

- **`ChildContent`:** page-এর `<tr>...</tr>` markup, যা gate শুধু হুবহু render করে। Component নিজে কোনো wrapper element বানায় না, তাই DOM-এ আগের মতোই `<tbody><tr>...</tr></tbody>` থাকে।
- **`Item`:** row-এর object (`PmdDataDto` বা `SMDMoistureDataEntry`)।
- **`Snapshot`:** row-এর সব দেখানো value জুড়ে বানানো text (Change 3 দেখুন)।
- **Markup-এর `@{ ... }` block:** render হওয়ার সময় মনে রাখে কোন `Item` আর কোন `Snapshot` দিয়ে শেষবার render হয়েছিল।
- **`ShouldRender()`:** Page re-render হলে Blazor প্রতিটা child-কে নতুন parameter দেয়, তারপর `ShouldRender()` জিজ্ঞেস করে। এটা `false` দিলে ওই row-এর render আর diff পুরোটাই বাদ যায়। প্রথম render-এ Blazor `ShouldRender()` call করে না, তাই নতুন row সবসময় দেখা যায়।

### `Item` কেন reference দিয়ে তুলনা করা হয়

Open, Save (save-এর পর list reload হয়) বা draft restore-এর পর `Rows` list-এর সব row **নতুন object** হয়ে যায়, যদিও Id আগের মতোই থাকে। `@key` যেহেতু Id দিয়ে, Blazor পুরনো gate component-টাই আবার ব্যবহার করে।

শুধু snapshot মিলিয়ে দেখলে একটা bug হতে পারত:

1. Data একই, তাই snapshot একই, তাই row skip হতো।
2. ফলে DOM-এর event handler (`@bind`, `@onfocus` ইত্যাদি) তখনো **পুরনো object**-কে ধরে রাখত।
3. User ওই row-এ edit করলে value বসত পুরনো object-এ, যেটা আর `Rows`-এ নেই, তাই Save-এ edit হারিয়ে যেত।

`ReferenceEquals` check-এর কারণে object বদলালেই row আবার render হয়, আর handler নতুন object-কে ধরে।

### Event handler কেন আগের মতো কাজ করে

`<tr>`-এর markup আর lambda (`() => StartListening(row, ...)`, `@bind="row.PanNo"` ইত্যাদি) page-এর `.razor` file-এই লেখা। Blazor compiler এই handler-গুলোর জন্য `EventCallback.Factory.Create(this, ...)` বানায়, যেখানে `this` হলো **page**, gate নয়। তাই:

1. Event ঘটলে আগের মতোই page-এর method চলে।
2. তারপর আগের মতোই page re-render হয়।
3. প্রতিটা gate নিজের row-এর snapshot মিলিয়ে দেখে, আর শুধু বদলানো row render হয়।

## Change 2: Page markup — `<tr>`-কে gate দিয়ে মোড়ানো

PMD, before:

```razor
@foreach (var row in Rows)
{
    var rowIndex = Rows.IndexOf(row);
    <tr @key="row.Id != Guid.Empty ? (object)row.Id : row" class="@(ActiveRow == row ? "active-row" : "")">
        ...
    </tr>
}
```

After:

```razor
@foreach (var row in Rows)
{
    var rowIndex = Rows.IndexOf(row);
    @* RowRenderGate: re-draw this row only when RowSnapshot changes (speed with many rows) *@
    <RowRenderGate @key="row.Id != Guid.Empty ? (object)row.Id : row" Item="row" Snapshot="@RowSnapshot(row, rowIndex)">
    <tr class="@(ActiveRow == row ? "active-row" : "")">
        ...   (ভেতরের সব cell আগের মতোই, একটা অক্ষরও বদলায়নি)
    </tr>
    </RowRenderGate>
}
```

- `@key` এখন `<tr>`-এর বদলে gate-এ, কারণ loop-এর সরাসরি item এখন component। Key-এর মান আগের মতোই।
- `<tr>`-এর ভেতরের সব cell, handler আর `data-sync-row`/`data-sync-field` attribute হুবহু আগের মতো আছে।
- SMD page-এ একই পরিবর্তন।

## Change 3: `RowSnapshot()` method

PMD (`PmdMoisture.razor`, `GetOperationNoClass`-এর পরে):

```csharp
private string RowSnapshot(PmdDataDto row, int rowIndex)
{
    // active row highlight + which weight cell is listening for machine data
    var active = ActiveRow == row ? "A:" + ActiveColumn : "";

    return string.Join('\u001F', new object[]
    {
        rowIndex, active, blendList.Count, samplingPointList.Count,
        row.Id, row.CreatedBy, row.Select, row.IsSelectCellRdOnly,
        row.BlendId, row.IsblndRdOnly, row.BlendCellbg,
        row.SamplingPointId, row.IsSPointRdOnly, row.SPointCellbg,
        row.OperationNo, row.IsOpCellRdOnly, row.OpCellbg,
        row.PanNo, row.IsPanCellRdOnly, row.PanCellbg,
        row.EmptyPanWeight, row.EmtyPanWtCellbg,
        row.TobaccoPanWeight, row.TobaccoPanWtCellbg,
        row.TobaccoWeight, row.TobaccoWtCellbg,
        row.FinalTobaccoPanWeight, row.FnlTobaccopanWtCellbg,
        row.OvenMoisture, row.OvnMoistCellbg,
        row.TM710Moisture, row.TM710MoistureCellbg, row.IsTM710MoistureCellRdOnly,
        row.ExecutionTimeStr, row.ExeTimeCellbg,
        row.Remarks, row.RemarkCellbg, row.IsRemarksCellRdOnly
    });
}
```

### Snapshot-এ কী কী আছে, কেন

নিয়ম: **row-এর markup যা পড়ে, তার সবকিছু।** Row-এর markup-এর প্রতিটা cell ধরে ধরে মিলিয়ে দেখা হয়েছে।

| Snapshot-এর অংশ | কেন লাগে |
| --- | --- |
| Cell-এর value (`BlendId`, `PanNo`, weights, `Remarks` ...) | Value বদলালে screen update হতে হবে |
| `...Cellbg`, `Is...RdOnly` | Background রং আর read-only অবস্থা |
| `active` (`"A:" + ActiveColumn`) | `active-row` class আর listening cell-এর `active-listening` highlight |
| `rowIndex` | `data-sync-row`-এ ব্যবহার হয়, আর handler-এর closure-এ ধরা থাকে |
| `blendList.Count`, `samplingPointList.Count` | Dropdown-এর option list বদলালে row আবার render হবে (এখনকার code-এ list শুধু শুরুতে একবার load হয়, এটা বাড়তি সুরক্ষা) |
| `Id`, `CreatedBy` | Hidden input-এ `@bind` করা |

`GetOperationNoClass(row)` (হলুদ রং) পুরোপুরি `OperationNo` থেকে বের হয়, তাই আলাদা করে রাখার দরকার নেই।

### Hash না করে text কেন

- **Hash-এ collision সম্ভব।** দুটো আলাদা data-র hash এক হয়ে গেলে row update হতো না। Text তুলনা সবসময় নিখুঁত।
- **Value-equality decimal-এর scale-এর পার্থক্য ধরে না।** `1.5m == 1.500m` সত্য, কিন্তু screen-এ "1.5" আর "1.500" আলাদা দেখায়। Text-এ এই পার্থক্য ধরা পড়ে।

### অন্যান্য খুঁটিনাটি

- `'\u001F'` (Unit Separator) দিয়ে value আলাদা করা হয়েছে, যাতে দুটো value জুড়ে ভুল মিল না হয়। যেমন "12"+"3" আর "1"+"23"। এই character সাধারণ input-এ আসে না।
- খরচ: প্রতিটা page render-এ ১৫০টা ছোট string বানানো হয়। এটা মাপা হয়নি, তবে ১৫০ row-এর পুরো markup বানিয়ে diff করার তুলনায় খুবই কম।

### SMD-এর snapshot-এ পার্থক্য

`SmdMoisture.razor`-এর `RowSnapshot(SMDMoistureDataEntry row, int rowIndex)` একই নিয়মে বানানো, শুধু field আলাদা:

- Dropdown list: `shiftList.Count`, `brands.Count`, `moduleList.Count`
- Field: `IsSelect`, `DataEntryShiftid`, `BrandId`, `ModuleId`, `EmptyPanWt`, `TobaccoPanWt`, `TobaccoWt`, `FinalTobaccoPanWt`, `MoisturePercent` এবং এদের `...CellBg` / `Is...RdOnly`
- `ExecuationDateTime?.Ticks`: Ticks দিয়ে নেওয়া হয়েছে, যাতে সময়ের যেকোনো পরিবর্তন ধরা পড়ে।

## আগে vs এখন: event অনুযায়ী কতগুলো row render হয়

| Event | আগে | এখন |
| --- | --- | --- |
| খালি row-এ Pan No-র প্রথম keystroke (copy হয়) | ১৫০ | ১ (copy হওয়া row) + নতুন row |
| Pan No-র পরের keystroke | ১৫০ | ০ |
| Pan No commit (Enter/Tab/blur) | ১৫০ | ১ |
| Remarks keystroke | ১৫০ | ০ (শুধু উপরের Remarks box) |
| এক weight cell থেকে আরেকটায় যাওয়া | ১৫০ × ২ | পুরনো row ১ + নতুন row ১ |
| Machine data reading | ১৫০ | ১ (active row) |
| Draft save শেষ হওয়া (৫০০ms পরে) | ১৫০ | ০ |
| Open / Save-এর পর list reload | ১৫০ | ১৫০ (সব object নতুন, আগের মতোই) |

"০" মানে page-এর উপরের অংশ (filter, Machine Data log, Remarks box) তখনো render হয়, কিন্তু table-এর কোনো row হয় না।

## যা বদলায়নি

| Feature | কেন প্রভাব পড়ে না |
| --- | --- |
| Machine data listening | `DataManage` আগের মতোই `ActiveRow`/`ActiveColumn` দেখে। এই field দুটো handler-এ set হয়, render-এর উপর নির্ভর করে না। Weight বসলে snapshot বদলায়, তাই row render হয়। |
| Calculation | `calculateTobaccoWeight` আর `calculateMoisture` অপরিবর্তিত। ফলাফল snapshot-এ আছে, তাই screen-এ দেখা যায়। |
| Copy previous row | `OnPanNoInput` অপরিবর্তিত। Copy হলে row-এর field বদলায়, তাই row render হয়। নতুন row নতুন component, তাই সবসময় render হয়। |
| Save, validation, email, change tracker | `Rows` list-এর উপর চলে, render-এর সাথে সম্পর্ক নেই। |
| Save-এর আগে screen sync (`readGridInputValues`) | DOM-এ সব row আছে, `data-sync-row`/`data-sync-field` অপরিবর্তিত। `:scope > tr` গোনা আগের মতোই কাজ করে। |
| Arrow/Enter navigation (`fastEntryTable.js`) | `<tr>`/`<td>` structure একই, তাই `rowIndex`/`cellIndex` আগের মতোই। |
| `table-striped`, sticky header | DOM structure একই। |
| Draft (session storage) | `SaveToLocalStorageAsync` অপরিবর্তিত, আগের মতোই পুরো `Rows` save হয়। |

## বিবেচনা করে বাদ দেওয়া পথ

| পথ | কেন বাদ |
| --- | --- |
| `<Virtualize>` (শুধু screen-এ দেখা row render) | DOM-এ সব row থাকে না। ফলে Arrow/Enter navigation আর Save-এর আগের screen sync (row count মেলে না, sync skip হয়) দুটোই ভাঙত। |
| Row-কে পুরো আলাদা component বানানো (markup সরিয়ে) | বড় refactor, সব handler parent-এ `EventCallback` দিয়ে জুড়তে হতো, ভুলের সুযোগ বেশি। Gate-এ markup page-এই থাকে। |
| Manual `Version` counter | Data বদলানোর প্রতিটা জায়গায় (`DataManage`, copy, sync...) counter বাড়াতে হতো। কোথাও ভুলে গেলে screen update হতো না। Snapshot এটা নিজে থেকেই ধরে। |
| Remarks-এর `@oninput` সরানো | উপরের Remarks box টাইপ করার সময় live update বন্ধ হয়ে যেত, যা behavior বদল। Gate-এর পরে এই render এমনিতেই সস্তা। |
| Draft-এ শুধু changed row রাখা | Draft restore-এর logic বদলাতে হতো। |
| Read-only row-এ শুধু selected option | এই ক্ষেত্রে ব্যবহারকারী সাধারণত নিজের চলতি relay-এর row লেখেন, যেগুলো read-only নয়, তাই লাভ কম। |

## ভবিষ্যতে সতর্কতা

**Row-এ নতুন column বা value দেখালে সেটা `RowSnapshot()`-এ যোগ করতে হবে।** না করলে শুধু ওই value বদলালে screen update হবে না। একই সাথে অন্য কোনো value বদলালে তখন update হবে, তাই bug-টা মাঝে মাঝে দেখা দেবে আর খুঁজে পাওয়া কঠিন হবে। Code-এ `RowSnapshot()`-এর উপরে এই কথা comment-এ লেখা আছে।

একই কারণে, row-এর markup-এ কোনো page-level field ব্যবহার করলে (যেমন `ActiveRow`, list) সেটাও snapshot-এ রাখতে হবে।

## Test checklist (১৫০ row দিয়ে, PMD আর SMD দুটোতেই)

1. Machine থেকে Empty Pan, Tobacco+Pan আর Final weight আসে কিনা, আর Tobacco wt ও Oven Moisture হিসাব হয়ে দেখায় কিনা।
2. Weight cell-এ focus দিলে highlight আসে, অন্য cell-এ গেলে আগের highlight চলে যায় কিনা।
3. খালি row-এ Pan No টাইপ করলে আগের row copy হয় আর নতুন row add হয় কিনা।
4. Operation No ৭ digit না হলে হলুদ রং দেখায় কিনা, আর অক্ষর দিলে সরে যায় কিনা।
5. Remarks টাইপ করলে উপরের Remarks box update হয় কিনা।
6. SMD: Select checkbox, Product of Shift, Brand আর Module dropdown কাজ করে কিনা।
7. Open, তারপর edit করে Save করলে value DB-তে ঠিক যায় কিনা। Save-এর পর আবার edit করে Save করেও দেখতে হবে (নতুন object-এর case)।
8. Privileged user-এর key field change confirm আর email ঠিক আছে কিনা।
9. Page reload করলে draft restore হয় কিনা, আর restore-এর পর edit করে Save ঠিক হয় কিনা।
10. Arrow/Enter দিয়ে row আর column বদলানো যায় কিনা।
11. টাইপ আর cell বদলানোর গতি আগের চেয়ে দ্রুত হয়েছে কিনা।
