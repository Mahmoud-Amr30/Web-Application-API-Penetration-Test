import type { Severity, VulnStatus, Vulnerability } from "../types";

export type SortField = "severity" | "discovered" | "cvss";
export type SortDir = "asc" | "desc";

export interface TableFilters {
  query: string;
  severity: Severity | null;
  status: VulnStatus | null;
}

const SEV_RANK: Record<Severity, number> = { critical: 0, high: 1, medium: 2, low: 3 };
const STATUS_RANK: Record<VulnStatus, number> = {
  open: 0,
  in_progress: 1,
  risk_accepted: 2,
  resolved: 3,
};

export function matchesFilters(f: Vulnerability, { query, severity, status }: TableFilters): boolean {
  if (severity && f.severity !== severity) return false;
  if (status && f.status !== status) return false;
  if (query.trim()) {
    const q = query.trim().toLowerCase();
    const haystack = `${f.title} ${f.id} ${f.cve ?? ""} ${f.assetId} ${f.category} ${f.source}`.toLowerCase();
    if (!haystack.includes(q)) return false;
  }
  return true;
}

export function sortFindings(
  findings: Vulnerability[],
  sort: { field: SortField; dir: SortDir },
): Vulnerability[] {
  const dir = sort.dir === "asc" ? 1 : -1;
  return [...findings].sort((a, b) => {
    switch (sort.field) {
      case "severity": {
        const bySev = (SEV_RANK[a.severity] - SEV_RANK[b.severity]) * dir;
        if (bySev !== 0) return bySev;
        // Stable secondary ordering: newest first, then open before resolved.
        if (a.discovered !== b.discovered) return a.discovered < b.discovered ? 1 : -1;
        return STATUS_RANK[a.status] - STATUS_RANK[b.status];
      }
      case "discovered":
        return a.discovered < b.discovered ? -dir : a.discovered > b.discovered ? dir : 0;
      case "cvss": {
        const av = a.cvss ?? -1;
        const bv = b.cvss ?? -1;
        return (av - bv) * dir;
      }
      default:
        return 0;
    }
  });
}
