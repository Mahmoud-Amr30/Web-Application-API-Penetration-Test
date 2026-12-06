# 01 — Brute Force

## Objective

Assess the DVWA Brute Force module and compare its behavior across the **Low**, **Medium**, and **High** security levels.

## Test focus

- Observe the login request and response for valid and invalid credentials.
- Compare response behavior and any differences between security levels.
- Check for observable throttling, delays, account lockout, or other rate-limiting controls.
- Record whether the application provides useful feedback that could enable username or password guessing.

## Folder guide

- `poc/` — reproducible, lab-only proof-of-concept material.
- `evidence/low/`, `evidence/medium/`, `evidence/high/` — evidence grouped by DVWA security level.
- `findings/` — assessment results, impact, and remediation.

## Reporting

Document the security level, test conditions, observed behavior, impact, and recommended remediation. Use test credentials only; never commit real passwords or secrets.
