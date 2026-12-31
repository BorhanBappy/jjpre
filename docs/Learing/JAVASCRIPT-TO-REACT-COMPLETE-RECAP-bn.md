# JavaScript থেকে React: সম্পূর্ণ Recap (Basic থেকে Advanced)

যিনি আগে React, API আর React-এর library ব্যবহার করে কাজ করেছেন কিন্তু এখন ভুলে গেছেন, এই ফাইল তাঁর জন্য। শুরু JavaScript দিয়ে, শেষ একটা পুরো চলমান project দিয়ে।

**কীভাবে পড়বেন**

1. উপর থেকে নিচে একবার পড়ুন। যেটা মনে আছে সেটা দ্রুত পার হয়ে যান।
2. প্রতিটা অধ্যায়ের কোড নিজে টাইপ করুন। কপি করলে হাতে ফিরবে না।
3. অধ্যায়ের শেষে "নিজেকে যাচাই" আছে। উত্তর না পারলে সেই অংশ আবার পড়ুন।
4. সময় কম থাকলে ★★★ চিহ্ন দেওয়া অংশ আগে পড়ুন।

**কোডের চিহ্ন:** `// =>` মানে ডান পাশেরটা হলো ফলাফল। কোনো ব্লকের প্রথম লাইনে `// src/...` বা `// vite.config.js`-এর মতো নাম থাকলে সেটা পুরো একটা ফাইল। এমন সব ফাইল একসাথে রাখলে অধ্যায় ৯-এর project দাঁড়িয়ে যায়।

## সূচিপত্র

