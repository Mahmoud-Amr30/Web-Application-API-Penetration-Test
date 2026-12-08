import type { Asset, Severity, VulnStatus, Vulnerability } from "../types";
import { SEVERITY_LABELS, SEVERITY_ORDER, STATUS_LABELS } from "../types";
import { assets } from "../data/mockData";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Formats an ISO date (yyyy-mm-dd) as e.g. "Oct 19, 2026". */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

/** Days between an ISO date and today (negative = in the future). */
export function daysAgo(iso: string): number {
  const then = new Date(`${iso}T00:00:00Z`).getTime();
  const now = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z").getTime();
  return Math.round((now - then) / 86400000);
}

export function formatDaysAgo(iso: string): string {
  const days = daysAgo(iso);
  if (days <= 0) return "today";
  if (days === 1) return "1 day ago";
  if (days < 30) return `${days} days ago`;
  const months = Math.round(days / 30);
  return months <= 1 ? "1 month ago" : `${months} months ago`;
}

export function formatCvss(cvss: number | null): string {
  return cvss === null ? "n/a" : cvss.toFixed(1);
}

export const severityRank = (severity: Severity): number => SEVERITY_ORDER.indexOf(severity);

export function assetById(id: string): Asset | undefined {
  return assets.find((a) => a.id === id);
}

export function isResolved(status: VulnStatus): boolean {
  return status === "resolved";
}

export const openSeverityCounts = (findings: Vulnerability[]): Record<Severity, number> => {
  const counts: Record<Severity, number> = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const f of findings) {
    if (!isResolved(f.status)) counts[f.severity] += 1;
  }
  return counts;
};

export const statusCounts = (findings: Vulnerability[]): Record<VulnStatus, number> => {
  const counts: Record<VulnStatus, number> = {
    open: 0,
    in_progress: 0,
    risk_accepted: 0,
    resolved: 0,
  };
  for (const f of findings) counts[f.status] += 1;
  return counts;
};

export const statusLabel = (s: VulnStatus): string => STATUS_LABELS[s];
export const severityLabel = (s: Severity): string => SEVERITY_LABELS[s];
