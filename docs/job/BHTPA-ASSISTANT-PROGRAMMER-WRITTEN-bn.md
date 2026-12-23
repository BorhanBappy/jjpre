# BHTPA সহকারী প্রোগ্রামার: লিখিত পরীক্ষার প্রস্তুতি

**পরীক্ষা:** শনিবার, ২ জানুয়ারি ২০২৭, সকাল ১০টা-১২টা (৯:৩০-এর মধ্যে সিটে)
**কেন্দ্র:** Nawab Habibullah Model School & College

উত্তরগুলো ইংরেজিতে, যেভাবে খাতায় লিখবেন সেভাবে। বাংলা লাইনগুলো বোঝার জন্য।

## কীভাবে পড়বেন

| চিহ্ন | মানে |
|---|---|
| ★★★ | ২০১৯-এর BHTPA প্রশ্নে সরাসরি এসেছে, বা একদম কাছের টপিক |
| ★★ | IT চাকরির পরীক্ষায় খুব সাধারণ |
| ★ | সময় থাকলে পড়ুন |

তারকাগুলো অনুমান, প্রশ্নের নিশ্চয়তা না। ২০১৯-এ প্রশ্ন করেছিল BUET, এবার কে করছে জানা নেই।

**খাতায় লেখার নিয়ম**
1. "What is" এলে: ১ লাইনের সংজ্ঞা + ২-৩টি পয়েন্ট + ১টি উদাহরণ।
2. "Difference" এলে: টেবিল, ৪-৫টি সারি, শেষ সারিতে উদাহরণ।
3. "Write names" এলে: শুধু তালিকা। ব্যাখ্যা লিখে সময় নষ্ট করবেন না।
4. অঙ্কে সূত্র আর ধাপ লিখুন। শেষ উত্তর ভুল হলেও ধাপে নম্বর পেতে পারেন।
5. না জানা প্রশ্নে আটকাবেন না। জানা প্রশ্ন আগে শেষ করুন।

---

# অংশ ১: ২০১৯-এর ৭টি প্রশ্ন, সঠিক উত্তরসহ ★★★

### 1. Write some names of cyber attacks.
A cyber attack is a malicious attempt to steal, damage, or disrupt computer systems, networks, or data.

Phishing, Malware, Ransomware, DoS/DDoS, Man-in-the-Middle (MITM), SQL Injection, Cross-Site Scripting (XSS), Brute-force attack, Dictionary attack, Zero-day exploit.

### 2. Write five supervised machine learning algorithms.
1. Linear Regression
2. Logistic Regression
3. Decision Tree
4. Support Vector Machine (SVM)
5. K-Nearest Neighbors (KNN)

আরও: Naive Bayes, Random Forest।
**Unsupervised:** K-Means, Hierarchical Clustering, DBSCAN, PCA, Apriori।

> সতর্কতা: বইয়ে K-Means supervised আর KNN unsupervised লেখা আছে। দুটোই ভুল।
> মনে রাখুন: K-**Means** = clustering = unsupervised। K-Nearest **Neighbors** = classification = supervised।

### 3. Give a real example of two-factor authentication.
2FA verifies a user with two **different types** of factors:
- Something you know: password, PIN
- Something you have: phone, card, token
- Something you are: fingerprint, face

**Example:** An ATM withdrawal needs the card (have) and the PIN (know). Another example is a login with a password plus an OTP sent to the phone.

Password + security question 2FA না, কারণ দুটোই "know"।

### 4. Difference between symmetric and asymmetric cryptography.

| Symmetric | Asymmetric |
|---|---|
| One shared secret key | A key pair: public and private |
| Fast | Slow |
| Used for bulk data | Used for key exchange, digital signature, small data |
| Key distribution is difficult | Public key can be shared openly |
| n users need n(n-1)/2 keys | n users need 2n keys |
| AES, DES, 3DES, RC4 | RSA, ECC, ElGamal |

HTTPS uses both: asymmetric to agree on a session key, then symmetric to encrypt the data.

### 5. What is the A* algorithm?
A* is an informed search algorithm that finds the lowest-cost path from a start node to a goal node.

**f(n) = g(n) + h(n)**
- g(n): actual cost from the start to n
- h(n): estimated (heuristic) cost from n to the goal

It always expands the node with the smallest f(n). In tree search the result is optimal if h is **admissible**, meaning it never overestimates the real cost.

**Example:** Edges P-Q 1, P-R 4, Q-R 2, Q-S 5, Q-T 12, R-S 2, S-T 3. Heuristics P 7, Q 6, R 2, S 1, T 0.

| Expand | New paths: g + h = f |
|---|---|
| P | PQ: 1+6 = 7, PR: 4+2 = 6 |
| R (through PR) | PRS: 6+1 = 7 |
| Q | PQR: 3+2 = 5, PQS: 6+1 = 7, PQT: 13+0 = 13 |
| R (through PQR) | PQRS: 5+1 = 6 |
| S (through PQRS) | PQRST: 8+0 = 8 |

**Answer:** P → Q → R → S → T, cost = 8. f = 7-এর বাকি path বাড়ালেও T-তে খরচ 9 হয়, তাই 8-ই সেরা।

### 6. What is blockchain? Explain the process.
A blockchain is a distributed, append-only ledger in which blocks of records are linked by cryptographic hashes.

Each block holds data, its own hash, the previous block's hash, and usually a timestamp. The first block is the **genesis block**.

**Process:**
1. A user requests a transaction.
2. The transaction is broadcast to the peer-to-peer network.
3. Nodes validate it.
4. Valid transactions are grouped into a block.
5. Nodes agree on the block by consensus (Proof of Work or Proof of Stake).
6. The block is added to the chain and every node updates its copy.

**Why it is hard to alter:** changing one block changes its hash, so every later block becomes invalid.
**Uses:** cryptocurrency, land records, supply chain, certificate verification.

### 7. What is First Order Logic?
First Order Logic (FOL), or predicate logic, represents facts using objects, predicates, functions, variables, and quantifiers. It is more expressive than propositional logic.

- Universal quantifier ∀ (for all)
- Existential quantifier ∃ (there exists)

**Examples:**
- All men are mortal: ∀x (Man(x) → Mortal(x))
- Some students are clever: ∃x (Student(x) ∧ Clever(x))
- Rahim loves Karim: Loves(Rahim, Karim)

মনে রাখুন: ∀-এর সঙ্গে →, ∃-এর সঙ্গে ∧।

---

# অংশ ২: Cyber Security ★★★

### CIA triad
- **Confidentiality:** only authorized people can read data. Tool: encryption.
- **Integrity:** data is not changed without permission. Tool: hashing.
- **Availability:** the system is usable when needed. Tool: backup, redundancy.

### Authentication vs Authorization
Authentication checks **who you are** (login). Authorization checks **what you may do** (permission). Authentication comes first.

### Encryption vs Hashing

| Encryption | Hashing |
|---|---|
| Two-way, can be decrypted with a key | One-way |
| Output size depends on input | Fixed output size |
| Provides confidentiality | Provides integrity |
| AES, RSA | SHA-256, bcrypt (MD5 is broken) |

Passwords should be stored as **salted hashes**. A salt is a random value added before hashing, so equal passwords get different hashes.

### Digital signature
A digital signature proves who sent a message and that it was not changed.
1. The sender hashes the message.
2. The sender signs the hash with their **private key**.
3. The receiver verifies it with the sender's **public key** and compares the hashes.

It provides authentication, integrity, and non-repudiation. It does not hide the message.

মনে রাখুন: **গোপন রাখতে** receiver-এর public key। **স্বাক্ষর দিতে** sender-এর private key।

### Digital certificate
An electronic document, issued by a Certificate Authority (CA), that binds a public key to its owner. HTTPS uses it.

### RSA with a small example
1. p = 3, q = 11, so n = 33
2. φ(n) = 2 × 10 = 20
3. Choose e = 7, since gcd(7, 20) = 1
4. d = 3, since 7 × 3 = 21 and 21 mod 20 = 1
5. Encrypt M = 2: C = 2^7 mod 33 = 128 mod 33 = **29**
6. Decrypt: 29^3 mod 33 = **2**

