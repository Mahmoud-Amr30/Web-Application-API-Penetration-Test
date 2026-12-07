# Brute Force — High Security

| Attribute | Detail |
|---|---|
| **Finding ID** | BF-HIGH-01 |
| **Severity** | **High** in production; **Low–Medium** in the isolated lab |
| **Affected endpoint** | `http://127.0.0.1:8080/vulnerabilities/brute/` |
| **Security level** | `High` |
| **Vulnerability class** | Authentication weakness — credential guessing / brute force |
| **Status** | Confirmed |
| **Test date** | 2026-12-07 |
| **Test type** | Authorized local lab assessment |
| **Tooling** | Burp Suite Proxy, Repeater, Intruder (Pitchfork) |
| **Outcome** | Valid credentials recovered for `admin` (`password`) |

## Summary

DVWA at Security Level `High` adds two anti-automation-looking controls to `/vulnerabilities/brute/`: a rotating anti-CSRF `user_token` and a randomized failure delay (`sleep(rand(0, 3))`). Neither control prevented a session-aware, sequential credential-guessing attack. Burp Intruder recovered the valid lab credential `admin` / `password` using a Pitchfork attack, a runtime password list, recursive token extraction, and a single-concurrency resource pool.

The core issue is that a CSRF token is not a rate-limiting control. The token is returned to the client, can be parsed from each response, and is accepted when replayed in the next request in the same session. The delay is applied per failed request and is not backed by shared state, so it raises the time cost of each attempt without limiting the total number of attempts. With one request in flight, the rotating token chain remains valid and the attack proceeds reliably.

## Severity

**Production severity: High.** Successful guessing of a valid account password leads to account takeover. In this case the account is `admin`, so the attacker gains the application's administrative functionality and any data or actions available to that role. The weakness is remotely exploitable, requires no special privilege beyond access to the login surface, and can be automated at low cost.

**Lab severity: Low to Medium.** The exercise ran against an isolated DVWA container on `127.0.0.1`, using a default lab credential and synthetic data. There was no external exposure, no real user population, and no production impact. The lab containment lowers the realized risk; it does not change the technical severity of the authentication weakness.

> The DVWA "High" label is a teaching setting, not a production security guarantee. The presence of a CSRF token and a delay should not be read as effective brute-force protection.

## Affected Endpoint

| Property | Value |
|---|---|
| URL | `http://127.0.0.1:8080/vulnerabilities/brute/` |
| Method | `GET` |
| Parameters | `username`, `password`, `Login`, `user_token` |
| Session | DVWA session cookie (`PHPSESSID`) |
| Success response | `200 OK` with `Welcome to the password protected area <user>` |
| Failure response | `200 OK` with `Username and/or password incorrect.` |

The lab module requires an authenticated DVWA session to reach the page. The credential check inside the module is the brute-force target; the production analogue is an internet-facing login endpoint.

The `High` implementation still submits credentials in the URL query string over HTTP. This is separate from the brute-force weakness but increases exposure through browser history, proxy logs, server logs, and `Referer` headers. Production authentication must use `POST` over HTTPS.

## Description

### What the High level implements

The relevant server-side controls are:

```php
checkToken( $_REQUEST['user_token'], $_SESSION['session_token'], 'index.php' );
...
sleep( rand( 0, 3 ) );
$html .= "<pre><br />Username and/or password incorrect.</pre>";
...
generateSessionToken();
```

- `checkToken()` rejects a request whose `user_token` does not match the token stored in the session.
- `generateSessionToken()` destroys the previous token and creates a new one whenever the page is rendered.
- `sleep(rand(0, 3))` delays failed responses by zero to three seconds.

### Why the controls did not stop the attack

| Control | Observed behavior | Why it failed |
|---|---|---|
| Rotating `user_token` | A new token is issued after each response. | The client can read the new token from the response and submit it with the next request. The token prevents cross-site forgery, not a scripted client that can parse responses. |
| Token validation failure | An invalid or stale token redirects to `index.php`. | The attack avoids stale tokens by sending one request at a time and extracting the token from the immediately preceding response. |
| `sleep(rand(0, 3))` | Adds 0–3 seconds to each failed login. | The delay is per request, not per account or source. It does not maintain a failure counter, cap total attempts, or lock the account. |
| `200 OK` for all outcomes | Success and failure share the same status code. | The outcome is still visible in the body. A `Grep - Match` rule on `incorrect.` identifies failures, and the successful response contains the welcome message. |
| Input sanitization | `stripslashes` and `mysqli_real_escape_string` are applied. | These reduce SQL-injection risk; they do not affect credential guessing. |

The attack used **Pitchfork** rather than a cross-product attack. Pitchfork advances the password list and the token payload in lockstep: request *N* carries the next password and the token from response *N-1*. The custom resource pool allowed only **one concurrent request**, which prevented two requests from consuming the same token or invalidating each other's token. This is a deliberately conservative configuration; it demonstrates that even a slow, sequential attack succeeds when no stateful rate limit or lockout exists.

