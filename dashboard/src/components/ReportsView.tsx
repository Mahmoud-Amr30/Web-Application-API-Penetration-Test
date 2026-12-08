import { useMemo } from "react";
import type { Severity, VulnStatus, Vulnerability } from "../types";
import { SEVERITY_LABELS, SEVERITY_ORDER, STATUS_LABELS } from "../types";
import { downloadCsv, findingsCsv } from "../utils/csv";
import { DeliverablesReadiness } from "./DeliverablesReadiness";
import { IconDownload, IconReport } from "./icons";

interface ReportsViewProps {
  findings: Vulnerability[];
  onToast: (message: string) => void;
}

const FILL_COLORS: Record<Severity, string> = {
  critical: "var(--critical)",
  high: "var(--high)",
  medium: "var(--medium)",
  low: "var(--low)",
};

const STATUS_COLORS: Partial<Record<VulnStatus, string>> = {
  open: "var(--critical)",
  in_progress: "var(--medium)",
  risk_accepted: "var(--low)",
  resolved: "var(--ok)",
};

export function ReportsView({ findings, onToast }: ReportsViewProps) {
  const openFindings = useMemo(
    () => findings.filter((f) => f.status !== "resolved"),
    [findings],
  );

  const severityRows = useMemo(
    () =>
      SEVERITY_ORDER.map((s) => {
        const count = openFindings.filter((f) => f.severity === s).length;
        return { key: s, label: SEVERITY_LABELS[s], count };
      }),
    [openFindings],
  );

  const statusRows = useMemo(
    () =>
      (Object.keys(STATUS_LABELS) as VulnStatus[]).map((s) => ({
        key: s,
        label: STATUS_LABELS[s],
        count: findings.filter((f) => f.status === s).length,
      })),
    [findings],
  );

  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const f of openFindings) map.set(f.category, (map.get(f.category) ?? 0) + 1);
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [openFindings]);

  const openTotal = openFindings.length;

  const exportSummary = () => {
    const lines: string[] = [];
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    lines.push("Section,Label,Count");
    for (const r of severityRows) lines.push(["Open by severity", r.label, r.count].map(esc).join(","));
    for (const r of statusRows) lines.push(["All findings by status", r.label, r.count].map(esc).join(","));
    for (const [label, count] of categories) lines.push(["Open by category", label, count].map(esc).join(","));
    lines.push(["Open by severity", "Total open", openTotal].map(esc).join(","));
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsv(`vulntrack-report-summary_${stamp}.csv`, lines.join("\r\n"));
    onToast("Report summary exported as CSV");
  };

  const exportDetail = () => {
    const { filename, content } = findingsCsv(findings);
    downloadCsv(filename, content);
    onToast(`Exported ${findings.length} findings to CSV`);
  };

  return (
    <div className="view">
      <div className="section-head">
        <div>
          <h2 style={{ fontSize: 15 }}>Reporting summary</h2>
          <div className="hint">
            Aggregated from the sanitized DEPI findings — refreshed live as statuses change
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="btn" onClick={exportSummary}>
            <IconReport size={15} />
            Export summary CSV
          </button>
          <button className="btn primary" onClick={exportDetail}>
            <IconDownload size={15} />
            Export all findings
          </button>
        </div>
      </div>

      <DeliverablesReadiness />

      <div className="overview-grid">
        <section className="card" aria-labelledby="rep-sev">
          <div className="card-head">
            <h2 id="rep-sev" style={{ fontSize: 14 }}>
              Open findings by severity
            </h2>
            <span className="hint">{openTotal} open</span>
          </div>
          <table className="report-table">
            <thead>
              <tr>
                <th scope="col">Severity</th>
                <th scope="col" style={{ textAlign: "right" }}>
                  Count
                </th>
                <th scope="col">Share</th>
              </tr>
            </thead>
            <tbody>
              {severityRows.map((r) => (
                <tr key={r.key}>
                  <td>{r.label}</td>
                  <td className="num">{r.count}</td>
                  <td className="bar-cell">
                    <div className="track">
                      <div
                        className="fill"
                        style={{
                          width: `${openTotal ? Math.round((r.count / openTotal) * 100) : 0}%`,
                          background: FILL_COLORS[r.key],
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
              <tr>
                <td style={{ fontWeight: 600 }}>Total</td>
                <td className="num" style={{ fontWeight: 600 }}>
                  {openTotal}
                </td>
                <td />
              </tr>
            </tbody>
          </table>
        </section>

        <section className="card" aria-labelledby="rep-status">
          <div className="card-head">
            <h2 id="rep-status" style={{ fontSize: 14 }}>
              Findings by remediation status
            </h2>
            <span className="hint">{findings.length} total in dataset</span>
          </div>
          <table className="report-table">
            <thead>
              <tr>
                <th scope="col">Status</th>
                <th scope="col" style={{ textAlign: "right" }}>
                  Count
                </th>
                <th scope="col">Share</th>
              </tr>
            </thead>
            <tbody>
              {statusRows.map((r) => (
                <tr key={r.key}>
                  <td>{r.label}</td>
                  <td className="num">{r.count}</td>
                  <td className="bar-cell">
                    <div className="track">
                      <div
                        className="fill"
                        style={{
                          width: `${findings.length ? Math.round((r.count / findings.length) * 100) : 0}%`,
                          background: STATUS_COLORS[r.key],
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <section className="card" aria-labelledby="rep-cat">
        <div className="card-head">
          <h2 id="rep-cat" style={{ fontSize: 14 }}>
            Open findings by category
          </h2>
          <span className="hint">Top categories first</span>
        </div>
        {categories.length === 0 ? (
          <p style={{ color: "var(--text-faint)", fontSize: 13 }}>
            No open findings — every tracked finding is currently resolved.
          </p>
        ) : (
          <table className="report-table">
            <thead>
              <tr>
                <th scope="col">Category</th>
                <th scope="col" style={{ textAlign: "right" }}>
                  Open
                </th>
                <th scope="col">Share</th>
              </tr>
            </thead>
            <tbody>
              {categories.map(([label, count]) => (
                <tr key={label}>
                  <td>{label}</td>
                  <td className="num">{count}</td>
                  <td className="bar-cell">
                    <div className="track">
                      <div
                        className="fill"
                        style={{
                          width: `${Math.round((count / openTotal) * 100)}%`,
                          background: "var(--accent)",
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <p style={{ fontSize: 12, color: "var(--text-faint)" }}>
        Exports are generated locally in the browser from the sanitized DEPI dataset — nothing is
        uploaded. Where a source report did not score a finding, CVSS is shown as n/a and the
        severity band is an analyst assignment; no score is invented.
      </p>
    </div>
  );
}