### SQL Injection
An attacker puts SQL code into an input field to change the query.

```sql
-- Input: ' OR '1'='1
SELECT * FROM Users WHERE name = '' OR '1'='1'
```
**Prevention:** parameterized queries, input validation, ORM, least-privilege DB account.

### XSS vs CSRF

| XSS | CSRF |
|---|---|
| Injects a script into a page | Tricks a logged-in user into sending a request |
| Runs in the victim's browser | Uses the victim's session |
| Prevent: output encoding, CSP | Prevent: anti-CSRF token, SameSite cookie |

### DoS vs DDoS
DoS floods a target from **one** source. DDoS floods it from **many** sources, often a botnet, so it is harder to block. Defences: rate limiting, traffic filtering, CDN.

### Virus, Worm, Trojan, Ransomware
- **Virus:** attaches to a file and needs the user to run it.
- **Worm:** spreads by itself over a network.
- **Trojan:** looks like useful software but is harmful.
- **Ransomware:** encrypts files and demands money.
- **Spyware:** secretly collects information.

### Phishing
A fake email, message, or website that tricks people into giving passwords or card details. Prevention: check the URL, do not open unknown links, use 2FA, train users.

### Firewall, IDS, IPS

| Firewall | IDS | IPS |
|---|---|---|
| Allows or blocks traffic by rules | Detects and alerts | Detects and blocks |
| At the network boundary | Watches a copy of traffic | Sits in the traffic path |

Firewall types: packet filtering, stateful inspection, proxy, next-generation (NGFW).

### VPN
A VPN creates an encrypted tunnel over a public network, so remote users can reach a private network safely. Protocols: IPsec, OpenVPN, WireGuard.

### HTTP vs HTTPS
HTTP: port 80, plain text. HTTPS: port 443, encrypted by TLS, needs a certificate.

---

# অংশ ৩: AI ও Machine Learning ★★★

### AI, ML, Deep Learning
- **AI:** machines doing tasks that need human-like intelligence.
- **ML:** a part of AI that learns from data without explicit rules.
- **Deep Learning:** a part of ML that uses neural networks with many layers.

### Supervised vs Unsupervised vs Reinforcement

| Supervised | Unsupervised | Reinforcement |
|---|---|---|
| Labelled data | Unlabelled data | Learns from reward and penalty |
| Predicts output | Finds patterns | Learns best actions |
| Classification, regression | Clustering, association | Q-learning |
| Spam detection | Customer grouping | Game playing, robots |

### Classification vs Regression
Classification predicts a **category** (spam or not). Regression predicts a **number** (house price).

### Overfitting vs Underfitting
- **Overfitting:** good on training data, poor on new data. Fix: more data, regularization, dropout, simpler model, cross-validation.
- **Underfitting:** poor on both. Fix: a more complex model, better features, more training.

### Confusion matrix (calculator লাগবে)

| | Predicted Yes | Predicted No |
|---|---|---|
| Actual Yes | TP = 40 | FN = 20 |
| Actual No | FP = 10 | TN = 30 |

- Accuracy = (TP + TN) / Total = 70/100 = **0.70**
- Precision = TP / (TP + FP) = 40/50 = **0.80**
- Recall = TP / (TP + FN) = 40/60 = **0.67**
- F1 = 2PR / (P + R) = **0.73**

### K-Means steps
1. Choose K. 2. Pick K initial centroids. 3. Assign each point to the nearest centroid. 4. Recalculate centroids. 5. Repeat 3-4 until nothing changes.

### Neural network
Layers of connected neurons: input, hidden, output. Each neuron computes y = f(Σ wᵢxᵢ + b), where f is an activation function such as ReLU or sigmoid. **Backpropagation** computes the error gradients used to update the weights.

- **CNN:** images
- **RNN / LSTM:** sequences, time series
- **Transformer:** language, base of modern LLMs

### Generative AI and LLM
Generative AI creates new text, images, audio, or code. An LLM is a large neural network trained on huge text data to understand and generate language. Examples: ChatGPT, Gemini, Claude. Limits: hallucination, bias, privacy risk.

### BFS vs DFS

| BFS | DFS |
|---|---|
| Queue | Stack or recursion |
| Level by level | Goes deep first |
| Shortest path in an unweighted graph | Does not guarantee shortest path |
| More memory in wide graphs | Usually less memory |

Time for both: O(V + E).

### Informed vs Uninformed search
Uninformed search has no extra knowledge: BFS, DFS, Uniform Cost. Informed search uses a heuristic: Greedy Best-First, A*.

### Turing test
A test by Alan Turing (1950). If a human judge cannot tell the machine from a person by conversation, the machine passes.

### Expert system
A program that copies a human expert's decisions. Parts: knowledge base, inference engine, user interface.

---

# অংশ ৪: Emerging Technology ★★★

### Cloud computing
Delivery of computing resources over the internet, on demand, with pay-as-you-go pricing.

| IaaS | PaaS | SaaS |
|---|---|---|
| Virtual machines, storage | Platform to build and run apps | Ready software |
| User manages OS and apps | User manages apps and data | User only uses it |
| AWS EC2 | Google App Engine | Gmail |

**Deployment:** public, private, hybrid, community.
**Benefits:** low upfront cost, scalability, availability, backup.

### Virtualization vs Container
A VM has its own guest OS and runs on a hypervisor. A container shares the host kernel, so it is lighter and starts faster. Example: VMware vs Docker.

### IoT
Physical devices with sensors that collect and exchange data over a network. Layers: perception, network, application. Uses: smart home, agriculture, health monitoring. Problems: security, privacy, power. Protocol: MQTT.

### Big Data: 5V
Volume, Velocity, Variety, Veracity, Value. Tools: Hadoop, Spark.

### Fourth Industrial Revolution (4IR)
The merging of digital, physical, and biological systems through AI, IoT, robotics, 3D printing, big data, and blockchain.

### 4G vs 5G
5G has higher speed, much lower latency (target about 1 ms), and supports many more devices per area. It suits IoT and autonomous vehicles.

### Smart contract
A program stored on a blockchain that runs automatically when its conditions are met. Example: Ethereum.

### AR vs VR
AR adds digital objects to the real world. VR replaces the real world with a virtual one.

### Edge computing
Processing data near its source instead of a distant cloud, to reduce latency and bandwidth.

---

# অংশ ৫: Database ★★

### DELETE, TRUNCATE, DROP

| DELETE | TRUNCATE | DROP |
|---|---|---|
| Removes selected rows | Removes all rows | Removes the table itself |
| DML | DDL | DDL |
| WHERE allowed | No WHERE | No WHERE |
| Structure stays | Structure stays | Structure is gone |

### Keys
- **Super key:** any set of columns that identifies a row.
- **Candidate key:** a minimal super key.
- **Primary key:** the chosen candidate key. Unique and not null.
- **Foreign key:** refers to a key in another table.
- **Composite key:** a key made of two or more columns.

### ACID
- **Atomicity:** all or nothing.
- **Consistency:** rules stay valid.
- **Isolation:** transactions do not disturb each other.
- **Durability:** committed data survives a crash.

Example: in a bank transfer, debit and credit must both happen or neither.

### Normalization
Organizing tables to reduce redundancy and update anomalies.
- **1NF:** atomic values, no repeating groups.
- **2NF:** 1NF + no partial dependency on part of a composite key.
- **3NF:** 2NF + no transitive dependency.
- **BCNF:** for every dependency X → Y, X is a super key.

**Example:** `Enroll(StudentId, CourseId, StudentName, CourseName, TeacherId, TeacherName, Grade)`, key (StudentId, CourseId)

- Partial: StudentId → StudentName. CourseId → CourseName, TeacherId
- Transitive: TeacherId → TeacherName

**3NF:**
- Student(**StudentId**, StudentName)
- Teacher(**TeacherId**, TeacherName)
- Course(**CourseId**, CourseName, TeacherId)
- Enroll(**StudentId, CourseId**, Grade)

### SQL (হাতে লিখে অনুশীলন করুন)
Tables: `Employee(Id, Name, Salary, DeptId, ManagerId)`, `Department(Id, DeptName)`

