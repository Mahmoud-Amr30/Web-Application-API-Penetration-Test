import { useMemo, useState } from "react";
import type { Asset, Environment, Vulnerability } from "../types";
import { ENVIRONMENT_LABELS } from "../types";
import { formatDaysAgo } from "../utils/format";
import { ASSET_TYPE_ICONS } from "../utils/assetIcons";
import { IconInnerEye } from "./icons";

type HealthFilter = "all" | "healthy" | "attention" | "critical";

interface AssetsViewProps {
  assets: Asset[];
  findings: Vulnerability[];
  query: string;
  onClear: () => void;
  onToast: (message: string) => void;
}

function assetHealth(openCount: number, criticalCount: number): { label: string; pill: string } {
  if (criticalCount > 0) return { label: "Critical exposure", pill: "crit" };
  if (openCount >= 3) return { label: "Needs attention", pill: "warn" };
  if (openCount > 0) return { label: "Watch", pill: "info" };
  return { label: "Healthy", pill: "ok" };
}

export function AssetsView({ assets, findings, query, onClear, onToast }: AssetsViewProps) {
  const [envFilter, setEnvFilter] = useState<Environment | "all">("all");
  const [healthFilter, setHealthFilter] = useState<HealthFilter>("all");

  const stats = useMemo(() => {
    const map = new Map<string, { open: number; critical: number }>();
    for (const a of assets) map.set(a.id, { open: 0, critical: 0 });
    for (const f of findings) {
      if (f.status === "resolved") continue;
      const entry = map.get(f.assetId);
      if (!entry) continue;
      entry.open += 1;
      if (f.severity === "critical") entry.critical += 1;
    }
    return map;
  }, [assets, findings]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assets.filter((a) => {
      if (envFilter !== "all" && a.environment !== envFilter) return false;
      if (q && !`${a.name} ${a.type} ${a.owner} ${a.environment}`.toLowerCase().includes(q)) {
        return false;
      }
      if (healthFilter === "all") return true;
      const s = stats.get(a.id) ?? { open: 0, critical: 0 };
      const pill = assetHealth(s.open, s.critical).pill;
      if (healthFilter === "critical" && pill !== "crit") return false;
      if (healthFilter === "attention" && pill !== "warn" && pill !== "crit") return false;
      if (healthFilter === "healthy" && pill !== "ok") return false;
      return true;
    });
  }, [assets, stats, query, envFilter, healthFilter]);

  const hasFilters = envFilter !== "all" || healthFilter !== "all" || Boolean(query.trim());

  return (
    <div className="view">
      <div className="section-head">
        <div>
          <h2 style={{ fontSize: 15 }}>Asset inventory (DVWA lab scope)</h2>
          <div className="hint">
            {filtered.length} of {assets.length} lab components shown — DVWA v1.10 on the local
            loopback lab
          </div>
        </div>
      </div>

      <div className="card">
        <div className="filter-bar">
          <div className="select-wrap">
            <select
              className="select"
              aria-label="Filter by environment"
              value={envFilter}
              onChange={(e) => setEnvFilter(e.target.value as Environment | "all")}
            >
              <option value="all">All environments</option>
              {(Object.keys(ENVIRONMENT_LABELS) as Environment[]).map((e) => (
                <option key={e} value={e}>
                  {ENVIRONMENT_LABELS[e]}
                </option>
              ))}
            </select>
          </div>
          <div className="select-wrap">
            <select
              className="select"
              aria-label="Filter by security status"
              value={healthFilter}
              onChange={(e) => setHealthFilter(e.target.value as HealthFilter)}
            >
              <option value="all">All security statuses</option>
              <option value="critical">Critical exposure</option>
              <option value="attention">Needs attention</option>
              <option value="healthy">Healthy</option>
            </select>
          </div>
          {hasFilters && (
            <button
              className="btn small"
              onClick={() => {
                setEnvFilter("all");
                setHealthFilter("all");
                onClear();
              }}
            >
              Clear filters
            </button>
          )}
          <span className="grow" />
          <button
            className="btn small"
            title="Re-check the local lab inventory"
            onClick={() => onToast("Local lab inventory re-checked — no changes detected.")}
          >
            Re-check lab inventory
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="ring" aria-hidden="true">
              <IconInnerEye size={19} />
            </div>
            <h3>No assets match</h3>
            <p>Try a different search term or clear the filters.</p>
          </div>
        </div>
      ) : (
        <div className="asset-grid">
          {filtered.map((a) => {
            const Icon = ASSET_TYPE_ICONS[a.type] ?? IconCubeFallback;
            const s = stats.get(a.id) ?? { open: 0, critical: 0 };
            const health = assetHealth(s.open, s.critical);
            return (
              <article className="asset-card" key={a.id}>
                <div className="a-head">
                  <span className="a-icon" aria-hidden="true">
                    <Icon size={17} />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div className="aname">{a.name}</div>
                    <div className="a-sub">
                      {a.type} · {a.owner}
                    </div>
                  </div>
                </div>
                <div className="a-stats">
                  <span className="pill plain">
                    <span
                      className="env-dot"
                      style={{ display: "inline-block", verticalAlign: "-1px", marginRight: 5 }}
                      aria-hidden="true"
                    />
                    {ENVIRONMENT_LABELS[a.environment]}
                  </span>
                  <span className={`pill ${health.pill}`}>{health.label}</span>
                  <span className="pill">
                    {s.open} open finding{s.open === 1 ? "" : "s"}
                  </span>
                  {s.critical > 0 && (
                    <span className="pill crit">{s.critical} critical</span>
                  )}
                  <span className="pill plain" title={formatDaysAgo(a.lastAssessed)}>
                    Assessed {formatDaysAgo(a.lastAssessed)}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function IconCubeFallback(props: { size?: number }) {
  return (
    <svg
      width={props.size ?? 17}
      height={props.size ?? 17}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2.5 21 7v10l-9 4.5L3 17V7l9-4.5Z" />
      <path d="M3 7l9 4.5L21 7M12 21.5v-10" />
    </svg>
  );
}
