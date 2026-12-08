import { useMemo } from "react";
import type { Severity, TimeRange, Vulnerability } from "../types";
import type { SortDir, SortField, TableFilters } from "../utils/table";
import { VulnerabilityTable } from "./VulnerabilityTable";
import { VulnerabilityTrendChart } from "./VulnerabilityTrendChart";
import { SeverityDistribution } from "./SeverityDistribution";
import { MetricCard } from "./MetricCard";
import { buildTrend, INVENTORY } from "../data/mockData";
import { DeliverablesReadiness } from "./DeliverablesReadiness";
import { IconBug, IconCube, IconInfo, IconShield } from "./icons";

interface OverviewViewProps {
  findings: Vulnerability[];
  openCounts: Record<Severity, number>;
  openTotal: number;
  resolvedCount: number;
  timeRange: TimeRange;
  filters: TableFilters;
  sort: { field: SortField; dir: SortDir };
  severityFilter: Severity | null;
  onSort: (field: SortField) => void;
  onOpen: (finding: Vulnerability) => void;
  onQuickToggle: (finding: Vulnerability) => void;
  onToggleSeverity: (severity: Severity) => void;
  onClearFilters: () => void;
}

const fmt = (n: number) => n.toLocaleString("en-US");

export function OverviewView({
  findings,
  openCounts,
  openTotal,
  resolvedCount,
  timeRange,
  filters,
  sort,
  severityFilter,
  onSort,
  onOpen,
  onQuickToggle,
  onToggleSeverity,
  onClearFilters,
}: OverviewViewProps) {
  // The trend series is illustrative and derived from the current counts, so it
  // must not be presented as a captured historical scan feed.
  const trend = useMemo(
    () => buildTrend(timeRange, openCounts),
    // Rebuild only when the visible window or the counts change.
    [timeRange, openCounts.critical, openCounts.high, openCounts.medium], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const posture = Math.round(
    Math.min(100, INVENTORY.postureBaseline + resolvedCount * 0.5),
  );

  const recent = useMemo(
    () => [...findings].sort((a, b) => (a.discovered < b.discovered ? 1 : -1)),
    [findings],
  );

  const matching = useMemo(
    () =>
      recent.filter(
        (f) =>
          (!filters.severity || f.severity === filters.severity) &&
          (!filters.status || f.status === filters.status) &&
          (!filters.query.trim() ||
            `${f.title} ${f.id} ${f.cve ?? ""} ${f.assetId} ${f.category}`
              .toLowerCase()
              .includes(filters.query.trim().toLowerCase())),
      ),
    [recent, filters],
  );

  return (
    <div className="view">
      <div className="demo-banner">
        <IconInfo size={15} />
        <span>
          <strong>DEPI Project 2 · DVWA v1.10 lab</strong> (127.0.0.1:8080; XSS and session tests
          on :4280). Findings are transcribed from the team&apos;s sanitized reports — this
          dashboard does not run live scans, and no cookie, credential or hash is reproduced.
        </span>
      </div>

      <div className="metrics">
        <MetricCard
          label="Lab assets in scope"
          value={fmt(INVENTORY.totalAssets)}
          tone="accent"
          icon={<IconCube size={17} />}
          meta={<span>{INVENTORY.trackedAssets} DVWA modules and lab components</span>}
        />
        <MetricCard
          label="Open vulnerabilities"
          value={fmt(openTotal)}
          tone="amber"
          icon={<IconBug size={17} />}
          meta={
            <span>
              {openCounts.high} high · {openCounts.medium} medium open
            </span>
          }
        />
        <MetricCard
          label="Critical findings"
          value={fmt(openCounts.critical)}
          tone="red"
          icon={<IconBug size={17} />}
          meta={<span>none confirmed in the lab · {openCounts.high} high-severity open</span>}
        />
        <MetricCard
          label="Lab posture baseline"
          value={`${posture}/100`}
          tone="green"
          icon={<IconShield size={17} />}
          meta={
            <span>
              {resolvedCount > 0
                ? `${resolvedCount} resolved in this session`
                : "illustrative — rises as findings are resolved"}
            </span>
          }
        />
      </div>

      <DeliverablesReadiness />

      <div className="overview-grid">
        <section className="card" aria-labelledby="trend-title">
          <div className="card-head">
            <div>
              <h2 id="trend-title">Vulnerability trends</h2>
              <div className="hint">
                Illustrative series derived from current open findings — no historical scan feed
              </div>
            </div>
          </div>
          <VulnerabilityTrendChart data={trend} timeRange={timeRange} />
        </section>

        <section className="card" aria-labelledby="sev-title">
          <div className="card-head">
            <div>
              <h2 id="sev-title">Severity distribution</h2>
              <div className="hint">Click a category to filter findings</div>
            </div>
          </div>
          <SeverityDistribution
            counts={openCounts}
            selected={severityFilter}
            onToggle={onToggleSeverity}
          />
        </section>
      </div>

      <section className="card table-card" aria-labelledby="recent-title">
        <div className="card-head" style={{ padding: "16px 18px 12px", marginBottom: 0 }}>
          <div>
            <h2 id="recent-title">Recent vulnerabilities</h2>
            <div className="hint">Newest sanitized findings — click a row for details</div>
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
          maxRows={10}
        />
      </section>
    </div>
  );
}
