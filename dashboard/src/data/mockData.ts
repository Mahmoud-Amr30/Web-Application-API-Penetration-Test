import type {
  AppNotification,
  Asset,
  Severity,
  TrendPoint,
  Vulnerability,
  VulnerabilityCategory,
} from "../types";
import { CATEGORY_GUIDES } from "../types";

/**
 * ============================================================
 *  DEPI PROJECT 2 — AUTHORIZED DVWA LAB DATA
 *
 *  Target: DVWA v1.10 Development, local Podman/Docker lab
 *  Base URL: http://127.0.0.1:8080
 *
 *  Every finding below is transcribed from the team's sanitized
 *  reports in this repository (`week_two/`, `week3-dvwa/`).
 *
 *  Sanitization rules applied:
 *  - Session cookies and CSRF token values are never stored.
 *  - Password values and password hashes are never stored.
 *  - CVSS scores/vectors are included only when the report scored them.
 *  - Evidence references point only to files that exist in the repo.
 * ============================================================
 */

export interface InventorySummary {
  /** Number of real DVWA lab modules/assets in scope (not a fictional estate). */
  totalAssets: number;
  /** Logical assets tracked in this dashboard. */
  trackedAssets: number;
  /** Illustrative posture baseline for the local lab; not a production risk score. */
  postureBaseline: number;
}

export const INVENTORY: InventorySummary = {
  totalAssets: 14,
  trackedAssets: 14,
  postureBaseline: 45,
};

export const assets: Asset[] = [
  { id: "dvwa-app", name: "DVWA v1.10 base app", type: "Web Application", environment: "development", owner: "DEPI Team", lastAssessed: "2026-12-08", instances: 1 },
  { id: "dvwa-sqli", name: "SQL Injection module", type: "Web Application", environment: "development", owner: "DEPI Team", lastAssessed: "2026-12-08", instances: 1 },
  { id: "dvwa-sqli-blind", name: "SQL Injection (Blind) module", type: "Web Application", environment: "development", owner: "DEPI Team", lastAssessed: "2026-12-08", instances: 1 },
  { id: "dvwa-exec", name: "Command Injection module", type: "Web Application", environment: "development", owner: "DEPI Team", lastAssessed: "2026-12-08", instances: 1 },
  { id: "dvwa-xss-r", name: "XSS (Reflected) module", type: "Web Application", environment: "development", owner: "DEPI Team", lastAssessed: "2026-12-08", instances: 1 },
  { id: "dvwa-xss-s", name: "XSS (Stored) module", type: "Web Application", environment: "development", owner: "DEPI Team", lastAssessed: "2026-12-08", instances: 1 },
  { id: "dvwa-csrf", name: "CSRF module", type: "Web Application", environment: "development", owner: "DEPI Team", lastAssessed: "2026-12-08", instances: 1 },
  { id: "dvwa-fi", name: "File Inclusion module", type: "Web Application", environment: "development", owner: "DEPI Team", lastAssessed: "2026-12-08", instances: 1 },
  { id: "dvwa-upload", name: "File Upload module", type: "Web Application", environment: "development", owner: "DEPI Team", lastAssessed: "2026-12-08", instances: 1 },
  { id: "dvwa-brute", name: "Brute Force module", type: "Web Application", environment: "development", owner: "DEPI Team", lastAssessed: "2026-12-08", instances: 1 },
  { id: "dvwa-weak-id", name: "Weak Session IDs module", type: "Web Application", environment: "development", owner: "DEPI Team", lastAssessed: "2026-12-08", instances: 1 },
  { id: "dvwa-login", name: "Login & session flow", type: "Web Application", environment: "development", owner: "DEPI Team", lastAssessed: "2026-12-08", instances: 1 },
  { id: "dvwa-db", name: "MariaDB (DVWA schema)", type: "Database", environment: "development", owner: "DEPI Team", lastAssessed: "2026-12-08", instances: 1 },
  { id: "dvwa-container", name: "dvwa container (Podman/Docker)", type: "Container", environment: "development", owner: "DEPI Team", lastAssessed: "2026-12-08", instances: 1 },
];

