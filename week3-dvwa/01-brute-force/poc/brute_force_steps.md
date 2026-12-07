# Brute Force — High Security Reproduction Steps

**Target:** `http://127.0.0.1:8080/vulnerabilities/brute/`
**Security level:** `High`
**Tooling:** Burp Suite Proxy, Repeater, Intruder
**Attack type:** Pitchfork
**Outcome:** Valid lab credential recovered for `admin` (`password`)

> The credential is a DVWA lab default. Session IDs and CSRF tokens are redacted in this repository.

## Prerequisites

- DVWA is running locally at `127.0.0.1:8080`.
- DVWA Security is set to `High`.
- Burp Suite is configured as the browser proxy, and its CA certificate is trusted.
- The password list is readable at `/usr/share/wordlists/metasploit/http_default_pass.txt`.
- The tester has an authenticated DVWA session and can access the brute-force module.

## 1. Set the security level

1. Open `http://127.0.0.1:8080/security.php`.
2. Select `High` and click `Submit`.
3. Confirm the DVWA security value is `high`.

## 2. Capture the login request

1. Open `http://127.0.0.1:8080/vulnerabilities/brute/`.
2. In Burp Proxy, intercept the login submission.
3. Send the request to **Repeater**, then to **Intruder**.
4. Confirm the request contains `username`, `password`, `Login`, and `user_token`.

## 3. Configure Intruder positions

1. Set **Attack type** to **Pitchfork**.
2. Clear all payload positions.
3. Mark only these values:
   - `password=§<password>§`
   - `user_token=§<token>§`
4. Keep `username=admin` and `Login=Login` fixed.

Pitchfork is required: each request needs the next password and the token returned by the previous response, in lockstep. A cross-product attack would pair tokens with the wrong requests.

## 4. Configure payload set 1 — passwords

| Setting | Value |
|---|---|
| Payload type | **Runtime file** |
| File | `/usr/share/wordlists/metasploit/http_default_pass.txt` |
| Processing | None |

## 5. Configure payload set 2 — user_token

| Setting | Value |
|---|---|
| Payload type | **Recursive grep** |
| Initial payload | Current `user_token` from the captured page (redacted here) |
| Extract regex | `name=['"]user_token['"]\s+value=['"]([^'"]+)['"]` |

Recursive grep reads the token from the response to the previous request. DVWA calls `generateSessionToken()` after every request and destroys the previous token, so the extracted value must come from the immediately preceding response.

## 6. Configure result matching

1. Open **Intruder → Options** (or **Settings** in newer Burp versions).
2. Add **Grep - Match** with the value `incorrect.`.
3. Leave the match flag enabled so failed attempts are marked in the results.

DVWA returns `200 OK` for both success and failure. The response body is the reliable discriminator: failures contain `Username and/or password incorrect.`; success contains `Welcome to the password protected area admin`.

## 7. Enforce sequential requests

1. Create a custom resource pool.
2. Set **Maximum concurrent requests** to `1`.
3. Assign the attack to that pool.

This is essential. Parallel requests race the rotating token: a request that uses a token already replaced by another response triggers `checkToken()` failure and a redirect to `index.php` instead of an authentication attempt. One concurrent request keeps the token chain valid.

## 8. Run the attack

1. Start the Intruder attack.
2. Monitor the **Grep - Match** column.
3. Rows flagged with `incorrect.` are failed logins.
4. The successful row is the one without the failure marker and with the welcome message in the response.

The randomized `sleep(rand(0, 3))` adds an average of about 1.5 seconds to each failed request. It slows the attack but does not cap the number of attempts or maintain failure state.

## 9. Confirm the finding

1. Send the successful request to **Repeater**.
2. Submit it with a freshly extracted token.
3. Verify the response contains `Welcome to the password protected area admin`.
4. Record the password and capture the evidence listed in `../evidence/high/`.

## Expected result

| Field | Value |
|---|---|
| Username | `admin` |
| Password | `password` |
| HTTP status | `200 OK` |
| Success indicator | `Welcome to the password protected area admin` |
| Failure indicator | `Username and/or password incorrect.` |

## Redaction rules

- Replace every real `PHPSESSID` with `<REDACTED_SESSION_ID>`.
- Replace every real `user_token` with `<REDACTED_USER_TOKEN>`.
- Do not store raw Burp project data, browser cookies, or unsanitized responses in the repository.
