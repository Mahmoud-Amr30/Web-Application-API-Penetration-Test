# Bonus — Insecure CAPTCHA

## Objective

Review the CAPTCHA workflow in the local DVWA lab and assess whether CAPTCHA validation is enforced correctly by the server.

## Test focus

- Map the CAPTCHA-related request and response flow.
- Determine which values are submitted by the client and which checks are performed server-side.
- In the authorized lab, assess resistance to request replay, parameter tampering, and workflow bypass.
- Verify whether the server rejects missing, invalid, or reused CAPTCHA responses as expected.

## Folder guide

- `poc/` — reproducible, lab-only proof-of-concept material.
- `evidence/` — sanitized screenshots and request/response evidence.

## Reporting

Record the tested security level, workflow, observed server-side behavior, impact, and remediation. Do not include live session identifiers, credentials, or other secrets in committed evidence.
