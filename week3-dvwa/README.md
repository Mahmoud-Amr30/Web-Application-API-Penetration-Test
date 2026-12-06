# Week 3 — DVWA Structure

This directory organizes the DVWA activities for Week 3: authentication, session management, and access-control testing.

## Assessment areas

- **Brute Force:** compare the login behavior at Low, Medium, and High security levels.
- **Weak Session IDs:** examine session identifier properties using Burp Suite Sequencer.
- **Insecure CAPTCHA (Bonus):** review CAPTCHA validation and whether the workflow can be bypassed.

## Working guidelines

1. Test only the authorized local DVWA instance.
2. Record the DVWA security level and relevant request/response behavior for each test.
3. Keep proof-of-concept material reproducible and limited to the lab.
4. Document impact, evidence, and remediation in the relevant `findings/` directory.
5. Redact session cookies, tokens, passwords, and other sensitive values before committing evidence.

Each activity folder contains its own README, PoC area, evidence area, and findings area.
