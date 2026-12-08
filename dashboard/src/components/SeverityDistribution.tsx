import type { Severity } from "../types";
import { SEVERITY_LABELS, SEVERITY_ORDER } from "../types";

interface SeverityDistributionProps {
  counts: Record<Severity, number>;
  selected: Severity | null;
  onToggle: (severity: Severity) => void;
}

const FILL_COLORS: Record<Severity, string> = {
  critical: "var(--critical)",
  high: "var(--high)",
  medium: "var(--medium)",
  low: "var(--low)",
};

export function SeverityDistribution({ counts, selected, onToggle }: SeverityDistributionProps) {
  const total = SEVERITY_ORDER.reduce((sum, s) => sum + counts[s], 0);
  const max = Math.max(1, ...SEVERITY_ORDER.map((s) => counts[s]));

  return (
    <div className="sev-dist">
      {SEVERITY_ORDER.map((s) => {
        const count = counts[s];
        const pct = Math.round((count / max) * 100);
        const pressed = selected === s;
        return (
          <button
            key={s}
            className="sev-row"
            aria-pressed={pressed}
            title={
              count === 0
                ? `No ${SEVERITY_LABELS[s].toLowerCase()} findings currently open`
                : `Filter findings by ${SEVERITY_LABELS[s].toLowerCase()} severity`
            }
            onClick={() => onToggle(s)}
          >
            <span className="label">
              <span className="dot" style={{ background: FILL_COLORS[s] }} aria-hidden="true" />
              {SEVERITY_LABELS[s]}
            </span>
            <span
              className="track"
              role="meter"
              aria-valuemin={0}
              aria-valuemax={max}
              aria-valuenow={count}
              aria-label={`${SEVERITY_LABELS[s]} open findings`}
            >
              <span className="fill" style={{ width: `${pct}%`, background: FILL_COLORS[s] }} />
            </span>
            <span className="count">{count}</span>
          </button>
        );
      })}
      <div className="sev-total">
        <span>Total open findings</span>
        <span className="num">{total}</span>
      </div>
    </div>
  );
}