- [0. আগে যা জানতেন, এখন যা বদলেছে ★★★](#0-আগে-যা-জানতেন-এখন-যা-বদলেছে-)
- [1. JavaScript: React-এর জন্য যতটুকু লাগে ★★★](#1-javascript-react-এর-জন্য-যতটুকু-লাগে-)
  - [1.1 Variable ও data type](#11-variable-ও-data-type)
  - [1.2 Value বনাম reference ★★★](#12-value-বনাম-reference-)
  - [1.3 Truthy, falsy, ??, ?.](#13-truthy-falsy--)
  - [1.4 Function ও arrow function](#14-function-ও-arrow-function)
  - [1.5 Destructuring, spread, rest ★★★](#15-destructuring-spread-rest-)
  - [1.6 Array method ★★★](#16-array-method-)
  - [1.7 Immutable update ★★★](#17-immutable-update-)
  - [1.8 Object-এর দরকারি কাজ](#18-object-এর-দরকারি-কাজ)
  - [1.9 Closure ★★★](#19-closure-)
  - [1.10 Promise ও async/await ★★★](#110-promise-ও-asyncawait-)
  - [1.11 Event loop](#111-event-loop)
  - [1.12 Module](#112-module)
  - [1.13 Debounce ও throttle](#113-debounce-ও-throttle)
  - [1.14 Date, টাকা, localStorage](#114-date-টাকা-localstorage)
- [2. React Basic ★★★](#2-react-basic-)
  - [2.1 Project শুরু](#21-project-শুরু)
  - [2.2 JSX-এর নিয়ম](#22-jsx-এর-নিয়ম)
  - [2.3 Component, props, children](#23-component-props-children)
  - [2.4 State: useState ★★★](#24-state-usestate-)
  - [2.5 Event](#25-event)
  - [2.6 শর্ত দিয়ে দেখানো, list আর key](#26-শর্ত-দিয়ে-দেখানো-list-আর-key)
  - [2.7 Form: controlled input](#27-form-controlled-input)
  - [2.8 State কোথায় রাখবেন](#28-state-কোথায়-রাখবেন)
  - [2.9 React কীভাবে render করে](#29-react-কীভাবে-render-করে)
  - [2.10 হাতে-কলমে: Todo app](#210-হাতে-কলমে-todo-app)
- [3. Hooks ★★★](#3-hooks-)
  - [3.1 useEffect ★★★](#31-useeffect-)
  - [3.2 useRef](#32-useref)
  - [3.3 useMemo, useCallback, memo](#33-usememo-usecallback-memo)
  - [3.4 useContext](#34-usecontext)
  - [3.5 useReducer](#35-usereducer)
  - [3.6 Custom hook ★★★](#36-custom-hook-)
  - [3.7 বাকি hook এক নজরে](#37-বাকি-hook-এক-নজরে)
- [4. React-এর সাথে API ★★★](#4-react-এর-সাথে-api-)
  - [4.1 HTTP এক নজরে](#41-http-এক-নজরে)
  - [4.2 fetch: ভিত্তি](#42-fetch-ভিত্তি)
  - [4.3 useEffect দিয়ে data আনা](#43-useeffect-দিয়ে-data-আনা)
  - [4.4 axios: এক জায়গায় সব setup ★★★](#44-axios-এক-জায়গায়-সব-setup-)
  - [4.5 TanStack Query ★★★](#45-tanstack-query-)
  - [4.6 Login, token, protected route ★★★](#46-login-token-protected-route-)
  - [4.7 Environment variable আর CORS](#47-environment-variable-আর-cors)
  - [4.8 Backend যদি ASP.NET Core হয়](#48-backend-যদি-aspnet-core-হয়)
  - [4.9 File upload ও download](#49-file-upload-ও-download)
  - [4.10 Real-time: WebSocket বা SignalR](#410-real-time-websocket-বা-signalr)
- [5. React-এর সাথে যেসব library লাগে ★★★](#5-react-এর-সাথে-যেসব-library-লাগে-)
  - [5.0 কোন কাজে কোনটা](#50-কোন-কাজে-কোনটা)
  - [5.1 React Router 8 ★★★](#51-react-router-8-)
  - [5.2 React Hook Form + Zod ★★★](#52-react-hook-form--zod-)
  - [5.3 Zustand ★★★](#53-zustand-)
  - [5.4 Redux Toolkit](#54-redux-toolkit)
  - [5.5 TanStack Table v9](#55-tanstack-table-v9)
  - [5.6 Tailwind CSS v4](#56-tailwind-css-v4)
  - [5.7 তৈরি UI library](#57-তৈরি-ui-library)
  - [5.8 ছোট কিন্তু রোজ লাগে](#58-ছোট-কিন্তু-রোজ-লাগে)
- [6. React-এর সাথে TypeScript ★★](#6-react-এর-সাথে-typescript-)
- [7. Advanced React](#7-advanced-react)
  - [7.1 Performance ★★★](#71-performance-)
  - [7.2 React Compiler](#72-react-compiler)
  - [7.3 Code splitting: lazy আর Suspense](#73-code-splitting-lazy-আর-suspense)
  - [7.4 Error Boundary ★★](#74-error-boundary-)
  - [7.5 useTransition ও useDeferredValue ★★](#75-usetransition-ও-usedeferredvalue-)
  - [7.6 React 19: Action ও নতুন hook ★★★](#76-react-19-action-ও-নতুন-hook-)
  - [7.7 React 19.2 ও 19.3](#77-react-192-ও-193)
  - [7.8 Component pattern ★★](#78-component-pattern-)
  - [7.9 Next.js আর Server Component](#79-nextjs-আর-server-component)
  - [7.10 Security আর accessibility](#710-security-আর-accessibility)
- [8. Testing ★★](#8-testing-)
- [9. পুরো project এক সাথে ★★★](#9-পুরো-project-এক-সাথে-)
- [10. সাধারণ ভুল আর সমাধান ★★★](#10-সাধারণ-ভুল-আর-সমাধান-)
- [11. Interview প্রশ্ন, ছোট উত্তর ★★★](#11-interview-প্রশ্ন-ছোট-উত্তর-)
- [12. ১০ দিনের recap পরিকল্পনা](#12-১০-দিনের-recap-পরিকল্পনা)
- [13. এক পাতার cheat sheet](#13-এক-পাতার-cheat-sheet)

---

## 0. আগে যা জানতেন, এখন যা বদলেছে ★★★

React-এর মূল চিন্তা একই আছে: component, props, state, hooks। বদলেছে মূলত আশপাশের জিনিস।

| বিষয় | আগে | এখন |
|---|---|---|
| Project তৈরি | Create React App | **Vite**, অথবা Next.js। CRA এখন deprecated |
| React | 17 / 18 | **19**। Form Action, `use`, `useOptimistic` যোগ হয়েছে |
| `ref` পাঠানো | `forwardRef` লাগত | `ref` এখন সাধারণ prop |
| Context | `<Ctx.Provider value>` | `<Ctx value>` লিখলেই হয় |
| `propTypes`, `defaultProps` | ব্যবহার হতো | Function component-এ আর কাজ করে না। TypeScript আর default parameter ব্যবহার করুন |
| `useMemo`, `useCallback` | হাতে লিখতে হতো | **React Compiler** চালু করলে বেশিরভাগ নিজে থেকে হয় |
| Router | `react-router-dom` v5 / v6 | **`react-router`** v8। `react-router-dom` package আর নেই |
| Server data | `useEffect` + Redux | **TanStack Query** v5 |
| Global state | Redux + অনেক boilerplate | **Zustand**, বা Redux Toolkit |
| Form | Formik + Yup | **React Hook Form + Zod** |
| CSS | CSS file, styled-components | **Tailwind CSS v4** (config file ছাড়াই চলে) |
| Table | react-table v7 | **TanStack Table** v9 (`useTable`) |
| Test | Jest + Enzyme | **Vitest + React Testing Library** |

এই ফাইল যে version ধরে লেখা (npm থেকে দেখা, ৩০ ডিসেম্বর ২০২৬):

| Package | Version | Package | Version |
|---|---|---|---|
| react, react-dom | 19.3 | zod | 4.6 |
| vite | 8.4 | zustand | 5.1 |
| react-router | 8.5 | @reduxjs/toolkit | 2.17 |
| axios | 1.23 | tailwindcss | 4.3 |
| @tanstack/react-query | 5.109 | typescript | 7.1 |
| @tanstack/react-table | 9.3 | vitest | 5.1 |
| react-hook-form | 7.94 | msw | 3.0 |

---

## 1. JavaScript: React-এর জন্য যতটুকু লাগে ★★★

React-এর বেশিরভাগ সমস্যা আসলে JavaScript-এর সমস্যা। এই অধ্যায় শক্ত হলে বাকিটা সহজ।

### 1.1 Variable ও data type

```js
let count = 0;        // value can change
const name = "Rahim"; // cannot be reassigned
// var: old, function-scoped. Do not use it.

typeof "a"; // => "string"
typeof 10; // => "number"
typeof true; // => "boolean"
typeof undefined; // => "undefined"
typeof null; // => "object"
typeof {}; // => "object"
typeof []; // => "object"
typeof (() => {}); // => "function"

Array.isArray([]); // => true
```

- `const` মানে variable-টা নতুন কিছুতে বসানো যাবে না। কিন্তু `const` object-এর ভেতরের মান বদলানো যায়।
- `typeof null` যে `"object"` দেয়, এটা JavaScript-এর পুরোনো ভুল। Array চেনার জন্য `Array.isArray()` ব্যবহার করুন।

### 1.2 Value বনাম reference ★★★

React বোঝার জন্য এটা সবচেয়ে জরুরি। Number, string, boolean কপি হয় **মান** হিসেবে। Object, array, function কপি হয় **ঠিকানা** হিসেবে।

```js
const a = { price: 100 };
const b = a;      // same address
b.price = 200;
a.price; // => 200

({ x: 1 }) === ({ x: 1 }); // => false
[1] === [1]; // => false

const c = { ...a };   // new object, new address
c === a; // => false
```

React পুরোনো আর নতুন state তুলনা করে `Object.is` দিয়ে, মানে ঠিকানা দেখে। একই object বদলে `setState` করলে ঠিকানা একই থাকে, তাই React ভাবে কিছু বদলায়নি আর render করে না।

### 1.3 Truthy, falsy, `??`, `?.`

Falsy মান মাত্র কয়েকটা: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`। বাকি সব truthy, খালি `[]` আর `{}`-ও।

```js
1 == "1"; // => true
1 === "1"; // => false

const stock = 0;
stock || 10; // => 10
stock ?? 10; // => 0

const user = { address: null };
user.address?.city; // => undefined
user.address?.city ?? "N/A"; // => "N/A"
user.getName?.(); // => undefined
```

- সব সময় `===` ব্যবহার করুন।
- `||` যেকোনো falsy মানে ডান পাশ নেয়। `??` শুধু `null` আর `undefined`-এ নেয়। দাম বা stock-এর মতো জায়গায় `0` একটা আসল মান, তাই সেখানে `??` লাগবে।

### 1.4 Function ও arrow function

```js
function add(a, b) {
  return a + b;
}
const addArrow = (a, b) => a + b;                // returns directly
const makeUser = (name) => ({ name, active: true }); // object needs ( )
const greet = (name = "Guest") => `Hello ${name}`;

add(2, 3); // => 5
makeUser("Karim"); // => { name: "Karim", active: true }
greet(); // => "Hello Guest"
```

Arrow function-এ `{ }` দিলে `return` লিখতে হয়। এটা ভুলে গেলে ফলাফল `undefined`:

```js
const wrong = [1, 2].map((n) => { n * 2; });
wrong; // => [undefined, undefined]

const right = [1, 2].map((n) => { return n * 2; });
right; // => [2, 4]
```

Arrow function-এর নিজের `this` নেই। বাইরের `this` ব্যবহার করে। Hooks-এর React-এ `this` প্রায় লাগে না।

### 1.5 Destructuring, spread, rest ★★★

Props, state, hook সবখানে এগুলো লাগে।

```js
const product = { id: 1, title: "Pen", price: 10 };

const { title, price: unitPrice, stock = 0 } = product; // rename + default
title; // => "Pen"
unitPrice; // => 10
stock; // => 0

const [first, , third] = ["a", "b", "c"];
third; // => "c"

const { id, ...others } = product; // rest: everything except id
others; // => { title: "Pen", price: 10 }

const updated = { ...product, price: 15 }; // spread: copy, then override
updated; // => { id: 1, title: "Pen", price: 15 }

const sum = (...nums) => nums.reduce((total, n) => total + n, 0);
sum(1, 2, 3); // => 6
```

### 1.6 Array method ★★★

```js
const products = [
  { id: 1, name: "Pen", price: 10, category: "Stationery" },
  { id: 2, name: "Bag", price: 900, category: "Travel" },
  { id: 3, name: "Book", price: 300, category: "Stationery" },
];

products.map((p) => p.name); // => ["Pen", "Bag", "Book"]
products.filter((p) => p.price > 100).length; // => 2
products.find((p) => p.id === 2).name; // => "Bag"
products.find((p) => p.id === 99); // => undefined
products.findIndex((p) => p.id === 3); // => 2
products.some((p) => p.price > 500); // => true
products.every((p) => p.price > 0); // => true
products.reduce((total, p) => total + p.price, 0); // => 1210

["a", "b"].includes("b"); // => true
[[1, 2], [3]].flat(); // => [1, 2, 3]
[1, 2, 3, 4].slice(1, 3); // => [2, 3]
["x", "y"].join("-"); // => "x-y"
[...new Set([1, 1, 2])]; // => [1, 2]

const byCategory = Object.groupBy(products, (p) => p.category);
byCategory.Stationery.length; // => 2
```

| আপনি চান | ব্যবহার করুন |
|---|---|
| প্রতিটা item বদলে নতুন list | `map` |
| কিছু item বাদ দিয়ে list | `filter` |
| একটা item | `find` |
| হ্যাঁ বা না উত্তর | `some`, `every`, `includes` |
| একটা মাত্র ফল (যোগফল, object) | `reduce` |
| সাজানো list | `toSorted` |

**যেগুলো মূল array বদলে দেয়:** `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`। React state-এর ওপর এগুলো চালাবেন না।

```js
const prices = [100, 9, 25];

prices.toSorted((a, b) => a - b); // => [9, 25, 100]
prices; // => [100, 9, 25]

// Without a compare function, numbers are sorted as text
prices.toSorted(); // => [100, 25, 9]

["b", "a"].toSorted((a, b) => a.localeCompare(b)); // => ["a", "b"]
```

### 1.7 Immutable update ★★★

State বদলানোর নিয়ম: মূলটা ছোঁবেন না, নতুন কপি বানান। এই ছয়টা pattern মুখস্থ রাখুন।

```js
const items = [{ id: 1, qty: 1 }, { id: 2, qty: 5 }];

// 1. add
[...items, { id: 3, qty: 1 }].length; // => 3

// 2. remove
items.filter((i) => i.id !== 1); // => [{ id: 2, qty: 5 }]

// 3. update one
items.map((i) => (i.id === 2 ? { ...i, qty: 6 } : i)); // => [{ id: 1, qty: 1 }, { id: 2, qty: 6 }]

// 4. update an object field
const form = { name: "", address: { city: "Dhaka", zip: "1207" } };
({ ...form, name: "Rahim" }).name; // => "Rahim"

// 5. update a nested field: copy every level on the way
const next = { ...form, address: { ...form.address, city: "Khulna" } };
next.address; // => { city: "Khulna", zip: "1207" }
form.address.city; // => "Dhaka"

// 6. dynamic key, used in form onChange
const field = "name";
({ ...form, [field]: "Karim" }).name; // => "Karim"
```

`{ ...obj }` শুধু প্রথম স্তর কপি করে। ভেতরের object-এর ঠিকানা একই থাকে। তাই nested field বদলাতে প্রতিটা স্তর কপি করতে হয়।

### 1.8 Object-এর দরকারি কাজ

```js
const filters = { search: "pen", page: 2, brand: "" };

Object.keys(filters); // => ["search", "page", "brand"]
Object.entries(filters)[0]; // => ["search", "pen"]

// Remove empty values before sending to an API
const clean = Object.fromEntries(
  Object.entries(filters).filter(([, value]) => value !== ""),
);
clean; // => { search: "pen", page: 2 }

new URLSearchParams(clean).toString(); // => "search=pen&page=2"

JSON.stringify({ a: 1, b: undefined }); // => '{"a":1}'
JSON.parse('{"a":1}').a; // => 1
structuredClone(filters) === filters; // => false
```

### 1.9 Closure ★★★

একটা function যেখানে তৈরি হয়েছে, সেখানকার variable সে মনে রাখে। এটাই closure।

```js
function createCounter() {
  let count = 0;
  return () => ++count;
}
const next = createCounter();
next(); // => 1
next(); // => 2
```

React-এ প্রতিবার render হলে component function আবার চলে। ভেতরের function সেই render-এর মান ধরে রাখে। এখান থেকেই আসে **stale closure**: পুরোনো render-এর function পুরোনো মান দেখায়। উদাহরণ আছে 3.1-এ।

### 1.10 Promise ও async/await ★★★

API call মানেই Promise। এর তিন অবস্থা: pending, fulfilled, rejected।

```js
const wait = (ms, value) =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

const fail = (message) => Promise.reject(new Error(message));

await wait(10, "done"); // => "done"

async function loadName() {
  try {
    return await fail("Server down");
  } catch (error) {
    return `Error: ${error.message}`;
  } finally {
    // always runs: hide the spinner here
  }
}
await loadName(); // => "Error: Server down"
```

**একটার পর একটা, নাকি একসাথে?** দুটো call একে অন্যের ওপর নির্ভর না করলে একসাথে চালান।

```js
const wait = (ms, value) =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

// Sequential: 40 + 40 = about 80 ms
const user = await wait(40, "user");
const orders = await wait(40, "orders");

// Parallel: about 40 ms
const both = await Promise.all([wait(40, "user"), wait(40, "orders")]);
both; // => ["user", "orders"]

// allSettled: one failure does not stop the others
const results = await Promise.allSettled([wait(5, "ok"), Promise.reject("bad")]);
results.map((r) => r.status); // => ["fulfilled", "rejected"]
```

| Method | কখন |
|---|---|
| `Promise.all` | সবগুলো লাগবেই। একটা fail করলে পুরোটা fail |
| `Promise.allSettled` | একটা fail করলেও বাকিগুলো দেখাতে চাই |
| `Promise.race` | যেটা আগে শেষ হয়, সফল বা ব্যর্থ যা-ই হোক |
| `Promise.any` | যেটা আগে সফল হয় |

**সাধারণ ভুল:** `forEach`-এর ভেতরে `await` দিলে বাইরের কোড অপেক্ষা করে না। ব্যবহার করুন `for...of`, বা `await Promise.all(list.map(async ...))`।

### 1.11 Event loop

JavaScript একবারে একটা কাজ করে। ক্রম: আগে চলতি কোড, তারপর microtask (Promise), তারপর macrotask (`setTimeout`, click event)।

```js
const log = [];
log.push("1");
setTimeout(() => log.push("4 timeout"), 0);
Promise.resolve().then(() => log.push("3 promise"));
log.push("2");

await new Promise((resolve) => setTimeout(resolve, 20));
log; // => ["1", "2", "3 promise", "4 timeout"]
```

### 1.12 Module

```js
// math.js
export const TAX = 0.15;                       // named export
export const withTax = (n) => n * (1 + TAX);   // named export
export default function format(n) {            // one default per file
  return `৳${n}`;
}
```

```js
// app.js
import format, { TAX, withTax as addTax } from "./math.js";
import * as math from "./math.js";

const page = await import("./math.js"); // dynamic import: loaded when needed
```

Dynamic `import()` থেকেই React-এর `lazy` আর code splitting আসে।

### 1.13 Debounce ও throttle

Search box-এ প্রতি অক্ষরে API call না করে টাইপ থামার পরে একবার call করাকে debounce বলে।

```js
function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

const calls = [];
const search = debounce((text) => calls.push(text), 20);
search("p");
search("pe");
search("pen");
await new Promise((resolve) => setTimeout(resolve, 50));
calls; // => ["pen"]
```

Throttle আলাদা: নির্দিষ্ট সময়ে সর্বোচ্চ একবার চলে, যেমন scroll event।

### 1.14 Date, টাকা, localStorage

```js
const bdt = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 });
`৳${bdt.format(1250000.5)}`; // => "৳1,250,000.5"

0.1 + 0.2 === 0.3; // => false
Number((0.1 + 0.2).toFixed(2)); // => 0.3

new Date("2026-12-30T10:00:00Z").toISOString(); // => "2026-12-30T10:00:00.000Z"
new Date(2026, 0, 15).getMonth(); // => 0
Number.isNaN(Number("abc")); // => true
```

- `getMonth()` শুরু হয় 0 থেকে। জানুয়ারি মানে 0।
- `localStorage` শুধু string রাখে। Object রাখতে `JSON.stringify`, পড়তে `JSON.parse`।

```js
localStorage.setItem("cart", JSON.stringify([{ id: 1 }]));
const cart = JSON.parse(localStorage.getItem("cart") ?? "[]");
localStorage.removeItem("cart");
```

### নিজেকে যাচাই: JavaScript

1. `||` আর `??` কোথায় আলাদা ফল দেয়?
2. `items.push(x); setItems(items)` করলে screen বদলায় না কেন?
3. Array-র একটা item-এর `qty` বদলানোর immutable কোড লিখুন।
4. `Promise.all` আর `Promise.allSettled`-এর পার্থক্য কী?
5. `setTimeout(fn, 0)` আর `Promise.resolve().then(fn)`-এর মধ্যে কোনটা আগে চলে?
6. নিজে `debounce` লিখুন, না দেখে।

---

## 2. React Basic ★★★

> **UI = f(state)**। আপনি DOM বদলান না। আপনি state বদলান, React সেই অনুযায়ী DOM ঠিক করে।

### 2.1 Project শুরু

```bash
npm create vite@latest my-app -- --template react      # JavaScript
npm create vite@latest my-app -- --template react-ts   # TypeScript
cd my-app
npm install
npm run dev        # http://localhost:5173
npm run build      # production files go to dist/
npm run preview    # serve dist/ locally
```

| ফাইল | কাজ |
|---|---|
| `index.html` | একমাত্র HTML page, ভেতরে `<div id="root">` |
| `src/main.jsx` | শুরু। এখান থেকে React DOM-এ বসে |
| `src/App.jsx` | সবচেয়ে উপরের component |
| `vite.config.js` | Build, proxy, alias |

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

`StrictMode` development-এ component দুবার render করে আর effect দুবার চালায়, যাতে bug আগে ধরা পড়ে। Production-এ এটা হয় না। Console-এ সব দুবার দেখলে ভয় পাবেন না।

### 2.2 JSX-এর নিয়ম

```jsx
function ProductInfo({ product }) {
  const isLow = product.stock < 5;

  return (
    <>
      <h2 className="title">{product.title}</h2>
      <p style={{ color: isLow ? "red" : "green", fontSize: 14 }}>
        Stock: {product.stock}
      </p>
      <label htmlFor="qty">Quantity</label>
      <input id="qty" type="number" />
      {/* a comment inside JSX */}
    </>
  );
}
```

- একটাই root element ফেরত দিতে হয়। বাড়তি `div` না চাইলে `<>...</>` (Fragment) দিন।
- `class` লিখতে হয় `className`, `for` লিখতে হয় `htmlFor`, event camelCase-এ: `onClick`।
- `{ }`-এর ভেতরে JavaScript **expression** চলে। `if` আর `for` statement, তাই চলে না।
- সব tag বন্ধ করতে হয়: `<input />`, `<img />`।

### 2.3 Component, props, children

```jsx
function Button({ variant = "primary", children, ...rest }) {
  return (
    <button className={`btn btn-${variant}`} {...rest}>
      {children}
    </button>
  );
}

function Card({ title, children }) {
  return (
    <section className="card">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function Page() {
  return (
    <Card title="Order">
      <p>Total: ৳500</p>
      <Button onClick={() => alert("Saved")}>Save</Button>
      <Button variant="danger" disabled>Delete</Button>
    </Card>
  );
}
```

- Component-এর নাম বড় হাতের অক্ষরে শুরু করতে হয়। ছোট হাতের হলে React ওটাকে HTML tag ভাবে।
- Props শুধু পড়া যায়, বদলানো যায় না।
- Data নামে parent থেকে child-এ। Child কিছু জানাতে চাইলে parent-এর দেওয়া function ডাকে।
- Component-এর ভেতরে আরেকটা component **ঘোষণা** করবেন না। প্রতি render-এ নতুন component তৈরি হবে আর ভেতরের state মুছে যাবে।

### 2.4 State: `useState` ★★★

```jsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  function addThree() {
    // setCount(count + 1) three times would add only 1
    setCount((c) => c + 1);
    setCount((c) => c + 1);
    setCount((c) => c + 1);
  }

  return (
    <>
      <p>{count}</p>
      <button onClick={() => setCount(count + 1)}>+1</button>
      <button onClick={addThree}>+3</button>
    </>
  );
}
```

মনে রাখার নিয়ম:

1. **State হলো ওই render-এর একটা ছবি।** `setCount` ডাকার পরের লাইনে `count` পুরোনো মানই দেখায়। নতুন মান আসে পরের render-এ।
2. আগের মানের ওপর হিসাব হলে `setCount((c) => c + 1)` লিখুন।
3. Object বা array হলে নতুন কপি দিন: `setUser({ ...user, name })`।
4. একই event-এ কয়েকটা `set...` ডাকলে React একবারই render করে (batching)।
5. প্রথম মান বের করতে ভারী কাজ লাগলে function দিন: `useState(() => readFromStorage())`।
6. যেটা হিসাব করে পাওয়া যায় সেটা state-এ রাখবেন না। `total` আলাদা state নয়, `items` থেকে হিসাব করুন।

### 2.5 Event

```jsx
function SearchBox({ onSearch }) {
  function handleSubmit(event) {
    event.preventDefault(); // stop the full page reload
    const data = new FormData(event.currentTarget);
    onSearch(data.get("query"));
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="query" placeholder="Search" />
      <button>Go</button>
    </form>
  );
}
```

- `onClick={save}` ঠিক। `onClick={save()}` ভুল, কারণ render-এর সময়ই চলে যায়।
- Argument পাঠাতে: `onClick={() => remove(item.id)}`।
- `<form>`-এর ভেতরে `<button>`-এর default `type` হলো `submit`। Cancel বা "row যোগ করুন" ধরনের button-এ `type="button"` দিন, না হলে click করলেই form submit হয়ে যায়।

### 2.6 শর্ত দিয়ে দেখানো, list আর `key`

```jsx
function ProductList({ products, isLoading, error }) {
  if (isLoading) return <p>Loading...</p>;
  if (error) return <p role="alert">{error.message}</p>;
  if (products.length === 0) return <p>No product found</p>;

  return (
    <ul>
      {products.map((p) => (
        <li key={p.id}>
          {p.title} {p.stock === 0 && <strong>Out of stock</strong>}
        </li>
      ))}
    </ul>
  );
}
```

- `{items.length && <List />}` লিখলে list খালি থাকলে screen-এ `0` দেখায়। লিখুন `{items.length > 0 && <List />}`।
- `key` দিয়ে React চেনে কোন item কোনটা। Database-এর `id` দিন।
- Index-কে `key` বানালে item যোগ, বাদ বা সাজানোর সময় ভুল row-তে input-এর লেখা থেকে যায়।
- `key` বদলালে component নতুন করে তৈরি হয়। Form reset করতে এটা কাজে লাগে: `<UserForm key={user.id} user={user} />`।

### 2.7 Form: controlled input

```jsx
import { useState } from "react";

const emptyForm = { name: "", category: "beauty", inStock: true };

function SimpleProductForm({ onSave }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, type, value, checked } = event.target;
    setForm((old) => ({ ...old, [name]: type === "checkbox" ? checked : value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      setError("Name is required");
      return;
    }
    setError("");
    onSave(form);
    setForm(emptyForm);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="name" value={form.name} onChange={handleChange} />
      <select name="category" value={form.category} onChange={handleChange}>
        <option value="beauty">Beauty</option>
        <option value="laptops">Laptops</option>
      </select>
      <input type="checkbox" name="inStock" checked={form.inStock} onChange={handleChange} />
      {error && <p role="alert">{error}</p>}
      <button>Save</button>
    </form>
  );
}
```

- **Controlled:** মান থাকে React state-এ (`value` + `onChange`)।
- **Uncontrolled:** মান থাকে DOM-এ (`defaultValue`, `ref` বা `FormData` দিয়ে পড়া)।
- `value` শুরুতে `undefined` হলে পরে warning আসে: "changing an uncontrolled input to be controlled"। শুরুতে `""` দিন।
- বড় form-এ হাতে না লিখে React Hook Form নিন (5.2)।

### 2.8 State কোথায় রাখবেন

দুই component-এর একই state লাগলে সেটা তাদের সবচেয়ে কাছের parent-এ তুলুন। এটাকে বলে **lifting state up**।

```jsx
import { useState } from "react";

function ProductPage({ products }) {
  const [search, setSearch] = useState("");
  const visible = products.filter((p) => p.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <input value={search} onChange={(e) => setSearch(e.target.value)} />
      <p>{visible.length} found</p>
    </>
  );
}
```

| State-এর ধরন | রাখার জায়গা |
|---|---|
| এক component-এর (modal খোলা কি না) | `useState` |
| কাছাকাছি কয়েকটার | কাছের parent |
| Filter, page number, tab | URL (`useSearchParams`) |
| Server থেকে আসা data | TanStack Query |
| পুরো app-এর (cart, theme) | Zustand বা Context |
| Form-এর মান | React Hook Form |

### 2.9 React কীভাবে render করে

1. **Trigger:** প্রথমবার, অথবা state বদলালে।
2. **Render:** React আপনার component function ডাকে, নতুন JSX পায়, আগেরটার সাথে মেলায়।
3. **Commit:** যেটুকু আলাদা শুধু সেটুকু DOM-এ বসায়।

Parent render হলে তার ভেতরে লেখা সব child-ও render হয়, props না বদলালেও। ব্যতিক্রম: `memo` করা child, আর `children` হিসেবে বাইরে থেকে আসা element (7.1)। এটা সাধারণত সমস্যা নয়, কারণ DOM বদলায় শুধু পার্থক্যটুকু।

Render-এর সময় component-কে **pure** থাকতে হবে: একই props আর state-এ একই JSX। API call, timer, `localStorage`-এ লেখা render-এর মধ্যে নয়, event handler বা effect-এ।

### 2.10 হাতে-কলমে: Todo app

এটা না দেখে লিখতে পারলে basic শেষ।

```jsx
// src/practice/TodoApp.jsx
import { useState } from "react";

export default function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("all");

  const visible = todos.filter((t) =>
    filter === "all" ? true : filter === "done" ? t.done : !t.done,
  );
  const left = todos.filter((t) => !t.done).length;

  function add(event) {
    event.preventDefault();
    if (!text.trim()) return;
    setTodos([...todos, { id: crypto.randomUUID(), text: text.trim(), done: false }]);
    setText("");
  }

  const toggle = (id) =>
    setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const remove = (id) => setTodos(todos.filter((t) => t.id !== id));

  return (
    <main>
      <form onSubmit={add}>
        <input aria-label="New todo" value={text} onChange={(e) => setText(e.target.value)} />
        <button>Add</button>
      </form>

      {["all", "active", "done"].map((f) => (
        <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}>
          {f}
        </button>
      ))}

      <ul>
        {visible.map((t) => (
          <li key={t.id}>
            <label>
              <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} />
              {t.text}
            </label>
            <button onClick={() => remove(t.id)}>Delete</button>
          </li>
        ))}
      </ul>
      <p>{left} left</p>
    </main>
  );
}
```

### নিজেকে যাচাই: React Basic

1. `setCount(count + 1)` পরপর তিনবার ডাকলে কত বাড়ে? কেন?
2. `key` হিসেবে index দিলে কখন সমস্যা হয়?
3. `{count && <p>Hi</p>}`-এ `count` 0 হলে কী দেখা যায়?
4. কোন জিনিস state-এ রাখা উচিত নয়?
5. Parent render হলে child-ও কি render হয়?

---

## 3. Hooks ★★★

**দুটো নিয়ম:** Hook সব সময় component বা custom hook-এর একদম উপরে ডাকুন। `if`, loop বা `return`-এর পরে নয়। আর সাধারণ function থেকে নয়। একমাত্র `use()` শর্তের ভেতরে ডাকা যায়।

### 3.1 `useEffect` ★★★

React-এর **বাইরের** কিছুর সাথে মেলানোর জন্য: timer, browser event, WebSocket, third-party widget।

| লেখা | কখন চলে |
|---|---|
| `useEffect(fn)` | প্রতি render-এর পরে |
| `useEffect(fn, [])` | শুধু প্রথমবার |
| `useEffect(fn, [id])` | প্রথমবার, আর `id` বদলালে |
| `return () => {...}` | Cleanup: পরের effect-এর আগে আর component সরে গেলে |

```jsx
import { useEffect, useState } from "react";

function OnlineStatus() {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  return <p>{online ? "Online" : "Offline"}</p>;
}
```

**Stale closure:** নিচের প্রথমটা সব সময় 1-এ আটকে থাকে, কারণ effect প্রথম render-এর `count` ধরে রেখেছে।

```jsx
import { useEffect, useState } from "react";

function Timer() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    // wrong: setInterval(() => setCount(count + 1), 1000)
    const id = setInterval(() => setCount((c) => c + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return <p>{count}</p>;
}
```

**যেখানে `useEffect` লাগে না ★★★** এটা এখন interview-তে প্রায়ই আসে।

| ভুল অভ্যাস | সঠিক |
|---|---|
| `items` বদলালে effect দিয়ে `total` state বসানো | Render-এর সময় হিসাব: `const total = ...` |
| Button click-এর পরের কাজ effect-এ | সোজা event handler-এ |
| `id` বদলালে effect দিয়ে form reset | `<Form key={id} />` |
| Data আনা | TanStack Query |

### 3.2 `useRef`

দুই কাজ: DOM element ধরা, আর এমন মান রাখা যেটা বদলালে render হবে না।

```jsx
import { useEffect, useRef } from "react";

function AutoFocusInput() {
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current.focus();
  }, []);

  return <input ref={inputRef} />;
}
```

`ref.current` render-এর সময় পড়বেন না বা লিখবেন না। Event handler বা effect-এ ব্যবহার করুন। Screen-এ দেখাতে হলে সেটা state হবে, ref নয়।

### 3.3 `useMemo`, `useCallback`, `memo`

```jsx
import { memo, useCallback, useMemo, useState } from "react";

const Row = memo(function Row({ product, onSelect }) {
  return <li onClick={() => onSelect(product.id)}>{product.title}</li>;
});

function BigList({ products }) {
  const [selectedId, setSelectedId] = useState(null);

  // remembers a value
  const sorted = useMemo(
    () => products.toSorted((a, b) => a.price - b.price),
    [products],
  );

  // remembers a function, so memo(Row) sees the same prop
  const handleSelect = useCallback((id) => setSelectedId(id), []);

  return (
    <>
      <p>Selected: {selectedId}</p>
      <ul>
        {sorted.map((p) => (
          <Row key={p.id} product={p} onSelect={handleSelect} />
        ))}
      </ul>
    </>
  );
}
```

- `memo(Component)`: props একই থাকলে render বাদ।
- `useMemo`: ভারী হিসাবের ফল মনে রাখে।
- `useCallback`: function-এর ঠিকানা একই রাখে। লাভ দুই জায়গায়: `memo` করা child-এ পাঠালে, আর function-টা `useEffect` বা `useMemo`-এর dependency হলে (4.6-এর `logout`)। এর বাইরে লাভ নেই।
- আগে মাপুন, পরে লাগান। React Compiler চালু থাকলে (7.2) বেশিরভাগ জায়গায় এগুলো হাতে লিখতে হয় না।

### 3.4 `useContext`

অনেক স্তর নিচে মান পাঠাতে, মাঝের সবাইকে props না দিয়ে (prop drilling এড়াতে)।

```jsx
// src/theme/ThemeContext.jsx
import { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const toggle = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  // React 19: <ThemeContext>. Before 19: <ThemeContext.Provider>
  return <ThemeContext value={{ theme, toggle }}>{children}</ThemeContext>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
```

Context-এর মান বদলালে যারা সেটা ব্যবহার করে সবাই render হয়। তাই কম বদলায় এমন জিনিস রাখুন: theme, ভাষা, login user। ঘন ঘন বদলালে Zustand ভালো।

### 3.5 `useReducer`

একাধিক state একসাথে বদলালে, বা অনেক ধরনের action থাকলে।

```jsx
import { useReducer } from "react";

const initial = { step: 1, values: {} };

function reducer(state, action) {
  switch (action.type) {
    case "next":
      return { step: state.step + 1, values: { ...state.values, ...action.values } };
    case "back":
      return { ...state, step: Math.max(1, state.step - 1) };
    case "reset":
      return initial;
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

function Wizard() {
  const [state, dispatch] = useReducer(reducer, initial);
  return (
    <>
      <p>Step {state.step}</p>
      <button onClick={() => dispatch({ type: "back" })}>Back</button>
      <button onClick={() => dispatch({ type: "next", values: { a: 1 } })}>Next</button>
    </>
  );
}
```

Reducer pure হতে হবে: ভেতরে API call নয়, state সরাসরি বদল নয়। Redux ঠিক এই ধারণার ওপর দাঁড়ানো।

### 3.6 Custom hook ★★★

একই logic দুই জায়গায় লাগলে `use...` নামে আলাদা function বানান। Custom hook **logic** ভাগ করে, state নয়। প্রতিটা component নিজের আলাদা state পায়।

```js
// src/hooks/useDebounce.js
import { useEffect, useState } from "react";

export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}
```

```js
// src/hooks/useLocalStorage.js
import { useEffect, useState } from "react";

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? initialValue : JSON.parse(saved);
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}
```

### 3.7 বাকি hook এক নজরে

| Hook | এক লাইনে |
|---|---|
| `useId` | Label আর input জোড়ার জন্য unique id |
| `useTransition` | ভারী update-কে কম জরুরি বানায়, input আটকে যায় না (7.5) |
| `useDeferredValue` | কোনো মানের একটু পিছিয়ে থাকা কপি (7.5) |
| `useLayoutEffect` | DOM বদলের পরে, screen আঁকার আগে। মাপ নিতে লাগে |
| `useEffectEvent` | Effect-এর ভেতরে সর্বশেষ মান পড়া, dependency না বাড়িয়ে (7.7) |
| `useSyncExternalStore` | বাইরের store-এর সাথে যুক্ত হওয়া। মূলত library লেখকদের জন্য |
| `useImperativeHandle` | Parent-কে ref দিয়ে নির্দিষ্ট কাজ করতে দেওয়া |
| `useActionState`, `useFormStatus`, `useOptimistic`, `use` | React 19-এর নতুন API (7.6) |

### নিজেকে যাচাই: Hooks

1. `useEffect`-এর cleanup কখন কখন চলে?
2. `useRef` আর `useState`-এর পার্থক্য কী?
3. কোন তিনটা কাজে `useEffect` ব্যবহার করা উচিত নয়?
4. `useCallback` কোন দুই জায়গায় কাজে লাগে, আর কোথায় লাগে না?
5. দুই component একই custom hook ডাকলে state কি একই থাকে?

---

## 4. React-এর সাথে API ★★★

এই অধ্যায়ের সব উদাহরণ `https://dummyjson.com` দিয়ে। এটা ফ্রি practice API: product, search, login, token refresh সব আছে। Add, edit, delete করলে ঠিক উত্তর দেয় কিন্তু **আসলে save করে না**।

### 4.1 HTTP এক নজরে

| Method | কাজ | উদাহরণ |
|---|---|---|
| GET | পড়া | `/products?limit=10&skip=0` |
| POST | নতুন তৈরি | `/products/add` |
| PUT | পুরোটা বদল | `/products/1` |
| PATCH | কিছু অংশ বদল | `/products/1` |
| DELETE | মুছে ফেলা | `/products/1` |

| Status | মানে | UI-তে কী করবেন |
|---|---|---|
| 200, 201, 204 | সফল। 204-এ body নেই | Data দেখান, toast দিন |
| 400, 422 | পাঠানো data ভুল | Field-এর নিচে error |
| 401 | Login নেই, বা token শেষ | Refresh, না হলে login page |
| 403 | Login আছে, অনুমতি নেই | "আপনার অনুমতি নেই" |
| 404 | নেই | Not found page |
| 409 | Conflict, যেমন duplicate | Message দেখান |
| 429 | অনেক বেশি request | একটু পরে আবার |
| 500+ | Server-এর সমস্যা | "আবার চেষ্টা করুন" button |

### 4.2 `fetch`: ভিত্তি

```js
async function getProducts() {
  const response = await fetch("https://dummyjson.com/products?limit=5");

  // fetch rejects on network failure, CORS or abort. 404 and 500 do NOT throw.
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  return response.json();
}

async function addProduct(product) {
  const response = await fetch("https://dummyjson.com/products/add", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(product),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}
```

সবচেয়ে বেশি হওয়া ভুল: `response.ok` না দেখা।

### 4.3 `useEffect` দিয়ে data আনা

Production-এ TanStack Query নিন। তবু এটা জানা দরকার, কারণ interview-তে লিখতে বলে আর পুরোনো project-এ থাকে।

```jsx
// src/practice/ProductDetails.jsx
import { useEffect, useState } from "react";

export default function ProductDetails({ id }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setProduct(null);
      setError(null);
      try {
        const response = await fetch(`https://dummyjson.com/products/${id}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        setProduct(await response.json());
      } catch (err) {
        if (err.name !== "AbortError") setError(err);
      }
    }

    load();
    return () => controller.abort();
  }, [id]);

  if (error) return <p role="alert">{error.message}</p>;
  if (!product) return <p>Loading...</p>;
  return <h2>{product.title}</h2>;
}
```

`AbortController` কেন লাগে? `id` 1 থেকে 2 হলো, কিন্তু 1-এর উত্তর পরে এল। Abort না করলে screen-এ ভুল product দেখাবে। এটাকে **race condition** বলে।

এই পদ্ধতিতে যা নেই: cache, retry, একই call দুবার হওয়া আটকানো, পেছনে refresh, pagination। এই কারণেই TanStack Query।

### 4.4 axios: এক জায়গায় সব setup ★★★

| | `fetch` | `axios` |
|---|---|---|
| Install | লাগে না | লাগে |
| 4xx, 5xx-এ error | নিজে দেখতে হয় | নিজে থেকে throw |
| JSON | নিজে parse | নিজে থেকে, `response.data` |
| Interceptor (token বসানো) | নেই | আছে |
| Upload progress | নেই | আছে |
| Timeout | `AbortSignal.timeout(ms)` | `timeout: ms` |

Component-এ সরাসরি `axios.get("https://...")` লিখবেন না। তিনটা স্তর রাখুন: **client → api file → query hook**।

```js
// src/api/tokenStorage.js
const KEY = "auth";

const read = () => JSON.parse(localStorage.getItem(KEY) ?? "null");

export const tokenStorage = {
  getAccess: () => read()?.accessToken ?? null,
  getRefresh: () => read()?.refreshToken ?? null,
  save: ({ accessToken, refreshToken }) =>
    localStorage.setItem(KEY, JSON.stringify({ accessToken, refreshToken })),
  clear: () => localStorage.removeItem(KEY),
};
```

```js
// src/api/client.js
import axios from "axios";
import { tokenStorage } from "./tokenStorage.js";

const baseURL = import.meta.env.VITE_API_URL ?? "https://dummyjson.com";

export const api = axios.create({ baseURL, timeout: 15_000 });

export class ApiError extends Error {
  constructor(message, { status = 0, fieldErrors = {}, cause } = {}) {
    super(message, { cause });
    this.name = "ApiError";
    this.status = status;           // 0 means no response from the server
    this.fieldErrors = fieldErrors; // { Title: ["Title is required"] }
  }
}

function toApiError(error) {
  if (axios.isCancel(error)) return error;
  if (!error.response) {
    return new ApiError("Cannot reach the server. Check your connection.", { cause: error });
  }
  const { status, data } = error.response;
  return new ApiError(
    data?.detail ?? data?.message ?? data?.title ?? `Request failed (${status})`,
    { status, fieldErrors: data?.errors, cause: error },
  );
}

// Request: attach the token to every call
api.interceptors.request.use((config) => {
  const token = tokenStorage.getAccess();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Many calls can get 401 together. They all share one refresh call.
let refreshing = null;

function refreshTokens() {
  refreshing ??= axios // plain axios, so the interceptors here do not run
    .post(`${baseURL}/auth/refresh`, { refreshToken: tokenStorage.getRefresh() })
    .then(({ data }) => tokenStorage.save(data))
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

// Response: refresh once on 401, and turn every failure into ApiError
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    const canRefresh =
      error.response?.status === 401 && !request._retried && tokenStorage.getRefresh();

    if (!canRefresh) throw toApiError(error);

    request._retried = true;
    try {
      await refreshTokens();
    } catch (refreshError) {
      // log out only when the server refuses the refresh token, not when the network is down
      if ([400, 401, 403].includes(refreshError.response?.status)) {
        tokenStorage.clear();
        window.dispatchEvent(new Event("auth:expired"));
      }
      throw toApiError(error);
    }
    return api(request);
  },
);
```

```js
// src/api/productApi.js
import { api } from "./client.js";

export const productApi = {
  async list({ page = 1, pageSize = 10, search = "" }, signal) {
    const { data } = await api.get(search ? "/products/search" : "/products", {
      params: { q: search || undefined, limit: pageSize, skip: (page - 1) * pageSize },
      signal,
    });
    return data; // { products, total, skip, limit }
  },
  async get(id, signal) {
    const { data } = await api.get(`/products/${id}`, { signal });
    return data;
  },
  async save({ id, ...values }) {
    const { data } = id
      ? await api.put(`/products/${id}`, values)
      : await api.post("/products/add", values);
    return data;
  },
  async remove(id) {
    await api.delete(`/products/${id}`);
  },
};
```

```js
// src/api/authApi.js
import { api } from "./client.js";

export const authApi = {
  async login(credentials) {
    const { data } = await api.post("/auth/login", credentials);
    return data; // { accessToken, refreshToken, ...user }
  },
  async me(signal) {
    const { data } = await api.get("/auth/me", { signal });
    return data;
  },
};
```

### 4.5 TanStack Query ★★★

Server-এর data আসলে আপনার state নয়, সেটা server-এর data-র একটা **cache**। TanStack Query সেই cache সামলায়।

```bash
npm install @tanstack/react-query
npm install -D @tanstack/react-query-devtools
```

```js
// src/app/queryClient.js
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: (failureCount, error) => {
        const isClientError = error.status >= 400 && error.status < 500;
        return !isClientError && failureCount < 2;
      },
    },
  },
});
```

**মূল শব্দ**

| শব্দ | মানে |
|---|---|
| `queryKey` | Cache-এর ঠিকানা। Key-এর কোনো অংশ (page, search) বদলালে সেটা আলাদা cache, তাই নতুন করে আনে |
| `queryFn` | যে function Promise ফেরত দেয় |
| `staleTime` | কতক্ষণ data-কে তাজা ধরা হবে। Default 0 |
| `gcTime` | কেউ ব্যবহার না করলে কতক্ষণ memory-তে থাকবে। Default ৫ মিনিট |
| `isPending` | এখনো data আসেনি, error-ও হয়নি। Error হলে এটা `false`, কিন্তু `data` তখনো `undefined`, তাই `isError`-ও দেখুন |
| `isFetching` | এই মুহূর্তে call চলছে, পুরোনো data থাকলেও |
| `invalidateQueries` | "এই data পুরোনো হয়ে গেছে, আবার আনো" |

**সব query এক ফাইলে রাখুন:**

```js
// src/features/products/productQueries.js
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { productApi } from "../../api/productApi.js";

export const productKeys = {
  all: ["products"],
  lists: () => [...productKeys.all, "list"],
  list: (params) => [...productKeys.lists(), params],
  detail: (id) => [...productKeys.all, "detail", String(id)],
};

export function useProducts(params) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: ({ signal }) => productApi.list(params, signal),
    placeholderData: keepPreviousData, // keep the old page while the next one loads
  });
}

export function useProduct(id) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: ({ signal }) => productApi.get(id, signal),
    enabled: Boolean(id), // do not run without an id
  });
}

export function useSaveProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: productApi.save,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
  });
}

// Optimistic delete: remove the row now, put it back if the server says no
export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: productApi.remove,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: productKeys.lists() });
      const previous = queryClient.getQueriesData({ queryKey: productKeys.lists() });
      queryClient.setQueriesData({ queryKey: productKeys.lists() }, (old) =>
        old && { ...old, products: old.products.filter((p) => p.id !== id) },
      );
      return { previous };
    },
    onError: (_error, _id, result) => {
      result?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: productKeys.lists() }),
  });
}
```

DummyJSON আসলে মোছে না। তাই মোছা row একটু পরে refetch হয়ে ফিরে আসবে। আসল API-তে ফিরবে না।

**`useMutation` ব্যবহার:** `mutate(data)` error নিজে ধরে, সাধারণ button-এ এটাই দিন। `mutateAsync(data)` Promise দেয়, নিজে `try/catch` করতে হয়, form submit-এ কাজে লাগে।

**v4 থেকে v5-এ যা বদলেছে:** শুধু object আকারে লেখা যায়। `cacheTime` হয়েছে `gcTime`। প্রথম load-এর জন্য এখন `isPending`। `keepPreviousData: true` হয়েছে `placeholderData: keepPreviousData`। `useQuery`-র `onSuccess`, `onError`, `onSettled` বাদ গেছে, তবে `useMutation`-এ আছে।

**Infinite scroll:**

```jsx
// src/features/products/InfiniteProducts.jsx
import { useInfiniteQuery } from "@tanstack/react-query";
import { productApi } from "../../api/productApi.js";

export default function InfiniteProducts() {
  const { data, error, fetchNextPage, hasNextPage, isFetchingNextPage, isPending } = useInfiniteQuery({
    queryKey: ["products", "infinite"],
    queryFn: ({ pageParam, signal }) => productApi.list({ page: pageParam }, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.skip + lastPage.limit < lastPage.total ? allPages.length + 1 : undefined,
  });

  if (isPending) return <p>Loading...</p>;
  if (!data) return <p role="alert">{error.message}</p>;
  const products = data.pages.flatMap((page) => page.products);

  return (
    <>
      <ul>
        {products.map((p) => (
          <li key={p.id}>{p.title}</li>
        ))}
      </ul>
      {hasNextPage && (
        <button onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
          {isFetchingNextPage ? "Loading..." : "Load more"}
        </button>
      )}
    </>
  );
}
```

**আরও তিনটা কাজের option**

| কাজ | Option |
|---|---|
| কিছুক্ষণ পরপর আনা (polling) | `refetchInterval: 10_000` |
| দরকারি অংশটুকু নেওয়া | `select: (data) => data.products` |
| আগে থেকে আনা (hover করলে) | `queryClient.query({ queryKey, queryFn }).catch(() => {})`। আগের নাম `prefetchQuery`, এখন deprecated |

### 4.6 Login, token, protected route ★★★

ধাপগুলো:

1. Login form থেকে `POST /auth/login`। উত্তরে আসে `accessToken` আর `refreshToken`।
2. Token রাখা হয়। প্রতিটা request-এ interceptor সেটা বসায়।
3. Access token শেষ হলে 401 আসে। Interceptor একবার refresh করে আগের request আবার পাঠায়।
4. Refresh-ও fail করলে token মুছে login page।

```jsx
// src/features/auth/AuthContext.jsx
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "../../api/authApi.js";
import { tokenStorage } from "../../api/tokenStorage.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(tokenStorage.getAccess()));

  const { data } = useQuery({
    queryKey: ["me"],
    queryFn: ({ signal }) => authApi.me(signal),
    enabled: isLoggedIn,
    staleTime: Infinity,
  });

  async function login(credentials) {
    tokenStorage.save(await authApi.login(credentials));
    setIsLoggedIn(true);
  }

  const logout = useCallback(() => {
    tokenStorage.clear();
    setIsLoggedIn(false);
    queryClient.clear(); // the next user must not see the old user's data
  }, [queryClient]);

  // client.js sends this event when the refresh token is no longer valid
  useEffect(() => {
    window.addEventListener("auth:expired", logout);
    return () => window.removeEventListener("auth:expired", logout);
  }, [logout]);

  const user = isLoggedIn ? data : undefined;
  return <AuthContext value={{ user, isLoggedIn, login, logout }}>{children}</AuthContext>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
```

```jsx
// src/features/auth/RequireAuth.jsx
import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "./AuthContext.jsx";

export default function RequireAuth() {
  const { isLoggedIn } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}
```

**Token কোথায় রাখবেন?**

| জায়গা | ভালো | খারাপ |
|---|---|---|
| `localStorage` | সহজ, refresh করলেও থাকে | XSS হলে script পড়ে নিতে পারে |
| Memory (variable) | পড়া কঠিন | Page refresh করলে হারায় |
| **httpOnly cookie** | JavaScript পড়তে পারে না | Backend-এ setup লাগে, CSRF ভাবতে হয় |

আসল project-এ সাধারণত refresh token থাকে `httpOnly; Secure; SameSite` cookie-তে, আর access token memory-তে। এখানে শেখার সুবিধার জন্য `localStorage`।

Cookie ব্যবহার করলে frontend-কে বলে দিতে হয় cookie পাঠাতে: axios-এ `axios.create({ baseURL, withCredentials: true })`, `fetch`-এ `credentials: "include"`। Refresh call-এও এটা লাগবে। Backend আলাদা origin-এ হলে CORS-এ `AllowCredentials()` দিন (4.8)।

**মনে রাখুন:** React-এ button লুকানো নিরাপত্তা নয়। আসল অনুমতি যাচাই হয় backend-এ, প্রতিটা request-এ।

### 4.7 Environment variable আর CORS

```bash
# .env.development
VITE_API_URL=https://localhost:5001/api

# .env.production
VITE_API_URL=https://api.example.com
```

- শুধু `VITE_` দিয়ে শুরু হলে কোডে পাওয়া যায়: `import.meta.env.VITE_API_URL`।
- এগুলো browser-এ পৌঁছে যায়, যে কেউ দেখতে পারে। **Secret key কখনো রাখবেন না।**
- `.env` বদলালে dev server আবার চালু করতে হয়।

CORS error আসে browser থেকে, যখন frontend আর API-র origin আলাদা আর API অনুমতি দেয়নি। ঠিক করতে হয় **backend-এ**। Development-এ Vite proxy দিয়েও চলে। তখন `.env.development`-এ পুরো ঠিকানা নয়, `VITE_API_URL=/api` দিন। পুরো ঠিকানা দিলে request proxy দিয়ে যায় না, CORS error থেকেই যায়:

```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // the browser calls /api/..., Vite forwards it to the backend
      "/api": { target: "https://localhost:5001", changeOrigin: true, secure: false },
      // SignalR uses WebSocket, so it also needs ws: true (4.10)
      "/hubs": { target: "https://localhost:5001", changeOrigin: true, secure: false, ws: true },
    },
  },
});
```

### 4.8 Backend যদি ASP.NET Core হয়

```csharp
// Program.cs
builder.Services.AddCors(options =>
    options.AddPolicy("frontend", policy => policy
        .WithOrigins("http://localhost:5173")
        .AllowAnyHeader()
        .AllowAnyMethod()
        .AllowCredentials())); // needed only for cookies or SignalR

app.UseCors("frontend"); // before UseAuthentication and UseAuthorization
```

- JSON-এ property নাম নিজে থেকেই camelCase হয়: `UnitPrice` আসে `unitPrice` হয়ে।
- `[ApiController]` validation fail করলে 400 আর এই আকার দেয়: `{ "title": "...", "status": 400, "errors": { "Title": ["The Title field is required."] } }`। উপরের `ApiError.fieldErrors` ঠিক এটাই ধরে। `errors`-এর key PascalCase থাকে, তাই form-এ বসানোর আগে প্রথম অক্ষর ছোট করতে হয় (5.2-তে আছে)।
- তারিখ আর সময় দুটোই লাগলে ISO string পাঠান: `date.toISOString()`। শুধু তারিখ হলে (যেমন জন্মতারিখ) `"2026-01-15"` আকারে পাঠান, `<input type="date">`-এর `value` ঠিক এটাই দেয়। কারণ `toISOString()` সময়কে UTC করে, তাই বাংলাদেশের ১৫ তারিখ রাত ১২টা হয়ে যায় ১৪ তারিখ।

### 4.9 File upload ও download

```js
// src/api/fileApi.js
import { api } from "./client.js";

export async function uploadFile(file, onProgress) {
  const formData = new FormData();
  formData.append("file", file);
  // Do not set Content-Type yourself: the browser adds the boundary
  const { data } = await api.post("/files", formData, {
    onUploadProgress: ({ loaded, total }) => {
      if (total) onProgress(Math.round((loaded * 100) / total));
    },
  });
  return data;
}

export async function downloadFile(url, fileName) {
  const { data } = await api.get(url, { responseType: "blob" });
  const objectUrl = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(objectUrl);
}
```

DummyJSON-এ `/files` নেই। এটা নিজের backend-এ চালান।

### 4.10 Real-time: WebSocket বা SignalR

নতুন message এলে cache-কে জানান, বাকিটা TanStack Query করবে।

```bash
npm install @microsoft/signalr
```

```jsx
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { HubConnectionBuilder } from "@microsoft/signalr";

function useOrderUpdates() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const connection = new HubConnectionBuilder()
      .withUrl("/hubs/orders")
      .withAutomaticReconnect()
      .build();

    connection.on("OrderChanged", () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    });

    connection.start().catch(console.error);
    return () => {
      connection.stop();
    };
  }, [queryClient]);
}
```

### নিজেকে যাচাই: API

1. `fetch` 404 পেলে কি `catch`-এ যায়?
2. Race condition কী, কীভাবে আটকাবেন?
3. `staleTime` আর `gcTime`-এর পার্থক্য কী?
4. Save করার পর list নিজে থেকে নতুন হয় কোন লাইনের জন্য?
5. একসাথে পাঁচটা request 401 পেলে refresh কয়বার হওয়া উচিত? কোডের কোন অংশ সেটা নিশ্চিত করে?
6. CORS error কোথায় ঠিক করতে হয়?

---

## 5. React-এর সাথে যেসব library লাগে ★★★

### 5.0 কোন কাজে কোনটা

| কাজ | প্রথম পছন্দ | অন্য যেগুলো দেখবেন |
|---|---|---|
| Routing | React Router | TanStack Router, Next.js-এর নিজেরটা |
| Server data | TanStack Query | SWR, RTK Query |
| HTTP | axios | `fetch`, ky |
| Global state | Zustand | Redux Toolkit, Jotai, Context |
| Form | React Hook Form | Formik (পুরোনো project-এ) |
| Validation | Zod | Yup, Valibot |
| CSS | Tailwind CSS | CSS Modules, styled-components |
| তৈরি UI | shadcn/ui, MUI, Ant Design | Mantine, Chakra UI |
| Table | TanStack Table | AG Grid, MUI X Data Grid |
| Chart | Recharts | Chart.js, ECharts |
| Date | date-fns | Day.js। Moment.js আর নতুন project-এ নেবেন না |
| Toast | Sonner | React Hot Toast, React Toastify |
| Icon | Lucide React | React Icons |
| Animation | Motion (আগের নাম Framer Motion) | CSS, `<ViewTransition>` |
| ভাষা বদল | react-i18next | FormatJS |
| Drag and drop | dnd kit | Pragmatic drag and drop |
| Test | Vitest, React Testing Library, MSW | Playwright (পুরো browser) |

**Library নেওয়ার আগে চারটা প্রশ্ন:** নিজে ২০ লাইনে লেখা যায় কি? শেষ কবে update হয়েছে? React 19 support করে কি? Bundle কত বাড়াবে (bundlephobia.com)?

### 5.1 React Router 8 ★★★

```bash
npm install react-router
```

v8-এ `react-router-dom` package নেই। সব আসে `react-router` থেকে, শুধু `RouterProvider` আসে `react-router/dom` থেকে। Node 22.22+ আর React 19.2.7+ লাগে।

```jsx
// src/app/router.jsx
import { createBrowserRouter, Navigate } from "react-router";
import RequireAuth from "../features/auth/RequireAuth.jsx";
import LoginPage from "../features/auth/LoginPage.jsx";
import ProductsPage from "../features/products/ProductsPage.jsx";
import Layout from "./Layout.jsx";
import ErrorPage from "./ErrorPage.jsx";

// Each lazy page becomes its own JS file, loaded on first visit
const page = (load) => async () => ({ Component: (await load()).default });

export const routes = [
  { path: "/login", element: <LoginPage /> },
  {
    path: "/",
    element: <Layout />,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <p>Loading...</p>, // first load of a lazy page
    children: [
      { index: true, element: <Navigate to="/products" replace /> },
      { path: "products", element: <ProductsPage /> },
      { path: "cart", lazy: page(() => import("../features/cart/CartPage.jsx")) },
      {
        element: <RequireAuth />, // no path: protects every child below
        children: [
          {
            path: "products/new",
            lazy: page(() => import("../features/products/ProductFormPage.jsx")),
          },
          {
            path: "products/:id/edit",
            lazy: page(() => import("../features/products/ProductFormPage.jsx")),
          },
        ],
      },
      { path: "*", element: <p>Page not found</p> },
    ],
  },
];

export const createAppRouter = () => createBrowserRouter(routes);
```

```jsx
// src/app/Layout.jsx
import { NavLink, Outlet } from "react-router";
import { useAuth } from "../features/auth/AuthContext.jsx";
import { selectCount, useCartStore } from "../features/cart/cartStore.js";

export default function Layout() {
  const { user, isLoggedIn, logout } = useAuth();
  const count = useCartStore(selectCount);

  return (
    <div className="mx-auto max-w-4xl p-4">
      <nav className="mb-6 flex items-center gap-4 border-b pb-3">
        <NavLink to="/products" className={({ isActive }) => (isActive ? "font-bold" : "")}>
          Products
        </NavLink>
        <NavLink to="/cart">Cart ({count})</NavLink>
        <span className="ml-auto">{user?.firstName}</span>
        {isLoggedIn ? (
          <button onClick={logout}>Logout</button>
        ) : (
          <NavLink to="/login">Login</NavLink>
        )}
      </nav>
      <Outlet /> {/* the child route renders here */}
    </div>
  );
}
```

```jsx
// src/app/ErrorPage.jsx
import { Link, useRouteError } from "react-router";

export default function ErrorPage() {
  const error = useRouteError();
  return (
    <main role="alert" className="p-8">
      <h1>Something went wrong</h1>
      <p>{error?.message}</p>
      <Link to="/">Go home</Link>
    </main>
  );
}
```

| কাজ | কোড |
|---|---|
| Link | `<Link to="/products/5/edit">Edit</Link>` |
| কোড থেকে যাওয়া | `const navigate = useNavigate(); navigate("/products")` |
| পেছনে যাওয়া | `navigate(-1)` |
| URL-এর অংশ | `const { id } = useParams()`, সব সময় string |
| Query string | `const [params, setParams] = useSearchParams()` |
| বর্তমান URL | `useLocation()` |

ভেতরের page-এ `<a href>` দেবেন না। পুরো page reload হয়ে সব state মুছে যায়।

**Data mode:** router-এ `loader` আর `action` দিয়ে page আসার আগেই data আনা যায়। TanStack Query ব্যবহার করলে এটা না হলেও চলে।

### 5.2 React Hook Form + Zod ★★★

```bash
npm install react-hook-form zod @hookform/resolvers
```

React Hook Form input-গুলো uncontrolled রাখে, তাই টাইপ করলে পুরো form render হয় না। Zod দিয়ে validation-এর নিয়ম এক জায়গায় লেখা হয়।

```js
// src/features/products/productSchema.js
import { z } from "zod";

export const productSchema = z.object({
  title: z.string().trim().min(3, "At least 3 characters"),
  // inputs give text, coerce turns "25" into 25. Careful: an empty input "" becomes 0
  price: z.coerce.number("Price must be a number").positive("Price must be more than 0"),
  stock: z.coerce.number().int("No decimals").min(0, "Cannot be negative"),
  category: z.string().min(1, "Choose a category"),
});
```

```jsx
// src/features/products/ProductForm.jsx
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { productSchema } from "./productSchema.js";

const emptyProduct = { title: "", price: "", stock: 0, category: "" };
const lowerFirst = (text) => text.charAt(0).toLowerCase() + text.slice(1);

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span>{label}</span>
      {children}
      {error && <p role="alert" className="text-sm text-red-600">{error.message}</p>}
    </label>
  );
}

export default function ProductForm({ product = emptyProduct, onSave }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(productSchema), defaultValues: product });

  async function submit(values) {
    try {
      await onSave(values);
    } catch (error) {
      // show server validation errors under the right input
      const fields = Object.entries(error.fieldErrors ?? {});
      fields.forEach(([name, messages]) =>
        setError(lowerFirst(name), { type: "server", message: messages[0] }),
      );
      if (fields.length === 0) setError("root.server", { message: error.message });
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="max-w-md space-y-4">
      <Field label="Title" error={errors.title}>
        <input {...register("title")} className="w-full border p-2" />
      </Field>
      <Field label="Price" error={errors.price}>
        <input {...register("price")} inputMode="decimal" className="w-full border p-2" />
      </Field>
      <Field label="Stock" error={errors.stock}>
        <input {...register("stock")} inputMode="numeric" className="w-full border p-2" />
      </Field>
      <Field label="Category" error={errors.category}>
        <select {...register("category")} className="w-full border p-2">
          <option value="">Select</option>
          <option value="beauty">Beauty</option>
          <option value="laptops">Laptops</option>
          <option value="smartphones">Smartphones</option>
        </select>
      </Field>
      {errors.root?.server && <p role="alert">{errors.root.server.message}</p>}
      <button disabled={isSubmitting} className="bg-blue-600 px-4 py-2 text-white">
        {isSubmitting ? "Saving..." : "Save"}
      </button>
    </form>
  );
}
```

| দরকার | ব্যবহার |
|---|---|
| Date picker, Select-এর মতো তৈরি component | `<Controller name control render />` |
| একাধিক row যোগ বা বাদ (invoice item) | `useFieldArray` |
| একটা field-এর মান দেখা | `useWatch({ control, name })` |
| API থেকে data এলে form ভরা | `reset(data)` বা `values: data` |
| Password মেলানো | `schema.refine(v => v.password === v.confirm, { path: ["confirm"], error: "..." })` |

### 5.3 Zustand ★★★

```js
// src/features/cart/cartStore.js
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useCartStore = create(
  persist(
    (set) => ({
      items: [], // [{ id, title, price, qty }]

      add: (product) =>
        set((state) => {
          const exists = state.items.some((i) => i.id === product.id);
          if (exists) {
            return {
              items: state.items.map((i) =>
                i.id === product.id ? { ...i, qty: i.qty + 1 } : i,
              ),
            };
          }
          const { id, title, price } = product;
          return { items: [...state.items, { id, title, price, qty: 1 }] };
        }),

      remove: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
      clear: () => set({ items: [] }),
    }),
    { name: "cart" }, // saved in localStorage
  ),
);

// Totals are calculated, not stored
export const selectCount = (state) => state.items.reduce((n, i) => n + i.qty, 0);
export const selectTotal = (state) => state.items.reduce((n, i) => n + i.qty * i.price, 0);
```

- Provider লাগে না। যেকোনো component-এ `useCartStore(selector)`।
- **সব সময় selector দিন:** `useCartStore((s) => s.items)`। শুধু `useCartStore()` লিখলে যেকোনো বদলে render হয়।
- Selector নতুন object বা array ফেরত দিলে `useShallow` দিয়ে মুড়ে দিন, না হলে infinite render হয়: `useCartStore(useShallow((s) => ({ a: s.a, b: s.b })))`। Import: `import { useShallow } from "zustand/react/shallow"`।
- React-এর বাইরে: `useCartStore.getState().clear()`।

```jsx
// src/features/cart/CartPage.jsx
import { selectTotal, useCartStore } from "./cartStore.js";

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const remove = useCartStore((s) => s.remove);
  const clear = useCartStore((s) => s.clear);
  const total = useCartStore(selectTotal);

  if (items.length === 0) return <p>Your cart is empty</p>;

  return (
    <>
      <ul className="space-y-2">
        {items.map((i) => (
          <li key={i.id} className="flex gap-4">
            <span>{i.title} x {i.qty}</span>
            <button onClick={() => remove(i.id)}>Remove</button>
          </li>
        ))}
      </ul>
      <p className="mt-4 font-bold">Total: ${total.toFixed(2)}</p>
      <button onClick={clear}>Clear cart</button>
    </>
  );
}
```

### 5.4 Redux Toolkit

অনেক কোম্পানির পুরোনো আর বড় project-এ Redux আছে, তাই জানা দরকার। নতুন লেখা হয় Redux Toolkit দিয়ে। হাতে action type আর `switch` লেখার দিন শেষ।

```bash
npm install @reduxjs/toolkit react-redux
```

```js
// src/redux-demo/store.js
import { configureStore, createSlice } from "@reduxjs/toolkit";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [] },
  reducers: {
    added(state, action) {
      // looks like mutation, but Immer makes an immutable copy
      const found = state.items.find((i) => i.id === action.payload.id);
      if (found) found.qty += 1;
      else state.items.push({ ...action.payload, qty: 1 });
    },
    removed(state, action) {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
  },
});

// RTK Query: the Redux way to do what TanStack Query does
export const productsApi = createApi({
  reducerPath: "productsApi",
  baseQuery: fetchBaseQuery({ baseUrl: "https://dummyjson.com" }),
  tagTypes: ["Product"],
  endpoints: (build) => ({
    getProducts: build.query({
      query: (limit = 10) => `/products?limit=${limit}`,
      providesTags: ["Product"],
    }),
    addProduct: build.mutation({
      query: (body) => ({ url: "/products/add", method: "POST", body }),
      invalidatesTags: ["Product"], // refetches getProducts
    }),
  }),
});

export const { added, removed } = cartSlice.actions;
export const { useGetProductsQuery, useAddProductMutation } = productsApi;

export const createStore = () =>
  configureStore({
    reducer: {
      cart: cartSlice.reducer,
      [productsApi.reducerPath]: productsApi.reducer,
    },
    middleware: (getDefault) => getDefault().concat(productsApi.middleware),
  });
```

```jsx
// src/redux-demo/ReduxDemo.jsx
import { Provider, useDispatch, useSelector } from "react-redux";
import { added, createStore, useGetProductsQuery } from "./store.js";

const store = createStore();

function Products() {
  const dispatch = useDispatch();
  const count = useSelector((state) => state.cart.items.length);
  const { data, isLoading } = useGetProductsQuery(5);

  if (isLoading) return <p>Loading...</p>;
  return (
    <>
      <p>In cart: {count}</p>
      {data?.products.map((p) => (
        <button key={p.id} onClick={() => dispatch(added({ id: p.id, title: p.title }))}>
          Add {p.title}
        </button>
      ))}
    </>
  );
}

export default function ReduxDemo() {
  return (
    <Provider store={store}>
      <Products />
    </Provider>
  );
}
```

**প্রবাহ:** component `dispatch(action)` করে, reducer নতুন state বানায়, `useSelector` ব্যবহার করা component render হয়।

| | Context | Zustand | Redux Toolkit |
|---|---|---|---|
| Setup | নেই | খুব কম | মাঝারি |
| কখন | Theme, ভাষা, user | ছোট থেকে বড় app | বড় team, কড়া নিয়ম, পুরোনো Redux |
| DevTools | নেই | middleware দিয়ে | সবচেয়ে ভালো |

### 5.5 TanStack Table v9

এটা **headless**: sorting, filter, pagination-এর হিসাব দেয়, HTML আর CSS আপনার। v8-এর `useReactTable` এখন `useTable`। যে feature লাগবে সেটা `tableFeatures`-এ দিতে হয়।

```jsx
// src/features/products/ProductTable.jsx
import { useMemo } from "react";
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_text,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { Link } from "react-router";

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic, text: sortFn_text },
});
const column = createColumnHelper();
const arrows = { asc: " ▲", desc: " ▼" };

export default function ProductTable({ products, onAdd, onDelete }) {
  // columns and data need a stable reference, so memo the columns
  const columns = useMemo(
    () => [
      column.accessor("title", { header: "Title" }),
      column.accessor("price", {
        header: "Price",
        cell: (info) => `$${info.getValue().toFixed(2)}`,
      }),
      column.accessor("stock", { header: "Stock" }),
      column.display({
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <span className="flex gap-3">
            <button onClick={() => onAdd(row.original)}>Add to cart</button>
            <Link to={`/products/${row.original.id}/edit`}>Edit</Link>
            <button onClick={() => onDelete(row.original.id)}>Delete</button>
          </span>
        ),
      }),
    ],
    [onAdd, onDelete],
  );

  const table = useTable({ features, columns, data: products });

  return (
    <table className="w-full text-left">
      <thead>
        {table.getHeaderGroups().map((group) => (
          <tr key={group.id}>
            {group.headers.map((header) => (
              <th
                key={header.id}
                onClick={header.column.getToggleSortingHandler()}
                className="cursor-pointer border-b p-2"
              >
                <table.FlexRender header={header} />
                {arrows[header.column.getIsSorted()]}
              </th>
            ))}
          </tr>
        ))}
      </thead>
      <tbody>
        {table.getRowModel().rows.map((row) => (
          <tr key={row.id}>
            {row.getAllCells().map((cell) => (
              <td key={cell.id} className="border-b p-2">
                <table.FlexRender cell={cell} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

ছোট table-এ library লাগে না, সোজা `<table>` আর `map` যথেষ্ট। হাজার হাজার row হলে pagination server-এ করুন।

খেয়াল করুন: pagination server-এ হলে এই sort শুধু চলতি page-এর row সাজায়, সব product নয়। পুরো data সাজাতে `manualSorting: true` দিন আর sort-এর field API-তে পাঠান (DummyJSON-এ `sortBy` আর `order`)।

### 5.6 Tailwind CSS v4

```bash
npm install tailwindcss @tailwindcss/vite
```

```js
// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

```css
/* src/index.css */
@import "tailwindcss";

@theme {
  --color-brand: #2563eb; /* now bg-brand, text-brand work */
}
```

v3-এর `tailwind.config.js` আর `@tailwind base;` লাইনগুলো আর লাগে না।

| চাই | Class |
|---|---|
| পাশাপাশি, মাঝখানে | `flex items-center justify-between gap-4` |
| Grid, mobile-এ ১, বড় screen-এ ৩ | `grid grid-cols-1 md:grid-cols-3 gap-4` |
| Card | `rounded-lg border p-4 shadow-sm` |
| Button | `rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50` |
| Dark mode | `bg-white dark:bg-slate-900` |

`dark:` শুরুতে শুধু operating system-এর setting মানে। নিজের button দিয়ে বদলাতে চাইলে `index.css`-এ `@custom-variant dark (&:where(.dark, .dark *));` যোগ করুন, আর theme বদলালে `document.documentElement.classList.toggle("dark", theme === "dark")` চালান।

Class-এর নাম টুকরো জোড়া দিয়ে বানাবেন না: `` `bg-${color}-600` `` কাজ করে না, কারণ Tailwind কোড পড়ে পুরো নাম খোঁজে। শর্ত দিতে `clsx("btn", isActive && "bg-blue-600")`।

### 5.7 তৈরি UI library

| Library | ধরন | কখন |
|---|---|---|
| **shadcn/ui** | কোড আপনার project-এ কপি হয়, Tailwind দিয়ে | নিজের design চাই |
| **MUI** | Google Material design | দ্রুত, অনেক component |
| **Ant Design** | Admin panel-এর জন্য তৈরি | ERP, dashboard, বড় form আর table |
| **Radix UI, Base UI** | শুধু আচরণ, style নেই | নিজের design system বানালে |

একটা project-এ একটাই নিন। দুটো মেশালে bundle বড় হয় আর চেহারা মেলে না।

### 5.8 ছোট কিন্তু রোজ লাগে

```bash
npm install clsx date-fns lucide-react recharts sonner i18next react-i18next
```

```jsx
// src/practice/SmallLibraries.jsx
import { clsx } from "clsx";
import { format, formatDistanceToNow, parseISO } from "date-fns";
import { Trash2 } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner"; // needs <Toaster /> once in main.jsx

const sales = [
  { month: "Oct", total: 1200 },
  { month: "Nov", total: 1900 },
  { month: "Dec", total: 2400 },
];

export default function SmallLibraries({ createdAt, active }) {
  const date = parseISO(createdAt);

  return (
    <div className={clsx("rounded border p-4", active && "border-blue-600")}>
      <p>{format(date, "dd MMM yyyy")}</p>
      <p>{formatDistanceToNow(date, { addSuffix: true })}</p>

      <button aria-label="Delete" onClick={() => toast.success("Deleted")}>
        <Trash2 size={18} />
      </button>

      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={sales}>
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="total" fill="#2563eb" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
```

**বাংলা আর English, react-i18next:**

```jsx
// src/practice/i18nDemo.jsx
import i18n from "i18next";
import { initReactI18next, useTranslation } from "react-i18next";

i18n.use(initReactI18next).init({
  lng: "bn",
  fallbackLng: "en",
  interpolation: { escapeValue: false }, // React already escapes
  resources: {
    en: { translation: { welcome: "Welcome, {{name}}" } },
    bn: { translation: { welcome: "স্বাগতম, {{name}}" } },
  },
});

export default function Welcome() {
  const { t, i18n: instance } = useTranslation();
  const other = instance.language === "bn" ? "en" : "bn";
  return (
    <>
      <p>{t("welcome", { name: "Rahim" })}</p>
      <button onClick={() => instance.changeLanguage(other)}>{other}</button>
    </>
  );
}
```

### নিজেকে যাচাই: Library

1. Server data Zustand-এ না রেখে TanStack Query-তে রাখি কেন?
2. `useCartStore()` আর `useCartStore((s) => s.items)`-এর পার্থক্য কী?
3. React Hook Form বড় form-এ কেন দ্রুত?
4. Redux Toolkit-এ `state.items.push()` লেখা যায় কেন?
5. `<Link>` আর `<a>`-এর পার্থক্য কী?

---

## 6. React-এর সাথে TypeScript ★★

বেশিরভাগ চাকরিতে এখন TypeScript চায়। পুরো TypeScript জানতে হবে না, নিচেরটুকু দিয়ে ৯০% কাজ চলে।

```ts
// src/ts/types.ts
export interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
  brand?: string; // may be missing
}

export type ProductInput = Omit<Product, "id">;   // for create
export type ProductPatch = Partial<ProductInput>; // for update

export interface Paged<T> {
  items: T[];
  total: number;
}

// Discriminated union: after checking status, TypeScript knows the rest
export type LoadState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; data: T };

export function describe(state: LoadState<Product[]>): string {
  switch (state.status) {
    case "loading":
      return "Loading";
    case "error":
      return state.message;
    case "success":
      return `${state.data.length} products`;
  }
}
```

```tsx
// src/ts/TypedComponents.tsx
import {
  useRef,
  useState,
  type ChangeEvent,
  type ComponentProps,
  type ReactNode,
} from "react";
import type { Product } from "./types";

// Props
interface CardProps {
  title: string;
  children: ReactNode;
  tone?: "info" | "danger";
  onClose?: () => void;
}

export function Card({ title, children, tone = "info", onClose }: CardProps) {
  return (
    <section data-tone={tone}>
      <h3>{title}</h3>
      {children}
      {onClose && <button onClick={onClose}>Close</button>}
    </section>
  );
}

// All native button props, plus our own
type ButtonProps = ComponentProps<"button"> & { loading?: boolean };

export function Button({ loading = false, disabled, children, ...rest }: ButtonProps) {
  return (
    <button {...rest} disabled={disabled || loading}>
      {loading ? "Please wait" : children}
    </button>
  );
}

// State, ref and events
export function Picker({ products }: { products: Product[] }) {
  const [selected, setSelected] = useState<Product | null>(null);
  const [text, setText] = useState(""); // type is inferred as string
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => setText(event.target.value);

  return (
    <>
      <input ref={inputRef} value={text} onChange={handleChange} />
      <Button onClick={() => inputRef.current?.focus()}>Focus</Button>
      <Select
        items={products}
        getLabel={(p) => p.title}
        getKey={(p) => p.id}
        onSelect={setSelected}
      />
      <p>{selected?.title ?? "Nothing selected"}</p>
    </>
  );
}

// Generic component: works for any item type
interface SelectProps<T> {
  items: T[];
  getLabel: (item: T) => string;
  getKey: (item: T) => string | number;
  onSelect: (item: T) => void;
}

export function Select<T>({ items, getLabel, getKey, onSelect }: SelectProps<T>) {
  return (
    <ul>
      {items.map((item) => (
        <li key={getKey(item)}>
          <button onClick={() => onSelect(item)}>{getLabel(item)}</button>
        </li>
      ))}
    </ul>
  );
}
```

**API আর library-র সাথে:**

```ts
// src/ts/typedApi.ts
import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { create } from "zustand";
import { z } from "zod";

// One schema gives both the runtime check and the type
export const productSchema = z.object({
  id: z.number(),
  title: z.string(),
  price: z.number(),
});
export type ApiProduct = z.infer<typeof productSchema>;

export async function getProduct(id: number): Promise<ApiProduct> {
  const { data } = await axios.get<unknown>(`https://dummyjson.com/products/${id}`);
  return productSchema.parse(data); // throws if the server sends a wrong shape
}

export const useProduct = (id: number) =>
  useQuery({ queryKey: ["product", id], queryFn: () => getProduct(id) });

interface ThemeStore {
  theme: "light" | "dark";
  toggle: () => void;
}

// Note the extra (): create<Type>()(...)
export const useThemeStore = create<ThemeStore>()((set) => ({
  theme: "light",
  toggle: () => set((s) => ({ theme: s.theme === "light" ? "dark" : "light" })),
}));
```

| নিয়ম | কেন |
|---|---|
| `any` নয়, `unknown` | `unknown` ব্যবহারের আগে যাচাই করতে বাধ্য করে |
| `as Product` কম লিখুন | এটা যাচাই করে না, শুধু চুপ করায় |
| Hook-এ type কম লিখুন | `useState("")` নিজেই বোঝে। `null` দিয়ে শুরু হলে লিখতে হয় |
| `React.FC` না দিলেও চলে | Props-এ সরাসরি type দিন |

---

## 7. Advanced React

### 7.1 Performance ★★★

**একটা component render হয় তিন কারণে:** তার state বদলেছে, তার parent render হয়েছে, বা তার ব্যবহার করা context বদলেছে। শুধু props বদলানো আলাদা কারণ নয়, props বদলায় parent render হলে।

ধীর মনে হলে এই ক্রমে এগোন:

1. **মাপুন।** React DevTools-এর Profiler দিয়ে দেখুন কোনটা বারবার বা বেশি সময় নিয়ে render হচ্ছে।
2. **State নিচে নামান।** যে input শুধু নিজের জন্য, তার state পুরো page-এ রাখবেন না।
3. **`children` দিয়ে দিন।** `<Wrapper><Heavy /></Wrapper>` লিখলে `Wrapper`-এর নিজের state বদলালে `Heavy` render হয় না।
4. **লম্বা list:** pagination, অথবা virtualization (`@tanstack/react-virtual`)।
5. **তারপর** `memo`, `useMemo`, `useCallback`, অথবা React Compiler।

`memo` কাজ না করার সাধারণ কারণ: প্রতি render-এ নতুন ঠিকানার prop, যেমন `style={{ }}`, `onClick={() => ...}`, বা `children`।

### 7.2 React Compiler

Build-এর সময় নিজে থেকে memoization বসায়। তখন `useMemo` আর `useCallback` হাতে লেখা অনেক কমে যায়।

```bash
npm create vite@latest my-app -- --template react-compiler
```

পুরোনো project-এ, `@vitejs/plugin-react` 6 বা তার পরের version হলে:

```bash
npm install -D babel-plugin-react-compiler @rolldown/plugin-babel @babel/core
```

```js
import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
});
```

Compiler শুধু সেই component ঠিক করে যেটা React-এর নিয়ম মানে (pure render, state mutate না করা)। নিয়ম ভাঙলে সেটা বাদ দিয়ে যায়। `eslint-plugin-react-hooks` চালু রাখলে কোনগুলো বাদ গেল দেখা যায়।

### 7.3 Code splitting: `lazy` আর `Suspense`

```jsx
import { lazy, Suspense, useState } from "react";

// call lazy outside the component
const SalesChart = lazy(() => import("./SalesChart.jsx"));

function Report() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(true)}>Show chart</button>
      {show && (
        <Suspense fallback={<p>Loading chart...</p>}>
          <SalesChart />
        </Suspense>
      )}
    </>
  );
}
```

আগে route ধরে ভাগ করুন (5.1-এর `lazy: page(...)`)। তারপর chart, editor, map-এর মতো ভারী জিনিস।

### 7.4 Error Boundary ★★

Render-এর সময় error হলে পুরো app সাদা হয়ে যায়। Error Boundary শুধু ওই অংশটুকু বদলে message দেখায়। এটাই একমাত্র জায়গা যেখানে এখনো class component লাগে।

```jsx
// src/components/ErrorBoundary.jsx
import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error(error, info.componentStack); // send to Sentry or your log API
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert">
        <p>Something went wrong</p>
        <button onClick={() => this.setState({ error: null })}>Try again</button>
      </div>
    );
  }
}
```

এটা event handler, `setTimeout` আর সাধারণ async কোডের error ধরে না। সেখানে `try/catch` লাগবে। হাতে না লিখে `react-error-boundary` package-ও নেওয়া যায়।

### 7.5 `useTransition` ও `useDeferredValue` ★★

দুটোই React-কে বলে: "এই কাজটা কম জরুরি, আগে টাইপিং দেখাও।"

```jsx
// src/practice/HeavyFilter.jsx
import { memo, useDeferredValue, useState, useTransition } from "react";

const Results = memo(function Results({ query }) {
  const rows = Array.from({ length: 5000 }, (_, i) => `Product ${i}`);
  return (
    <ul>
      {rows.filter((r) => r.includes(query)).slice(0, 50).map((r) => (
        <li key={r}>{r}</li>
      ))}
    </ul>
  );
});

export default function HeavyFilter() {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query); // you have a value
  const [tab, setTab] = useState("list");
  const [isPending, startTransition] = useTransition(); // you own the setState

  return (
    <>
      <input aria-label="Filter" value={query} onChange={(e) => setQuery(e.target.value)} />
      <button onClick={() => startTransition(() => setTab(tab === "list" ? "about" : "list"))}>
        {isPending ? "Switching..." : "Switch tab"}
      </button>
      {tab === "list" ? <Results query={deferredQuery} /> : <p>About this list</p>}
    </>
  );
}
```

এগুলো debounce-এর বিকল্প নয়। Debounce **API call** কমায়, এগুলো **render** মসৃণ করে।

### 7.6 React 19: Action ও নতুন hook ★★★

Form-এর `action`-এ সরাসরি function দেওয়া যায়। Pending, error, optimistic update-এর জন্য আলাদা `useState` লাগে না।

তবে সাবধান: action শেষ হলে React form-এর uncontrolled input খালি করে দেয়, action error ফেরত দিলেও। Error হলে লেখা রাখতে চাইলে state-এ লেখাটাও ফেরত দিন (`{ error, text }`) আর input-এ `defaultValue={state.text}` দিন।

```jsx
// src/practice/CommentForm.jsx
import { startTransition, useActionState, useOptimistic, useState } from "react";
import { useFormStatus } from "react-dom";

function SubmitButton() {
  const { pending } = useFormStatus(); // reads the parent <form>
  return <button disabled={pending}>{pending ? "Sending..." : "Send"}</button>;
}

export default function CommentForm({ sendComment }) {
  const [comments, setComments] = useState([]);
  const [shown, addOptimistic] = useOptimistic(comments, (list, text) => [
    ...list,
    { id: "temp", text, sending: true },
  ]);

  const [error, formAction] = useActionState(async (_previousError, formData) => {
    const text = formData.get("text").trim();
    if (!text) return "Write something first";

    addOptimistic(text); // show it now, React removes it when the action ends
    try {
      const saved = await sendComment(text);
      startTransition(() => setComments((old) => [...old, saved])); // needed after await
      return null;
    } catch {
      return "Could not send";
    }
  }, null);

  return (
    <>
      <ul>
        {shown.map((c) => (
          <li key={c.id}>{c.text} {c.sending && <small>sending</small>}</li>
        ))}
      </ul>
      <form action={formAction}>
        <input name="text" aria-label="Comment" />
        <SubmitButton />
        {error && <p role="alert">{error}</p>}
      </form>
    </>
  );
}
```

| নতুন জিনিস | এক লাইনে |
|---|---|
| `useActionState` | Action-এর ফল আর pending অবস্থা রাখে |
| `useFormStatus` | Form-এর ভেতরের button জানতে পারে submit চলছে কি না |
| `useOptimistic` | Server-এর উত্তরের আগেই ফল দেখায় |
| `use(promise)`, `use(Context)` | Render-এ Promise বা context পড়া, `if`-এর ভেতরেও চলে |
| `ref` সাধারণ prop | `function Input({ ref, ...props })`, `forwardRef` লাগে না |
| `<title>`, `<meta>` | যেকোনো component-এ লিখলে `<head>`-এ চলে যায় |

`use(promise)`-এ render-এর ভেতরে তৈরি Promise দেবেন না, প্রতিবার নতুন হবে। Cache করা Promise দিন, আর উপরে `Suspense` রাখুন।

### 7.7 React 19.2 ও 19.3

```jsx
// src/practice/NewApis.jsx
import {
  Activity,
  startTransition,
  useEffect,
  useEffectEvent,
  useState,
  ViewTransition,
} from "react";

// 19.2: Activity hides the tab but keeps its state (typed text stays)
export function Tabs() {
  const [tab, setTab] = useState("form");
  return (
    <>
      <button onClick={() => setTab("form")}>Form</button>
      <button onClick={() => setTab("help")}>Help</button>
      <Activity mode={tab === "form" ? "visible" : "hidden"}>
        <input aria-label="Note" />
      </Activity>
      <Activity mode={tab === "help" ? "visible" : "hidden"}>
        <p>Help text</p>
      </Activity>
    </>
  );
}

// 19.2: useEffectEvent reads the latest onTick without restarting the interval
export function Ticker({ onTick, delay = 1000 }) {
  const tick = useEffectEvent(() => onTick());

  useEffect(() => {
    const id = setInterval(() => tick(), delay);
    return () => clearInterval(id);
  }, [delay]); // tick must not be listed here

  return null;
}

// 19.3: ViewTransition animates enter and exit, only inside a transition
export function Panel() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => startTransition(() => setOpen((o) => !o))}>Toggle</button>
      {open && (
        <ViewTransition>
          <p>Animated panel</p>
        </ViewTransition>
      )}
    </>
  );
}
```

### 7.8 Component pattern ★★

**Compound component:** কয়েকটা component মিলে একটা কাজ, ভেতরে context।

```jsx
// src/practice/Accordion.jsx
import { createContext, useContext, useState } from "react";

const AccordionContext = createContext(null);

export function Accordion({ children }) {
  const [openId, setOpenId] = useState(null);
  const toggle = (id) => setOpenId((old) => (old === id ? null : id));
  return <AccordionContext value={{ openId, toggle }}>{children}</AccordionContext>;
}

Accordion.Item = function Item({ id, title, children }) {
  const { openId, toggle } = useContext(AccordionContext);
  const isOpen = openId === id;
  return (
    <section>
      <button aria-expanded={isOpen} onClick={() => toggle(id)}>{title}</button>
      {isOpen && <div>{children}</div>}
    </section>
  );
};
```

**Portal:** component গাছের ভেতরে থাকে, কিন্তু DOM-এ বসে অন্য জায়গায়। Modal আর tooltip-এ লাগে।

```jsx
// src/practice/Modal.jsx
import { useEffect } from "react";
import { createPortal } from "react-dom";

export default function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 grid place-items-center bg-black/50" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="bg-white p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <h2>{title}</h2>
        {children}
        <button onClick={onClose}>Close</button>
      </div>
    </div>,
    document.body,
  );
}
```

| Pattern | এখন কোথায় দেখবেন |
|---|---|
| Custom hook | Logic ভাগ করার প্রধান উপায় |
| Compound component | Tabs, Accordion, Select |
| Render props | `<Controller render={...} />`, table cell |
| HOC (`withAuth(Page)`) | পুরোনো কোডে। নতুন কোডে hook নিন |
| Controlled ও uncontrolled দুটোই | UI library বানালে: `value` আর `defaultValue` |

### 7.9 Next.js আর Server Component

| | Vite + React (SPA) | Next.js |
|---|---|---|
| Render কোথায় | Browser-এ | Server-এ, পরে browser-এ |
| SEO, প্রথম load | দুর্বল | ভালো |
| কখন | Admin panel, ERP, login-এর ভেতরের app | Public site, e-commerce, blog |

```tsx
// app/products/page.tsx  -> Server Component, runs only on the server
import AddToCart from "./AddToCart";

export default async function ProductsPage() {
  const response = await fetch("https://dummyjson.com/products?limit=10");
  const { products } = await response.json();
  return products.map((p: { id: number; title: string }) => (
    <article key={p.id}>
      {p.title} <AddToCart id={p.id} />
    </article>
  ));
}
```

```tsx
// app/products/AddToCart.tsx
"use client"; // needed for state, events and browser APIs

import { useState } from "react";

export default function AddToCart({ id }: { id: number }) {
  const [added, setAdded] = useState(false);
  return <button onClick={() => setAdded(true)}>{added ? `Added ${id}` : "Add"}</button>;
}
```

- App Router-এ সব component শুরুতে Server Component। `useState`, `onClick` লাগলে ফাইলের উপরে `"use client"` দিন।
- Server Component থেকে সরাসরি database পড়া যায়। তার JavaScript browser-এ যায় না।
- `"use server"` দেওয়া function (Server Action) আসলে একটা public endpoint। ভেতরে login আর input যাচাই করতেই হবে।

### 7.10 Security আর accessibility

- React `{text}`-কে নিজে escape করে। `dangerouslySetInnerHTML` দিলে আগে **DOMPurify** দিয়ে পরিষ্কার করুন।
- User-এর দেওয়া link-এ শুধু `http:` আর `https:` চলতে দিন: `["http:", "https:"].includes(new URL(link, location.origin).protocol)`। শুধু "`javascript:` দিয়ে শুরু কি না" দেখা যথেষ্ট নয়, কারণ বড় হাতের অক্ষর বা সামনে space দিয়ে ফাঁকি দেওয়া যায়। React 19 `href`-এ `javascript:` নিজেও আটকায়।
- `VITE_` variable-এ কোনো secret নয়।
- Click করার জিনিস `<button>` হবে, `<div onClick>` নয়। Keyboard আর screen reader তাহলে কাজ করে।
- প্রতিটা input-এর `<label>` থাকবে, ছবিতে `alt`, icon button-এ `aria-label`।

### নিজেকে যাচাই: Advanced

1. কোন তিন কারণে component render হয়?
2. `useDeferredValue` আর debounce-এর পার্থক্য কী?
3. Error Boundary কোন error ধরে না?
4. `useOptimistic`-এর দেখানো মান কখন চলে যায়?
5. কখন Next.js নেবেন, কখন Vite?

---

## 8. Testing ★★

```bash
npm install -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom msw
```

| Tool | কাজ |
|---|---|
| Vitest | Test চালায়, Vite-এর config ব্যবহার করে |
| React Testing Library | User যেভাবে দেখে সেভাবে component পরীক্ষা |
| MSW | নকল API, আসল network call ছাড়া |
| Playwright | পুরো browser-এ end-to-end test |

```js
// vitest.config.js
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true, // describe, it, expect without import, and automatic cleanup
    setupFiles: "./src/test/setup.js",
  },
});
```

```js
// src/test/setup.js
import "@testing-library/jest-dom/vitest";
import axios from "axios";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

// jsdom's XMLHttpRequest enforces CORS, so mocked calls fail as "Network Error".
// The fetch adapter does not. This must run before client.js is imported.
axios.defaults.adapter = "fetch";

const API = "https://dummyjson.com";
const pen = { id: 1, title: "Pen", price: 10, stock: 5, category: "beauty" };
const bag = { id: 2, title: "Bag", price: 90, stock: 2, category: "beauty" };

export const server = setupServer(
  http.get(`${API}/products`, () =>
    HttpResponse.json({ products: [pen, bag], total: 2, skip: 0, limit: 10 }),
  ),
  http.get(`${API}/products/search`, ({ request }) => {
    const q = new URL(request.url).searchParams.get("q").toLowerCase();
    const products = [pen, bag].filter((p) => p.title.toLowerCase().includes(q));
    return HttpResponse.json({ products, total: products.length, skip: 0, limit: 10 });
  }),
);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  localStorage.clear();
});
afterAll(() => server.close());
```

```jsx
// src/features/products/ProductsPage.test.jsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitForElementToBeRemoved } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { routes } from "../../app/router.jsx";
import { server } from "../../test/setup.js";
import { AuthProvider } from "../auth/AuthContext.jsx";

function renderApp(path = "/products") {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <QueryClientProvider client={client}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>,
  );
}

describe("ProductsPage", () => {
  it("shows products from the API", async () => {
    renderApp();
    expect(await screen.findByText("Pen")).toBeInTheDocument();
    expect(screen.getByText("$90.00")).toBeInTheDocument();
  });

  it("filters by search text", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findByText("Pen");

    await user.type(screen.getByLabelText("Search products"), "bag");

    await waitForElementToBeRemoved(() => screen.queryByText("Pen"));
    expect(screen.getByText("Bag")).toBeInTheDocument();
  });

  it("shows an error when the server fails", async () => {
    server.use(
      http.get("https://dummyjson.com/products", () =>
        HttpResponse.json({ message: "Server is down" }, { status: 500 }),
      ),
    );
    renderApp();
    expect(await screen.findByRole("alert")).toHaveTextContent("Server is down");
  });

  it("sends a guest to the login page", async () => {
    renderApp("/products/new");
    // the lazy page loads first, so wait longer than the default 1 second
    const button = await screen.findByRole("button", { name: "Login" }, { timeout: 5000 });
    expect(button).toBeInTheDocument();
  });
});
```

```bash
npx vitest        # watch mode
npx vitest run    # run once, for CI
```

**Query-র পছন্দের ক্রম:** `getByRole`, তারপর `getByLabelText`, তারপর `getByText`। একদম শেষে `getByTestId`।

| শুরু | কখন |
|---|---|
| `getBy...` | এখনই থাকার কথা, না থাকলে error |
| `queryBy...` | নেই, এটা প্রমাণ করতে |
| `findBy...` | একটু পরে আসবে, `await` লাগে |

Component-এর ভেতরের state পরীক্ষা করবেন না। User যা দেখে আর করে, সেটা পরীক্ষা করুন।

---

## 9. পুরো project এক সাথে ★★★

অধ্যায় ৩, ৪, ৫, ৭ আর ৮-এর ফাইলগুলো মিলে একটা product admin app: list, search, pagination, sort, cart, login, add, edit, delete, test।

```bash
npm create vite@latest product-admin -- --template react
cd product-admin
npm install react-router axios @tanstack/react-query @tanstack/react-table react-hook-form zod @hookform/resolvers zustand sonner tailwindcss @tailwindcss/vite
npm run dev
```

```text
vite.config.js                    5.6
vitest.config.js                  8
src/
  main.jsx
  index.css                       5.6
  api/
    tokenStorage.js               4.4
    client.js                     4.4
    authApi.js                    4.4
    productApi.js                 4.4
  app/
    queryClient.js                4.5
    router.jsx                    5.1
    Layout.jsx                    5.1
    ErrorPage.jsx                 5.1
  components/
    ErrorBoundary.jsx             7.4
  hooks/
    useDebounce.js                3.6
  features/
    auth/
      AuthContext.jsx             4.6
      RequireAuth.jsx             4.6
      LoginPage.jsx               below
    cart/
      cartStore.js                5.3
      CartPage.jsx                5.3
    products/
      productQueries.js           4.5
      productSchema.js            5.2
      ProductForm.jsx             5.2
      ProductTable.jsx            5.5
      ProductsPage.jsx            below
      ProductFormPage.jsx         below
      ProductsPage.test.jsx       8
  test/
    setup.js                      8
```

Folder ভাগ **feature** ধরে, ধরন ধরে নয়। Product-এর সব কিছু এক জায়গায় থাকলে খুঁজতে আর মুছতে সহজ।

```jsx
// src/main.jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router/dom";
import { Toaster } from "sonner";
import { queryClient } from "./app/queryClient.js";
import { createAppRouter } from "./app/router.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { AuthProvider } from "./features/auth/AuthContext.jsx";
import "./index.css";

const router = createAppRouter();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RouterProvider router={router} />
          <Toaster richColors />
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  </StrictMode>,
);
```

```jsx
// src/features/auth/LoginPage.jsx
import { useMutation } from "@tanstack/react-query";
import { Navigate, useLocation } from "react-router";
import { useAuth } from "./AuthContext.jsx";

export default function LoginPage() {
  const { login, isLoggedIn } = useAuth();
  const location = useLocation();
  const mutation = useMutation({ mutationFn: login });

  // after login, go back to the page the user wanted
  if (isLoggedIn) return <Navigate to={location.state?.from ?? "/products"} replace />;

  function handleSubmit(event) {
    event.preventDefault();
    mutation.mutate(Object.fromEntries(new FormData(event.currentTarget)));
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto mt-20 max-w-sm space-y-4">
      {/* demo account from dummyjson.com */}
      <label className="block">
        Username
        <input name="username" defaultValue="emilys" required className="w-full border p-2" />
      </label>
      <label className="block">
        Password
        <input
          name="password"
          type="password"
          defaultValue="emilyspass"
          required
          className="w-full border p-2"
        />
      </label>
      {mutation.isError && <p role="alert">{mutation.error.message}</p>}
      <button disabled={mutation.isPending} className="bg-blue-600 px-4 py-2 text-white">
        {mutation.isPending ? "Please wait..." : "Login"}
      </button>
    </form>
  );
}
```

```jsx
// src/features/products/ProductsPage.jsx
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useDebounce } from "../../hooks/useDebounce.js";
import { useCartStore } from "../cart/cartStore.js";
import ProductTable from "./ProductTable.jsx";
import { useDeleteProduct, useProducts } from "./productQueries.js";

const PAGE_SIZE = 10;

export default function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page") ?? 1);

  // local state keeps typing fast, the URL keeps the search after a refresh
  const [text, setText] = useState(params.get("q") ?? "");
  const search = useDebounce(text.trim());

  const { data, isPending, isError, error, isPlaceholderData, refetch } = useProducts({
    page,
    pageSize: PAGE_SIZE,
    search,
  });
  const { mutate: deleteProduct } = useDeleteProduct();
  const addToCart = useCartStore((s) => s.add);

  function handleSearch(event) {
    const value = event.target.value;
    setText(value);
    setParams(value ? { q: value } : {}, { replace: true }); // also goes back to page 1
  }

  function goToPage(next) {
    setParams((old) => {
      const copy = new URLSearchParams(old);
      copy.set("page", next);
      return copy;
    });
  }

  const pageCount = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  return (
    <>
      <div className="mb-4 flex justify-between gap-4">
        <input
          type="search"
          aria-label="Search products"
          placeholder="Search"
          value={text}
          onChange={handleSearch}
          className="border p-2"
        />
        <Link to="/products/new" className="bg-blue-600 px-4 py-2 text-white">
          New product
        </Link>
      </div>

      {isPending && <p>Loading...</p>}
      {isError && (
        <p role="alert">
          {error.message} <button onClick={() => refetch()}>Try again</button>
        </p>
      )}
      {data?.products.length === 0 && <p>No product found</p>}
      {data?.products.length > 0 && (
        <div className={isPlaceholderData ? "opacity-50" : ""}>
          <ProductTable products={data.products} onAdd={addToCart} onDelete={deleteProduct} />
          <div className="mt-4 flex items-center gap-4">
            <button disabled={page <= 1} onClick={() => goToPage(page - 1)}>
              Previous
            </button>
            <span>
              Page {page} of {pageCount}
            </span>
            <button disabled={page >= pageCount} onClick={() => goToPage(page + 1)}>
              Next
            </button>
          </div>
        </div>
      )}
    </>
  );
}
```

```jsx
// src/features/products/ProductFormPage.jsx
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import ProductForm from "./ProductForm.jsx";
import { useProduct, useSaveProduct } from "./productQueries.js";

export default function ProductFormPage() {
  const { id } = useParams(); // undefined on /products/new
  const navigate = useNavigate();
  const { data: product, isError, error } = useProduct(id);
  const { mutateAsync: saveProduct } = useSaveProduct();

  async function handleSave(values) {
    await saveProduct({ id, ...values }); // ProductForm shows the error if this fails
    toast.success("Product saved");
    navigate("/products");
  }

  if (isError) return <p role="alert">{error.message}</p>;
  if (id && !product) return <p>Loading...</p>;

  // key: a different product gets a fresh form
  return <ProductForm key={id ?? "new"} product={product} onSave={handleSave} />;
}
```

**একটা click-এর পুরো পথ:** search-এ "phone" লিখলেন → `text` বদলাল → ৪০০ ms পরে `search` বদলাল → `queryKey` বদলাল → TanStack Query `productApi.list` ডাকল → axios token বসিয়ে GET পাঠাল → উত্তর cache-এ ঢুকল → `ProductsPage` render হলো → table নতুন row দেখাল।

**নিজে বাড়ান:** category filter যোগ করুন, delete-এর আগে `Modal` দিয়ে জিজ্ঞেস করুন, cart-এ পরিমাণ কমানোর button দিন, পুরোটা TypeScript-এ নিন।

---

## 10. সাধারণ ভুল আর সমাধান ★★★

| যা দেখছেন | কারণ | সমাধান |
|---|---|---|
| Screen বদলায় না | State সরাসরি বদলানো হয়েছে | নতুন কপি দিয়ে `set...` |
| "Too many re-renders" | `onClick={save()}`, বা render-এর মধ্যে `setState` | `onClick={save}` |
| Effect বারবার চলছে | Dependency-তে প্রতিবার নতুন object বা function | Effect-এর ভেতরে বানান, বা শুধু `id` দিন |
| "Objects are not valid as a React child" | `{user}` লেখা | `{user.name}` |
| "Rendered more hooks than during the previous render" | `if` বা `return`-এর পরে hook | সব hook উপরে |
| Component-এ `undefined`-এর property পড়তে গিয়ে error | Data আসার আগেই render | `if (!data) return ...`, বা `data?.name` |
| পুরোনো মান দেখাচ্ছে | Stale closure | `setX((old) => ...)`, dependency ঠিক করুন |
| API দুবার call হচ্ছে | `StrictMode`, শুধু development-এ | ভুল নয়। Cleanup ঠিক আছে কি না দেখুন |
| "changing an uncontrolled input to be controlled" | শুরুতে `value` ছিল `undefined` | শুরুতে `""` |
| Save-এর পরে list পুরোনো | Cache জানে না | `invalidateQueries` |
| CORS error | Backend অনুমতি দেয়নি | Backend-এ CORS, বা dev proxy |
| `import.meta.env.X` হলো `undefined` | `VITE_` নেই, বা server আবার চালু হয়নি | নাম ঠিক করুন, `npm run dev` আবার |
| Build-এর পরে page refresh করলে 404 | Server `/products` নামে ফাইল খোঁজে | সব route-এ `index.html` দিন (SPA fallback) |

---

## 11. Interview প্রশ্ন, ছোট উত্তর ★★★

**Virtual DOM কী?** UI-র একটা JavaScript object রূপ। React নতুন আর পুরোনোটা মিলিয়ে শুধু পার্থক্যটুকু আসল DOM-এ বসায়। এই মেলানোকে বলে reconciliation।

**Props আর state-এর পার্থক্য?** Props আসে parent থেকে, শুধু পড়া যায়। State component-এর নিজের, `set` দিয়ে বদলায়, বদলালে render হয়।

**`key` কেন লাগে?** List-এ কোন item কোনটা, React তা চেনে `key` দিয়ে। ভুল `key` দিলে state ভুল row-তে চলে যায়।

**`useEffect` কখন ব্যবহার করবেন?** React-এর বাইরের কিছুর সাথে মেলাতে। হিসাব বা event-এর কাজে নয়।

**`useMemo` আর `useCallback`?** প্রথমটা মান মনে রাখে, দ্বিতীয়টা function। `useCallback(fn, d)` আর `useMemo(() => fn, d)` একই কথা।

**Controlled আর uncontrolled?** Controlled হলে মান React state-এ, uncontrolled হলে DOM-এ।

**Prop drilling কীভাবে এড়াবেন?** আগে `children` দিয়ে গঠন বদলান। তারপর Context। বেশি বদলালে Zustand বা Redux।

**Context কি Redux-এর বিকল্প?** Context মান পৌঁছে দেয়, state সামলায় না। Selector নেই, তাই মান বদলালে সব ব্যবহারকারী render হয়।

**Server state আর client state?** Server state-এর মালিক server: পুরোনো হয়, cache লাগে, TanStack Query। Client state-এর মালিক app: theme, modal, cart।

**React কেন `setState`-এর পরে সাথে সাথে মান বদলায় না?** State ওই render-এর ছবি। React একসাথে কয়েকটা update জমিয়ে একবার render করে।

**React 19-এ নতুন কী?** Action, `useActionState`, `useOptimistic`, `useFormStatus`, `use`, `ref` সাধারণ prop, `<Context>` সরাসরি provider, metadata tag।

**React Compiler কী করে?** Build-এর সময় memoization বসায়, তাই হাতে `useMemo` আর `useCallback` কম লাগে।

**SSR, SSG, CSR?** CSR-এ HTML তৈরি হয় browser-এ। SSR-এ প্রতি request-এ server-এ। SSG-তে build-এর সময় একবার।

**Hydration কী?** Server-এর পাঠানো HTML-এর সাথে React event আর state জুড়ে দেয়। Server আর browser-এর ফল আলাদা হলে hydration error আসে, যেমন render-এ `Date.now()`।

**JWT কোথায় রাখবেন?** Refresh token httpOnly cookie-তে, access token memory-তে। `localStorage` XSS-এ ঝুঁকিপূর্ণ।

**একটা ধীর page কীভাবে ঠিক করবেন?** Profiler দিয়ে মাপি। State নিচে নামাই, list ছোট বা virtual করি, route ভাগ করি, শেষে memo।

---

## 12. ১০ দিনের recap পরিকল্পনা

| দিন | পড়বেন | বানাবেন |
|---|---|---|
| ১ | 1.1 থেকে 1.8 | Browser console-এ সব উদাহরণ চালান |
| ২ | 1.9 থেকে 1.14 | নিজে `debounce`, আর `Promise.all` দিয়ে দুটো API call |
| ৩ | অধ্যায় 2 | Todo app, না দেখে |
| ৪ | অধ্যায় 3 | `useDebounce`, `useLocalStorage`, Todo-তে লাগান |
| ৫ | 4.1 থেকে 4.4 | `useEffect` দিয়ে product list, তারপর axios client |
| ৬ | 4.5, 4.6 | একই list TanStack Query দিয়ে, সাথে login |
| ৭ | 5.1, 5.2 | Router, আর Zod দিয়ে product form |
| ৮ | 5.3 থেকে 5.8 | Cart (Zustand), table, Tailwind |
| ৯ | অধ্যায় 6 আর 7 | Error Boundary, lazy route, এক ফাইল TypeScript-এ |
| ১০ | অধ্যায় 8, 9, 10, 11 | পুরো project না দেখে, আর তিনটা test |

---

## 13. এক পাতার cheat sheet

```jsx
const [x, setX] = useState(initial);
setX((old) => ({ ...old, name: "new" }));

useEffect(() => {
  const id = setInterval(run, 1000);
  return () => clearInterval(id);
}, [run]);

const ref = useRef(null);
const total = useMemo(() => heavy(items), [items]);
const user = useContext(UserContext);

const { data, isPending, isError, error } = useQuery({ queryKey: ["x", id], queryFn });
const { mutate, isPending: isSaving } = useMutation({ mutationFn, onSuccess });

const { id: routeId } = useParams();
const navigate = useNavigate();
const [params, setParams] = useSearchParams();

const { register, handleSubmit, formState } = useForm({ resolver: zodResolver(schema) });
const items2 = useStore((s) => s.items);
```

**Official documentation**

| বিষয় | Link |
|---|---|
| React | https://react.dev/learn |
| JavaScript | https://javascript.info |
| React Router | https://reactrouter.com |
| TanStack Query | https://tanstack.com/query/latest |
| TanStack Table | https://tanstack.com/table/latest |
| React Hook Form | https://react-hook-form.com |
| Zod | https://zod.dev |
| Zustand | https://zustand.docs.pmnd.rs |
| Redux Toolkit | https://redux-toolkit.js.org |
| Tailwind CSS | https://tailwindcss.com/docs |
| Vitest | https://vitest.dev |
| Testing Library | https://testing-library.com |
| Practice API | https://dummyjson.com/docs |
