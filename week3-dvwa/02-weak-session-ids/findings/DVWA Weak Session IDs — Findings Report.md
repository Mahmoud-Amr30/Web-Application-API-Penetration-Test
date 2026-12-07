# DVWA Weak Session IDs — Findings Report

**Target:** DVWA “Weak Session IDs” module, `http://127.0.0.1:4280/vulnerabilities/weak_id/`\
**Tooling:** Burp Suite Community (Proxy + HTTP History), Chromium\
**Cookies in play:** `dvwaSession` (the value under test) and `PHPSESSID` (DVWA’s own session, constant throughout)

## Low Security

**Finding:** The server hands out `dvwaSession` as a plain counter. Across the captured requests the value goes 1, 2, 3, 4, 5, 6, 7, one tick per page load, with no other characters mixed in.

### Proof of Concept

1. Open the DVWA Weak Session IDs module.
2. Set Security Level to Low.
3. Intercept traffic to `/vulnerabilities/weak_id/` using Burp Suite.
4. Reload the page several times and capture each response in HTTP History.
5. Record the `Set-Cookie: dvwaSession=` value from each response.
6. Compare consecutive values: 1, 2, 3, 4, 5, 6, 7.
7. Confirm that the next session ID can be predicted by adding 1 to the last observed value, with no further analysis needed.

Figure 1. HTTP History at Low security — dvwaSession incrementing by 1 across consecutive requests.

Figure 1. HTTP History at Low security — dvwaSession incrementing by 1 across consecutive requests.

Figure 2. Request cookie header showing dvwaSession=6 and security=low.

Figure 2. Request cookie header showing dvwaSession=6 and security=low.

Figure 3. Response header setting the next session ID, dvwaSession=7.

Figure 3. Response header setting the next session ID, dvwaSession=7.

**Risk:** Trivial session hijacking. Any attacker who sees one valid session ID can guess the next one by adding 1, and walk the whole range without any computation.

## Medium Security

**Finding:** The counter is gone, but the replacement is a 10-digit Unix timestamp. The request that carries `dvwaSession=1796604536` gets back `dvwaSession=1796604537` in the response — the value moved forward by exactly one second.

### Proof of Concept

1. Set Security Level to Medium.
2. Intercept the same request flow in Burp Suite.
3. Capture a request/response pair and note the `dvwaSession` value and the response `Date` header together.
4. Repeat the capture a few seconds later and note the new `dvwaSession` value.
5. Compare the two: `1796604536` is followed by `1796604537`, a one-second increase matching the Unix timestamp at generation time.
6. Confirm that a session ID can be guessed by submitting values close to the current server time, without needing the previous cookie at all.

Figure 4. HTTP History at Medium security — dvwaSession values rising as timestamps.

Figure 4. HTTP History at Medium security — dvwaSession values rising as timestamps.

Figure 5. Request cookie header showing dvwaSession=1796604536 and security=medium.

Figure 5. Request cookie header showing dvwaSession=1796604536 and security=medium.

Figure 6. Response header setting the next session ID, dvwaSession=1796604537.

Figure 6. Response header setting the next session ID, dvwaSession=1796604537.

**Risk:** Still low-effort to guess, especially for an attacker who can observe roughly when a target’s session started. This is an improvement over Low, not a fix.

## High Security

**Finding:** `dvwaSession` is now a 32-character hex string — `1679091c5a880faf6fb5e6087eb1b2dc` — matching the length and format of an MD5 digest. No arithmetic or time-based relationship is visible between consecutive values.

### Proof of Concept

1. Set Security Level to High.
2. Intercept the request flow in Burp Suite as before.
3. Capture several consecutive `dvwaSession` values, e.g. `1679091c5a880faf6fb5e6087eb1b2dc`.
4. Check each value for a 32-character hex format consistent with an MD5 hash.
5. Compare values across requests to look for any arithmetic or time-based relationship, as found at Low and Medium.
6. Confirm none exists: the cookie value gives no usable pattern, so direct guessing from observed traffic is no longer viable at this level.

Figure 7. HTTP History at High security — the hashed dvwaSession value in context.

Figure 7. HTTP History at High security — the hashed dvwaSession value in context.

Figure 8. Request cookie header showing the prior dvwaSession value and security=high.

Figure 8. Request cookie header showing the prior dvwaSession value and security=high.

Figure 9. Response header setting the new hashed session ID.

Figure 9. Response header setting the new hashed session ID.

**Risk:** No longer practically guessable from the cookie alone. Remaining risk depends on the strength of whatever seed feeds the hash, which isn’t visible from the traffic itself.

## Summary

| Level | Session ID format | Example | Predictability |
| --- | --- | --- | --- |
| Low | Sequential integer | `6 → 7` | Guess by incrementing |
| Medium | Unix timestamp | `1796604536 → 1796604537` | Guess within a time window |
| High | MD5-style hash | `1679091c5a880faf6fb5e6087eb1b2dc` | Not guessable from the cookie itself |