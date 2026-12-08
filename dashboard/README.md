# VulnTrack

**Identify. Prioritize. Remediate.**

A client-side vulnerability-management dashboard populated with the sanitized findings
from **DEPI Project 2 — Web Application & API Penetration Test**. The target is an
authorized DVWA v1.10 lab on loopback (`127.0.0.1:8080`, with the XSS and weak-session
tests recorded on `127.0.0.1:4280`). There is no backend, no API key and no live
scanning: the dashboard reads a static dataset transcribed from the team's reports.

## Data source & sanitization

- Findings come from the team repository (`week_two/` and `week3-dvwa/`).
- Only findings documented in that repository are shown. Areas still pending
  (XSS DOM, SSRF, API collection and remaining authentication tests) are listed as
  pending in the Week 1–4 readiness card and are **not** claimed as complete.
- Cookies, session values, CSRF tokens, credentials and password hashes are not stored
  in the source. Payload examples use `[REDACTED]` or placeholders.
- CVSS scores and vectors appear only when the source report scored them. Otherwise the
  drawer shows `n/a` with an explicit note; severity is an analyst assignment.
- Evidence references point to files that exist in the DEPI repository.

## Quick start

```bash
npm install
npm run dev      # start the dev server (prints a local URL)
npm run build    # type-check + production build
npm run preview  # serve the production build locally
npm run lint     # lint src/ with oxlint
```

## What's inside

- **Dark, themeable UI** — two palettes (Midnight / Graphite), switchable in Settings.
- **Overview** — lab asset/open/critical/posture metrics, an illustrative trend chart
  (7/30/90-day views, hover tooltips), a clickable severity distribution, the Week 1–4
  deliverables readiness card, and a recent-findings table.
- **Vulnerabilities** — searchable, filterable (severity + remediation status), sortable
  findings table; the detail drawer shows the endpoint, tested security levels,
  verification status, CVSS vector, per-level payloads with observed results and why they
  are valid, PoC steps, root cause, a secure-code fix example and sanitized evidence
  references. Resolve/reopen updates the dashboard instantly.
- **Assets** — the real DVWA modules and supporting lab components, with environment and
  security-status filters.
- **Reports** — severity/category/status summaries, the readiness card, and two local
  CSV exports (including week, endpoint, CVSS vector and verification columns).
- **Settings** — theme, table density and notification-type toggles (session-local only,
  no server persistence, by design).

## Architecture

```
src/
├── App.tsx                    # view state, filters, toasts, settings wiring
├── types.ts                   # domain types, labels, category guides
├── data/mockData.ts           # sanitized DEPI findings, assets, notifications, trend builder
├── data/readiness.ts          # Week 1–4 deliverable status
├── hooks/useVulnStore.ts      # findings state + derived counts
├── utils/{format,csv}.ts      # formatting and CSV generation/download
├── components/                # Sidebar, Topbar, MetricCard, chart, table, drawer, views
└── styles/                    # global.css (tokens/layout) + views.css (feature styles)
```

## Automated smoke test

A Playwright script verifies the main interactions (metrics, drawer resolve/reopen,
filters, search, time range, CSV downloads, notifications, settings, mobile layout):

```bash
npm run build
npm run preview -- --port 4173 &
node scripts/smoke-test.mjs
```

Requires `npx playwright install chromium` once.
