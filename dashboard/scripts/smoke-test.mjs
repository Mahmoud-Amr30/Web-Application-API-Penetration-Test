import { chromium } from "playwright";
import fs from "node:fs";

const BASE = "http://localhost:4173";
let failures = 0;
const results = [];
function check(name, cond, extra = "") {
  results.push(`${cond ? "PASS" : "FAIL"}: ${name}${cond ? "" : ` — ${extra}`}`);
  if (!cond) failures++;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const consoleErrors = [];
page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));
page.on("pageerror", (e) => consoleErrors.push(String(e)));

await page.goto(BASE, { waitUntil: "networkidle" });

// 1. Brand + shell renders
check("brand renders", await page.locator(".brand-name").innerText().then(t => t.includes("Vuln")));

// 2. Metric cards
const metricValues = await page.locator(".metric-value").allInnerTexts();
check("metrics show 14 / 10 / 0 / 45", JSON.stringify(metricValues) === JSON.stringify(["14", "10", "0", "45/100"]), JSON.stringify(metricValues));

// 3. Severity distribution totals
const sevCounts = await page.locator(".sev-row .count").allInnerTexts();
check("severity counts 0/5/5/0", JSON.stringify(sevCounts) === JSON.stringify(["0", "5", "5", "0"]), JSON.stringify(sevCounts));

// 4. Table has rows + open drawer
await page.locator("table.findings tbody tr").first().click();
await page.waitForSelector(".drawer", { timeout: 3000 });
const drawerText = await page.locator(".drawer h2").first().innerText();
check("drawer opens with finding title", drawerText.length > 5, drawerText);

// 5. Resolve from drawer updates metrics
const firstRowSeverity = await page.locator(".drawer .sev-badge").first().innerText();
await page.locator(".drawer-foot button.btn").click();
await page.waitForTimeout(300);
const openAfterResolve = await page.locator(".metric-value").nth(1).innerText();
check("resolving updates open vulns metric (10→9)", openAfterResolve === "9", openAfterResolve);

// toast visible
check("toast shown after resolve", await page.locator(".toast").count() > 0);

// close drawer with Escape
await page.keyboard.press("Escape");
await page.waitForTimeout(200);
check("drawer closes on Escape", (await page.locator(".drawer").count()) === 0);

// reopen it if resolved (quick action)
await page.locator("table.findings tbody tr").first().hover();
await page.locator("table.findings tbody tr").first().locator(".rt").first().click();
await page.waitForTimeout(200);
const openAfterReopen = await page.locator(".metric-value").nth(1).innerText();
check("reopen restores metric to 10", openAfterReopen === "10", openAfterReopen);

// 6. Search filters results
await page.locator(".search input").fill("CSRF");
await page.waitForTimeout(300);
const footText = await page.locator(".table-foot span").first().innerText();
check("search filters table", /Showing \d+ of \d+/.test(footText) && !footText.includes("of 10 findings"), footText);
await page.locator(".search input").fill("");
await page.waitForTimeout(200);

// 7. Time range changes chart
await page.locator('.segmented button:has-text("7d")').click();
await page.waitForTimeout(200);
const ariaLabel = await page.locator(".trend-chart svg").getAttribute("aria-label");
check("7d range reflected in chart", ariaLabel.includes("7"), ariaLabel);
await page.locator('.segmented button:has-text("30d")').click();

// 8. Severity distribution click navigates to vulnerabilities view + filters
await page.locator(".sev-row").nth(1).click();
await page.waitForTimeout(300);
check("severity click switches view", await page.locator("h1").first().innerText().then(t => t === "Vulnerabilities"));
await page.waitForTimeout(200);

// status filter combine
await page.locator('select[aria-label="Filter by remediation status"]').selectOption("open");
await page.waitForTimeout(200);
const vulnFoot = await page.locator(".table-foot span").first().innerText();
check("severity+status filters combine (5 high, 5 open)", vulnFoot.includes("of 5"), vulnFoot);
await page.locator(".filter-bar .btn:has-text('Clear filters')").first().click();
await page.waitForTimeout(200);

// 9. CSV export from topbar
const [download] = await Promise.all([
  page.waitForEvent("download", { timeout: 5000 }),
  page.locator(".topbar .btn").click(),
]);
const dlPath = `/tmp/opencode/${download.suggestedFilename()}`;
await download.saveAs(dlPath);
const csv = fs.readFileSync(dlPath, "utf8").replace(/^\uFEFF/, "");
check("CSV downloads with valid header", csv.startsWith('"ID","Title","CVE","CVSS"') || csv.startsWith("ID,Title,CVE,CVSS"), csv.slice(0, 60));
check("CSV has data rows", csv.trim().split(/\r?\n/).length > 5, `rows=${csv.trim().split(/\r?\n/).length}`);