```sql
-- 1. Second highest salary
SELECT MAX(Salary) FROM Employee
WHERE Salary < (SELECT MAX(Salary) FROM Employee);

-- 2. Highest paid employee in each department
SELECT d.DeptName, e.Name, e.Salary
FROM Employee e
JOIN Department d ON d.Id = e.DeptId
WHERE e.Salary = (SELECT MAX(Salary) FROM Employee
                  WHERE DeptId = e.DeptId);

-- 3. Departments with more than 5 employees
SELECT d.DeptName, COUNT(*) AS Total
FROM Employee e
JOIN Department d ON d.Id = e.DeptId
GROUP BY d.DeptName
HAVING COUNT(*) > 5;

-- 4. Departments with no employee
SELECT d.DeptName
FROM Department d
LEFT JOIN Employee e ON e.DeptId = d.Id
WHERE e.Id IS NULL;

-- 5. Duplicate names
SELECT Name, COUNT(*) FROM Employee
GROUP BY Name HAVING COUNT(*) > 1;

-- 6. Employees who earn more than their manager
SELECT e.Name
FROM Employee e
JOIN Employee m ON e.ManagerId = m.Id
WHERE e.Salary > m.Salary;

-- 7. Raise salary by 10% in department 3
UPDATE Employee SET Salary = Salary * 1.10 WHERE DeptId = 3;
```

### Joins
- **INNER:** matching rows only.
- **LEFT:** all left rows + matches.
- **RIGHT:** all right rows + matches.
- **FULL OUTER:** all rows from both.
- **CROSS:** every combination.

### WHERE vs HAVING
WHERE filters rows before grouping. HAVING filters groups after grouping and can use aggregates.

### Index
A structure, usually a B+ tree, that speeds up searching. It costs extra storage and slows INSERT, UPDATE, DELETE. A table can have one clustered index and many non-clustered indexes.

### SQL vs NoSQL
SQL: tables, fixed schema, strong ACID, e.g. MySQL. NoSQL: document, key-value, column, or graph, flexible schema, easy horizontal scaling, e.g. MongoDB, Redis.

---

# অংশ ৬: Programming ও OOP ★★

### Four pillars of OOP
- **Encapsulation:** data and methods in one unit, access controlled.
- **Abstraction:** show what it does, hide how.
- **Inheritance:** a child class reuses a parent class.
- **Polymorphism:** one name, many forms.

### Overloading vs Overriding

| Overloading | Overriding |
|---|---|
| Same class | Parent and child class |
| Different parameters | Same signature |
| Compile time | Run time |

### Abstract class vs Interface

| Abstract class | Interface |
|---|---|
| Can have fields and constructors | No instance fields or constructors |
| A class extends only one | A class implements many |
| "is-a" relation | "can-do" contract |

### Call by value vs Call by reference
Value: a copy is passed, so the original does not change. Reference: the address is passed, so the original can change.

### C programs

```c
/* Prime check */
#include <stdio.h>
int main() {
    int n, i, prime = 1;
    scanf("%d", &n);
    if (n < 2) prime = 0;
    for (i = 2; i * i <= n; i++)
        if (n % i == 0) { prime = 0; break; }
    printf(prime ? "Prime" : "Not prime");
    return 0;
}
```

```c
/* Palindrome number */
#include <stdio.h>
int main() {
    int n, t, r = 0;
    scanf("%d", &n);
    for (t = n; t > 0; t /= 10)
        r = r * 10 + t % 10;
    printf(r == n ? "Palindrome" : "Not palindrome");
    return 0;
}
```

```c
/* Bubble sort */
void sort(int a[], int n) {
    for (int i = 0; i < n - 1; i++)
        for (int j = 0; j < n - 1 - i; j++)
            if (a[j] > a[j + 1]) {
                int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
            }
}
```

```c
/* Binary search: array must be sorted */
int search(int a[], int n, int key) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == key) return mid;
        if (a[mid] < key) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}
```

```c
/* Recursion */
int fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }
int fib(int n)  { return n < 2 ? n : fib(n - 1) + fib(n - 2); }
int gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }

/* Swap without a third variable */
void swap(int *a, int *b) { *a += *b; *b = *a - *b; *a -= *b; }
```

### Output questions

| Code | Output | কারণ |
|---|---|---|
| `printf("%d", 5/2);` | 2 | integer division |
| `int a=5; printf("%d", a++);` | 5 | আগে ব্যবহার, পরে বাড়ে |
| `int a=5; printf("%d", ++a);` | 6 | আগে বাড়ে |
| `for(i=0;i<5;i++){if(i==3)break;printf("%d",i);}` | 012 | 3-এ থামে |
| `for(i=0;i<5;i++){if(i==3)continue;printf("%d",i);}` | 0124 | শুধু 3 বাদ |
| `printf("%d", 5 & 3);` | 1 | 101 & 011 = 001 |
| `printf("%d", 5 << 1);` | 10 | ২ দিয়ে গুণ |

---

# অংশ ৭: Data Structure ও Algorithm ★★

### Complexity

| Algorithm | Best | Average | Worst |
|---|---|---|---|
| Linear search | O(1) | O(n) | O(n) |
| Binary search | O(1) | O(log n) | O(log n) |
| Bubble sort (optimized) | O(n) | O(n²) | O(n²) |
| Insertion sort | O(n) | O(n²) | O(n²) |
| Selection sort | O(n²) | O(n²) | O(n²) |
| Merge sort | O(n log n) | O(n log n) | O(n log n) |
| Quick sort | O(n log n) | O(n log n) | O(n²) |
| Heap sort | O(n log n) | O(n log n) | O(n log n) |

### Stack vs Queue
Stack: LIFO, used in undo and function calls. Queue: FIFO, used in printing and scheduling.

### Array vs Linked list
Array: contiguous memory, O(1) access by index, costly insertion. Linked list: scattered nodes, O(n) access, O(1) insertion at a known position, extra memory for pointers.

### Tree traversal
Insert 50, 30, 70, 20, 40 into a BST:

```
      50
     /  \
   30    70
  /  \
 20   40
```
- Inorder (L, Root, R): 20 30 40 50 70
- Preorder (Root, L, R): 50 30 20 40 70
- Postorder (L, R, Root): 20 40 30 70 50

BST-র inorder সবসময় sorted। উত্তর মেলানোর সহজ উপায়।

### Infix to postfix
- `A+B*C-D` → `ABC*+D-`
- `(A+B)*(C-D)` → `AB+CD-*`
- Evaluate `5 3 2 * + 4 -` → 5 + 6 - 4 = **7**

### Dijkstra, Kruskal, Prim
Dijkstra: shortest path from one source, no negative edge. Kruskal and Prim: minimum spanning tree. Kruskal picks edges, Prim grows from a node.

### Greedy vs Dynamic programming
Greedy takes the best local choice and never goes back. DP solves overlapping subproblems and stores the results.

---

# অংশ ৮: Networking ★★

### OSI model

| # | Layer | Work | Example |
|---|---|---|---|
| 7 | Application | User services | HTTP, DNS, SMTP |
| 6 | Presentation | Format, encryption, compression | JPEG, ASCII |
| 5 | Session | Opens and closes sessions | RPC, NetBIOS |
| 4 | Transport | End-to-end delivery | TCP, UDP |
| 3 | Network | Routing, IP address | IP, router |
| 2 | Data Link | Framing, MAC address | Switch, Ethernet |
| 1 | Physical | Bits on the wire | Hub, cable |

মনে রাখুন (৭ থেকে ১): **A**ll **P**eople **S**eem **T**o **N**eed **D**ata **P**rocessing

### TCP vs UDP

| TCP | UDP |
|---|---|
| Connection-oriented (3-way handshake) | Connectionless |
| Reliable, ordered | No guarantee |
| Slower, header 20 bytes or more | Faster, header 8 bytes |
| Web, email, file transfer | Live video, VoIP, DNS query |

3-way handshake: SYN → SYN-ACK → ACK

### Subnetting (নিশ্চিত নম্বর তোলার জায়গা)
**সূত্র:** usable hosts = 2^h - 2 (h = 32 - prefix), block size = 256 - mask

