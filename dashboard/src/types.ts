/**
 * Shared domain types for VulnTrack.
 *
 * The dashboard is populated with sanitized findings from the DEPI Project 2
 * authorized DVWA lab (v1.10, 127.0.0.1:8080). No live scanning is performed
 * by this client-side application.
 */

export type Severity = "critical" | "high" | "medium" | "low";

export type VulnStatus =
  | "open"
  | "in_progress"
  | "risk_accepted"
  | "resolved";

export type VulnerabilityCategory =
  | "Remote Code Execution"
  | "Cross-Site Scripting"
  | "SQL Injection"
  | "Blind SQL Injection"
  | "OS Command Injection"
  | "Cross-Site Request Forgery"
  | "Local File Inclusion"
  | "Insecure File Upload"
  | "Insecure Authentication"
  | "Session Management"
  | "Missing Security Headers"
  | "Outdated Software"
  | "Weak TLS Configuration"
  | "Information Disclosure"
  | "Misconfigured Access Control"
  | "Deprecated Dependency";

export type Environment = "production" | "staging" | "development";

export type AssetType =
  | "Server"
  | "Container"
  | "Web Application"
  | "Database"
  | "Network Device"
  | "Storage"
  | "SaaS Integration"
  | "Container Platform";

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  environment: Environment;
  owner: string;
  lastAssessed: string; // ISO date (yyyy-mm-dd)
  /** Number of instances behind one logical asset (1 for each local lab module). */
  instances: number;
}

/** Delivery week for the DEPI Project 2 engagement. */
export type Week = "Week 1" | "Week 2" | "Week 3" | "Week 4";

/** How strongly the finding is supported by committed, sanitized evidence. */
export type VerificationStatus =
  | "Confirmed"
  | "Reported (Pending Review)"
  | "Partial Evidence";

/** One tested payload / request variant at a specific DVWA security level. */
export interface PayloadTest {
  /** DVWA security level, e.g. "Low", "Medium", "High". */
  level: string;
  /** HTTP method / input vector, e.g. "GET", "POST", "Cookie". */
  method: string;
  /** Sanitized payload string (credentials, cookies and hashes redacted). */
  payload: string;
  /** Exact observed result recorded in the team report. */
  observedResult: string;
  /** Why the payload succeeded / what the observed result proves. */
  whyValid: string;
}

export interface Vulnerability {
  id: string;
  title: string;
  cve: string | null;
  cvss: number | null; // 0.0 – 10.0, only when scored in the source report
  severity: Severity;
  category: VulnerabilityCategory;
  assetId: string;
  discovered: string; // ISO date (yyyy-mm-dd)
  status: VulnStatus;
  description: string;
  impact: string;
  remediation: string;
  source: string;

  /* ---- DEPI Project 2 pentest / developer-handoff fields (optional) ---- */
  week?: Week;
  endpoint?: string;
  securityLevels?: string[];
  cvssVector?: string | null;
  verificationStatus?: VerificationStatus;
  payloads?: PayloadTest[];
  pocSteps?: string[];
  rootCause?: string;
  /** Concrete secure-code snippet for the development team. */
  codeFixExample?: string;
  /** Sanitized evidence file paths that exist in the DEPI repository. */
  evidenceRefs?: string[];
}

export type View = "overview" | "assets" | "vulnerabilities" | "reports" | "settings";

export type TimeRange = 7 | 30 | 90;

export interface TrendPoint {
  date: string; // ISO date
  critical: number;
  high: number;
  medium: number;
}

export interface AppNotification {
  id: string;
  kind: "critical_finding" | "scan" | "asset" | "digest";
  title: string;
  detail: string;
  time: string;
  unread: boolean;
}

export type ThemePreference = "midnight" | "graphite";
export type Density = "comfortable" | "compact";

export interface Settings {
  theme: ThemePreference;
  density: Density;
  notifyCritical: boolean;
  notifyDigest: boolean;
  notifyAssetChanges: boolean;
}

export interface CategoryGuide {
  impact: string;
  remediation: string;
}

export const SEVERITY_ORDER: readonly Severity[] = [
  "critical",
  "high",
  "medium",
  "low",
] as const;

export const SEVERITY_LABELS: Record<Severity, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

export const STATUS_LABELS: Record<VulnStatus, string> = {
  open: "Open",
  in_progress: "In Progress",
  risk_accepted: "Risk Accepted",
  resolved: "Resolved",
};

export const ENVIRONMENT_LABELS: Record<Environment, string> = {
  production: "Production",
  staging: "Staging",
  development: "Development",
};