/** Simple seeded PRNG so the derived trend series is stable between reloads. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Normalize an ISO date string to a Date at midnight UTC. */
function asUtcDate(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

function toIsoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * Builds a trend series from the current open counts. The DEPI reports do not
 * contain a historical scan feed, so this chart is explicitly derived from the
 * current dataset rather than presented as captured history.
 */
export function buildTrend(days: 7 | 30 | 90, current: Record<Severity, number>): TrendPoint[] {
  const rand = mulberry32(42);
  const today = asUtcDate(toIsoDate(new Date()));
  const points: TrendPoint[] = [];
  let crit = current.critical;
  let high = current.high;
  let medium = current.medium;

  const drift = (value: number, base: number): number => {
    if (value <= 0) return value;
    const delta = rand() < 0.4 ? 1 : 0;
    return Math.max(0, Math.min(base, value - delta));
  };

  const base: Record<"critical" | "high" | "medium", number> = {
    critical: Math.max(1, current.critical + 1),
    high: Math.max(2, current.high + 2),
    medium: Math.max(2, current.medium + 2),
  };

  for (let i = 0; i < days; i++) {
    points.push({
      date: toIsoDate(new Date(today.getTime() - i * 86400000)),
      critical: crit,
      high: high,
      medium: medium,
    });
    const patchDay = i % 14 === 6;
    crit = drift(crit + (patchDay && crit < base.critical && rand() < 0.5 ? 1 : 0), base.critical);
    high = drift(high + (patchDay && high < base.high && rand() < 0.6 ? 1 : 0), base.high);
    medium = drift(medium + (patchDay && medium < base.medium && rand() < 0.4 ? 1 : 0), base.medium);
  }
  return points.reverse();
}

type VulnOverrides = Partial<
  Omit<
    Vulnerability,
    "id" | "title" | "severity" | "category" | "assetId" | "discovered" | "status" | "description"
  >
>;

function vuln(
  id: string,
  title: string,
  severity: Severity,
  category: VulnerabilityCategory,
  assetId: string,
  discovered: string,
  status: Vulnerability["status"],
  description: string,
  overrides: VulnOverrides = {},
): Vulnerability {
  const guide = CATEGORY_GUIDES[category];
  return {
    id,
    title,
    cve: null,
    cvss: null,
    severity,
    category,
    assetId,
    discovered,
    status,
    description,
    impact: guide.impact,
    remediation: guide.remediation,
    source: "DEPI Project 2 — sanitized DVWA lab report",
    cvssVector: null,
    ...overrides,
  };
}

export const vulnerabilities: Vulnerability[] = [
  /* ======================================================================
   * WEEK 2 — SQL INJECTION
   * ==================================================================== */
  vuln(
    "DVWA-SQLI-01",
    "SQL injection in the User ID lookup exposes the users table",
    "medium",
    "SQL Injection",
    "dvwa-sqli",
    "2026-12-08",
    "open",
    "The User ID lookup at /vulnerabilities/sqli/ concatenates the id parameter into SQL at Low, Medium and High. A single quote produced a verbose MariaDB error, Boolean payloads returned all five users, and a UNION payload read usernames plus password hashes (redacted). Independent reviewer sign-off is still pending.",
    {
      cvss: 6.5,
      week: "Week 2",
      endpoint: "http://127.0.0.1:8080/vulnerabilities/sqli/",
      securityLevels: ["Low", "Medium", "High"],
      cvssVector: "CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N",
      verificationStatus: "Reported (Pending Review)",
      source: "DEPI Project 2 — week_two/sql-injection/dvwa-sqli-report.md",
      impact:
        "An authenticated user can read arbitrary data reachable by the application database account, including the users table and unsalted MD5 password hashes. No data modification or authentication bypass was demonstrated.",
      remediation:
        "Replace string concatenation with prepared statements and bind the identifier as an integer. Validate with FILTER_VALIDATE_INT, disable verbose SQL errors, and use a least-privilege database account.",
      payloads: [
        {
          level: "Low",
          method: "GET /vulnerabilities/sqli/",
          payload: "1' OR '1'='1",
          observedResult:
            "Five user records returned: admin, Gordon Brown, Hack Me, Pablo Picasso and Bob Smith. The ID field echoed the injected payload.",
          whyValid:
            "The single quote closes the quoted string literal. OR '1'='1' makes the WHERE clause true for every row, so all five records are returned. The input is concatenated directly into the SQL string.",
        },
        {
          level: "Medium",
          method: "POST /vulnerabilities/sqli/ (Burp-modified dropdown)",
          payload: "1 OR 1 = 1",
          observedResult:
            "Five user records returned, matching the Low-level result. The client-side dropdown was bypassed by editing the POST body in Burp Suite.",
          whyValid:
            "The identifier is used in an unquoted numeric context. mysqli_real_escape_string() only escapes quote characters, so OR 1 = 1 still evaluates as SQL syntax and bypasses the escaping.",
        },
        {
          level: "High",
          method: "POST session-input.php then GET /vulnerabilities/sqli/",
          payload: "1' UNION SELECT user, password FROM users #",
          observedResult:
            "Five usernames returned with the password column redacted. The original query row (admin/admin) also appears before the UNION rows.",
          whyValid:
            "The session value is trusted and concatenated into a quoted query. The injected UNION has the same column count and compatible types; # comments out the remainder of the original query.",
        },
      ],
      pocSteps: [
        "Authenticate to the local DVWA instance at http://127.0.0.1:8080 and set the security level to Low, Medium or High.",
        "Open the SQL Injection module at /vulnerabilities/sqli/ and submit id=1 to confirm the baseline record.",
        "At Low, submit 1' to observe the verbose MariaDB syntax error, then submit 1' OR '1'='1 and count the five returned records.",
        "At Medium, intercept the POST request in Burp Suite, replace the dropdown value with 1 OR 1 = 1, and forward it.",
        "At High, use /vulnerabilities/sqli/session-input.php to store 1' UNION SELECT user, password FROM users # in the session, then load the module.",
        "Record the result with hashes redacted and confirm that no cookie or session value is visible in the committed evidence.",
      ],
      rootCause:
        "At every level the identifier is interpolated into a SQL string before execution. Medium adds mysqli_real_escape_string(), but the value is used in an unquoted numeric context, so escaping does not prevent injection. High trusts a session value that originated from user input.",
      codeFixExample: `<?php
$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
if ($id === false || $id === null) {
    http_response_code(400);
    exit('Invalid user ID.');
}

$stmt = $db->prepare('SELECT first_name, last_name FROM users WHERE user_id = ?');
$stmt->bind_param('i', $id);
$stmt->execute();
$result = $stmt->get_result();

while ($row = $result->fetch_assoc()) {
    echo htmlspecialchars($row['first_name'], ENT_QUOTES, 'UTF-8');
    echo ' ';
    echo htmlspecialchars($row['last_name'], ENT_QUOTES, 'UTF-8');
}
$stmt->close();`,
      evidenceRefs: [
        "week_two/sql-injection/SCR-001-sqli-low-baseline.png",
        "week_two/sql-injection/SCR-002-sqli-low-error.png",
        "week_two/sql-injection/SCR-003-sqli-low-exploit.png",
        "week_two/sql-injection/SCR-005-sqli-medium-exploit.png",
        "week_two/sql-injection/SCR-007-sqli-high-exploit.png",
      ],
    },
  ),

  /* ======================================================================
   * WEEK 2 — BLIND SQL INJECTION
   * ==================================================================== */
  vuln(
    "DVWA-BLIND-01",
    "Boolean-based blind SQL injection in the User ID existence check",
    "medium",
    "Blind SQL Injection",
    "dvwa-sqli-blind",
    "2026-12-08",
    "open",
    "The Blind SQL Injection module at /vulnerabilities/sqli_blind/ reduces query output to an exists/MISSING message. True and false conditions change that message, creating a Boolean oracle at Low, Medium and High. The Medium result pane was not separately captured, so the report records that case as partial. No timing-based extraction is claimed.",
    {
      cvss: 6.5,
      week: "Week 2",
      endpoint: "http://127.0.0.1:8080/vulnerabilities/sqli_blind/",
      securityLevels: ["Low", "Medium", "High"],
      cvssVector: "CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N",
      verificationStatus: "Partial Evidence",
      source: "DEPI Project 2 — week_two/sql-injection-blind/dvwa-blind-sqli-report.md",
      impact:
        "An attacker can infer arbitrary database content one true/false question at a time, including schema names, usernames and credential material. The channel is slower than UNION injection but supports the same class of confidentiality loss.",
      remediation:
        "Bind the identifier as an integer parameter, return a uniform response for malformed input, and monitor repeated existence-check patterns. Hiding the message alone is not a fix.",
      payloads: [
        {
          level: "Low",
          method: "GET /vulnerabilities/sqli_blind/",
          payload: "1' AND SUBSTRING(database(),1,1)='d",
          observedResult:
            "User ID exists in the database. The false condition 1' AND '1'=2 returned MISSING, and the negative control id=99 also returned MISSING.",
          whyValid:
            "The injected Boolean condition controls whether a row matches. The two-state existence message leaks one bit per request; the false condition matching the negative control proves the condition is being evaluated.",
        },
        {
          level: "Medium",
          method: "POST /vulnerabilities/sqli_blind/ (Burp-modified dropdown)",
          payload: "1 AND ASCII(SUBSTRING(database(),1,1))=100",
          observedResult:
            "Tester-reported: User ID exists in the database. The modified POST request is captured in SCR-004, but the rendered response pane was not separately captured.",
          whyValid:
            "The value is used in an unquoted numeric context. ASCII('d') is 100, so the condition is true. mysqli_real_escape_string() does not constrain a numeric expression.",
        },
        {
          level: "High",
          method: "Cookie id via cookie-input.php then GET /vulnerabilities/sqli_blind/",
          payload: "1' AND SUBSTRING(database(),1,1)='d",
          observedResult:
            "User ID exists in the database. The result page and the cookie-input payload popup are captured in SCR-009.",
          whyValid:
            "The cookie value is concatenated into a quoted SQL query. Cookie input is attacker-controlled even though it is stored by the application, so the injected condition is evaluated.",
        },
      ],
      pocSteps: [
        "Authenticate to DVWA and set the security level to Low.",
        "Submit id=1 as the true baseline and id=99 as the false negative control; record the two messages.",
        "Submit 1' AND '1'=2 and confirm it matches the MISSING response.",
        "Submit 1' AND SUBSTRING(database(),1,1)='d and confirm it matches the exists response.",
        "Repeat through the Medium POST vector and the High cookie vector; note that the Medium result pane was not separately captured.",
        "Do not claim timing-based extraction: the report did not measure response timing.",
      ],
      rootCause:
        "The identifier is concatenated into SQL at every level. The module hides the query output, but the truth value of the injected condition still controls the response message. Blindness reduces the bandwidth of the leak, not its existence.",
      codeFixExample: `<?php
$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
if ($id === false || $id === null) {
    http_response_code(400);
    exit('Invalid user ID.');
}

$stmt = $db->prepare('SELECT 1 FROM users WHERE user_id = ? LIMIT 1');
$stmt->bind_param('i', $id);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows > 0) {
    echo 'User ID exists in the database.';
} else {
    echo 'User ID is MISSING from the database.';
}
$stmt->close();`,
      evidenceRefs: [
        "week_two/sql-injection-blind/SCR-001-sqli-blind-low-baseline.png",
        "week_two/sql-injection-blind/SCR-002-sqli-blind-low-exploit.png",
        "week_two/sql-injection-blind/SCR-004-sqli-blind-medium-exploit.png",
        "week_two/sql-injection-blind/SCR-007-sqli-blind-low-negative-control.png",
        "week_two/sql-injection-blind/SCR-008-sqli-blind-low-false-condition.png",
        "week_two/sql-injection-blind/SCR-009-sqli-blind-high-result.png",
      ],
    },
  ),

  /* ======================================================================
   * WEEK 2 — OS COMMAND INJECTION
   * ==================================================================== */
  vuln(
    "DVWA-CMDI-01",
    "OS command injection in the ping utility executes commands as www-data",
    "high",
    "OS Command Injection",
    "dvwa-exec",
    "2026-11-30",
    "open",
    "The ping form at /vulnerabilities/exec/ concatenates the ip parameter into shell_exec(). Low has no filter, Medium removes only && and ;, and High uses a whitespace-sensitive blacklist. All three levels returned www-data for whoami, and a literal newline bypassed every level.",
    {
      cvss: 8.8,
      week: "Week 2",
      endpoint: "http://127.0.0.1:8080/vulnerabilities/exec/",
      securityLevels: ["Low", "Medium", "High"],
      cvssVector: "CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H",
      verificationStatus: "Confirmed",
      source: "DEPI Project 2 — week_two/command-injection/dvwa-command-injection-report.md",
      impact:
        "An authenticated remote user can execute arbitrary operating-system commands as www-data, compromising confidentiality, integrity and availability of the container and its data.",
      remediation:
        "Validate the complete input as an IP address with FILTER_VALIDATE_IP and avoid the shell entirely by passing an argument array to proc_open(). Run the service with least privilege and disable dangerous PHP functions where possible.",
      payloads: [
        {
          level: "Low",
          method: "POST /vulnerabilities/exec/ (ip parameter)",
          payload: "127.0.0.1 && whoami",
          observedResult:
            "Ping output followed by www-data. The id command returned uid=33(www-data) gid=33(www-data) groups=33(www-data).",
          whyValid:
            "&& is a shell AND-list. shell_exec() passes the whole concatenated string to /bin/sh, so whoami executes after the ping command.",
        },
        {
          level: "Medium",
          method: "POST /vulnerabilities/exec/ (ip parameter)",
          payload: "127.0.0.1 | whoami",
          observedResult:
            "www-data returned as the only output. The single-ampersand and newline variants also returned www-data.",
          whyValid:
            "The blacklist removes only && and ;, leaving the pipe operator intact. The shell runs ping and pipes its output into whoami, which ignores stdin and prints www-data.",
        },
        {
          level: "High",
          method: "POST /vulnerabilities/exec/ (ip parameter)",
          payload: "127.0.0.1|whoami",
          observedResult:
            "www-data returned. The spaced-pipe payload 127.0.0.1 | whoami was blocked, and the literal newline variant still returned www-data.",
          whyValid:
            "The High blacklist entry '| ' requires a literal trailing space, so removing the space leaves the pipe intact. A newline is not filtered at any level and is a valid POSIX command separator.",
        },
      ],
      pocSteps: [
        "Authenticate to DVWA and set the security level to Low.",
        "Open /vulnerabilities/exec/ and submit 127.0.0.1 as the benign baseline.",
        "Submit 127.0.0.1 && whoami and confirm www-data appears after the ping output.",
        "Switch to Medium and submit 127.0.0.1 | whoami; then switch to High and submit 127.0.0.1|whoami.",
        "Test the newline variant at each level to show that it bypasses all three blacklists.",
        "Use only read-only commands (whoami, id, uname -a); do not attempt persistence or lateral movement.",
      ],
      rootCause:
        "User input and shell syntax occupy the same string passed to shell_exec(). The shell parses the concatenated string after PHP has built it, so metacharacters in the ip parameter are interpreted as command syntax. Blacklist-based str_replace() is structurally unable to secure this.",
      codeFixExample: `<?php
$target = $_POST['ip'] ?? '';

if (filter_var($target, FILTER_VALIDATE_IP) === false) {
    http_response_code(400);
    exit('Invalid IP address.');
}

$descriptors = [
    1 => ['pipe', 'w'],
    2 => ['pipe', 'w'],
];

$process = proc_open(
    ['/bin/ping', '-c', '4', $target],
    $descriptors,
    $pipes
);

if (!is_resource($process)) {
    http_response_code(500);
    exit('Unable to run ping.');
}

$stdout = stream_get_contents($pipes[1]);
$stderr = stream_get_contents($pipes[2]);
fclose($pipes[1]);
fclose($pipes[2]);
$exitCode = proc_close($process);

echo htmlspecialchars($stdout, ENT_QUOTES, 'UTF-8');`,
      evidenceRefs: [
        "week_two/command-injection/Vulnerability^% Command_Injection_low.png",
        "week_two/command-injection/Vulnerability^% Command_Injection_Mediuam.png",
        "week_two/command-injection/Vulnerability^% Command _Injection_High.png",
        "week_two/command-injection/vulnerabilities_execsource_low.png",
        "week_two/command-injection/vulnerabilities_execsource_Mediuam.png",
        "week_two/command-injection/vulnerabilities_execsource_High.png",
      ],
    },
  ),

  /* ======================================================================
   * WEEK 2 — REFLECTED XSS
   * ==================================================================== */
  vuln(
    "DVWA-XSSR-01",
    "Reflected XSS in the name parameter executes event-handler payloads",
    "medium",
    "Cross-Site Scripting",
    "dvwa-xss-r",
    "2026-11-20",
    "open",
    "The name parameter at /vulnerabilities/xss_r/ is reflected without context-aware encoding. A script payload and an image onerror payload both produced JavaScript alerts at Low; the image payload also executed at Medium and High. The High script-tag attempt is inconclusive because Burp returned a proxy error, not a server block. The report does not assign a CVSS score.",
    {
      week: "Week 2",
      endpoint: "http://127.0.0.1:4280/vulnerabilities/xss_r/",
      securityLevels: ["Low", "Medium", "High"],
      cvssVector: null,
      verificationStatus: "Partial Evidence",
      source: "DEPI Project 2 — week_two/xss-reflected/README.md",
      impact:
        "An attacker can craft a link that executes script in a victim's browser, enabling session theft, request forgery and page defacement. The demonstrated impact is client-side script execution; no session hijack was performed.",
      remediation:
        "Apply context-aware output encoding to the name value before rendering it, avoid inline event handlers, and add a restrictive Content-Security-Policy as defence in depth.",
      payloads: [
        {
          level: "Low",
          method: "GET /vulnerabilities/xss_r/?name=...",
          payload: "<script>alert('Reflected XSS')</script>",
          observedResult:
            "A JavaScript alert reading Reflected XSS appeared, and the URL-encoded payload was visible in the name query parameter.",
          whyValid:
            "The name parameter is echoed into HTML without encoding, so the browser parses the attacker-controlled tag as executable script.",
        },
        {
          level: "Medium",
          method: "GET /vulnerabilities/xss_r/?name=...",
          payload: "<img src=x onerror=alert('XSS')>",
          observedResult:
            "A JavaScript alert reading XSS appeared; after dismissal the page showed Hello followed by a broken-image icon.",
          whyValid:
            "The Medium filter strips only the literal <script> substring. An image tag with an onerror handler does not contain that substring, so it survives and executes.",
        },
        {
          level: "High",
          method: "GET /vulnerabilities/xss_r/?name=...",
          payload: "<img src=x onerror=alert('XSS')>",
          observedResult:
            "A JavaScript alert reading XSS appeared with security=high. The plain script-tag attempt is inconclusive because Burp reported 'No response received from remote server'.",
          whyValid:
            "The High filter does not neutralise the image event handler. The report explicitly does not claim the script-tag result was blocked, because the only capture was a proxy error rather than an HTTP response.",
        },
      ],
      pocSteps: [
        "Authenticate to DVWA and set the security level to Low.",
        "Open the XSS (Reflected) module and submit <script>alert('Reflected XSS')</script> in the name field.",
        "Confirm the alert appears and capture the raw GET request in Burp Suite.",
        "Switch to Medium and submit <img src=x onerror=alert('XSS')>; confirm the alert bypasses the <script> substring filter.",
        "Switch to High and repeat the image payload; record the alert. Do not claim the script-tag test was blocked — repeat it if a clean response is needed.",
      ],
      rootCause:
        "User input is reflected into HTML without context-aware output encoding. The Medium filter is a literal substring blacklist that only blocks the exact <script> string, and the High filter still permits event-handler attributes.",
      codeFixExample: `<?php
$name = $_GET['name'] ?? '';

// Context-aware output encoding: HTML body context.
$safeName = htmlspecialchars($name, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');

echo '<p>Hello ' . $safeName . '</p>';

// Defence in depth: avoid inline handlers and send a restrictive CSP.
header("Content-Security-Policy: default-src 'self'; script-src 'self'");`,
      evidenceRefs: [
        "week_two/xss-reflected/image3.png",
        "week_two/xss-reflected/image8.png",
        "week_two/xss-reflected/image13.png",
        "week_two/xss-reflected/image19.png",
        "week_two/xss-reflected/image20.png",
      ],
    },
  ),

  /* ======================================================================
   * WEEK 2 — STORED XSS
   * ==================================================================== */
  vuln(
    "DVWA-XSSS-01",
    "Stored XSS in the guestbook executes for every visitor at Low",
    "high",
    "Cross-Site Scripting",
    "dvwa-xss-s",
    "2026-11-20",
    "open",
    "The guestbook at /vulnerabilities/xss_s/ stores the Name and Message fields and renders them to every visitor. At Low the script payload fired on load, on reload and in a second tab with no query string. Medium and High stripped the tags and no alert fired. The report does not assign a CVSS score.",
    {
      week: "Week 2",
      endpoint: "http://127.0.0.1:4280/vulnerabilities/xss_s/",
      securityLevels: ["Low", "Medium", "High"],
      cvssVector: null,
      verificationStatus: "Confirmed",
      source: "DEPI Project 2 — week_two/xss-stored/README.md",
      impact:
        "A stored payload executes in the browser of any authenticated visitor who loads the guestbook, enabling persistent session theft, request forgery and defacement. The demonstrated impact is persistent script execution.",
      remediation:
        "Encode stored values at render time with htmlspecialchars(), validate input, and deploy a restrictive CSP. Do not rely on input filtering alone.",
      payloads: [
        {
          level: "Low",
          method: "POST /vulnerabilities/xss_s/ (txtName, mtMessage)",
          payload: "<script>alert('Stored XSS')</script>",
          observedResult:
            "The alert fired on page load, again on a fresh reload, and independently in a second tab at the same URL with no query string.",
          whyValid:
            "The guestbook stores raw HTML and renders it to every visitor without output encoding, so the script executes from stored data rather than from the URL.",
        },
        {
          level: "Medium",
          method: "POST /vulnerabilities/xss_s/ (txtName, mtMessage)",
          payload: "<script>alert('Stored XSS')</script>",
          observedResult:
            "No alert. The entry rendered as 'alert('Stored XSS')S' with the script tags removed.",
          whyValid:
            "The Medium filter strips the script tags, leaving inert text. This is a block, not a bypass; the report records no alert at this level.",
        },
        {
          level: "High",
          method: "POST /vulnerabilities/xss_s/ (txtName, mtMessage)",
          payload: "<img src=x onerror=alert('XSS')>",
          observedResult:
            "No alert. The entire img tag was removed and the stored message appeared blank.",
          whyValid:
            "High performs tag-agnostic stripping for the Message field; the report records both the script and image payloads as neutralised at this level.",
        },
      ],
      pocSteps: [
        "Authenticate to DVWA and set the security level to Low.",
        "Open the XSS (Stored) guestbook and submit Name=Attacker with the script payload in the Message field.",
        "Confirm the alert fires on load, on reload, and in a second tab with no query string.",
        "Switch to Medium and resubmit the script payload; confirm the tags are stripped and no alert fires.",
        "Switch to High and submit the image onerror payload; confirm the entire tag is removed.",
        "Clear the guestbook between levels so entries do not carry over.",
      ],
      rootCause:
        "At Low the guestbook stores raw HTML and renders it to all visitors. Medium and High apply tag stripping, but the underlying design still relies on input filtering rather than context-aware output encoding.",
      codeFixExample: `<?php
$name = $_POST['txtName'] ?? '';
$message = $_POST['mtMessage'] ?? '';

// Store the raw values only if your business logic requires it,
// then encode at render time in HTML body context.
$safeName = htmlspecialchars($name, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$safeMessage = htmlspecialchars($message, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');

echo '<div class="guestbook-entry">';
echo '<strong>' . $safeName . '</strong>';
echo '<p>' . $safeMessage . '</p>';
echo '</div>';

header("Content-Security-Policy: default-src 'self'; script-src 'self'");`,
      evidenceRefs: [
        "week_two/xss-stored/image3.png",
        "week_two/xss-stored/image7.png",
        "week_two/xss-stored/image13.png",
        "week_two/xss-stored/image22.png",
        "week_two/xss-stored/image26.png",
      ],
    },
  ),

  /* ======================================================================
   * WEEK 2 — CSRF
   * ==================================================================== */
  vuln(
    "DVWA-CSRF-01",
    "CSRF on the password-change endpoint enables account takeover",
    "high",
    "Cross-Site Request Forgery",
    "dvwa-csrf",
    "2026-11-23",
    "open",
    "The password-change endpoint at /vulnerabilities/csrf/ accepted a direct state-changing request at Low with no anti-CSRF token or Referer enforcement. At Medium, a same-origin Stored XSS chain produced 'Password Changed.' At High a token is present and renewed, but replay of a consumed token was not tested and the report notes that same-origin XSS can read the current token.",
    {
      cvss: 8.8,
      week: "Week 2",
      endpoint: "http://127.0.0.1:8080/vulnerabilities/csrf/",
      securityLevels: ["Low", "Medium", "High"],
      cvssVector: "CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:U/C:H/I:H/A:H",
      verificationStatus: "Confirmed",
      source:
        "DEPI Project 2 — week_two/csrf/CSRF_Report.md and week_two/csrf/DVWA_CSRF_High_XSS_Assessment.md",
      impact:
        "An attacker who can make an authenticated victim issue the request can change the account password and lock the legitimate user out. The confirmed impact is unauthorised password change; account takeover beyond that action was not demonstrated.",
      remediation:
        "Require POST for password changes, enforce a per-session anti-CSRF token, validate Origin/Referer as supplemental checks, and require the current password before accepting a new one.",
      payloads: [
        {
          level: "Low",
          method: "GET /vulnerabilities/csrf/ (Burp-intercepted request)",
          payload: "password_new=[REDACTED]&password_conf=[REDACTED]&Change=Change",
          observedResult:
            "Password Changed. confirmed after the request parameters were modified and forwarded.",
          whyValid:
            "No anti-CSRF token or Referer validation is enforced. The endpoint processes the state-changing password change directly from the request.",
        },
        {
          level: "Medium",
          method: "Stored XSS chain from /vulnerabilities/xss_s/ to /vulnerabilities/csrf/",
          payload: "<img src=x onerror=...> (URL-encoded; exact payload redacted)",
          observedResult:
            "HTTP 200 OK with 'Password Changed.' The password was updated through the same-origin chained request.",
          whyValid:
            "Script running in the application origin issues the request with the victim's session and a same-origin Referer, so Referer-only validation does not prevent the chained action. Direct cross-site Medium exploitability was not verified.",
        },
        {
          level: "High",
          method: "GET /vulnerabilities/csrf/ with user_token",
          payload:
            "password_new=[REDACTED]&password_conf=[REDACTED]&Change=Change&user_token=[REDACTED]",
          observedResult:
            "Password Changed. The response form contained a different token, but replaying the consumed token was not tested.",
          whyValid:
            "A valid current token was accepted. The report does not claim single-use enforcement; same-origin XSS can read the current token, so tokens do not compensate for an XSS flaw on the same origin.",
        },
      ],
      pocSteps: [
        "Authenticate to DVWA and set the security level to Low.",
        "Open /vulnerabilities/csrf/ and submit a password change while Burp Suite is intercepting.",
        "Modify password_new and password_conf to attacker-chosen values and forward the request.",
        "Confirm the Password Changed. response; record that no anti-CSRF token or Referer check was required.",
        "At Medium, submit a Stored XSS payload that issues the same-origin password-change request and confirm the response.",
        "At High, inspect the user_token lifecycle and do not claim replay protection without a replay test.",
      ],
      rootCause:
        "The password change is reachable via GET and, at Low, has no anti-CSRF token. Medium relies on Referer validation, which same-origin XSS bypasses. High validates a token but does not demonstrate replay protection and still trusts same-origin script context.",
      codeFixExample: `<?php
session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit('POST required.');
}

$token = $_POST['csrf_token'] ?? '';
if (!hash_equals($_SESSION['csrf_token'] ?? '', $token)) {
    http_response_code(403);
    exit('Invalid CSRF token.');
}

$current = $_POST['password_current'] ?? '';
$new     = $_POST['password_new'] ?? '';
$confirm = $_POST['password_conf'] ?? '';

if ($new !== $confirm || !password_verify($current, $storedHash)) {
    http_response_code(400);
    exit('Password change rejected.');
}

$newHash = password_hash($new, PASSWORD_ARGON2ID);
// UPDATE users SET password = ? WHERE user_id = ? (prepared statement)
unset($_SESSION['csrf_token']); // rotate after a sensitive action`,
      evidenceRefs: [
        "week_two/csrf/change_pass_Low.png",
        "week_two/csrf/CSRF_High_XSS_Low.png",
        "week_two/csrf/CSRF_High_password_changed.png",
        "week_two/csrf/password_chnged_CSRF.png",
        "week_two/csrf/the_referer_pass.png",
      ],
    },
  ),

  /* ======================================================================
   * WEEK 2 — LOCAL FILE INCLUSION / PATH TRAVERSAL
   * ==================================================================== */
  vuln(
    "DVWA-LFI-01",
    "Path traversal in the File Inclusion page parameter reads arbitrary files",
    "high",
    "Local File Inclusion",
    "dvwa-fi",
    "2026-11-20",
    "open",
    "The page parameter at /vulnerabilities/fi/ is used as a file path. At Low, ../../dvwa-test.txt returned PATH_TRAVERSAL_TEST_SUCCESS from a controlled test file. At Medium, the normal traversal payload was blocked but the nested ....//....//....//....//....//etc/passwd payload bypassed the single-pass ../ removal and displayed /etc/passwd. The report does not assign a CVSS score.",
    {
      week: "Week 2",
      endpoint: "http://127.0.0.1:8080/vulnerabilities/fi/?page=",
      securityLevels: ["Low", "Medium"],
      cvssVector: null,
      verificationStatus: "Confirmed",
      source:
        "DEPI Project 2 — week_two/file-inclusion/File inclusion – PoC (1).md and file inclusion medium.md",
      impact:
        "An attacker can traverse outside the intended directory and read files such as /etc/passwd, configuration files or credentials, depending on filesystem permissions. The test read a controlled file at Low and /etc/passwd at Medium.",
      remediation:
        "Use a fixed allowlist of permitted pages, canonicalize the resolved path with realpath(), and verify that it remains inside the intended base directory. Do not rely on string replacement of ../.",
      payloads: [
        {
          level: "Low",
          method: "GET /vulnerabilities/fi/?page=...",
          payload: "../../dvwa-test.txt",
          observedResult:
            "HTTP 200 OK; the response body contained PATH_TRAVERSAL_TEST_SUCCESS from the controlled test file.",
          whyValid:
            "The page parameter is passed to the file include without canonicalization, so ../ escapes the intended directory and reaches the test file.",
        },
        {
          level: "Medium",
          method: "GET /vulnerabilities/fi/?page=...",
          payload: "../../../../etc/passwd",
          observedResult:
            "Blocked by the Medium filter; the requested file contents were not displayed.",
          whyValid:
            "This is the control case: the single-pass filter removes ../ sequences, so the normal traversal payload fails.",
        },
        {
          level: "Medium",
          method: "GET /vulnerabilities/fi/?page=...",
          payload: "....//....//....//....//....//etc/passwd",
          observedResult:
            "HTTP 200 OK; /etc/passwd contents displayed, including root, daemon and www-data entries. The same contents were verified inside the Docker container.",
          whyValid:
            "The filter removes ../ once. The nested ....// sequence collapses back to ../ after replacement, bypassing the single-pass blacklist without any encoding tricks.",
        },
      ],
      pocSteps: [
        "Authenticate to DVWA and set the security level to Low.",
        "Open the File Inclusion page and intercept the page parameter in Burp Suite.",
        "Submit ../../dvwa-test.txt and confirm PATH_TRAVERSAL_TEST_SUCCESS in the response.",
        "Switch to Medium and submit ../../../../etc/passwd; confirm it is blocked.",
        "Submit ....//....//....//....//....//etc/passwd and confirm the /etc/passwd contents are displayed.",
        "Use only controlled lab files and /etc/passwd; do not read application secrets or credentials.",
      ],
      rootCause:
        "User input is used directly as a file path. Medium attempts to remove ../ with a single string replacement, which is bypassable with nested sequences and does not canonicalize the final path.",
      codeFixExample: `<?php
$allowed = [
    'file1.php' => __DIR__ . '/pages/file1.php',
    'file2.php' => __DIR__ . '/pages/file2.php',
    'file3.php' => __DIR__ . '/pages/file3.php',
];

$page = $_GET['page'] ?? '';

if (!array_key_exists($page, $allowed)) {
    http_response_code(400);
    exit('Invalid page.');
}

$base = realpath(__DIR__ . '/pages');
$path = realpath($allowed[$page]);

if ($path === false || strpos($path, $base . DIRECTORY_SEPARATOR) !== 0) {
    http_response_code(400);
    exit('Invalid page.');
}

include $path;`,
      evidenceRefs: [
        "week_two/file-inclusion/File inclusion – PoC (1).md",
        "week_two/file-inclusion/file inclusion medium.md",
        "week_two/file-inclusion/file inclusion.pdf",
      ],
    },
  ),

  /* ======================================================================
   * WEEK 2 — INSECURE FILE UPLOAD
   * ==================================================================== */
  vuln(
    "DVWA-UPLOAD-01",
    "File upload validation trusts the extension and client-supplied MIME type",
    "medium",
    "Insecure File Upload",
    "dvwa-upload",
    "2026-11-20",
    "open",
    "At Low the upload form accepted a text file renamed test.jpg, showing it relies on the filename extension rather than content. At Medium it rejected the text file normally but accepted the same content after the Content-Type was changed to image/png, showing it trusts the client-supplied MIME type. The report does not assign a CVSS score.",
    {
      week: "Week 2",
      endpoint: "http://127.0.0.1:8080/vulnerabilities/upload/",
      securityLevels: ["Low", "Medium"],
      cvssVector: null,
      verificationStatus: "Confirmed",
      source:
        "DEPI Project 2 — week_two/File upload/file upload (1).md and file upload mideum.md",
      impact:
        "Insufficient file validation may allow unexpected file types to be uploaded, depending on server controls. The demonstrated impact is acceptance of non-image content; code execution was not demonstrated because the upload directory was not shown to execute scripts.",
      remediation:
        "Validate the actual file content (magic bytes or a trusted image library), allowlist extensions, generate random filenames, store uploads outside the web root and disable execution in the upload directory.",
      payloads: [
        {
          level: "Low",
          method: "POST /vulnerabilities/upload/ (multipart, uploaded parameter)",
          payload: "filename=test.jpg with plain-text content",
          observedResult:
            "Upload accepted; the file existed in the uploads directory. Firefox could not display it as an image because the content was not a valid image.",
          whyValid:
            "Validation checks only the filename extension. The actual content is plain text, so renaming the file is enough to bypass the check.",
        },
        {
          level: "Medium",
          method: "POST /vulnerabilities/upload/ (multipart, uploaded parameter)",
          payload: "filename=test.txt with Content-Type changed to image/png",
          observedResult:
            "A normal text upload was rejected with 'We can only accept JPEG or PNG images.' After changing Content-Type to image/png, the file was accepted and found in /var/www/html/hackable/uploads/.",
          whyValid:
            "The server trusts the client-supplied MIME type instead of inspecting the file signature. Changing only the Content-Type header is enough to bypass the check.",
        },
      ],
      pocSteps: [
        "Authenticate to DVWA and set the security level to Low.",
        "Create a plain-text file named test.txt and upload it normally.",
        "Intercept the upload request in Burp Suite, change the filename to test.jpg, and forward it.",
        "Confirm the file is accepted and present in the uploads directory.",
        "Switch to Medium and upload test.txt normally; confirm the rejection message.",
        "Intercept the request, change Content-Type from text/plain to image/png, forward it, and confirm acceptance.",
      ],
      rootCause:
        "Upload validation trusts the filename extension (Low) or the client-supplied Content-Type (Medium). Neither level checks the actual file signature or decodes the file with a trusted image library.",
      codeFixExample: `<?php
$allowed = [
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
];

$tmp = $_FILES['uploaded']['tmp_name'] ?? '';
$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime = $finfo->file($tmp);

if (!isset($allowed[$mime]) || getimagesize($tmp) === false) {
    http_response_code(400);
    exit('Only valid JPEG or PNG images are accepted.');
}

$name = bin2hex(random_bytes(16)) . '.' . $allowed[$mime];
$destination = '/var/uploads/' . $name; // outside the web root

if (!move_uploaded_file($tmp, $destination)) {
    http_response_code(500);
    exit('Upload failed.');
}

// Serve uploads through a controller that sets Content-Type and
// Content-Disposition, and never executes files from the upload directory.`,
      evidenceRefs: [
        "week_two/File upload/file upload (1).md",
        "week_two/File upload/file upload mideum.md",
        "week_two/File upload/file upload (2).pdf",
      ],
    },
  ),

  /* ======================================================================
   * WEEK 3 — BRUTE FORCE
   * ==================================================================== */
  vuln(
    "DVWA-BRUTE-01",
    "Brute-forceable login accepts default credentials and exposes a response oracle",
    "high",
    "Insecure Authentication",
    "dvwa-brute",
    "2026-12-07",
    "open",
    "The login module at /vulnerabilities/brute/ accepts GET requests with credentials in the query string. At Low, a 51-password Intruder run identified the default lab credential via response length (4,741 bytes success vs 4,702–4,703 failure). Medium adds escaping and sleep(2); High adds a rotating user_token and random sleep. Both were still defeated by session-aware or concurrent Intruder configurations. Credential values are redacted.",
    {
      week: "Week 3",
      endpoint: "http://127.0.0.1:8080/vulnerabilities/brute/",
      securityLevels: ["Low", "Medium", "High"],
      cvssVector: null,
      verificationStatus: "Confirmed",
      source:
        "DEPI Project 2 — week3-dvwa/01-brute-force/findings/DVWA_Authentication_BruteForce_Report.md and level findings",
      impact:
        "An attacker can recover a valid account password and take over the account. In this lab the account is the synthetic admin user; in production the same weakness against a privileged account is a high-severity authentication compromise.",
      remediation:
        "Move authentication to POST over HTTPS, enforce stateful rate limiting and progressive lockout, require MFA for privileged accounts, remove default credentials, and normalise success/failure responses.",
      payloads: [
        {
          level: "Low",
          method: "GET /vulnerabilities/brute/ (username, password, Login)",
          payload: "username=admin&password=[wordlist candidate]&Login=Login",
          observedResult:
            "51-candidate Sniper run. Failure responses were 4,702–4,703 bytes; success was 4,741 bytes with 'Welcome to the password protected area admin'. The valid default lab credential was identified (value redacted).",
          whyValid:
            "No rate limiting, lockout, CAPTCHA or MFA. Credentials are in the URL, and the response length is a reliable success oracle even though both outcomes return HTTP 200.",
        },
        {
          level: "Medium",
          method: "GET /vulnerabilities/brute/ (Cluster Bomb, concurrent)",
          payload: "username=admin&password=[wordlist candidate]&Login=Login",
          observedResult:
            "The valid credential was recovered at request #15. Success was 4,749 bytes; failures were 4,711–4,712 bytes (credential value redacted).",
          whyValid:
            "sleep(2) is stateless and applied per request, so concurrent workers bypass the serial bottleneck. mysqli_real_escape_string() addresses SQL injection, not credential guessing.",
        },
        {
          level: "High",
          method: "GET /vulnerabilities/brute/ with rotating user_token (Pitchfork)",
          payload:
            "username=admin&password=[wordlist candidate]&Login=Login&user_token=[REDACTED]",
          observedResult:
            "A session-aware Pitchfork run with recursive token extraction and one concurrent request recovered the valid credential (value redacted).",
          whyValid:
            "The rotating token is returned in each response and can be parsed for the next request. A CSRF token is not a rate limit, and the randomized sleep is per request with no shared failure counter.",
        },
      ],
      pocSteps: [
        "Start the local DVWA instance and set the security level to Low.",
        "Open /vulnerabilities/brute/ and capture a login request in Burp Suite.",
        "Send the request to Intruder, target the password parameter, keep username=admin fixed, and load the 51-password wordlist.",
        "Sort results by response length and inspect the 4,741-byte outlier; replay it in Repeater to confirm the welcome message.",
        "Repeat at Medium with concurrency to show that sleep(2) is bypassable.",
        "Repeat at High with recursive user_token extraction and one concurrent request; redact the credential value in all evidence.",
      ],
      rootCause:
        "The login flow has no stateful rate limiting, lockout, MFA or response normalisation. Credentials are sent in GET query parameters, and success/failure are distinguishable by response length and body content. Medium's sleep(2) and High's token/random delay are stateless speed bumps, not rate limits.",
      codeFixExample: `<?php
session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit('POST required.');
}

$user = $_POST['username'] ?? '';
$pass = $_POST['password'] ?? '';
$ip   = $_SERVER['REMOTE_ADDR'] ?? 'unknown';

// Stateful rate limit shared across workers (Redis or equivalent).
$key = 'login:' . hash('sha256', $user . '|' . $ip);
if (rate_limit_exceeded($key, 5, 300)) {
    http_response_code(429);
    header('Retry-After: 300');
    exit('Too many attempts. Try again later.');
}

$stmt = $db->prepare('SELECT id, password_hash, mfa_secret FROM users WHERE username = ?');
$stmt->bind_param('s', $user);
$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();

if (!$row || !password_verify($pass, $row['password_hash'])) {
    record_failed_attempt($key);
    // Uniform response: do not reveal whether the username exists.
    exit('Invalid username or password.');
}

// Require MFA and regenerate the session after successful authentication.
session_regenerate_id(true);
$_SESSION['user_id'] = $row['id'];
record_success($key);`,
      evidenceRefs: [
        "week3-dvwa/01-brute-force/evidence/low/Low_Attack_Intruder.png",
        "week3-dvwa/01-brute-force/evidence/low/Low_attack_intruder_results.png",
        "week3-dvwa/01-brute-force/evidence/medium/Medium_Attack_Intruder_result.png",
        "week3-dvwa/01-brute-force/evidence/high/login-request_high.png",
        "week3-dvwa/01-brute-force/evidence/high/brute_attack_con_high.png",
        "week3-dvwa/01-brute-force/evidence/high/responses_brute_high.png",
      ],
    },
  ),

  /* ======================================================================
   * WEEK 3 — WEAK SESSION IDS
   * ==================================================================== */
  vuln(
    "DVWA-SESSION-01",
    "Predictable dvwaSession identifiers enable session hijacking",
    "medium",
    "Session Management",
    "dvwa-weak-id",
    "2026-12-08",
    "open",
    "The dvwaSession cookie is generated predictably. At Low it increments by one on every response; at Medium it is a 10-digit Unix timestamp that advances one second per request; at High it is a 32-character MD5-style hex value with no visible arithmetic or time relationship. Cookie values are redacted here. The report does not assign a CVSS score.",
    {
      week: "Week 3",
      endpoint: "http://127.0.0.1:4280/vulnerabilities/weak_id/",
      securityLevels: ["Low", "Medium", "High"],
      cvssVector: null,
      verificationStatus: "Confirmed",
      source:
        "DEPI Project 2 — week3-dvwa/02-weak-session-ids/findings/README.md and poc/Weak Session IDs PoC.md",
      impact:
        "Predictable session identifiers allow an attacker who observes one value to guess the next and hijack an authenticated session. The impact is bounded by the session's privileges and lifetime.",
      remediation:
        "Generate session identifiers with a cryptographically secure random source, regenerate on login, set HttpOnly/Secure/SameSite cookie attributes, and enforce idle and absolute timeouts.",
      payloads: [
        {
          level: "Low",
          method: "GET /vulnerabilities/weak_id/ (dvwaSession response cookie)",
          payload: "Reload the page repeatedly and compare consecutive dvwaSession values",
          observedResult:
            "The cookie increments by exactly one on each response. The observed sequence is redacted in this dashboard.",
          whyValid:
            "The session identifier is a plain sequential integer. The next value is the last observed value plus one, with no computation required.",
        },
        {
          level: "Medium",
          method: "GET /vulnerabilities/weak_id/ (dvwaSession response cookie)",
          payload: "Capture consecutive responses and compare dvwaSession with the Date header",
          observedResult:
            "The cookie is a 10-digit Unix timestamp; consecutive responses differ by one second. Values are redacted.",
          whyValid:
            "A timestamp-based identifier can be guessed within a time window without needing the previous cookie, especially if the attacker can estimate when the session started.",
        },
        {
          level: "High",
          method: "GET /vulnerabilities/weak_id/ (dvwaSession response cookie)",
          payload: "Capture several consecutive dvwaSession values and compare format/relationships",
          observedResult:
            "The cookie is a 32-character hex string consistent with an MD5 digest; no arithmetic or time-based relationship is visible. The value is redacted.",
          whyValid:
            "The High value is not predictable from observed traffic. Residual risk depends on the strength of the unseen hash seed, which is not visible from the cookie alone.",
        },
      ],
      pocSteps: [
        "Authenticate to DVWA and set the security level to Low.",
        "Open /vulnerabilities/weak_id/ with Burp Suite intercepting traffic.",
        "Reload the page several times and record the Set-Cookie dvwaSession value from each response.",
        "Confirm the Low values increment by one; do not store live cookie values in the report.",
        "Switch to Medium and confirm the value is a Unix timestamp that advances one second per request.",
        "Switch to High and confirm the 32-character hex value has no visible arithmetic or time relationship.",
      ],
      rootCause:
        "Low uses a sequential counter and Medium uses a Unix timestamp as the session identifier. Neither is generated from a cryptographically secure random source. High hashes to a 32-character value, but the report cannot verify the entropy of the unseen seed.",
      codeFixExample: `<?php
// Use PHP's native session handler with secure cookie settings.
ini_set('session.use_strict_mode', '1');
ini_set('session.use_only_cookies', '1');
ini_set('session.cookie_httponly', '1');
ini_set('session.cookie_secure', '1');
ini_set('session.cookie_samesite', 'Lax');

session_start();

// Regenerate the identifier after login and after privilege changes.
session_regenerate_id(true);

// If you must generate your own token, use a CSPRNG:
$token = bin2hex(random_bytes(32)); // 256 bits of entropy

// Enforce idle and absolute timeouts server-side.
if (time() - ($_SESSION['last_seen'] ?? 0) > 900) {
    session_unset();
    session_destroy();
    exit('Session expired.');
}
$_SESSION['last_seen'] = time();`,
      evidenceRefs: [
        "week3-dvwa/02-weak-session-ids/evidence/sequencer/Low 1.png",
        "week3-dvwa/02-weak-session-ids/evidence/sequencer/Low 2.png",
        "week3-dvwa/02-weak-session-ids/evidence/sequencer/Medium 1.png",
        "week3-dvwa/02-weak-session-ids/evidence/sequencer/High 1.png",
        "week3-dvwa/02-weak-session-ids/evidence/sequencer/High 2.png",
      ],
    },
  ),
];

export const notifications: AppNotification[] = [
  {
    id: "n1",
    kind: "digest",
    title: "Week 2 findings imported",
    detail:
      "SQLi, Blind SQLi, Command Injection, XSS Reflected/Stored, CSRF, LFI and File Upload are loaded with sanitized payloads and evidence links.",
    time: "just now",
    unread: true,
  },
  {
    id: "n2",
    kind: "critical_finding",
    title: "Reviewer sign-off still pending",
    detail:
      "SQLi and Blind SQLi are tester-verified, not team-Confirmed. The Blind Medium result pane was not separately captured.",
    time: "12 min ago",
    unread: true,
  },
  {
    id: "n3",
    kind: "scan",
    title: "Week 3 authentication testing started",
    detail:
      "Brute Force Low/Medium/High and Weak Session IDs are documented under week3-dvwa/. API collection and remaining access tests are pending.",
    time: "1 h ago",
    unread: true,
  },
  {
    id: "n4",
    kind: "asset",
    title: "14 real DVWA modules/assets tracked",
    detail:
      "The fictional enterprise inventory has been replaced with the local DVWA v1.10 lab at 127.0.0.1:8080.",
    time: "Today",
    unread: false,
  },
  {
    id: "n5",
    kind: "critical_finding",
    title: "XSS DOM and SSRF remain unassessed",
    detail:
      "These Week 2 areas are honestly marked pending in the deliverables readiness card; no result is claimed.",
    time: "Today",
    unread: false,
  },
  {
    id: "n6",
    kind: "digest",
    title: "Week 4 retest workspace is live",
    detail:
      "Resolve/reopen actions, developer remediation snippets and CSV handoff exports are available in this dashboard.",
    time: "2 days ago",
    unread: false,
  },
];

/** Which notification groups each Settings toggle controls. */
export const NOTIFICATION_TOGGLE_MAP: Record<
  "notifyCritical" | "notifyAssetChanges" | "notifyDigest",
  readonly AppNotification["kind"][]
> = {
  notifyCritical: ["critical_finding"],
  notifyAssetChanges: ["scan", "asset"],
  notifyDigest: ["digest"],
};
