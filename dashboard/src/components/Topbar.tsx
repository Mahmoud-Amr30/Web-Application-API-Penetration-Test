import { useEffect, useRef, useState } from "react";
import type { TimeRange, View } from "../types";
import type { AppNotification } from "../types";
import { IconBell, IconDownload, IconMenu, IconSearch, IconX } from "./icons";
import { NotificationPanel } from "./NotificationPanel";

interface TopbarProps {
  view: View;
  search: string;
  onSearch: (value: string) => void;
  timeRange: TimeRange;
  onTimeRange: (range: TimeRange) => void;
  onExport: () => void;
  exportLabel?: string;
  notifications: AppNotification[];
  onNotificationClose: (id: string) => void;
  onMarkAllRead: () => void;
  onOpenMobileNav: () => void;
}

const VIEW_META: Record<View, { title: string; subtitle: string }> = {
  overview: {
    title: "Security Overview",
    subtitle: "Current exposure across the DEPI Project 2 DVWA lab",
  },
  assets: { title: "Assets", subtitle: "DVWA modules and supporting lab components" },
  vulnerabilities: {
    title: "Vulnerabilities",
    subtitle: "Verified findings transcribed from the sanitized team reports",
  },
  reports: {
    title: "Reports",
    subtitle: "Deliverable readiness, summaries and sanitized exports",
  },
  settings: { title: "Settings", subtitle: "Local interface preferences for this session" },
};

const RANGES: { value: TimeRange; label: string }[] = [
  { value: 7, label: "7d" },
  { value: 30, label: "30d" },
  { value: 90, label: "90d" },
];

export function Topbar(props: TopbarProps) {
  const { view, search, onSearch, timeRange, onTimeRange, onExport, exportLabel } = props;
  const [notifOpen, setNotifOpen] = useState(false);
  const notifBtnRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const unread = props.notifications.filter((n) => n.unread).length;

  // "Ctrl/⌘ + K" focuses search; Escape clears it when focused.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const meta = VIEW_META[view];

  return (
    <header className="topbar">
      <button
        className="icon-btn mobile-menu-btn"
        aria-label="Open navigation menu"
        onClick={props.onOpenMobileNav}
      >
        <IconMenu size={17} />
      </button>

      <div className="topbar-titles">
        <h1>{meta.title}</h1>
        <p>{meta.subtitle}</p>
      </div>

      <span className="topbar-tag" title="Loopback-only lab; all evidence is sanitized">
        Authorized Local Lab • Sanitized
      </span>

      <div className="search">
        <IconSearch size={15} />
        <input
          ref={searchRef}
          type="search"
          placeholder="Search findings, modules, IDs…"
          aria-label="Search vulnerabilities and assets"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") onSearch("");
          }}
        />
        {search && (
          <button aria-label="Clear search" onClick={() => onSearch("")} style={{ color: "var(--text-faint)" }}>
            <IconX size={13} />
          </button>
        )}
      </div>

      <div className="segmented" role="group" aria-label="Time range">
        {RANGES.map((r) => (
          <button
            key={r.value}
            aria-pressed={timeRange === r.value}
            onClick={() => onTimeRange(r.value)}
          >
            {r.label}
          </button>
        ))}
      </div>

      <button className="btn" onClick={onExport} title="Export the current filtered findings to CSV">
        <IconDownload size={15} />
        <span className="export-label">{exportLabel ?? "Export CSV"}</span>
      </button>

      <div className="notif-wrap" ref={notifBtnRef}>
        <button
          className="icon-btn"
          aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
          aria-haspopup="dialog"
          aria-expanded={notifOpen}
          onClick={() => setNotifOpen((v) => !v)}
        >
          <IconBell size={16} />
          {unread > 0 && <span className="badge-dot" aria-hidden="true" />}
        </button>
        <NotificationPanel
          open={notifOpen}
          notifications={props.notifications}
          onClose={() => setNotifOpen(false)}
          onMarkAllRead={props.onMarkAllRead}
          onDismiss={props.onNotificationClose}
        />
      </div>
    </header>
  );
}
