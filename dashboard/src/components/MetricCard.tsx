import type { ReactNode } from "react";

interface MetricCardProps {
  label: string;
  value: string;
  icon: ReactNode;
  tone: "accent" | "red" | "amber" | "blue" | "green";
  meta: ReactNode;
}

const TONE_CLASS: Record<MetricCardProps["tone"], string> = {
  accent: "",
  red: "red",
  amber: "amber",
  blue: "blue",
  green: "green",
};

export function MetricCard({ label, value, icon, tone, meta }: MetricCardProps) {
  return (
    <article className={`metric-card tone-${tone}`}>
      <div className={`metric-icon ${TONE_CLASS[tone]}`} aria-hidden="true">
        {icon}
      </div>
      <div className="metric-body">
        <div className="metric-label">{label}</div>
        <div className="metric-value">{value}</div>
        <div className="metric-meta">{meta}</div>
      </div>
    </article>
  );
}
