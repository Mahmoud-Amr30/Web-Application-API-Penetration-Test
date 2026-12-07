# Brute Force — Medium Security Reproduction Steps

**Target:** `http://127.0.0.1:8080/vulnerabilities/brute/`
**Security level:** `Medium`
**Tooling:** Burp Suite Proxy, Repeater, Intruder
**Attack type:** Cluster Bomb
**Outcome:** Valid lab credential recovered at Request `#15` (`admin` / `password`)

> The credential is a DVWA lab default. Session IDs and sensitive values are redacted in this repository.

## Prerequisites

- DVWA is running locally at `127.0.0.1:8080`.
- DVWA Security is set to `Medium`.
- Burp Suite is configured as the browser proxy, and its CA certificate is trusted.
- Username and password wordlists (`http_default_users.txt` and `http_default_pass.txt`) are available.
- The tester has an authenticated DVWA session and can access the brute-force module.

## 1. Set the security level

1. Open `http://127.0.0.1:8080/security.php`.
2. Select `Medium` and click `Submit`.
3. Confirm the DVWA security cookie is set to `security=medium`.

## 2. Capture the login request

1. Open `http://127.0.0.1:8080/vulnerabilities/brute/`.
2. In Burp Proxy, intercept a login submission.
3. Send the request to **Repeater**, then to **Intruder**.
4. Confirm the request still uses HTTP `GET` with `username`, `password`, and `Login` in the query string, and no `user_token` is present.

## 3. Configure Intruder positions

1. Set **Attack type** to **Cluster Bomb**.
2. Clear all auto-marked payload positions.
3. Mark both credential parameters:
   - `username=§<username>§`
   - `password=§<password>§`
4. Keep `Login=Login` fixed.

Cluster Bomb tests the cross-product of both lists so combinations of default usernames and passwords are evaluated together.

## 4. Configure payload sets

| Payload Set | Target Parameter | Payload Type | Source File |
|---|---|---|---|
| **Payload set 1** | `username` | **Runtime file** | `http_default_users.txt` |
| **Payload set 2** | `password` | **Runtime file** | `http_default_pass.txt` |

## 5. Run the multi-threaded attack

1. Keep multi-threaded execution enabled in Intruder so requests run concurrently.
2. Start the Intruder attack.
3. Monitor the **Length** column and response bodies as requests complete.

DVWA's `Medium` level executes `sleep(2)` on each failed login, but because the delay is stateless and per-request, concurrent worker threads absorb the delay in parallel.

## 6. Identify and confirm the valid credential pair

1. Sort or scan the results table for response-length outliers:
   - **Baseline failed responses:** `4711–4712 bytes`, containing `Username and/or password incorrect.`
   - **Successful response (Request `#15`):** `4749 bytes`, containing `Welcome to the password protected area admin` and the avatar.
2. Send Request `#15` (`admin` / `password`) to **Repeater** and replay it to verify authenticated access.
3. Capture sanitized screenshots for `../evidence/medium/`.

## Expected result

| Field | Value |
|---|---|
| Successful request | Request `#15` |
| Username | `admin` |
| Password | `password` |
| HTTP status | `200 OK` |
| Failed response length | `4711–4712 bytes` |
| Successful response length | `4749 bytes` |
| Success indicator | `Welcome to the password protected area admin` |
| Failure indicator | `Username and/or password incorrect.` |

## Redaction rules

- Replace every real `PHPSESSID` with `<REDACTED_SESSION_ID>`.
- Do not store raw Burp project files or unsanitized session cookies in the repository.