The randomized delay changes the attack's pace, not its feasibility. Each failed attempt costs an average of about 1.5 seconds plus request time, but there is no shared counter that eventually blocks the account or source address. The password list contained the lab default `password`, so the attack completed within the list.

## Steps to Reproduce

1. Start the local DVWA instance and set **DVWA Security** to `High`.
2. Log in to DVWA and open `http://127.0.0.1:8080/vulnerabilities/brute/`.
3. Capture the login request through Burp Proxy and send it to **Intruder**.
4. Set the attack type to **Pitchfork**.
5. Mark `password` and `user_token` as payload positions; keep `username=admin` and `Login=Login` fixed.
6. Set payload set 1 to **Runtime file** `/usr/share/wordlists/metasploit/http_default_pass.txt`.
7. Set payload set 2 to **Recursive grep** using `name=['"]user_token['"]\s+value=['"]([^'"]+)['"]`, seeded with the current token from the captured page.
8. Add **Grep - Match** `incorrect.` to flag failed attempts.
9. Assign the attack to a resource pool with **1 concurrent request**.
10. Start the attack. The successful row is not flagged by `incorrect.` and contains `Welcome to the password protected area admin`.
11. Replay the successful request in Repeater with a fresh token to confirm the result.

Full configuration details are in [`../poc/brute_force_steps.md`](../poc/brute_force_steps.md).

## Evidence

| Evidence | Description |
|---|---|
| [`../evidence/high/login-request.png`](../evidence/high/login-request.png) | Captured login request with `PHPSESSID` and `user_token` redacted. |
| [`../evidence/high/response-comparison.png`](../evidence/high/response-comparison.png) | Failed response versus successful response, showing the `incorrect.` marker and welcome message. |
| [`../evidence/high/security-control.png`](../evidence/high/security-control.png) | DVWA `High` source or security configuration showing token validation and randomized delay. |
| [`../poc/request.txt`](../poc/request.txt) | Sanitized successful request. |
| [`../poc/response.txt`](../poc/response.txt) | Sanitized response excerpts for failure and success. |

The PNG files are reference placeholders to be populated with the corresponding screenshots. The request and response text files use `<REDACTED_SESSION_ID>` and `<REDACTED_USER_TOKEN>` in place of live values.

## Impact

- **Account takeover:** An attacker who guesses a valid password gains the account's privileges. Here that is the `admin` account.
- **Administrative access:** The attacker can use administrative functions, change application state, and access data available to that role.
- **Confidentiality and integrity loss:** Stolen or modified data may affect other users, depending on the application's role model.
- **Persistence and pivoting:** A compromised privileged account can be used to create additional accounts, alter settings, or move toward other systems that trust the application.
- **Credential reuse:** Users often reuse passwords. A recovered password may unlock other services, especially when MFA is absent.
- **Detection gap:** Per-request delays and generic `200 OK` responses can make the attack look like ordinary slow traffic unless authentication failures are centrally logged and correlated.

In the lab, the impact is contained by isolation and synthetic data. In production, the same weakness against a privileged account is a **High**-severity authentication compromise.

## Remediation

### 1. Stateful rate limiting

Enforce limits in a shared store such as Redis, keyed by account, source IP, and device or session where appropriate. Apply progressive backoff and return `429 Too Many Requests` after a threshold. Count failures across all application instances; a per-process or per-request delay is not sufficient. Allow legitimate users to recover without creating an easy denial-of-service primitive.

### 2. Account lockout and adaptive challenge

After a defined number of consecutive failures, temporarily lock the account or require an additional challenge. Use exponential lockout windows, notify the account owner, and provide a safe unlock path. Avoid permanent lockout and avoid revealing whether a username exists. Add CAPTCHA or proof-of-work only after risk-based thresholds rather than for every request.

### 3. Multi-factor authentication

Require MFA for administrative and other privileged accounts, and preferably for all users. Use phishing-resistant factors such as WebAuthn/passkeys or hardware security keys. MFA turns a guessed password into an incomplete credential rather than a full compromise.

### 4. POST over HTTPS

Submit credentials in the request body using `POST`, never in the URL query string. Enforce HTTPS with HSTS, set cookies with `Secure`, `HttpOnly`, and an appropriate `SameSite` policy, disable caching on authentication pages, and redact credentials and tokens from logs. Keep anti-CSRF tokens, but treat them as CSRF controls, not brute-force controls.

### 5. Monitoring and response

Log authentication failures with timestamp, account, source IP, session or device identifiers, and outcome. Alert on spikes, distributed low-and-slow patterns, sequential token use, and failures against privileged accounts. Forward authentication events to a SIEM, correlate them across sources, and define a response playbook for suspected credential attacks. Retain evidence and review controls regularly.

### 6. Defense in depth

Remove default credentials, check candidate passwords against breached-password lists, enforce a sensible password policy, and monitor for credential stuffing. The `user_token` should remain as a CSRF defense, but it must not be relied on to stop automation. No single control is sufficient; rate limiting, lockout, MFA, transport security, and monitoring must work together.