/** Fallback impact / remediation guidance per vulnerability category. */
export const CATEGORY_GUIDES: Record<VulnerabilityCategory, CategoryGuide> = {
  "Remote Code Execution": {
    impact:
      "An attacker could execute arbitrary code on the affected system, leading to full compromise, lateral movement, and potential data exfiltration.",
    remediation:
      "Apply the vendor patch immediately. If patching is delayed, restrict network exposure and enforce application allowlists for the affected service.",
  },
  "Cross-Site Scripting": {
    impact:
      "Attacker-supplied scripts execute in other users' browsers, enabling session hijacking, credential theft, request forgery and defacement of user-facing pages.",
    remediation:
      "Apply context-aware output encoding on every user-controlled value, avoid inline event handlers, and deploy a restrictive Content-Security-Policy as defence in depth.",
  },
  "SQL Injection": {
    impact:
      "An attacker can read or modify database contents, including user records and credential material, and may enumerate the schema.",
    remediation:
      "Replace string-built queries with parameterized statements, validate identifiers as integers, disable verbose database errors, and use a least-privilege database account.",
  },
  "Blind SQL Injection": {
    impact:
      "An attacker can infer arbitrary database content one true/false question at a time, including schema names, usernames and credential material.",
    remediation:
      "Bind the identifier as a parameter, validate it as an integer, return a uniform response for malformed input, and monitor repeated existence-check patterns.",
  },
  "OS Command Injection": {
    impact:
      "An attacker can execute arbitrary operating-system commands as the web-server user, compromising confidentiality, integrity and availability of the host.",
    remediation:
      "Use a strict allowlist (for example FILTER_VALIDATE_IP), avoid the shell entirely with an argument-array process API, and run the service with least privilege.",
  },
  "Cross-Site Request Forgery": {
    impact:
      "An attacker can make an authenticated victim perform sensitive state-changing actions such as changing the account password, leading to account takeover.",
    remediation:
      "Require POST for state changes, enforce a per-session anti-CSRF token, validate Origin/Referer as supplemental checks, and require the current password for sensitive actions.",
  },
  "Local File Inclusion": {
    impact:
      "An attacker can traverse outside the intended directory and read files such as /etc/passwd, configuration files or credentials, depending on filesystem permissions.",
    remediation:
      "Use a fixed allowlist of permitted files, canonicalize the resolved path with realpath(), and verify that it remains inside the intended base directory.",
  },
  "Insecure File Upload": {
    impact:
      "An attacker can upload unexpected file types or content, potentially leading to stored malware, content spoofing or remote code execution if the upload directory is executable.",
    remediation:
      "Validate the actual file content (magic bytes / image library), allowlist extensions, generate random filenames, store uploads outside the web root and disable script execution there.",
  },
  "Insecure Authentication": {
    impact:
      "Weak or automatable authentication can allow credential guessing and account takeover, especially for privileged accounts.",
    remediation:
      "Move credentials to POST over HTTPS, enforce stateful rate limiting and lockout, require MFA, remove default credentials, and normalise authentication responses.",
  },
  "Session Management": {
    impact:
      "Predictable or weak session identifiers allow an attacker to guess or replay a valid session and hijack an authenticated user.",
    remediation:
      "Generate session identifiers with a cryptographically secure random source, regenerate on login, set HttpOnly/Secure/SameSite cookies, and enforce idle/absolute timeouts.",
  },
  "Missing Security Headers": {
    impact:
      "Absent security headers increase exposure to clickjacking, MIME-sniffing, and mixed-content attacks, weakening browser-side defenses.",
    remediation:
      "Add Content-Security-Policy, X-Content-Type-Options, X-Frame-Options, and Strict-Transport-Security headers at the web server or CDN layer.",
  },
  "Outdated Software": {
    impact:
      "Known vulnerabilities in this version are publicly documented and actively targeted by automated exploit tooling.",
    remediation:
      "Upgrade to the latest vendor-supported release and subscribe the package to the patch management cycle.",
  },
  "Weak TLS Configuration": {
    impact:
      "Legacy protocols and weak cipher suites could allow protocol downgrade or decryption of captured traffic in transit.",
    remediation:
      "Disable TLS 1.0/1.1, disable deprecated ciphers, enforce TLS 1.2+ with AEAD suites, and rotate certificates signed with SHA-1.",
  },
  "Information Disclosure": {
    impact:
      "Technical details exposed in responses help attackers map the environment and prepare targeted attacks.",
    remediation:
      "Remove verbose identifiers from responses, disable debug output in production, and set restrictive cache and referrer policies.",
  },
  "Misconfigured Access Control": {
    impact:
      "Incorrect permissions could allow users to reach resources or administrative functions outside their role.",
    remediation:
      "Audit authorization rules on the affected endpoints, enforce deny-by-default checks server-side, and re-test with role-based test accounts.",
  },
  "Deprecated Dependency": {
    impact:
      "The library no longer receives security updates, so newly discovered issues will remain unpatched indefinitely.",
    remediation:
      "Migrate to the maintained successor library and pin the new version in the dependency lockfile.",
  },
};
