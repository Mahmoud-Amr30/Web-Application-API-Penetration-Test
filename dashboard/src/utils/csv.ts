import type { VulnStatus, Vulnerability } from "../types";
import { STATUS_LABELS } from "../types";
import { assetById } from "./format";

const CSV_COLUMNS = [
  "ID",
  "Title",
  "CVE",
  "CVSS",
  "Severity",
  "Category",
  "Asset",
  "Asset Environment",
  "Discovered",
  "Status",
  "Source",
  "Week",
  "Endpoint",
  "CVSS Vector",
  "Verification",
] as const;

function csvValue(value: string | number | null): string {
  const s = value === null ? "" : String(value);
  // Guard against formula injection and delimiters in spreadsheet apps.
  const safe = /^[=+\-@]/.test(s) && s !== "" ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** Builds a spreadsheet-safe CSV document from vulnerability records. */
export function findingsToCsv(findings: Vulnerability[]): string {
  const rows = findings.map((f) => {
    const asset = assetById(f.assetId);
    return [
      f.id,
      f.title,
      f.cve ?? "",
      f.cvss ?? "",
      f.severity,
      f.category,
      f.assetId,
      asset?.environment ?? "",
      f.discovered,
      STATUS_LABELS[f.status as VulnStatus],
      f.source,
      f.week ?? "",
      f.endpoint ?? "",
      f.cvssVector ?? "",
      f.verificationStatus ?? "",
    ]
      .map(csvValue)
      .join(",");
  });
  return [CSV_COLUMNS.join(","), ...rows].join("\r\n");
}

/** Downloads `content` as a UTF-8 CSV file locally (no network involved). */
export function downloadCsv(filename: string, content: string): void {
  const blob = new Blob(["\uFEFF" + content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const todayStamp = (): string => new Date().toISOString().slice(0, 10);

export function findingsCsv(findings: Vulnerability[]): { filename: string; content: string } {
  return {
    filename: `vulntrack-findings_${todayStamp()}.csv`,
    content: findingsToCsv(findings),
  };
}
