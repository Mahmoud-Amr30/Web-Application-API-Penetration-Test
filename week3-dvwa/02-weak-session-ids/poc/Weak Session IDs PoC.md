# PoC — Weak Session IDs (step format)

## Low Security

1. Open the DVWA Weak Session IDs module.
2. Set Security Level to Low.
3. Intercept traffic to /vulnerabilities/weak\_id/ using Burp Suite.
4. Reload the page several times and capture each response in HTTP History.
5. Record the Set-Cookie: dvwaSession= value from each response.
6. Compare consecutive values: 1, 2, 3, 4, 5, 6, 7.
7. Confirm that the next session ID can be predicted by adding 1 to the last observed value, with no further analysis needed.

## Medium Security

1. Set Security Level to Medium.
2. Intercept the same request flow in Burp Suite.
3. Capture a request/response pair and note the dvwaSession value and the response Date header together.
4. Repeat the capture a few seconds later and note the new dvwaSession value.
5. Compare the two: dvwaSession=1796604536 is followed by dvwaSession=1796604537, a one-second increase matching the Unix timestamp at generation time.
6. Confirm that a session ID can be guessed by submitting values close to the current server time, without needing the previous cookie at all.

## High Security

1. Set Security Level to High.
2. Intercept the request flow in Burp Suite as before.
3. Capture several consecutive dvwaSession values, e.g. 1679091c5a880faf6fb5e6087eb1b2dc.
4. Check each value for a 32-character hex format consistent with an MD5 hash.
5. Compare values across requests to look for any arithmetic or time-based relationship, as found at Low and Medium.
6. Confirm none exists: the cookie value gives no usable pattern, so direct guessing from observed traffic is no longer viable at this level.