// 10. Notifications panel
await page.locator('.icon-btn[aria-haspopup="dialog"]').click();
await page.waitForSelector(".notif-panel");
const notifCount = await page.locator(".notif-item").count();
check("notification panel lists items", notifCount > 2, `count=${notifCount}`);
await page.keyboard.press("Escape");
await page.waitForTimeout(200);
check("notification panel closes on Escape", (await page.locator(".notif-panel").count()) === 0);

// 11. Assets view: nav + search + filters
await page.locator('.nav-item:has-text("Assets")').click();
await page.waitForTimeout(200);
const assetCards = await page.locator(".asset-card").count();
check("assets grid renders", assetCards > 8, `cards=${assetCards}`);
await page.locator('select[aria-label="Filter by environment"]').selectOption("development");
await page.waitForTimeout(200);
check("asset env filter narrows", (await page.locator(".asset-card").count()) === 14, await page.locator(".asset-card").count().then(String));
await page.locator(".filter-bar .btn:has-text('Clear filters')").click();
await page.waitForTimeout(200);

// 12. Reports + CSV
await page.locator('.nav-item:has-text("Reports")').click();
await page.waitForTimeout(200);
check("reports tables render", (await page.locator(".report-table").count()) >= 3, `${await page.locator(".report-table").count()}`);
const [dl2] = await Promise.all([
  page.waitForEvent("download", { timeout: 5000 }),
  page.locator(".btn:has-text('Export all findings')").click(),
]);
check("reports CSV download works", dl2.suggestedFilename().endsWith(".csv"), dl2.suggestedFilename());

// 13. Settings: theme + density + notification toggles
await page.locator('.nav-item:has-text("Settings")').click();
await page.waitForTimeout(200);
await page.locator('.radio-pills button:has-text("Graphite")').click();
await page.waitForTimeout(150);
check("theme switch applies", (await page.locator("html").getAttribute("data-theme")) === "graphite");
await page.locator('.radio-pills button:has-text("Compact")').click();
await page.waitForTimeout(100);
check("density switch applies", (await page.locator("html").getAttribute("data-density")) === "compact");
// notify toggle filters panel
await page.locator('.switch[aria-label="Critical finding alerts"]').click();
await page.locator('.topbar .icon-btn[aria-haspopup="dialog"]').click();
await page.waitForTimeout(200);
const afterToggles = await page.locator(".notif-item").count();
check("notify setting hides critical alerts", afterToggles < notifCount, `now=${afterToggles}`);

// 14. Empty state
await page.locator('.topbar .icon-btn[aria-haspopup="dialog"]').click(); // close panel
await page.locator('.nav-item:has-text("Vulnerabilities")').click();
await page.locator(".search input").fill("zzzz-not-a-real-finding-xyz");
await page.waitForTimeout(300);
check("empty state renders", await page.locator(".empty-state").count() === 1);
await page.locator(".empty-state .btn").click();
await page.waitForTimeout(200);
check("clear filters restores rows", (await page.locator("table.findings tbody tr").count()) > 0);

// 15. Mobile layout
await page.setViewportSize({ width: 480, height: 800 });
await page.waitForTimeout(300);
check("mobile menu button visible", await page.locator(".mobile-menu-btn").isVisible());
await page.locator(".mobile-menu-btn").click();
await page.waitForTimeout(300);
check("mobile sidebar opens", await page.locator(".sidebar.open").isVisible());
await page.locator('.nav-item:has-text("Assets")').click();
await page.waitForTimeout(300);
check("mobile nav closes sidebar", !(await page.locator(".sidebar.open").isVisible()));
await page.locator(".mobile-menu-btn").click(); // reopen the off-canvas menu
await page.waitForTimeout(300);
await page.locator('.nav-item:has-text("Overview")').click();
await page.waitForTimeout(300);
check("overview recent table scrollable on mobile", await page.locator(".table-card .table-scroll").first().evaluate(el => el.scrollWidth >= el.clientWidth));

// console errors
check("no console errors", consoleErrors.length === 0, consoleErrors.join(" | "));

console.log(results.join("\n"));
console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECKS FAILED`);
await browser.close();
process.exit(failures === 0 ? 0 : 1);