**Example 1: 192.168.10.0/26**
- Mask: 255.255.255.192
- h = 6, usable hosts = 62
- Block = 64, so subnets start at .0, .64, .128, .192
- First subnet: hosts .1 to .62, broadcast **.63**

**Example 2: 172.16.45.130/20**
- Mask: 255.255.240.0
- Block = 16 in the third octet, and 45 falls in 32-47
- Network: **172.16.32.0**, broadcast: **172.16.47.255**
- Usable hosts = 2^12 - 2 = 4094

| Prefix | Mask (last octet) | Usable hosts |
|---|---|---|
| /24 | 0 | 254 |
| /25 | 128 | 126 |
| /26 | 192 | 62 |
| /27 | 224 | 30 |
| /28 | 240 | 14 |
| /29 | 248 | 6 |
| /30 | 252 | 2 |

**Private IP:** 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16

### Hub, Switch, Router
Hub: layer 1, sends to all. Switch: layer 2, sends by MAC address. Router: layer 3, connects networks by IP.

### IPv4 vs IPv6
IPv4: 32 bits, dotted decimal. IPv6: 128 bits, hexadecimal, no broadcast.

### Short notes
- **DNS:** turns a domain name into an IP address.
- **DHCP:** gives IP addresses automatically.
- **ARP:** finds the MAC address for an IP address.
- **NAT:** maps private IPs to a public IP.

**Ports:** FTP 20/21, SSH 22, Telnet 23, SMTP 25, DNS 53, DHCP 67/68, HTTP 80, POP3 110, IMAP 143, HTTPS 443, RDP 3389

---

# অংশ ৯: Operating System ★★

### Process vs Thread

| Process | Thread |
|---|---|
| A program in execution | A unit of execution inside a process |
| Own memory space | Shares the process memory |
| Slow context switch | Fast context switch |

