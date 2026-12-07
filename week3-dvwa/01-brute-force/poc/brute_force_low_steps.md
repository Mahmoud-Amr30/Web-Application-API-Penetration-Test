# Brute Force — Low Security Reproduction Steps

**Target:** `http://127.0.0.1:8080/vulnerabilities/brute/`
**Security level:** `Low`
**Tooling:** Burp Suite Proxy, Repeater, Intruder
**Attack type:** Sniper
**Outcome:** Valid lab credential recovered for `admin` (`password`)

> The credential is a DVWA lab default. Session IDs and sensitive values are redacted in this repository.

## Prerequisites

- DVWA is running locally at `127.0.0.1:8080`.
- DVWA Security is set to `Low`.
- Burp Suite is configured as the browser proxy (`127.0.0.1:6060`), and its CA certificate is trusted.
- A plain-text wordlist containing 51 candidate passwords (one per line) is available.
- The tester has an authenticated DVWA session and can access the brute-force module.

## 1. Set the security level

1. Open `http://127.0.0.1:8080/security.php`.
2. Select `Low` and click `Submit`.
3. Confirm the DVWA security cookie is set to `security=low`.

## 2. Capture and inspect the baseline request

1. Open `http://127.0.0.1:8080/vulnerabilities/brute/`.
2. In Burp Proxy, intercept a test login submission (e.g., `admin` with an incorrect password).
3. Send the captured request to **Repeater** and then to **Intruder**.
4. Confirm the request uses HTTP `GET` with `username`, `password`, and `Login` passed in the query string, and no anti-CSRF token is present.

## 3. Configure Intruder positions

1. Set **Attack type** to **Sniper**.
2. Clear all auto-marked payload positions.
3. Mark only the password value:
   - `password=§<password>§`
4. Keep `username=admin` and `Login=Login` fixed.

## 4. Configure payload set — passwords

| Setting | Value |
|---|---|
| Payload type | **Simple list** / **Runtime file** |
| Wordlist size | 51 candidate passwords (common defaults and DVWA account defaults) |
| Processing | None |

## 5. Run the attack and analyze response length

1. Start the Intruder attack (single-threaded for predictable ordering).
2. Sort the results table by **Response Length** (or **Length**).
3. Compare the baseline failed responses against any outlier row.

DVWA returns `HTTP 200 OK` for both valid and invalid credentials, making response length and body content the primary discriminators:
- **Failed attempts:** `4702–4703 bytes`, containing `Username and/or password incorrect.`
- **Successful attempt:** `4741 bytes`, containing `Welcome to the password protected area admin` and the user avatar.

## 6. Confirm the finding

1. Send the `4741`-byte request (`password=password`) to **Repeater**.
2. Submit the request and verify `Welcome to the password protected area admin` appears in the response body.
3. Capture sanitized screenshots for `../evidence/low/`.

## Expected result

| Field | Value |
|---|---|
| Username | `admin` |
| Password | `password` |
| HTTP status | `200 OK` |
| Failed response length | `4702–4703 bytes` |
| Successful response length | `4741 bytes` |
| Success indicator | `Welcome to the password protected area admin` |
| Failure indicator | `Username and/or password incorrect.` |

## Redaction rules

- Replace every real `PHPSESSID` with `<REDACTED_SESSION_ID>`.
- Do not store raw Burp project files or unsanitized session cookies in the repository.