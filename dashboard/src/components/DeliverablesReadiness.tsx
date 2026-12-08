import { DELIVERABLE_READINESS, type DeliverableState } from "../data/readiness";

const STATE_CLASS: Record<DeliverableState, string> = {
  Complete: "ok",
  "In Progress": "warn",
  Pending: "info",
};

/**
 * Compact Week 1–4 deliverables card shared by the Overview and Reports views.
 * Pending work is listed explicitly so the card never overstates progress.
 */
export function DeliverablesReadiness() {
  return (
    <section className="card readiness-card" aria-labelledby="readiness-title">
      <div className="card-head">
        <div>
          <h2 id="readiness-title">Week 1–4 deliverables readiness</h2>
          <div className="hint">
            Status reflects the team repository — pending areas are listed, not claimed as done
          </div>
        </div>
      </div>

      <div className="readiness-grid">
        {DELIVERABLE_READINESS.map((item) => (
          <article className="readiness-item" key={item.week}>
            <div className="readiness-top">
              <span className="readiness-week">{item.week}</span>
              <span className={`pill ${STATE_CLASS[item.state]}`}>{item.state}</span>
            </div>
            <h3>{item.title}</h3>
            <p className="readiness-summary">{item.summary}</p>
            <div className="readiness-progress-row">
              <div
                className="readiness-progress-track"
                role="progressbar"
                aria-valuenow={item.progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${item.week} readiness`}
              >
                <span
                  className={`readiness-progress-fill ${item.progress === 100 ? "full" : item.progress >= 75 ? "high" : "partial"}`}
                  style={{ width: `${item.progress}%` }}
                />
              </div>
              <span className="readiness-pct">{item.progress}%</span>
            </div>
            <ul className="readiness-list">
              {item.done.map((entry) => (
                <li className="done" key={entry}>
                  <span className="marker" aria-hidden="true">
                    ✓
                  </span>
                  {entry}
                </li>
              ))}
              {item.pending.map((entry) => (
                <li className="pending" key={entry}>
                  <span className="marker" aria-hidden="true">
                    ○
                  </span>
                  {entry} — pending
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
