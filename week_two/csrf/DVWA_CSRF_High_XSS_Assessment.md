# Cross-Site Request Forgery (CSRF) Assessment Chained with Cross-Site Scripting (XSS)

**Target Application:** Damn Vulnerable Web Application (DVWA)  
**Assessment Type:** Local Security Lab / Vulnerability Analysis  
**Report Date:** 2026-11-23  
**Classification:** Internal — Technical Findings  

---

## 1. Executive Summary & Environment

### 1.1 Objective
The objective of this assessment was to analyze the Cross-Site Request Forgery (CSRF) protection mechanisms in DVWA across different security levels, examine the lifecycle of the `user_token` anti-CSRF parameter across Request/Response cycles, and document how a same-origin Cross-Site Scripting (XSS) flaw undermines token-based defenses.

### 1.2 Environment

| Item | Detail |
|---|---|
| **Target application** | DVWA (Damn Vulnerable Web Application) |
| **Deployment** | Docker container |
| **Target URL** | `http://127.0.0.1:8080` |
| **Target port** | `8080` |
| **Intercepting proxy** | Burp Suite |
| **Proxy listener** | Port `6060` |
| **Test account** | `admin` |
| **Initial password** | `password` |
| **Password set during test** | `Ehab` |
| **Session cookie (captured)** | `PHPSESSID=[REDACTED]` |

### 1.3 Summary of Findings
- **Request Method & Parameters:** In the tested DVWA build, the password-change functionality (`/vulnerabilities/csrf/`) processes state-changing requests via HTTP `GET` query parameters (`password_new`, `password_conf`, `Change`, and `user_token`).
- **Token Lifecycle (High Security):** DVWA generates a per-session anti-CSRF token embedded in the form. The observed token changed after a successful request, requiring dynamic extraction rather than static replay.
- **Same-Origin Weakness (XSS Chaining):** Anti-CSRF tokens rely on the Same-Origin Policy (SOP) to prevent scripts on external origins from reading them. When an XSS vulnerability exists on the same origin (`/vulnerabilities/xss_s/` or `/vulnerabilities/xss_r/`), script execution occurs within the victim's authenticated browser context, allowing it to fetch same-origin pages, extract the active `user_token`, and execute unauthorized state-changing requests.

---

## 2. Technical Observations & Request/Response Analysis

### 2.1 Request vs. Response Token Comparison (Burp Repeater)
Using Burp Suite Repeater (configured on port `6060`), the password-change `GET` request was inspected and compared against the returned HTML response.

**Observed Request Token (Query String):**
```http
GET /vulnerabilities/csrf/?password_new=Ehab&password_conf=Ehab&Change=Change&user_token=25fecd7365c8430c683a86de2006f8fb HTTP/1.1
Host: 127.0.0.1:8080
Cookie: PHPSESSID=[REDACTED]; security=high
