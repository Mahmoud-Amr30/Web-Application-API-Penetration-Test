# Brute Force — Low Security

| Attribute | Detail |
|---|---|
| **Finding ID** | BF-LOW-01 |
| **Severity** | **Critical** in production; **High** in the isolated lab |
| **Affected endpoint** | `http://127.0.0.1:8080/vulnerabilities/brute/` |
| **Security level** | `Low` |
| **Vulnerability class** | Authentication weakness — credential guessing / cleartext credentials in URL |
| **Status** | Confirmed |
| **Test date** | 2026-11-15 |
| **Test type** | Authorized local lab assessment |
| **Tooling** | Burp Suite Proxy, Repeater, Intruder (Sniper) |
| **Outcome** | Valid credentials recovered for `admin` (`password`) |

## Summary

DVWA at Security Level `Low` exposes `/vulnerabilities/brute/` to trivial, unthrottled dictionary-based brute-force attacks. The login form transmits credentials via HTTP `GET` query parameters, accepts default credentials (`admin` / `password`), enforces zero rate limiting or account lockout, and exposes a reliable response-length oracle despite returning `HTTP 200 OK` for all attempts. Using Burp Intruder in **Sniper** mode with a 51-password wordlist, the valid password `password` was identified immediately at a response length of `4741 bytes` compared to `4702–4703 bytes` for failed attempts.

## Severity

**Production severity: Critical.** Combining default administrative credentials, credentials exposed in URL query strings, a deterministic response-length oracle, and the total absence of throttling or MFA allows immediate remote account takeover of privileged accounts.

**Lab severity: High.** Within the isolated Docker lab on `127.0.0.1:8080`, the vulnerability demonstrates complete authentication bypass without any defensive friction.

## Affected Endpoint

| Property | Value |
|---|---|
| URL | `http://127.0.0.1:8080/vulnerabilities/brute/` |
| Method | `GET` |
| Parameters | `username`, `password`, `Login` |
| Session | DVWA session cookie (`PHPSESSID`) |
| Success response | `200 OK` (`4741 bytes`) with `Welcome to the password protected area admin` |
| Failure response | `200 OK` (`4702–4703 bytes`) with `Username and/or password incorrect.` |

## Description

### Root Causes

1. **Absence of Anti-Automation Controls:** No rate limiting, per-request delay, account lockout, CAPTCHA, or MFA is implemented.
2. **Credentials in HTTP `GET` Query String:** Passing `username` and `password` in the URL violates HTTP semantics for state-changing operations and leaks credentials into browser history, proxy logs, web server access logs, and `Referer` headers.
3. **Authentication Response Oracle:** Although both valid and invalid attempts return `HTTP 200 OK`, the ~39-byte length difference (`4741` vs. `4702–4703 bytes`) and explicit body messages make automated classification trivial.
4. **Default Credentials & Unparameterized Input:** The `admin` account retains the default password `password`, and `Low` reads `$_GET` parameters directly without escaping or prepared statements (which also introduces SQL injection risk).

## Steps to Reproduce

1. Set DVWA Security Level to `Low` and navigate to `http://127.0.0.1:8080/vulnerabilities/brute/`.
2. Intercept a login request in Burp Proxy and send it to **Intruder**.
3. Configure **Sniper** mode targeting only the `password` parameter while keeping `username=admin` fixed.
4. Load the 51-password wordlist and start the attack.
5. Sort results by **Response Length** and inspect the `4741`-byte outlier (`password=password`).
6. Replay the request in Repeater to confirm `Welcome to the password protected area admin`.

Full configuration details are in [`../poc/brute_force_low_steps.md`](../poc/brute_force_low_steps.md).

## Evidence

| Evidence | Description |
|---|---|
| [`../evidence/low/login-request.png`](../evidence/low/login-request.png) | Captured `GET` login request with `PHPSESSID` redacted. |
| [`../evidence/low/intruder-results.png`](../evidence/low/intruder-results.png) | Intruder Sniper table sorted by Response Length showing `4741 bytes` vs. `4702–4703 bytes`. |
| [`../evidence/low/repeater-confirmation.png`](../evidence/low/repeater-confirmation.png) | Repeater confirmation showing the authenticated welcome message and avatar. |

## Impact

- **Full Administrative Account Takeover:** Immediate access to the `admin` account and application functionality.
- **Credential Exposure in Logs:** Plaintext passwords recorded in proxy, server, and browser histories due to `GET` submission.
- **Credential Reuse Risk:** Recovered credentials may compromise external accounts where users reuse passwords without MFA.

## Remediation

1. **Enforce `POST` over HTTPS:** Move credentials out of URL query strings into an encrypted `POST` request body with HSTS and `Secure`/`HttpOnly`/`SameSite` cookie attributes.
2. **Implement Stateful Rate Limiting:** Enforce shared-state rate limits (e.g., Redis sliding window/token bucket) per account and source IP, returning `HTTP 429 Too Many Requests` with `Retry-After` and exponential backoff.
3. **Deploy Progressive Account Lockout & Adaptive CAPTCHA:** Temporarily lock accounts or trigger risk-based CAPTCHA challenges after repeated failures.
4. **Require Multi-Factor Authentication (MFA):** Enforce phishing-resistant MFA (WebAuthn/FIDO2) for administrative and user accounts.
5. **Eliminate Default Credentials & Normalize Responses:** Force password changes on deployment, store passwords with Argon2id/bcrypt, and return generic, uniform authentication error messages.