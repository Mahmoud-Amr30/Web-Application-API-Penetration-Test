# DEPI Project 2 — Web Application & API Penetration Test

**Authorized local DVWA lab · sanitized evidence · interactive remediation dashboard**

[![Track](https://img.shields.io/badge/Track-Infrastructure%20%26%20Penetration%20Testing-0B7285?style=for-the-badge)](#)
[![Target](https://img.shields.io/badge/Target-DVWA%20v1.10-2F9E44?style=for-the-badge)](#)
[![Lab](https://img.shields.io/badge/Lab-Loopback--Only-1971C2?style=for-the-badge)](#)
[![Team](https://img.shields.io/badge/Team-6%20Members-7048E8?style=for-the-badge)](#)
[![UI](https://img.shields.io/badge/UI-VulnTrack%20Dashboard-F08C00?style=for-the-badge)](#)

> **Executive snapshot (2026-12-08):** Phase 0 and Week 1 are merged. Week 2 has **8 documented vulnerability modules** and **10 sanitized findings**. Week 3 has Brute Force and Weak Session IDs documented. The **VulnTrack** remediation dashboard is integrated in [`dashboard/`](dashboard/). XSS DOM, SSRF, API testing, final report consolidation and retest remain pending — they are not claimed as complete.

**Program:** [Digital Egypt Pioneers Initiative (DEPI)](https://depi.gov.eg/)  
**Track:** Infrastructure & Penetration Testing  
**Target:** DVWA v1.10, local loopback lab  
**Repository visibility:** Private

---

## VulnTrack — Interactive Remediation Dashboard

[`dashboard/`](dashboard/) contains **VulnTrack**, a client-side React dashboard built from the team's sanitized findings. It turns the reports into an interactive handoff view for developers and reviewers:

- **Real documented findings** — 10 sanitized records from `week_two/` and `week3-dvwa/`, with severity, affected asset, endpoint, tested security levels and verification status.
- **Per-level payloads + "why it is valid"** — Low / Medium / High execution cards with the observed result and a plain-language explanation of the underlying defect.
- **CVSS v3.1 where reported** — score and vector are reproduced only when the source report supplied them; otherwise the dashboard shows `n/a` and does not invent a score.
- **Root cause and secure-code fixes** — developer-facing remediation snippets, including a working **Copy Fix** action.
- **CSV export** — local exports with week, endpoint, CVSS vector and verification columns.
- **No backend, no live scanning** — the dataset is static, sanitized and read-only at runtime. Cookies, credentials and password hashes are not reproduced.

| Overview | Vulnerabilities |
|:---:|:---:|
| [![VulnTrack overview](docs/assets/dashboard-overview.png)](docs/assets/dashboard-overview.png) | [![VulnTrack vulnerabilities table](docs/assets/dashboard-vulnerabilities.png)](docs/assets/dashboard-vulnerabilities.png) |
| **KPIs + Week 1–4 deliverables readiness** | **Searchable, filterable findings table** |
| **Reports** | **Finding detail — payloads & why valid** |
| [![VulnTrack reports](docs/assets/dashboard-reports.png)](docs/assets/dashboard-reports.png) | [![VulnTrack finding detail](docs/assets/dashboard-finding-details.png)](docs/assets/dashboard-finding-details.png) |
| **Severity, status and category summaries + CSV export** | **Per-level payload cards, observed results and secure-fix context** |

---

## Current Project Status

| Phase | Status | Evidence / remaining work |
|---|---|---|
| **Phase 0 — Foundation & XMind architecture** | ✅ **Completed** | [PR #1](https://github.com/Mahmoud-Amr30/Web-Application-API-Penetration-Test/pull/1) merged. Both XMind maps completed by `@zer0-sCripTF`. |
| **Week 1 — HTTP, Burp setup & application mapping** | ✅ **Completed** | [PR #2](https://github.com/Mahmoud-Amr30/Web-Application-API-Penetration-Test/pull/2) merged. HTTP fundamentals, Burp Suite setup, application mapping and inventory are in the repository. |
| **Week 2 — Input-based vulnerabilities** | 🟡 **In Progress** | **8 modules documented:** SQLi, Blind SQLi, Command Injection, CSRF, Reflected XSS, Stored XSS, File Inclusion and File Upload. **XSS DOM and SSRF are pending.** |
| **Week 3 — Authentication, session & API** | 🟡 **In Progress** | Brute Force and Weak Session IDs are documented at Low / Medium / High in `week3-dvwa/`. Bonus Insecure CAPTCHA notes exist. **API collection and the remaining authentication tests are pending prerequisite verification.** |
| **Week 4 — Reporting & retest** | 🟡 **In Progress** | Interactive **VulnTrack** dashboard integrated in `dashboard/`, with sanitized CSV exports. **Final consolidated report, attack-chain diagram, retest checklist, remediation plan and reviewer sign-off are pending.** |

**Merged delivery history:** PR #1 (Phase 0), PR #2 (Week 1), PR #3 (Week 2 report folders), PR #4 (Week 3 structure), PR #5 (SQLi and Blind SQLi reports).

### Documented Findings Snapshot

| ID | Finding | Week | Severity | CVSS v3.1 | Verification |
|---|---|---|---|---|---|
| `DVWA-SQLI-01` | SQL injection in the User ID lookup | 2 | Medium | 6.5 | Reported (Pending Review) |
| `DVWA-BLIND-01` | Boolean-based blind SQL injection | 2 | Medium | 6.5 | Partial Evidence |
| `DVWA-CMDI-01` | OS command injection as `www-data` | 2 | High | 8.8 | Confirmed |
| `DVWA-CSRF-01` | CSRF on the password-change endpoint | 2 | High | 8.8 | Confirmed |
| `DVWA-XSSR-01` | Reflected XSS in the name parameter | 2 | Medium | n/a | Partial Evidence |
| `DVWA-XSSS-01` | Stored XSS in the guestbook | 2 | High | n/a | Confirmed |
| `DVWA-LFI-01` | Path traversal / local file inclusion | 2 | High | n/a | Confirmed |
| `DVWA-UPLOAD-01` | Insecure file upload | 2 | Medium | n/a | Confirmed |
| `DVWA-BRUTE-01` | Brute-forceable login | 3 | High | n/a | Confirmed |
| `DVWA-SESSION-01` | Predictable session IDs | 3 | Medium | n/a | Confirmed |

**Totals:** 0 Critical · **5 High** · **5 Medium** · 0 Low.

> **Honesty note:** `n/a` means the source report did not assign a CVSS score; the dashboard does not invent one. Verification status reflects the evidence recorded in the source report and is not a substitute for independent reviewer sign-off.

---

## Repository Structure

```text
.
├── HTTP Fundamentals/                 # HTTP request/response and authentication/session flow
├── Application Mapping & Inventory/   # Application map, endpoint inventory and evidence
├── Burp Suite Tool Setup & Mastery/   # Burp installation, proxy, CA and interception notes
├── week_two/                          # Input-based vulnerability reports and PoCs
│   ├── sql-injection/
│   ├── sql-injection-blind/
│   ├── command-injection/
│   ├── csrf/
│   ├── xss-reflected/
│   ├── xss-stored/
│   ├── xss-dom/                       # pending — currently a placeholder
│   ├── file-inclusion/
│   └── File upload/
├── week3-dvwa/                        # Authentication, session and API work
│   ├── 01-brute-force/
│   ├── 02-weak-session-ids/
│   └── bonus/insecure-captcha/
├── dashboard/                         # VulnTrack React remediation dashboard
│   ├── src/data/mockData.ts           # Sanitized findings, assets and readiness data
│   ├── src/components/                # Views, table, drawer and chart
│   └── scripts/smoke-test.mjs         # Playwright smoke test
├── docs/
│   ├── assets/                        # README showcase screenshots
│   ├── DVWA_DOCKER_LAB.md             # Loopback lab deployment runbook
│   ├── METHODOLOGY.md
│   ├── SCOPE_AND_RULES_OF_ENGAGEMENT.md
│   └── ...
├── evidence/                          # Sanitized evidence only
├── planning/                          # Roadmap, backlog, roles and decision log
├── PROJECT_STATE.md                   # Phase 0 planning snapshot
└── README.md
```

---

## Quick Start

### Run the VulnTrack dashboard

```bash
cd dashboard
npm install
npm run dev          # prints the local Vite URL, normally http://localhost:5173
```

Quality gates used for the dashboard:

```bash
npm run lint
npm run build
npm run preview -- --port 4173
node scripts/smoke-test.mjs
```

The smoke test needs Playwright Chromium once:

```bash
npx playwright install chromium
```

### Start the local DVWA lab

Follow [`docs/DVWA_DOCKER_LAB.md`](docs/DVWA_DOCKER_LAB.md). The lab must remain **loopback-only**.

- The official Compose mapping is `127.0.0.1:4280`.
- The team's reports record `http://127.0.0.1:8080` for most DVWA modules.
- Reflected XSS, Stored XSS and Weak Session IDs are recorded on `http://127.0.0.1:4280`.

Do not expose DVWA to the public Internet or the wider LAN.

---

## Team

| Member | GitHub |
|---|---|
| Abdullah Mosad Abdullah | [@zer0-sCripTF](https://github.com/zer0-sCripTF) |
| Ehab Gaber Abdellatif | [@Ehab226](https://github.com/Ehab226) |
| Mahmoud Amr Sherif Ahmed | [@Mahmoud-Amr30](https://github.com/Mahmoud-Amr30) |
| Mohamed Monir Mahmoud | [@mohamedmonir375-hue](https://github.com/mohamedmonir375-hue) |
| Seifeldin Shady Abdelsalam | [@Seifeldinshady](https://github.com/Seifeldinshady) |
| Sondos Ali Abdelaziz | [@sondosali-51](https://github.com/sondosali-51) |

No final task ownership is implied by this roster. Assign owners and reviewers in GitHub Issues / Projects.

## XMind Workspace

The team has completed these two maps:

1. **01 — DEPI Project Phases**
2. **02 — DVWA Target Architecture**

[Open the shared XMind workspace](https://app.xmind.com/share/sLwah4wJ?xid=E8jpkK6Z&sheet-id=34e508c5-955b-4ab0-93a2-94036e5eccd9)

Do not recreate the maps; update them only when the team agrees a material change is needed.

---

## Safety, Scope & Sanitization

- Keep DVWA local and **loopback-only**. Do not expose this intentionally vulnerable application to the public Internet or the wider LAN.
- Only test the agreed DVWA lab and explicitly approved local APIs.
- Do not commit raw Burp project files, raw HAR/HTTP captures, credentials, cookies, session tokens, API keys, private keys or unredacted personal data.
- Commit only sanitized screenshots and minimal redacted request/response examples.
- The dashboard dataset contains no session cookies, raw cookie values, credentials or password hashes. Payload examples use `[REDACTED]` or placeholders.
- Do not claim API coverage merely because DVWA is running. DVWA's API lab requires additional Apache/Composer configuration; record gaps and obtain instructor approval for any supplementary lab work.
- Pending areas — **XSS DOM, SSRF, API collection, remaining authentication tests, final report and retest** — are explicitly marked pending in this README and in the dashboard readiness card.

See [`AGENTS.md`](AGENTS.md), [`CONTRIBUTING.md`](CONTRIBUTING.md), [`SECURITY.md`](SECURITY.md) and [`docs/SCOPE_AND_RULES_OF_ENGAGEMENT.md`](docs/SCOPE_AND_RULES_OF_ENGAGEMENT.md) for collaboration and safety rules.

## How Work Is Tracked

- **GitHub Issues:** task and test ownership.
- **GitHub Projects:** shared status board.
- **Pull Requests:** review and merge of documentation/code changes.
- **`README.md`:** current delivery status and executive summary.
- **`dashboard/src/data/readiness.ts`:** machine-readable Week 1–4 readiness used by the dashboard.
- **`planning/`:** roadmap, backlog, roles and decision log.
- **`PROJECT_STATE.md`:** Phase 0 planning snapshot; the status table above is the current delivery view.

## Official References

- [DVWA source](https://github.com/digininja/DVWA)
- [DVWA Docker documentation](https://github.com/digininja/DVWA#docker)
- [Digital Egypt Pioneers Initiative (DEPI)](https://depi.gov.eg/)
- [VulnTrack dashboard README](dashboard/README.md)
