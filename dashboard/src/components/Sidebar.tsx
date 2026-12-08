import { useEffect, useState } from "react";
import type { View } from "../types";
import { IconCube, IconBug, IconGear, IconOverview, IconReport, IconLogout, IconUser } from "./icons";

interface SidebarProps {
  view: View;
  onNavigate: (view: View) => void;
  open: boolean;
  onClose: () => void;
  openTotal: number;
  onToast: (message: string) => void;
}

const NAV_ITEMS: { id: View; label: string; icon: (p: { size?: number }) => React.ReactElement }[] = [
  { id: "overview", label: "Overview", icon: IconOverview },
  { id: "assets", label: "Assets", icon: IconCube },
  { id: "vulnerabilities", label: "Vulnerabilities", icon: IconBug },
  { id: "reports", label: "Reports", icon: IconReport },
  { id: "settings", label: "Settings", icon: IconGear },
];

export function Sidebar({ view, onNavigate, open, onClose, openTotal, onToast }: SidebarProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const initials = "D2";

  // Close the mobile drawer when navigation happens.
  useEffect(() => {
    onClose();
  }, [view]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      {open && <button className="sidebar-scrim" aria-label="Close navigation" onClick={onClose} />}
      <aside className={`sidebar${open ? " open" : ""}`} aria-label="Primary">
        <div className="sidebar-brand">
          <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="7" fill="var(--surface-2)" stroke="var(--border)" />
            <path
              d="M16 4.5 26 8v8.2c0 5.4-4.2 9.9-10 11.3-5.8-1.4-10-5.9-10-11.3V8l10-3.5Z"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M12 15.6l2.8 2.9L20.5 12"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="brand-name">
            Vuln<span>Track</span>
          </span>
        </div>

        <div className="sidebar-tag">
          <span className="dot" aria-hidden="true" />
          <span>DEPI Project 2 • DVWA Lab</span>
        </div>

        <nav className="sidebar-nav" aria-label="Sections">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item${view === item.id ? " active" : ""}`}
                aria-current={view === item.id ? "page" : undefined}
                onClick={() => onNavigate(item.id)}
              >
                <Icon size={17} />
                {item.label}
                {item.id === "vulnerabilities" && openTotal > 0 && (
                  <span className="nav-badge">{openTotal}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-foot">
          {profileOpen && (
            <div className="profile-menu" role="menu" aria-label="Profile menu">
              <div className="menu-head">
                <div className="name">DEPI Project 2</div>
                <div className="meta">Web Application &amp; API Penetration Test</div>
              </div>
              <button
                role="menuitem"
                onClick={() => {
                  setProfileOpen(false);
                  onNavigate("settings");
                }}
              >
                <IconUser size={15} />
                Account settings
              </button>
              <button
                role="menuitem"
                onClick={() => {
                  setProfileOpen(false);
                  onToast("Local dashboard — there is no live session to sign out of.");
                }}
              >
                <IconLogout size={15} />
                Sign out
              </button>
              <div className="muted">Authorized loopback lab · DVWA</div>
            </div>
          )}
          <button
            className="profile-btn"
            aria-haspopup="menu"
            aria-expanded={profileOpen}
            onClick={() => setProfileOpen((v) => !v)}
          >
            <span className="avatar" aria-hidden="true">
              {initials}
            </span>
            <span className="who">
              <span className="name">DEPI Project 2</span>
              <br />
              <span className="role">DVWA Lab Workspace</span>
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
