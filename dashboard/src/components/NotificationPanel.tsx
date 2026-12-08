import { useEffect, useRef } from "react";
import type { AppNotification } from "../types";
import { IconAlert, IconBell, IconCheck, IconCloud, IconInfo, IconX } from "./icons";

interface NotificationPanelProps {
  open: boolean;
  notifications: AppNotification[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onDismiss: (id: string) => void;
}

const KIND_ICONS: Record<AppNotification["kind"], React.ReactElement> = {
  critical_finding: <IconAlert size={15} />,
  scan: <IconCloud size={15} />,
  asset: <IconInfo size={15} />,
  digest: <IconCheck size={15} />,
};

const KIND_STYLES: Record<AppNotification["kind"], "crit" | "info"> = {
  critical_finding: "crit",
  scan: "info",
  asset: "info",
  digest: "info",
};

export function NotificationPanel({
  open,
  notifications,
  onClose,
  onMarkAllRead,
  onDismiss,
}: NotificationPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Click-outside + Escape close the panel.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    panelRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      className="notif-panel"
      role="dialog"
      aria-label="Notifications"
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <div className="notif-head">
        <h3>Notifications</h3>
        <button onClick={onMarkAllRead}>Mark all read</button>
      </div>
      {notifications.length === 0 ? (
        <div className="notif-empty">
          <IconBell size={20} />
          <p style={{ marginTop: 6 }}>
            No active notifications.
            <br />
            Enable event types in Settings.
          </p>
        </div>
      ) : (
        <div className="notif-list">
          {notifications.map((n) => (
            <div key={n.id} className={`notif-item${n.unread ? " unread" : ""}`}>
              <span className={`nicon ${KIND_STYLES[n.kind]}`} aria-hidden="true">
                {KIND_ICONS[n.kind]}
              </span>
              <div style={{ minWidth: 0 }}>
                <div className="ntitle">{n.title}</div>
                <div className="ndetail">{n.detail}</div>
                <div className="ntime">{n.time}</div>
              </div>
              <button
                className="row-actions"
                aria-label={`Dismiss notification: ${n.title}`}
                onClick={() => onDismiss(n.id)}
                style={{ alignSelf: "flex-start" }}
              >
                <span className="rt">
                  <IconX size={13} />
                </span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
