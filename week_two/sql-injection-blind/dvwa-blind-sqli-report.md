# Blind SQL Injection – Penetration Test Report

**Target:** Damn Vulnerable Web Application (DVWA) v1.10 *Development* – SQL Injection (Blind) module
**Endpoint:** `http://127.0.0.1:8080/vulnerabilities/sqli_blind/`
**Scope:** Security levels `Low`, `Medium`, `High`
**Tester:** `zer0-sCripTF` (Team Lead; SQL Injection / Blind SQL Injection owner)
**Evidence capture window:** 2026-12-07 to 2026-12-08
**Report version:** 1.0
**Classification:** Authorized local lab assessment

> This report documents tests that were **already performed manually** by the tester. No new exploitation was carried out to produce this document; it consolidates the existing captured requests, screenshots, and results.

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Scope and Lab Environment](#2-scope-and-lab-environment)
3. [Testing Methodology](#3-testing-methodology)
4. [Security Level Results](#4-security-level-results)
5. [Baseline Requests](#5-baseline-requests)
6. [Modified Requests](#6-modified-requests)
7. [Actual Observed Responses](#7-actual-observed-responses)
8. [Root Cause Analysis](#8-root-cause-analysis)
9. [Impact](#9-impact)
10. [CVSS v3.1 Score](#10-cvss-v31-score)
11. [Remediation](#11-remediation)
12. [Evidence References](#12-evidence-references)
13. [Consolidated Test Matrix](#13-consolidated-test-matrix)

---

## 1. Executive Summary

### 1.1 Overview

A Blind SQL Injection assessment was performed against the **SQL Injection (Blind)** module of Damn Vulnerable Web Application (DVWA) v1.10 *Development*, running in a local Podman-hosted lab. The module accepts a user identifier at `/vulnerabilities/sqli_blind/` and returns only one of two messages:

- `User ID exists in the database.`
- `User ID is MISSING from the database.`

Because no query output is rendered, the module is a **Boolean oracle**: an attacker can ask true/false questions about the database and infer data from the response text.

All three requested security levels — **Low**, **Medium**, and **High** — were tested manually. Burp Suite was used to intercept and modify the Medium POST request and the High cookie-setting request.

The vulnerability is **confirmed at all three levels**. At Low, a negative control (`id=99`) and a false Boolean condition both return "MISSING", while a true condition returns "exists", establishing a reliable inference channel. The same Boolean behaviour was observed at Medium and High through different input vectors.

> **Classification:** The demonstrated behaviour is **Boolean-based (content-based) blind SQL injection**. The module's source contains randomized `sleep()` behaviour for false results, but **no timing measurement was captured**, so no time-based extraction is claimed in this report. Section 7.8 explains this distinction.

### 1.2 Scope

| Item | Detail |
|---|---|
| Application | DVWA v1.10 *Development* |
| Module | SQL Injection (Blind) (`/vulnerabilities/sqli_blind/`) |
| Levels tested | Low, Medium, High |
| Authentication | Authenticated session (`admin`, default synthetic lab account) |
| Test type | Manual black-box Boolean inference + source-assisted root-cause analysis |
| Environment | Authorized local Podman lab only (`127.0.0.1`) |
| In scope | The local DVWA instance and its Blind SQL Injection module only |

### 1.3 Overall Risk Rating

| Rating | Value |
|---|---|
| **Overall risk** | **Medium** |
| **CVSS v3.1** | **6.5 – Medium** |
| **Vector** | `CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N` |

**Rating rationale:** An authenticated remote user can infer arbitrary database content one Boolean question at a time. The channel is slower than a `UNION`-based injection, but the confidentiality impact is the same class: an attacker can reconstruct schema and data, including credential material, given enough requests. The score counts **confidentiality only** (`C:H`) because no data modification (`I:N`) or denial of service (`A:N`) was demonstrated. Section 10 justifies each metric.

> **Important:** The DVWA "security level" is a teaching control, not a security boundary. All three levels were confirmed to provide a Boolean oracle.

### 1.4 Key Takeaways

- **All three levels are vulnerable to Boolean-based blind SQL injection.**
- **Low** accepts `$_REQUEST['id']` in a quoted query. `id=99` returns "MISSING" (negative control), `1' AND '1'=2` returns "MISSING" (false condition), and `1' AND SUBSTRING(database(),1,1)='d` returns "exists" (true condition). The difference proves inference.
- **Medium** uses a POST request and a client-side dropdown, then `mysqli_real_escape_string()` on an unquoted numeric value. `1 AND ASCII(SUBSTRING(database(),1,1))=100` returns "exists".
- **High** stores the identifier in a cookie via `cookie-input.php` and concatenates it into a quoted query. `1' AND SUBSTRING(database(),1,1)='d` returns "exists".
- **Root cause:** the same architectural defect as standard SQL injection — user input concatenated into SQL. Blindness reduces the *bandwidth* of the leak, not its existence.
- **Remediation:** prepared statements with bound parameters. Hiding the "exists/MISSING" message is not a fix; it only changes the side channel.

### 1.5 Level Summary

| Level | Input mechanism | Constraint | Example true-condition payload | Observed result | Status |
|---|---|---|---|---|---|
| Low | `GET` / `$_REQUEST['id']` | None | `1' AND SUBSTRING(database(),1,1)='d` | "User ID exists" (false condition → "MISSING") | **Verified (tester)** |
| Medium | `POST` / client-side select | `mysqli_real_escape_string()` on an unquoted numeric value | `1 AND ASCII(SUBSTRING(database(),1,1))=100` | "User ID exists" (tester-reported; request captured) | **Partial** |
| High | Cookie / `$_COOKIE['id']` | None on the cookie value | `1' AND SUBSTRING(database(),1,1)='d` | "User ID exists" (request + result captured) | **Verified (tester)** |

> **Status vocabulary.** *Verified (tester)* means the behaviour is visible in the sanitized evidence and matches the tester's report. *Partial* means the modified request is captured but the result message is not fully visible in the committed evidence. Neither status yet satisfies the team's full *Confirmed* gate, which requires independent second-member review.

---

## 2. Scope and Lab Environment

### 2.1 Application and Network

| Property | Value |
|---|---|
| Application | Damn Vulnerable Web Application (DVWA) v1.10 *Development* |
| Base URL | `http://127.0.0.1:8080/` |
| Module | SQL Injection (Blind) |
| Endpoint | `/vulnerabilities/sqli_blind/` |
| Page function | *User ID* existence check |
| HTTP method | `GET` (Low); `POST` (Medium); cookie-backed `GET` (High) |
| Parameters | `id` (identifier), `Submit` (submit button) |
| Authentication | Required; synthetic lab account `admin` |

### 2.2 Deployment Reality vs. Planning Documents

The lab was deployed with **Podman**, bound to loopback at `http://127.0.0.1:8080`. This differs from older planning documents:

| Document | Stated | Actual lab |
|---|---|---|
| `AGENTS.md` | Docker Compose | Podman |
| `docs/SCOPE_AND_RULES_OF_ENGAGEMENT.md` | `http://127.0.0.1:4280` | `http://127.0.0.1:8080` |

This report records the **actual observed environment**. The planning documents were not modified as part of this deliverable.

### 2.3 Server-Side Sources Reviewed

```
/var/www/html/vulnerabilities/sqli_blind/source/low.php
/var/www/html/vulnerabilities/sqli_blind/source/medium.php
/var/www/html/vulnerabilities/sqli_blind/source/high.php
/var/www/html/vulnerabilities/sqli_blind/cookie-input.php
```

The High level reads the identifier from `$_COOKIE['id']`; `cookie-input.php` is the helper that sets that cookie.

### 2.4 Testing Boundaries

- Testing was performed **only** against the locally hosted, authorized DVWA lab.
- Only Boolean existence checks were used to demonstrate the finding. No bulk extraction, no automated dump, no data modification, and no outbound connections were performed.
- Cookies and session identifiers are redacted from every committed capture.

---

## 3. Testing Methodology

### 3.1 Approach

Blind SQL injection cannot be proven by reading a result set, so the assessment used a **controlled Boolean comparison**:

1. Establish a **baseline** that should be true (a valid identifier).
2. Establish a **negative control** that should be false (a non-existent identifier).
3. Submit a **false Boolean condition** and confirm it matches the negative control.
4. Submit a **true Boolean condition** and confirm it matches the baseline.
5. Repeat the logic at each level through that level's input vector.

A difference between the true and false responses — with the negative control ruling out coincidence — demonstrates a Boolean oracle.

### 3.2 Test Procedure

1. Authenticate to DVWA and establish a session.
2. Set the active security level (`low`, `medium`, `high`) and confirm it via the on-page banner.
3. Submit `id=1` and record the baseline message.
4. Submit `id=99` as a negative control and record the message.
5. Submit a false condition (`1' AND '1'=2`) and confirm it matches the negative control.
6. Submit a true condition (`1' AND SUBSTRING(database(),1,1)='d`) and confirm it matches the baseline.
7. At Medium, intercept the POST request and replace the dropdown value with the numeric Boolean payload.
8. At High, set the `id` cookie through `cookie-input.php` and load the module.
9. Capture sanitized evidence and map it to the test matrix.

### 3.3 Tools

| Tool | Purpose |
|---|---|
| Burp Suite (Proxy / Repeater) | Request interception and manipulation for Medium and High |
| Web browser | Manual interaction and result capture |
| DVWA v1.10 *Development* | Target application |
| Source review | Explanation of query construction and the randomized sleep behaviour |

### 3.4 Evidence Handling

- Only **sanitized** screenshots are committed. Session cookies are redacted.
- Raw Burp project files and unredacted captures are **not** committed, in line with `evidence/README.md`.
- Where a capture shows only the request and not the result message, the limitation is recorded explicitly in Section 12.

### 3.5 Result Status Definitions

| Status | Meaning in this report |
|---|---|
| **Verified (tester)** | Behaviour reproduced by the tester and visible in sanitized evidence |
| **Reported** | Tester-reported result that is not fully visible in the committed evidence |
| **Partial** | Evidence shows part of the interaction (e.g. request or headers) but not the complete result |

---

## 4. Security Level Results

| Level | Query construction (observed) | Constraint applied | Why it fails | Confirmed behaviour |
|---|---|---|---|---|
| **Low** | Quoted string built from `$_REQUEST['id']` | None | Direct concatenation into SQL | True/false conditions change the existence message |
| **Medium** | Numeric value built from `$_POST['id']` | `mysqli_real_escape_string()` | Escaping does not validate a numeric context | Numeric Boolean payload returns "exists" |
| **High** | Quoted string built from `$_COOKIE['id']` | None on the cookie value | Cookie input is trusted and concatenated | Boolean payload returns "exists" |

**Common defect:** in every level, the identifier is treated as SQL syntax. The module hides the query output, but the *truth value* of the injected condition still controls the response message.

### 4.1 Boolean Inference Logic

| Condition submitted | Expected truth value | Observed message |
|---|---|---|
| `id=1` (baseline) | True | `User ID exists in the database.` |
| `id=99` (negative control) | False | `User ID is MISSING from the database.` |
| `1' AND '1'=2` | False | `User ID is MISSING from the database.` |
| `1' AND SUBSTRING(database(),1,1)='d` | True (first character is `d`) | `User ID exists in the database.` |

The false condition matches the negative control, and the true condition matches the baseline. That consistency is what converts two messages into a one-bit-per-request data channel. By iterating the position and comparison, an attacker can recover strings character by character.

> The inferred first character `d` is consistent with the default DVWA schema name (`dvwa`). This is an observation from the Boolean test, not a separate finding, and no further extraction was performed.

---

## 5. Baseline Requests

The following requests are **representative reconstructions** of the captured sessions. Cookie values are redacted; incidental headers and ordering may differ from the original capture.

### 5.1 Low – Baseline

```http
GET /vulnerabilities/sqli_blind/?id=1&Submit=Submit HTTP/1.1
Host: 127.0.0.1:8080
Cookie: PHPSESSID=<REDACTED>; security=low
```

Expected normal behaviour: `User ID exists in the database.`

### 5.2 Medium – Baseline

```http
POST /vulnerabilities/sqli_blind/ HTTP/1.1
Host: 127.0.0.1:8080
Content-Type: application/x-www-form-urlencoded
Cookie: PHPSESSID=<REDACTED>; security=medium

id=1&Submit=Submit
```

Expected normal behaviour: `User ID exists in the database.` The form presents a client-side dropdown containing values 1–5.

### 5.3 High – Baseline

The High level reads the identifier from the `id` cookie. The baseline was set through the helper page:

```http
POST /vulnerabilities/sqli_blind/cookie-input.php HTTP/1.1
Host: 127.0.0.1:8080
Content-Type: application/x-www-form-urlencoded
Cookie: PHPSESSID=<REDACTED>; security=high

id=3&Submit=Submit
```

Followed by:

```http
GET /vulnerabilities/sqli_blind/ HTTP/1.1
Host: 127.0.0.1:8080
Cookie: PHPSESSID=<REDACTED>; id=3; security=high
```

Expected normal behaviour: `User ID exists in the database.`

---

## 6. Modified Requests

### 6.1 Low – False Condition

```http
GET /vulnerabilities/sqli_blind/?id=1%27%20AND%20%271%27%3D2&Submit=Submit HTTP/1.1
Host: 127.0.0.1:8080
Cookie: PHPSESSID=<REDACTED>; security=low
```

Payload: `1' AND '1'=2`

### 6.2 Low – Negative Control

```http
GET /vulnerabilities/sqli_blind/?id=99&Submit=Submit HTTP/1.1
Host: 127.0.0.1:8080
Cookie: PHPSESSID=<REDACTED>; security=low
```

Payload: `99` (non-existent identifier)

### 6.3 Low – True Boolean Condition

```http
GET /vulnerabilities/sqli_blind/?id=1%27%20AND%20SUBSTRING(database()%2C1%2C1)%3D%27d&Submit=Submit HTTP/1.1
Host: 127.0.0.1:8080
Cookie: PHPSESSID=<REDACTED>; security=low
```

Payload: `1' AND SUBSTRING(database(),1,1)='d`

### 6.4 Medium – Numeric Boolean Condition

```http
POST /vulnerabilities/sqli_blind/ HTTP/1.1
Host: 127.0.0.1:8080
Content-Type: application/x-www-form-urlencoded
Cookie: PHPSESSID=<REDACTED>; security=medium

id=1 AND ASCII(SUBSTRING(database(),1,1))=100&Submit=Submit
```

Payload: `1 AND ASCII(SUBSTRING(database(),1,1))=100`

The client-side dropdown was bypassed by intercepting the POST request in Burp Suite. `ASCII('d')` is `100`, so this is a true condition.

### 6.5 High – Cookie Boolean Condition

```http
POST /vulnerabilities/sqli_blind/cookie-input.php HTTP/1.1
Host: 127.0.0.1:8080
Content-Type: application/x-www-form-urlencoded
Cookie: PHPSESSID=<REDACTED>; id=1' AND SUBSTRING(database(),1,1)='d; security=high

id=3&Submit=Submit
```

Followed by:

```http
GET /vulnerabilities/sqli_blind/ HTTP/1.1
Host: 127.0.0.1:8080
Cookie: PHPSESSID=<REDACTED>; id=1' AND SUBSTRING(database(),1,1)='d; security=high
```

Payload: `1' AND SUBSTRING(database(),1,1)='d`

The `cookie-input.php` helper is the intended way to set the `id` cookie; the payload is carried in that cookie on the subsequent module request.

---

## 7. Actual Observed Responses

### 7.1 Low – Baseline

```
User ID exists in the database.
```

Evidence: `SCR-001-sqli-blind-low-baseline.png`.

### 7.2 Low – Negative Control

Request `id=99`:

```
User ID is MISSING from the database.
```

This establishes that a false condition produces the "MISSING" message.

Evidence: `SCR-007-sqli-blind-low-negative-control.png`.

### 7.3 Low – False Condition

Request `1' AND '1'=2`:

```
User ID is MISSING from the database.
```

This matches the negative control, confirming that the injected condition is being evaluated.

Evidence: `SCR-008-sqli-blind-low-false-condition.png`.

### 7.4 Low – True Condition

Request `1' AND SUBSTRING(database(),1,1)='d`:

```
User ID exists in the database.
```

This matches the baseline, confirming a true condition. The contrast between 7.3 and 7.4 is the Boolean oracle.

Evidence: `SCR-002-sqli-blind-low-exploit.png`.

### 7.5 Medium – Baseline

The Medium-level form returned the baseline message for user ID `1`:

```
User ID exists in the database.
```

Evidence: `SCR-003-sqli-blind-medium-baseline.png`.

### 7.6 Medium – Numeric Boolean Condition

The intercepted POST request carried:

```
id=1 AND ASCII(SUBSTRING(database(),1,1))=100&Submit=Submit
```

The tester reported that the module returned `User ID exists in the database.` The committed capture (`SCR-004`) shows the manipulated Blind Medium POST request; the **rendered response pane was not separately captured**. The result is therefore tester-reported, not independently visible in the committed evidence.

**Status: Partial** — request verified; rendered response not captured.

### 7.7 High – Baseline and Boolean Condition

The High-level input is the `id` cookie. `SCR-005` captures the High cookie-input structure, but the outgoing request still carries an existing `id` cookie payload, so it does **not** represent a clean `id=1` baseline. The tester reported that a valid identifier returns `User ID exists in the database.`

The Boolean payload request is captured in `SCR-006`:

```
Cookie: id=1' AND SUBSTRING(database(),1,1)='d; PHPSESSID=<REDACTED>; security=high
```

The response was `HTTP/1.1 200 OK` and set `id=3`. The result message itself is shown in `SCR-009`, where the module displays:

```
User ID exists in the database.
```

with the cookie-input popup containing the payload `1' AND SUBSTRING(database(),1,1)='d`.

**Status: Verified (tester)** — request (`SCR-006`) and result (`SCR-009`) are both captured, in separate screenshots.

### 7.8 Boolean vs. Time-Based Classification

The DVWA Blind SQL Injection source includes a randomized `sleep()` for false results. That code path exists, but this assessment **did not capture or measure response timing**, so it does **not** claim a time-based extraction.

The demonstrated and evidenced behaviour is:

| Channel | Evidenced? | Basis |
|---|---|---|
| Boolean / content-based | **Yes** | True vs. false conditions produce different messages |
| Time-based | **No** | No timing measurement captured; not claimed |

This distinction matters: the presence of `sleep()` in source is not proof of a reliable timing channel, and claiming one without measurements would overstate the finding.

---

## 8. Root Cause Analysis

### 8.1 Direct Concatenation of Data into SQL

As with standard SQL injection, the identifier is interpolated into a SQL string and executed. The module then reduces the result to an existence message. The defect is unchanged: user input becomes SQL syntax. Blindness affects how much data is returned per request, not whether the injection exists.

### 8.2 Low Level

`$_REQUEST['id']` is placed directly inside a quoted SQL string with no validation, casting, or escaping. A single quote lets the attacker append a Boolean expression. The application evaluates the whole `WHERE` clause and reports only whether a row matched, which is exactly the oracle needed for inference.

### 8.3 Medium Level

The Medium level uses a POST request and a client-side dropdown, then applies `mysqli_real_escape_string()`. Because the identifier is used as an **unquoted numeric** value, escaping does not prevent injection. The client-side dropdown is bypassed by intercepting the POST body, and the numeric Boolean payload is evaluated by the database.

### 8.4 High Level

The High level stores the identifier in the `id` cookie through `cookie-input.php` and concatenates `$_COOKIE['id']` into a quoted query. Cookie values are attacker-controlled, so the "server-side storage" does not make them trusted. The Boolean payload is evaluated and the existence message leaks the truth value.

### 8.5 Contributing Factors

| Factor | Effect |
|---|---|
| No parameterized queries at any level | The defect persists across all security levels |
| Two-state response message | Provides a clean one-bit oracle |
| `mysqli_real_escape_string()` used as validation (Medium) | Escaping does not constrain a numeric context |
| Cookie input trusted (High) | Attacker controls the value without server-side validation |
| Randomized `sleep()` on false results | Adds noise; does not remove the Boolean channel |
| Over-privileged database account | The oracle can be pointed at any readable table |

### 8.6 Why Hiding the Message Is Not a Fix

Removing the "exists/MISSING" text might reduce the obvious channel, but the query is still injectable. Attackers can often recover the same information through timing, error differences, response length, or status codes. The durable fix is to stop treating input as SQL syntax.

---

## 9. Impact

### 9.1 Confidentiality (High)

A Boolean oracle allows an attacker to ask arbitrary yes/no questions about the database. With enough requests, this supports:

- Schema enumeration (table and column names).
- Recovery of row data, including usernames and password hashes.
- Confirmation of specific values (e.g. whether a guessed hash or token is correct).

The channel is slower than a `UNION`-based injection, but the **confidentiality impact is the same class**. The demonstrated oracle is sufficient to reconstruct data; the limiting factor is request volume, not possibility.

### 9.2 Integrity and Availability (Not Demonstrated)

The captured tests did **not** demonstrate data modification, authentication bypass, or denial of service. The CVSS score therefore records `I:N` and `A:N`. This reflects the evidence, not a claim of immunity.

### 9.3 Lab Context

The lab is loopback-only and contains synthetic DVWA data. The practical risk in this environment is contained. The rating reflects the vulnerability class and its demonstrated capability, which would carry materially higher business impact in a production deployment.

---

## 10. CVSS v3.1 Score

**Score: 6.5 (Medium)**
**Vector: `CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N`**

| Metric | Value | Justification |
|---|---|---|
| Attack Vector (AV) | **N** – Network | The module is reached over HTTP; no physical or local access is required. |
| Attack Complexity (AC) | **L** – Low | A simple Boolean payload reliably changes the response; no race condition or special configuration. |
| Privileges Required (PR) | **L** – Low | A valid authenticated session is required. In DVWA this is the synthetic `admin` account; in a real deployment it represents any low-privileged authenticated user. |
| User Interaction (UI) | **N** – None | The attacker sends the requests directly; no victim action is needed. |
| Scope (S) | **U** – Unchanged | The database access stays within the application's security authority. |
| Confidentiality (C) | **H** – High | Arbitrary database content can be inferred, including credential material, given enough requests. |
| Integrity (I) | **N** – None | No data modification was demonstrated in the captured tests. |
| Availability (A) | **N** – None | No denial-of-service or availability impact was demonstrated. |

### 10.1 Why This Is Conservative

The score counts only the impact the evidence supports. Blind injection is slower, but slowness is not a separate CVSS metric; it affects the attacker's effort, not the confidentiality outcome. The rating therefore matches the SQL Injection report (`6.5`), because the underlying defect and the demonstrated confidentiality impact are the same class.

If a follow-up demonstrated data modification or authentication bypass, the vector would move toward `C:H/I:H/A:N` or higher. That is a **future** assessment, not part of this report.

---

## 11. Remediation

### 11.1 Primary Fix — Parameterized Queries (Prepared Statements)

The durable fix is identical to standard SQL injection: bind the identifier as a parameter so it can never become SQL syntax.

**mysqli (integer identifier):**

```php
$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
if ($id === false || $id === null) {
    http_response_code(400);
    exit('Invalid user ID.');
}

$stmt = $db->prepare('SELECT user_id FROM users WHERE user_id = ?');
$stmt->bind_param('i', $id);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows > 0) {
    echo 'User ID exists in the database.';
} else {
    echo 'User ID is MISSING from the database.';
}

$stmt->close();
```

**PDO (named parameter):**

```php
$stmt = $pdo->prepare('SELECT 1 FROM users WHERE user_id = :id LIMIT 1');
$stmt->execute([':id' => $id]);
$exists = (bool) $stmt->fetchColumn();
```

For the High level, the cookie value must be validated and bound the same way:

```php
$id = filter_var($_COOKIE['id'] ?? null, FILTER_VALIDATE_INT);
if ($id === false || $id === null) {
    http_response_code(400);
    exit('Invalid user ID.');
}
// bind $id with a prepared statement
```

Parameterization removes the Boolean channel because the injected condition is treated as a literal value, not as SQL.

### 11.2 Input Validation (Defence in Depth)

- Treat the identifier as an integer: `FILTER_VALIDATE_INT` or `ctype_digit()`.
- Reject unexpected types and out-of-range values before the query.
- Do not rely on the client-side dropdown as a security control.
- For cookie-based input, validate on **write** and again on **read**.

### 11.3 Output and Error Handling

- Return a generic validation message for malformed identifiers.
- Do not vary the response in a way that reveals query truth values beyond the intended business logic.
- Log detailed errors server-side; never expose SQL errors to the client.
- Do not rely on message suppression alone as a fix (see 8.6).

### 11.4 Least-Privilege Database Access

- Use a dedicated application account with only the required privileges (typically `SELECT` on specific tables).
- Do not grant `FILE`, `PROCESS`, `SUPER`, or broad schema privileges.
- Restrict the account to the application schema.
- Use separate accounts for read-only and read-write functions where possible.

### 11.5 Additional Hardening

- Add rate limiting and alerting on repeated existence-check patterns, which are characteristic of blind inference.
- Replace unsalted MD5 password storage with `password_hash()` (`PASSWORD_ARGON2ID` or `PASSWORD_BCRYPT`).
- Harden cookies (`HttpOnly`, `Secure`, `SameSite`) and rotate sessions on login.
- Add SAST rules that flag string-concatenated SQL and untrusted cookie input.

### 11.6 Verification After Remediation

1. Re-run every payload in Section 13 against the patched build.
2. Confirm that the true and false conditions now produce the **same** response (no oracle).
3. Confirm that malformed identifiers return a generic validation message.
4. Confirm the cookie value is validated on write and read.
5. Record the retest with new evidence IDs and the team's result vocabulary.

### 11.7 Level Comparison

| Level | Root cause | Required fix |
|---|---|---|
| Low | `$_REQUEST['id']` concatenated into a quoted query | Prepared statement + integer validation |
| Medium | Unquoted numeric value; escaping mistaken for validation | Prepared statement + integer validation; ignore the dropdown as a control |
| High | `$_COOKIE['id']` concatenated into a quoted query | Prepared statement + validate the cookie on write and read |

---

## 12. Evidence References

All committed evidence is sanitized. Raw captures and Burp project files remain outside the repository.

### 12.1 Blind SQL Injection Evidence Index

| Evidence ID | File | Level | Type | Demonstrates | Sanitization |
|---|---|---|---|---|---|
| `SCR-001` | [SCR-001-sqli-blind-low-baseline.png](./SCR-001-sqli-blind-low-baseline.png) | Low | Browser screenshot | Baseline `id=1` → "exists" | None required |
| `SCR-002` | [SCR-002-sqli-blind-low-exploit.png](./SCR-002-sqli-blind-low-exploit.png) | Low | Browser screenshot | True condition → "exists" | None required |
| `SCR-003` | [SCR-003-sqli-blind-medium-baseline.png](./SCR-003-sqli-blind-medium-baseline.png) | Medium | Browser screenshot | Baseline dropdown `1` → "exists" | None required |
| `SCR-004` | [SCR-004-sqli-blind-medium-exploit.png](./SCR-004-sqli-blind-medium-exploit.png) | Medium | Request capture (Burp) | POST numeric Boolean payload; result not shown | `PHPSESSID` redacted |
| `SCR-005` | [SCR-005-sqli-blind-high-baseline.png](./SCR-005-sqli-blind-high-baseline.png) | High | Request capture (Burp) | Cookie-setting request; prior `id` payload still present | `PHPSESSID` redacted |
| `SCR-006` | [SCR-006-sqli-blind-high-exploit.png](./SCR-006-sqli-blind-high-exploit.png) | High | Request + response headers (Burp) | Cookie payload; `200 OK`; result text not shown | `PHPSESSID` redacted |
| `SCR-007` | [SCR-007-sqli-blind-low-negative-control.png](./SCR-007-sqli-blind-low-negative-control.png) | Low | Browser screenshot | `id=99` → "MISSING" | None required |
| `SCR-008` | [SCR-008-sqli-blind-low-false-condition.png](./SCR-008-sqli-blind-low-false-condition.png) | Low | Browser screenshot | `1' AND '1'=2` → "MISSING" | None required |
| `SCR-009` | [SCR-009-sqli-blind-high-result.png](./SCR-009-sqli-blind-high-result.png) | High | Browser screenshot | Result "exists" + cookie-input payload popup | None required |

### 12.2 Evidence Limitations (Honest Coverage)

| Limitation | Detail |
|---|---|
| Medium result pane | `SCR-004` captures the manipulated Blind Medium POST request; the rendered response pane was not separately captured. The "exists" result is tester-reported; a result screenshot would close this gap. |
| High baseline | `SCR-005` reflects the High cookie-input structure with an existing payload in the `id` cookie, rather than a clean `id=1` baseline. |
| High exploit split across two captures | `SCR-006` shows the request and response headers; `SCR-009` shows the result page and payload popup. Together they evidence the behaviour. |
| No timing evidence | The module's randomized `sleep()` is not measured; no time-based extraction is claimed. |
| Reconstructed HTTP examples | Sections 5 and 6 requests are representative reconstructions; incidental headers and ordering may differ from the originals. |
| Independent review pending | Behaviour is tester-verified; a second member has not yet signed off. |

### 12.3 What Is Not Claimed

- No time-based extraction is claimed.
- No data modification, authentication bypass, or denial of service is claimed.
- No full database dump was performed; the Boolean test inferred one character to demonstrate the channel.
- No cookie or session value is reproduced in this report.

---

## 13. Consolidated Test Matrix

| Test ID | Level | Test | Baseline | Payload | Expected | Observed | Status | Evidence |
|---|---|---|---|---|---|---|---|---|
| `BLIND-L-01` | Low | Baseline existence | — | `id=1` | "exists" | "exists" | Verified (tester) | `SCR-001` |
| `BLIND-L-02` | Low | Negative control | `id=1` | `id=99` | "MISSING" | "MISSING" | Verified (tester) | `SCR-007` |
| `BLIND-L-03` | Low | False condition | `id=1` | `1' AND '1'=2` | "MISSING" | "MISSING" | Verified (tester) | `SCR-008` |
| `BLIND-L-04` | Low | True condition (inference) | `id=1` | `1' AND SUBSTRING(database(),1,1)='d` | "exists" | "exists" | Verified (tester) | `SCR-002` |
| `BLIND-M-01` | Medium | Baseline existence | — | `id=1` (POST) | "exists" | "exists" | Verified (tester) | `SCR-003` |
| `BLIND-M-02` | Medium | Numeric Boolean inference | `id=1` (POST) | `1 AND ASCII(SUBSTRING(database(),1,1))=100` | "exists" | "exists" (tester-reported) | Partial | `SCR-004` |
| `BLIND-H-01` | High | Cookie baseline | — | `id=3` (cookie) | "exists" | "exists" (tester-reported) | Partial | `SCR-005` |
| `BLIND-H-02` | High | Cookie Boolean inference | `id=3` (cookie) | `1' AND SUBSTRING(database(),1,1)='d` | "exists" | "exists" | Verified (tester) | `SCR-006`, `SCR-009` |

### 13.1 Coverage Summary

| Metric | Count |
|---|---|
| Security levels tested | 3 of 3 (Low, Medium, High) |
| Test cases executed | 8 |
| Test cases fully verified in evidence | 6 |
| Test cases partial (request only / baseline caveat) | 2 |
| Confirmed Boolean oracle levels | 3 of 3 |
| Time-based extraction claimed | 0 |
| Independent reviewer sign-off | Pending |

### 13.2 Reviewer Checklist

- [ ] Reproduce the Low true/false pair and confirm the message difference.
- [ ] Reproduce the Low negative control (`id=99`) and confirm "MISSING".
- [ ] Capture a Medium result screenshot to close the `SCR-004` gap.
- [ ] Reproduce the High cookie payload and confirm "exists".
- [ ] Confirm no cookie or session value is readable in any committed image.
- [ ] Agree the CVSS vector and the Boolean-only classification.