### Deadlock: four conditions
Mutual exclusion, Hold and wait, No preemption, Circular wait. All four must hold together. Handling: prevention, avoidance (Banker's algorithm), detection and recovery.

### CPU scheduling (all arrive at 0)
Burst: P1 = 5, P2 = 3, P3 = 8, P4 = 6. **Waiting = Turnaround - Burst**

- **FCFS:** waits 0, 5, 8, 16. Average = 29/4 = **7.25**
- **SJF:** order P2, P1, P4, P3. Waits 0, 3, 8, 14. Average = 25/4 = **6.25**
- **Round Robin (q = 4):** P1 0-4, P2 4-7, P3 7-11, P4 11-15, P1 15-16, P3 16-20, P4 20-22. Waits P1 11, P2 4, P3 12, P4 16. Average = 43/4 = **10.75**

### Page replacement
Reference 7 0 1 2 0 3 0 4 with 3 frames: FIFO = **7** faults, LRU = **6** faults.

### Paging vs Segmentation
Paging: fixed-size pages, internal fragmentation. Segmentation: variable logical units, external fragmentation.

### Virtual memory and thrashing
Virtual memory uses disk to extend RAM, so programs larger than RAM can run. Thrashing is when the system spends more time swapping pages than executing.

### Semaphore vs Mutex
A mutex is a lock released only by its owner. A semaphore is a counter that can allow several threads.

---

# অংশ ১০: Software Engineering ও Web ★★

### SDLC phases
Planning, Requirement analysis, Design, Implementation, Testing, Deployment, Maintenance.

### Waterfall vs Agile

| Waterfall | Agile |
|---|---|
| Linear phases | Short iterations (sprints) |
| Change is hard | Change is welcome |
| Customer involved at start and end | Customer involved throughout |
| Fixed requirements | Changing requirements |

### Testing
- **Unit → Integration → System → Acceptance**
- **Black box:** tests behaviour without seeing code. **White box:** tests internal code.
- **Verification:** are we building the product right? **Validation:** are we building the right product?

### Functional vs Non-functional requirement
Functional: what the system does (user can log in). Non-functional: how well it works (page loads in 2 seconds).

### Cohesion and Coupling
Good design has **high cohesion** within a module and **low coupling** between modules.

### GET vs POST
GET: data in the URL, can be cached, for reading. POST: data in the body, for creating or changing data.

### Cookie vs Session
Cookie: stored in the browser. Session: stored on the server, identified by a session ID.

### REST API
Stateless, resource-based URLs over HTTP: GET read, POST create, PUT update, DELETE remove.
Status codes: 200 OK, 201 Created, 400 Bad Request, 401 Unauthenticated, 403 Forbidden, 404 Not Found, 500 Server Error.

### MVC
Model: data and logic. View: display. Controller: handles the request and connects both.

---

# অংশ ১১: Digital Logic ও Computer Fundamentals ★

- (45)₁₀ = (101101)₂ = (55)₈ = (2D)₁₆
- -5 in 8-bit two's complement: 00000101 → 11111010 → +1 → **11111011**
- De Morgan: (A·B)' = A' + B', (A+B)' = A'·B'
- Universal gates: NAND, NOR
- K-map: F(A,B,C) = Σ(0,1,2,3,7) = **A' + BC**
- **RAM vs ROM:** RAM is volatile and read-write. ROM is non-volatile and mainly read.
- **Memory speed:** Register > Cache > RAM > SSD > HDD
- **Compiler vs Interpreter:** a compiler translates the whole program first. An interpreter runs it statement by statement.
- **Combinational vs Sequential:** sequential circuits have memory (flip-flop), combinational circuits do not (adder).

---

# অংশ ১১-ক: আরও টেকনিক্যাল লিখিত প্রশ্ন

যেদিন যে টপিক পড়বেন, সেদিন এখান থেকে সেই টপিকের প্রশ্নগুলোও করুন। এগুলো অনুশীলনের প্রশ্ন, আসল প্রশ্নপত্রের না।

## Security (২৪ ডিসেম্বর) ★★★

### Q1. Explain Diffie-Hellman key exchange with an example.
It lets two parties create a shared secret over an insecure channel. It exchanges a key and does not encrypt data.

Public: p = 23, g = 5. Alice's secret a = 6, Bob's secret b = 15.
- Alice sends A = 5^6 mod 23 = **8**
- Bob sends B = 5^15 mod 23 = **19**
- Alice computes 19^6 mod 23 = **2**. Bob computes 8^15 mod 23 = **2**

Shared key = 2. Plain Diffie-Hellman has no authentication, so it is open to a man-in-the-middle attack.

### Q2. What is a man-in-the-middle attack? How is it prevented?
An attacker secretly sits between two parties and reads or changes their messages. Prevention: HTTPS with valid certificates, VPN, no sensitive work on open Wi-Fi.

### Q3. Encrypt HELLO with a Caesar cipher, key 3.
C = (P + 3) mod 26. H→K, E→H, L→O, L→O, O→R. **KHOOR**

### Q4. Substitution cipher vs transposition cipher.
Substitution replaces letters with others (Caesar). Transposition keeps the letters but changes their order (Rail Fence).

### Q5. Block cipher vs stream cipher.
A block cipher encrypts fixed-size blocks (AES, 128-bit block). A stream cipher encrypts a bit or byte at a time (RC4, ChaCha20).

### Q6. Vulnerability, threat, and risk.
- **Vulnerability:** a weakness, such as unpatched software.
- **Threat:** something that may exploit it, such as a hacker.
- **Risk:** the chance and impact of that happening.

### Q7. What is a zero-day attack?
An attack that uses a flaw before the vendor has released a fix.

### Q8. How can an organization secure a web application?
1. Use HTTPS.
2. Validate input and use parameterized queries.
3. Encode output to stop XSS.
4. Store passwords as salted hashes.
5. Use 2FA and role-based access.
6. Patch software regularly.
7. Keep logs, backups, and do penetration tests.

### Q9. What is social engineering?
Tricking people, not machines, into giving information or access. Types: phishing, pretexting, baiting, tailgating.

### Q10. SSL/TLS handshake in short.
1. The client sends supported versions and ciphers.
2. The server replies with its choice and certificate.
3. The client verifies the certificate.
4. Both agree on a session key.
5. Data is then encrypted with that symmetric key.

## AI ও ML (২৫ ডিসেম্বর) ★★★

### Q11. State Bayes' theorem and solve.
P(A|B) = P(B|A) P(A) / P(B)

1% of people have a disease. The test finds 90% of sick people and wrongly marks 5% of healthy people. If a test is positive, what is the chance of disease?

P = (0.90 × 0.01) / (0.90 × 0.01 + 0.05 × 0.99) = 0.009 / 0.0585 = **0.154, or 15.4%**

### Q12. Find the entropy of 9 Yes and 5 No.
Entropy = -Σ p log₂ p
= -(9/14) log₂(9/14) - (5/14) log₂(5/14) = **0.940**

Calculator-এ log₂x = log x / log 2। Decision tree সেই attribute-এ ভাগ করে যার information gain সবচেয়ে বেশি।

### Q13. Fit a line to (1,2), (2,3), (3,5).
Mean x = 2, mean y = 3.33
b = Σ(x-x̄)(y-ȳ) / Σ(x-x̄)² = 3/2 = 1.5
a = 3.33 - 1.5 × 2 = 0.33
**y = 0.33 + 1.5x**

### Q14. Apply K-Means (K = 2) to 2, 4, 10, 12 with centroids 2 and 10.
- Step 1: clusters {2, 4} and {10, 12}
- Step 2: new centroids 3 and 11
- Step 3: assignments do not change, so stop.

### Q15. When is recall more important than precision?
When missing a positive case is costly, such as cancer detection. Precision matters more when a false alarm is costly, such as sending good email to spam.

### Q16. What is an activation function? Name some.
It adds non-linearity to a neuron, so the network can learn complex patterns. Sigmoid (0 to 1), Tanh (-1 to 1), ReLU max(0, x), Softmax (class probabilities).

### Q17. What is gradient descent?
An optimization method that reduces the loss by moving the weights against the gradient: w = w - η (∂L/∂w). η is the learning rate. Too large may diverge, too small is slow.

### Q18. What is an intelligent agent?
Something that perceives its environment through sensors and acts through actuators to reach a goal. Types: simple reflex, model-based, goal-based, utility-based, learning.

### Q19. Minimax and alpha-beta pruning.
Minimax chooses a move in a two-player game by assuming the opponent also plays best. Alpha-beta pruning skips branches that cannot change the result, so it gives the same answer faster.

### Q20. Greedy Best-First vs A*.
Greedy uses f(n) = h(n) and may miss the best path. A* uses f(n) = g(n) + h(n) and is optimal with a suitable heuristic.

### Q21. Write in First Order Logic.
- Every bird can fly: ∀x (Bird(x) → CanFly(x))
- No student is lazy: ∀x (Student(x) → ¬Lazy(x))
- Everyone has a mother: ∀x ∃y Mother(y, x)
- Not all students passed: ¬∀x (Student(x) → Passed(x))

### Q22. Propositional logic vs First Order Logic.
Propositional logic treats a whole statement as true or false. FOL also has objects, relations, and quantifiers, so it is more expressive.

### Q23. What are NLP and computer vision?
NLP lets computers process human language: translation, chatbots. Computer vision lets them understand images: face recognition, number plate reading.

### Q24. How can AI help government services in Bangladesh?
Bangla chatbots for citizen service, fraud detection, traffic control, crop disease detection, and health screening. Challenges: data quality, privacy, skilled people, cost.

## Emerging Tech ও Database (২৬ ডিসেম্বর) ★★★

### Q25. Proof of Work vs Proof of Stake.
PoW: miners solve a hard puzzle, high energy use (Bitcoin). PoS: validators are chosen by the coins they lock, low energy use (Ethereum).

### Q26. Public vs private blockchain.
Public: anyone can join, fully decentralized, slower. Private: permission needed, controlled by an organization, faster.

### Q27. Horizontal vs vertical scaling.
Horizontal adds more machines. Vertical adds more CPU or RAM to one machine.

### Q28. What is a data center? What do tiers mean?
A facility that houses servers, storage, and network equipment with backup power and cooling. Tier I to IV show increasing redundancy and uptime. Tier IV is fault tolerant.

### Q29. Find the key and normal form. R(A,B,C,D): A→B, B→C, C→D.
A⁺ = {A, B, C, D}, so **A is the candidate key**. The key is a single column, so there is no partial dependency and it is in 2NF. B→C is transitive, so it is not in 3NF. **Highest form: 2NF.**
Decompose: R1(A,B), R2(B,C), R3(C,D).

### Q30. Problems of concurrent transactions.
- **Dirty read:** reading uncommitted data.
- **Non-repeatable read:** the same row gives different values.
- **Phantom read:** the same query gives different rows.
- **Lost update:** one write overwrites another.

Isolation levels, low to high: Read Uncommitted, Read Committed, Repeatable Read, Serializable.

### Q31. What is two-phase locking?
A transaction first only acquires locks (growing), then only releases them (shrinking). It ensures serializability, but deadlock is possible.

### Q32. View, trigger, stored procedure.
- **View:** a virtual table made from a query.
- **Trigger:** code that runs automatically on INSERT, UPDATE, or DELETE.
- **Stored procedure:** saved SQL code that is called by name.

### Q33. OLTP vs OLAP.
OLTP: many small daily transactions, normalized, current data. OLAP: complex analysis, often denormalized, historical data in a data warehouse.

### Q34. Draw an ER diagram for a library.
- **Member**(MemberId, Name, Phone)
- **Book**(BookId, Title, ISBN)
- **Author**(AuthorId, Name)
- Member **borrows** Book: M:N, with IssueDate and ReturnDate
- Author **writes** Book: M:N

Entity = rectangle, attribute = oval, relationship = diamond, key = underline. M:N সম্পর্ক টেবিলে নিলে আলাদা টেবিল লাগে, যেমন `Borrow(MemberId, BookId, IssueDate, ReturnDate)`।

### Q35. More SQL.

```sql
-- Nth highest salary (here N = 3)
SELECT DISTINCT Salary FROM (
    SELECT Salary, DENSE_RANK() OVER (ORDER BY Salary DESC) AS rnk
    FROM Employee
) t WHERE rnk = 3;

-- Employees above their department average
SELECT e.Name FROM Employee e
WHERE e.Salary > (SELECT AVG(Salary) FROM Employee
                  WHERE DeptId = e.DeptId);

-- Create a table with keys
CREATE TABLE Employee (
    Id INT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Salary DECIMAL(10,2) CHECK (Salary > 0),
    DeptId INT,
    FOREIGN KEY (DeptId) REFERENCES Department(Id)
);

-- Names starting with R
SELECT Name FROM Employee WHERE Name LIKE 'R%';

-- Delete duplicate names, keep the smallest Id
DELETE FROM Employee
WHERE Id NOT IN (SELECT keep_id FROM (
    SELECT MIN(Id) AS keep_id FROM Employee GROUP BY Name) t);
```

### Q36. UNION vs UNION ALL.
UNION removes duplicate rows. UNION ALL keeps them and is faster.

## Programming (২৭ ডিসেম্বর) ★★

### Q37. Structure vs union in C.
In a structure, every member has its own memory. In a union, all members share the same memory, so only one value is valid at a time.

### Q38. malloc vs calloc.
malloc allocates one block with garbage values. calloc allocates n blocks and sets them to zero. Both are released with free().

### Q39. What is a pointer? What is a dangling pointer?
A pointer stores a memory address. A dangling pointer points to memory that has already been freed.

### Q40. Reverse a string without a library function.

```c
#include <stdio.h>
int main() {
    char s[100];
    int n = 0, i;
    scanf("%99s", s);
    while (s[n] != '\0') n++;
    for (i = 0; i < n / 2; i++) {
        char t = s[i];
        s[i] = s[n - 1 - i];
        s[n - 1 - i] = t;
    }
    printf("%s", s);
    return 0;
}
```

### Q41. Check an Armstrong number (3 digits).

```c
#include <stdio.h>
int main() {
    int n, t, sum = 0;
    scanf("%d", &n);
    for (t = n; t > 0; t /= 10) {
        int d = t % 10;
        sum += d * d * d;
    }
    printf(sum == n ? "Armstrong" : "Not Armstrong");
    return 0;
}
```
153 = 1 + 125 + 27, so it is Armstrong.

### Q42. Second largest element of an array.

```c
#include <limits.h>
int secondLargest(int a[], int n) {
    int max = INT_MIN, second = INT_MIN;
    for (int i = 0; i < n; i++) {
        if (a[i] > max) { second = max; max = a[i]; }
        else if (a[i] > second && a[i] != max) second = a[i];
    }
    return second;
}
```

### Q43. Print a star triangle of n rows.

```c
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= i; j++) printf("*");
    printf("\n");
}
```

### Q44. Multiply two 3×3 matrices.

```c
for (int i = 0; i < 3; i++)
    for (int j = 0; j < 3; j++) {
        c[i][j] = 0;
        for (int k = 0; k < 3; k++)
            c[i][j] += a[i][k] * b[k][j];
    }
```

### Q45. Show inheritance and polymorphism in Java.

```java
abstract class Shape {
    abstract double area();
}
class Circle extends Shape {
    private double r;
    Circle(double r) { this.r = r; }
    double area() { return Math.PI * r * r; }
}
class Rectangle extends Shape {
    private double w, h;
    Rectangle(double w, double h) { this.w = w; this.h = h; }
    double area() { return w * h; }
}
public class Main {
    public static void main(String[] args) {
        Shape s = new Rectangle(4, 5);
        System.out.println(s.area()); // 20.0
    }
}
```

### Q46. What is exception handling?
Handling run-time errors so that the program does not crash. `try` holds risky code, `catch` handles the error, `finally` runs in both cases, `throw` raises an exception.

### Q47. What is a constructor?
A special method with the class name and no return type. It runs when an object is created and sets initial values.

### Q48. SOLID principles.
Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion.

### Q49. Find the output.

| Code | Output |
|---|---|
| `int a[]={10,20,30}; int *p=a; printf("%d", *(p+1));` | 20 |
| `int a[]={10,20,30}; int *p=a; printf("%d", *p+1);` | 11 |
| `char s[]="hello"; printf("%d %d", (int)sizeof(s), (int)strlen(s));` | 6 5 |
| `void f(){static int c=0; c++; printf("%d",c);}` called 3 times | 123 |
| `int f(int n){return n==0?0:n%10+f(n/10);}` with f(1234) | 10 |
| `int x=5; if(x=0) printf("A"); else printf("B");` | B |

শেষটায় `=` মানে assign, তুলনা না। তাই মান 0, অর্থাৎ false।

## Data Structure ও Algorithm (২৮ ডিসেম্বর) ★★

### Q50. Search 23 in 2 5 8 12 16 23 38 56 72 91 with binary search.
- lo 0, hi 9, mid 4: 16 < 23, go right
- lo 5, hi 9, mid 7: 56 > 23, go left
- lo 5, hi 6, mid 5: 23 **found at index 5**, 3 comparisons

### Q51. Insert 15, 11, 27, 8, 12 into a hash table of size 7 (linear probing).
15 → 1. 11 → 4. 27 → 6. 8 → 1 is full, so 2. 12 → 5.

| 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| - | 15 | 8 | - | 11 | 12 | 27 |

Collision handling: linear probing, quadratic probing, double hashing, chaining.

### Q52. Build a max heap by inserting 10, 20, 15, 30, 40.
Final array: **40, 30, 15, 10, 20**

### Q53. What is an AVL tree?
A self-balancing BST in which the heights of the left and right subtrees of every node differ by at most 1. Rotations: LL, RR, LR, RL. Inserting 10, 20, 30 needs a left rotation, and 20 becomes the root.

### Q54. Solve the recurrence T(n) = 2T(n/2) + n.
Master theorem: a = 2, b = 2, n^(log₂2) = n, equal to f(n). So **T(n) = Θ(n log n)**, as in merge sort.

### Q55. Find shortest paths from A (Dijkstra). A-B 4, A-C 1, C-B 2, B-D 5, C-D 8.

| Visit | A | B | C | D |
|---|---|---|---|---|
| A | 0 | 4 | 1 | ∞ |
| C | 0 | 3 | 1 | 9 |
| B | 0 | 3 | 1 | 8 |

Shortest A to D = **8**, path A → C → B → D.

### Q56. Find the MST (Kruskal). AB 1, BC 2, AC 3, CD 4, BD 5.
Take AB (1), BC (2). Skip AC because it makes a cycle. Take CD (4). **Total = 7.**

### Q57. 0/1 vs fractional knapsack. Capacity 5, weights 1, 2, 3, values 6, 10, 12.
- 0/1 (DP): take items 2 and 3, value = **22**
- Fractional (greedy): 6 + 10 + 12 × 2/3 = **24**

### Q58. Huffman code for a5 b9 c12 d13 e16 f45.
Merge the two smallest each time: 5+9=14, 12+13=25, 14+16=30, 25+30=55, 45+55=100.
Code lengths: f 1, c 3, d 3, e 3, a 4, b 4. Total bits = **224**.

### Q59. Reverse a linked list.

```c
struct Node { int data; struct Node *next; };
struct Node *reverse(struct Node *head) {
    struct Node *prev = NULL;
    while (head != NULL) {
        struct Node *next = head->next;
        head->next = prev;
        prev = head;
        head = next;
    }
    return prev;
}
```

### Q60. Implement a stack with an array.

```c
#define MAX 100
int st[MAX], top = -1;
void push(int x) {
    if (top == MAX - 1) printf("Overflow");
    else st[++top] = x;
}
int pop() {
    if (top == -1) { printf("Underflow"); return -1; }
    return st[top--];
}
```

### Q61. Moves for Tower of Hanoi with n disks.
2ⁿ - 1. For n = 4 it is **15**.

## Networking (২৯ ডিসেম্বর) ★★

### Q62. What happens when you type a URL in a browser?
1. DNS finds the IP address.
2. TCP 3-way handshake.
3. TLS handshake for HTTPS.
4. The browser sends an HTTP request.
5. The server sends a response.
6. The browser renders the page.

### Q63. VLSM: divide 192.168.1.0/24 for 100, 50, and 20 hosts.
বড়টা আগে নিন।

| Need | Subnet | Usable range | Broadcast |
|---|---|---|---|
| 100 | 192.168.1.0/25 | .1 - .126 | .127 |
| 50 | 192.168.1.128/26 | .129 - .190 | .191 |
| 20 | 192.168.1.192/27 | .193 - .222 | .223 |

### Q64. CRC: data 1101, generator 1011.
Add 3 zeros: 1101000. Divide by 1011 with XOR. Remainder = **001**. Sent codeword = **1101001**.

### Q65. Hamming code (7,4) for data 1011, even parity.
Positions 3, 5, 6, 7 = 1, 0, 1, 1
- p1 = 3⊕5⊕7 = 0
- p2 = 3⊕6⊕7 = 1
- p4 = 5⊕6⊕7 = 0

Codeword = **0110011**

### Q66. Channel capacity.
- **Nyquist (no noise):** C = 2B log₂L. B = 3000 Hz, L = 4: **12,000 bps**
- **Shannon (noise):** C = B log₂(1 + SNR). B = 3000 Hz, SNR = 30 dB = 1000: about **29,900 bps**

### Q67. Find the total delay: 1000-byte packet, 1 Mbps, 2000 km, 2×10⁸ m/s.
- Transmission = 8000 / 10⁶ = 8 ms
- Propagation = 2×10⁶ / 2×10⁸ = 10 ms
- Total = **18 ms**

### Q68. Flow control vs congestion control.
Flow control protects the **receiver** (sliding window). Congestion control protects the **network** (slow start, congestion avoidance).

### Q69. Distance vector vs link state.
Distance vector shares its table with neighbours, uses Bellman-Ford, e.g. RIP. Link state knows the whole topology, uses Dijkstra, e.g. OSPF.

### Q70. CSMA/CD vs CSMA/CA.
CD detects collisions, used in old shared Ethernet. CA avoids collisions, used in Wi-Fi.

### Q71. Network topologies.
Bus, Star, Ring, Mesh, Tree, Hybrid. A full mesh of n devices needs n(n-1)/2 links. For 6 devices it is 15.

### Q72. MAC address vs IP address.
MAC: 48-bit, physical, set by the manufacturer, works in the local network. IP: logical, changes with the network, used for routing.

### Q73. What is a VLAN?
A logical division of a switch into separate broadcast domains. It improves security and reduces broadcast traffic.

## Operating System (৩০ ডিসেম্বর) ★★

### Q74. SRTF scheduling.

| Process | Arrival | Burst | Waiting |
|---|---|---|---|
| P1 | 0 | 8 | 9 |
| P2 | 1 | 4 | 0 |
| P3 | 2 | 9 | 15 |
| P4 | 3 | 5 | 2 |

Gantt: P1 0-1, P2 1-5, P4 5-10, P1 10-17, P3 17-26. Average waiting = 26/4 = **6.5**

### Q75. Banker's algorithm: is the state safe? Total = 12, available = 3.

| Process | Max | Allocated | Need |
|---|---|---|---|
| P0 | 10 | 5 | 5 |
| P1 | 4 | 2 | 2 |
| P2 | 9 | 2 | 7 |

P1 runs (2 ≤ 3), available 5. P0 runs (5 ≤ 5), available 10. P2 runs (7 ≤ 10). **Safe sequence: P1, P0, P2.**

### Q76. Page size 1 KB, logical address 2500, page 2 is in frame 5. Find the physical address.
Page = 2500 / 1024 = 2, offset = 2500 - 2048 = 452
Physical = 5 × 1024 + 452 = **5572**

### Q77. Effective access time: TLB 10 ns, memory 100 ns, hit ratio 90%.
0.9 × (10 + 100) + 0.1 × (10 + 200) = 99 + 21 = **120 ns**

### Q78. Disk scheduling: head 53, queue 98 183 37 122 14 124 65 67.
- FCFS: **640** cylinders
- SSTF: 65, 67, 37, 14, 98, 122, 124, 183 = **236** cylinders

### Q79. Process states.
New → Ready → Running → Terminated. Running → Waiting on I/O, Waiting → Ready when I/O ends, Running → Ready on preemption.

### Q80. What is a context switch?
Saving the state of one process and loading that of another. It is overhead, because no useful work is done during it.

### Q81. What is a race condition?
The result depends on the order in which processes access shared data. It is prevented by letting only one process into the critical section at a time.

### Q82. What is Belady's anomaly?
In FIFO page replacement, more frames can sometimes cause more page faults. LRU does not have this problem.

### Q83. Internal vs external fragmentation.
Internal: wasted space inside an allocated block. External: free memory is enough in total but scattered in small pieces.

## Software Engineering (৩০ ডিসেম্বর) ★★

### Q84. Explain Scrum.
An Agile framework with sprints of up to one month. Roles: Product Owner, Scrum Master, Developers. Events: Sprint Planning, Daily Scrum, Sprint Review, Retrospective. Artifacts: Product Backlog, Sprint Backlog, Increment.

### Q85. Cyclomatic complexity of a graph with 9 edges and 7 nodes.
V(G) = E - N + 2 = 9 - 7 + 2 = **4**. At least 4 independent paths need testing.

### Q86. PERT estimate: optimistic 2, likely 5, pessimistic 14 days.
(O + 4M + P) / 6 = (2 + 20 + 14) / 6 = **6 days**

### Q87. Boundary values for an age field that accepts 18 to 60.
Test 17, 18, 19, 59, 60, 61.

### Q88. Monolith vs microservices.
Monolith: one deployable unit, simple at first, hard to scale in parts. Microservices: small independent services, scale separately, more complex to operate.

### Q89. What are design patterns? Give examples.
Reusable solutions to common design problems. Singleton (one instance), Factory (creates objects), Observer (notifies on change), Repository (hides data access).

### Q90. Name UML diagrams.
Structural: class, object, component, deployment. Behavioural: use case, activity, sequence, state.

### Q91. What is CI/CD?
Continuous Integration builds and tests code on every change. Continuous Delivery keeps it ready to release. Continuous Deployment releases it automatically.

### Q92. What is an SRS?
Software Requirements Specification: a document of functional and non-functional requirements, agreed by the client and the developers.

### Q93. Prototype model vs Spiral model.
Prototype: build an early version to clarify requirements. Spiral: repeated cycles focused on risk, suits large and risky projects.

## Computer Architecture ও Digital Logic (৩১ ডিসেম্বর) ★

### Q94. RISC vs CISC.
RISC: simple, fixed-length instructions, many registers (ARM). CISC: complex, variable-length instructions, fewer registers (x86).

### Q95. Pipeline: 5 stages, 100 instructions, 1 cycle per stage. Find the speedup.
Without: 5 × 100 = 500 cycles. With: 5 + 100 - 1 = 104 cycles. Speedup = **4.81**
Hazards: structural, data, control.

### Q96. Average memory access time: hit time 2 ns, miss rate 5%, penalty 100 ns.
2 + 0.05 × 100 = **7 ns**

### Q97. Full adder.
Sum = A ⊕ B ⊕ Cin, Cout = AB + Cin(A ⊕ B). Two half adders and one OR gate make a full adder.

### Q98. Latch vs flip-flop.
A latch is level-triggered. A flip-flop is edge-triggered. Types: SR, JK, D, T.

### Q99. Convert binary 1011 to Gray code.
Keep the first bit, then XOR neighbours: 1, 1⊕0, 0⊕1, 1⊕1 = **1110**

### Q100. Write -6.5 in IEEE 754 single precision.
6.5 = 110.1 = 1.101 × 2². Sign = 1, exponent = 127 + 2 = 129 = 10000001, mantissa = 101000...
**1 10000001 10100000000000000000000** = C0D00000 (hex)

### Q101. 8086: find the physical address of 1234:0022 (hex).
1234 × 10 + 0022 = 12340 + 0022 = **12362H**. The 8086 has a 20-bit address bus, so it addresses 1 MB.

### Q102. Phases of a compiler.
Lexical analysis → Syntax analysis → Semantic analysis → Intermediate code → Optimization → Code generation. The symbol table and error handler work with all phases.

---

# অংশ ১২: গণিত ★

| প্রশ্ন | সমাধান |
|---|---|
| A ১০ দিনে, B ১৫ দিনে করে। একসঙ্গে? | 1/10 + 1/15 = 1/6, তাই **৬ দিন** |
| ১৫০ মি. ট্রেন, ৫৪ কিমি/ঘণ্টা। খুঁটি পার হতে? | 54 × 5/18 = 15 মি/সে, তাই **১০ সেকেন্ড** |
| ৬০০ টাকায় বেচে ২০% লাভ। ক্রয়মূল্য? | 600/1.2 = **৫০০** |
| ১০০০০ টাকা, ১০%, ২ বছর। সরল ও চক্রবৃদ্ধি সুদ? | **২০০০** ও **২১০০** |
| দাম ২৫% বাড়ল। খরচ একই রাখতে ব্যবহার কত কমবে? | 25/125 = **২০%** |
| x + 1/x = 3 হলে x² + 1/x² ও x³ + 1/x³? | 9 - 2 = **৭**, 27 - 9 = **১৮** |

**সূত্র**
- (a+b)² = a² + 2ab + b², a² - b² = (a+b)(a-b)
- a³ + b³ = (a+b)(a² - ab + b²)
- 1 থেকে n যোগফল = n(n+1)/2
- nPr = n!/(n-r)!, nCr = n!/(r!(n-r)!)
- ল.সা.গু × গ.সা.গু = দুই সংখ্যার গুণফল

---

# অংশ ১৩: বাংলা ★

**সন্ধি:** বিদ্যা + আলয় = বিদ্যালয়, পরি + ঈক্ষা = পরীক্ষা, উৎ + লাস = উল্লাস, নিঃ + চয় = নিশ্চয়, মনঃ + যোগ = মনোযোগ, গৈ + অক = গায়ক

**সমাস:** মা-বাবা (দ্বন্দ্ব), রাজপুত্র (ষষ্ঠী তৎপুরুষ), সিংহাসন (মধ্যপদলোপী কর্মধারয়), ত্রিফলা (দ্বিগু), নীলকণ্ঠ (বহুব্রীহি), আমরণ (অব্যয়ীভাব)

**এক কথায় প্রকাশ:** অনেকের মধ্যে একজন = অন্যতম, যা বলা হয়নি = অনুক্ত, জানার ইচ্ছা = জিজ্ঞাসা, জয়ের ইচ্ছা = জিগীষা, যার শত্রু জন্মায়নি = অজাতশত্রু, যা দমন করা যায় না = অদম্য

**বাগধারা:** অকাল কুষ্মাণ্ড = অপদার্থ, ডুমুরের ফুল = দুর্লভ বস্তু, গোঁফ খেজুরে = খুব অলস, তাসের ঘর = ক্ষণস্থায়ী

**শুদ্ধ বানান:** মুমূর্ষু, শুশ্রূষা, পিপীলিকা, দারিদ্র্য, উপর্যুক্ত, সমীচীন, মনীষী, নিরীহ

**রচনা/অনুচ্ছেদের কাঠামো (৮-১০ লাইন):** সংজ্ঞা ১ লাইন, গুরুত্ব ২, ব্যবহার বা উদাহরণ ৩, সমস্যা ও সমাধান ২, উপসংহার ১।
**অনুশীলনের বিষয়:** কৃত্রিম বুদ্ধিমত্তা, সাইবার নিরাপত্তা, চতুর্থ শিল্পবিপ্লব, হাই-টেক পার্ক ও কর্মসংস্থান

---

# অংশ ১৪: English ★

**Prepositions:** good at, interested in, depend on, consist of, prefer X to Y, different from, capable of, comply with, responsible for, accused of

**Common corrections**

| Wrong | Right |
|---|---|
| He is senior than me. | He is senior **to** me. |
| One of the boy is absent. | One of the **boys** is absent. |
| Each of them have a pen. | Each of them **has** a pen. |
| I have seen him yesterday. | I **saw** him yesterday. |
| The informations are correct. | The **information is** correct. |
| He discussed about the matter. | He **discussed** the matter. |
| If I was you, I would go. | If I **were** you, I would go. |

**Conditionals**
- If it rains, I **will stay**.
- If I had money, I **would buy** it.
- If I had studied, I **would have passed**.

**Translation**
- তিনি আসার আগেই ট্রেন ছেড়ে দিয়েছিল। = The train had left before he came.
- সকাল থেকে বৃষ্টি হচ্ছে। = It has been raining since morning.
- তথ্যপ্রযুক্তি দেশের অর্থনীতি বদলে দিচ্ছে। = Information technology is changing the country's economy.

**Model paragraph: Cyber Security**
> Cyber security is the practice of protecting computers, networks, and data from digital attacks. Its importance is growing as banking, health care, and government services move online. Common threats include phishing, ransomware, and data theft. One successful attack can cause financial loss and damage public trust. Strong passwords, two-factor authentication, regular updates, and data backup reduce the risk. Organizations should also train their employees, because human error causes many incidents. The government needs skilled professionals and effective laws to protect national systems. Cyber security is therefore a shared responsibility of citizens, companies, and the state.

এই কাঠামো ধরে AI, IoT আর Hi-Tech Park নিয়ে একটি করে লিখে অনুশীলন করুন।

---

# অংশ ১৫: সাধারণ জ্ঞান ★

**মুক্তিযুদ্ধ ও সংবিধান**
- মুজিবনগর সরকার গঠন ১০ এপ্রিল, শপথ ১৭ এপ্রিল ১৯৭১
- সেক্টর ১১টি, বীরশ্রেষ্ঠ ৭ জন
- সংবিধান গৃহীত ৪ নভেম্বর ১৯৭২, কার্যকর ১৬ ডিসেম্বর ১৯৭২, অনুচ্ছেদ ১৫৩টি
- জাতিসংঘের সদস্যপদ ১৭ সেপ্টেম্বর ১৯৭৪
- ২১ ফেব্রুয়ারিকে আন্তর্জাতিক মাতৃভাষা দিবস ঘোষণা: UNESCO, ১৭ নভেম্বর ১৯৯৯

**BHTPA**
- Bangladesh Hi-Tech Park Authority Act, 2010-এর অধীনে গঠিত
- ICT Division-এর অধীন, কার্যালয় ICT Tower, আগারগাঁও
- কাজ: হাই-টেক পার্ক ও software technology park তৈরি ও পরিচালনা, বিনিয়োগ আনা, কর্মসংস্থান ও দক্ষতা উন্নয়ন
- উদাহরণ: কালিয়াকৈর (গাজীপুর), যশোর

**পরীক্ষার আগে নিজে মিলিয়ে নিন (বদলাতে পারে)**
- [ ] BHTPA-র বর্তমান পার্কের সংখ্যা ও সরকারি নাম: bhtpa.gov.bd
- [ ] ICT-এর দায়িত্বে কে, BHTPA-র ব্যবস্থাপনা পরিচালক কে
- [ ] বর্তমান সাইবার আইনের নাম ও সাল
- [ ] ২০২৬-এর বাজেট, GDP, মাথাপিছু আয়
- [ ] গত ৩ মাসের দেশি ও আন্তর্জাতিক খবর

---

# অংশ ১৬: ৯ দিনের রুটিন (টেকনিক্যাল আগে)

প্রতিদিন মূল পড়ার পরে অংশ ১১-ক থেকে সেই দিনের প্রশ্নগুলো করুন।

| তারিখ | মূল পড়া | হাতে লিখে অনুশীলন |
|---|---|---|
| ২৪ ডিসেম্বর | অংশ ১, ২ | RSA, পার্থক্যের টেবিল |
| ২৫ | অংশ ৩ | A*, confusion matrix |
| ২৬ | অংশ ৪, ৫ | ৭টি SQL, normalization |
| ২৭ | অংশ ৬ | সব C program, output |
| ২৮ | অংশ ৭ | Tree traversal, postfix, sorting |
| ২৯ | অংশ ৮ | Subnetting ১০টি |
| ৩০ | অংশ ৯, ১০ | Scheduling, page replacement |
| ৩১ | অংশ ১১, দুর্বল টপিক | অংশ ১২-১৫ একবার চোখ বুলানো |
| ১ জানুয়ারি | নিচের mock (২ ঘণ্টা), তারপর অংশ ১-৪ revision | তাড়াতাড়ি ঘুম |

---

# অংশ ১৭: Mock test (২ ঘণ্টা, না দেখে লিখুন)

1. Write five names of malware or cyber attacks.
2. Differentiate hashing and encryption.
3. How does a digital signature work?
4. What is SQL injection? How can it be prevented?
5. Differentiate supervised and unsupervised learning with examples.
6. TP = 50, FP = 10, FN = 5, TN = 35. Find accuracy, precision, and recall.
7. Write in FOL: "Every student likes some course."
8. Differentiate IaaS, PaaS, and SaaS.
9. Why is blockchain data hard to change?
10. Write SQL for the second highest salary.
11. Explain ACID with an example.
12. Write a C program to check a prime number.
13. For 192.168.5.100/27, find the network address, broadcast address, and usable hosts.
14. Bursts are 6, 2, 4, all arriving at 0. Find the average waiting time for FCFS and SJF.
15. Differentiate TCP and UDP.
16. Write a paragraph on Artificial Intelligence in Bangladesh.
17. হাই-টেক পার্ক নিয়ে ৮ লাইনের একটি অনুচ্ছেদ লিখুন।

**অঙ্কের উত্তর**
- 6: accuracy 85/100 = 0.85, precision 50/60 = 0.83, recall 50/55 = 0.91
- 7: ∀x (Student(x) → ∃y (Course(y) ∧ Likes(x, y)))
- 13: network 192.168.5.96, broadcast 192.168.5.127, usable 30
- 14: FCFS (0 + 6 + 8)/3 = 4.67, SJF (0 + 2 + 6)/3 = 2.67

---

# পরীক্ষার দিনের checklist

- [ ] Admit card-এর **রঙিন** print
- [ ] **মূল** NID, passport বা driving licence
- [ ] কালো ballpoint কলম, ২-৩টি
- [ ] Non-programmable scientific calculator
- [ ] ৯:৩০-এর মধ্যে সিটে। ১০টার পর ঢোকা যাবে না
- [ ] মোবাইল, smart/digital watch, earphone, ব্যাগ নেবেন না
- [ ] আবেদনের মতো একই স্বাক্ষর
