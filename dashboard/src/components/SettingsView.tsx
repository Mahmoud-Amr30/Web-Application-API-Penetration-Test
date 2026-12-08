import type { Density, Settings, ThemePreference } from "../types";

interface SettingsViewProps {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
}

interface RowProps {
  title: string;
  desc: string;
  children: React.ReactNode;
}

function SettingRow({ title, desc, children }: RowProps) {
  return (
    <div className="setting-row">
      <div>
        <div className="s-title">{title}</div>
        <div className="s-desc">{desc}</div>
      </div>
      {children}
    </div>
  );
}

function Switch({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      className="switch"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
    />
  );
}

export function SettingsView({ settings, onChange }: SettingsViewProps) {
  return (
    <div className="view">
      <div className="settings-grid">
        <section className="card" aria-labelledby="set-appearance">
          <div className="card-head">
            <h2 id="set-appearance" style={{ fontSize: 14 }}>
              Appearance
            </h2>
          </div>
          <SettingRow
            title="Theme"
            desc="VulnTrack ships with two dark palettes: Midnight (near-black with an electric lime accent) and Graphite (charcoal with muted green)."
          >
            <div className="radio-pills" role="group" aria-label="Theme preference">
              {(
                [
                  { id: "midnight", label: "Midnight" },
                  { id: "graphite", label: "Graphite" },
                ] as { id: ThemePreference; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  aria-pressed={settings.theme === t.id}
                  onClick={() => onChange({ theme: t.id })}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </SettingRow>
          <SettingRow
            title="Table density"
            desc="Comfortable spacing improves scanning; compact rows fit more findings on screen."
          >
            <div className="radio-pills" role="group" aria-label="Table density">
              {(
                [
                  { id: "comfortable", label: "Comfortable" },
                  { id: "compact", label: "Compact" },
                ] as { id: Density; label: string }[]
              ).map((d) => (
                <button
                  key={d.id}
                  aria-pressed={settings.density === d.id}
                  onClick={() => onChange({ density: d.id })}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </SettingRow>
        </section>

        <section className="card" aria-labelledby="set-notifications">
          <div className="card-head">
            <h2 id="set-notifications" style={{ fontSize: 14 }}>
              Notifications
            </h2>
            <span className="hint">Controls which event types reach the bell panel</span>
          </div>
          <SettingRow
            title="Critical finding alerts"
            desc="Show alerts when a critical-severity finding remains open."
          >
            <Switch
              label="Critical finding alerts"
              checked={settings.notifyCritical}
              onToggle={() => onChange({ notifyCritical: !settings.notifyCritical })}
            />
          </SettingRow>
          <SettingRow
            title="Scan & asset activity"
            desc="Show report imports and lab inventory changes from the DVWA environment."
          >
            <Switch
              label="Scan and asset activity"
              checked={settings.notifyAssetChanges}
              onToggle={() => onChange({ notifyAssetChanges: !settings.notifyAssetChanges })}
            />
          </SettingRow>
          <SettingRow
            title="Weekly digests"
            desc="Show the weekly summary digest entry."
          >
            <Switch
              label="Weekly digests"
              checked={settings.notifyDigest}
              onToggle={() => onChange({ notifyDigest: !settings.notifyDigest })}
            />
          </SettingRow>
        </section>

        <p className="settings-note">
          <span aria-hidden="true">ⓘ</span>
          <span>
            Preferences apply to this browser session only — they update the interface immediately
            and are not synced to any account or server (VulnTrack is a client-side dashboard).
          </span>
        </p>
      </div>
    </div>
  );
}
