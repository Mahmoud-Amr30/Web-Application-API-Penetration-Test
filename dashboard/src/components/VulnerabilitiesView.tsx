import { useMemo } from "react";
import type { Severity, VulnStatus, Vulnerability } from "../types";
import { SEVERITY_LABELS, STATUS_LABELS } from "../types";
import type { SortDir, SortField, TableFilters } from "../utils/table";
import { VulnerabilityTable } from "./VulnerabilityTable";
import { IconDownload, IconX } from "./icons";

interface VulnerabilitiesViewProps {
  findings: Vulnerability[];
  matching: Vulnerability[];
  filters: TableFilters;
  sort: { field: SortField; dir: SortDir };
  severityFilter: Severity | null;
  statusFilter: VulnStatus | null;
  onSort: (field: SortField) => void;
  onOpen: (finding: Vulnerability) => void;
  onQuickToggle: (finding: Vulnerability) => void;
  onSeverityFilter: (severity: Severity | null) => void;
  onStatusFilter: (status: VulnStatus | null) => void;
  onClearFilters: () => void;
  onExport: () => void;
}

export function VulnerabilitiesView({
  findings,
  matching,
  filters,
  sort,
  onSort,
  onOpen,
  onQuickToggle,
  onSeverityFilter,
  onStatusFilter,
  onClearFilters,
  onExport,
}: VulnerabilitiesViewProps) {
  const counts = useMemo(() => {
    const open = findings.filter((f) => f.status !== "resolved").length;
    return { open, total: findings.length, resolved: findings.length - open };
  }, [findings]);

  const hasFilters = Boolean(filters.query.trim() || filters.severity || filters.status);

  return (
    <div className="view">
      <section className="card table-card">
        <div style={{ padding: "16px 18px", borderBottom: "1px solid var(--border)" }}>
          <div className="filter-bar">
            <div className="select-wrap">
              <select
                className="select"
                aria-label="Filter by severity"
                value={filters.severity ?? ""}
                onChange={(e) => onSeverityFilter((e.target.value || null) as Severity | null)}
              >
                <option value="">All severities</option>
                {(Object.keys(SEVERITY_LABELS) as Severity[]).map((s) => (
                  <option key={s} value={s}>
                    {SEVERITY_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <div className="select-wrap">
              <select
                className="select"
                aria-label="Filter by remediation status"
                value={filters.status ?? ""}
                onChange={(e) => onStatusFilter((e.target.value || null) as VulnStatus | null)}
              >
                <option value="">All statuses</option>
                {(Object.keys(STATUS_LABELS) as VulnStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <span style={{ fontSize: 12.5, color: "var(--text-faint)" }}>
              {matching.length} of {findings.length} findings ({counts.open} open,{" "}
              {counts.resolved} resolved)
            </span>
            <span className="grow" />
            {hasFilters && (
              <button className="btn small" onClick={onClearFilters}>
                <IconX size={12} />
                Clear filters
              </button>
            )}
            <button className="btn small" onClick={onExport}>
              <IconDownload size={13} />
              Export view
            </button>
          </div>
        </div>

        <VulnerabilityTable
          findings={matching}
          filters={filters}
          activeSort={sort}
          onSort={onSort}
          onOpen={onOpen}
          onQuickStatus={onQuickToggle}
          onClearFilters={onClearFilters}
          footerNote="Click any row to open the detail drawer. Status changes update the local dashboard immediately."
        />
      </section>
    </div>
  );
}
