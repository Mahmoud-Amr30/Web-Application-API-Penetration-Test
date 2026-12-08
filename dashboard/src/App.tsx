import { useCallback, useEffect, useMemo, useState } from "react";
import type { Severity, TimeRange, View, VulnStatus } from "./types";
import type { SortDir, SortField, TableFilters } from "./utils/table";
import { matchesFilters } from "./utils/table";
import { Sidebar } from "./components/Sidebar";
import { Topbar } from "./components/Topbar";
import { OverviewView } from "./components/OverviewView";
import { VulnerabilitiesView } from "./components/VulnerabilitiesView";
import { AssetsView } from "./components/AssetsView";
import { ReportsView } from "./components/ReportsView";
import { SettingsView } from "./components/SettingsView";
import { VulnerabilityDetailsDrawer } from "./components/VulnerabilityDetailsDrawer";
import { useVulnStore } from "./hooks/useVulnStore";
import { assets as demoAssets, notifications as seedNotifications, NOTIFICATION_TOGGLE_MAP } from "./data/mockData";
import { downloadCsv, findingsCsv } from "./utils/csv";
import { IconCheck } from "./components/icons";
import type { AppNotification, Settings } from "./types";

interface Toast {
  id: number;
  message: string;
}

const DEFAULT_SETTINGS: Settings = {
  theme: "midnight",
  density: "comfortable",
  notifyCritical: true,
  notifyDigest: true,
  notifyAssetChanges: true,
};

export default function App() {
  const store = useVulnStore();
  const { findings, openCounts, openTotal, setFindingStatus, getFinding } = store;

  const [view, setView] = useState<View>("overview");
  const [search, setSearch] = useState("");
  const [timeRange, setTimeRange] = useState<TimeRange>(30);
  const [severityFilter, setSeverityFilter] = useState<Severity | null>(null);
  const [statusFilter, setStatusFilter] = useState<VulnStatus | null>(null);
  const [sort, setSort] = useState<{ field: SortField; dir: SortDir }>({
    field: "discovered",
    dir: "desc",
  });
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [notificationList, setNotificationList] = useState<AppNotification[]>(seedNotifications);

  /* Apply theme + density preferences to the document root. */
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    root.dataset.density = settings.density;
  }, [settings.theme, settings.density]);

  /* Filtered notifications reflect the Settings toggles. */
  const visibleNotifications = useMemo(
    () =>
      notificationList.filter((n) => {
        if (NOTIFICATION_TOGGLE_MAP.notifyCritical.includes(n.kind)) return settings.notifyCritical;
        if (NOTIFICATION_TOGGLE_MAP.notifyAssetChanges.includes(n.kind)) return settings.notifyAssetChanges;
        if (NOTIFICATION_TOGGLE_MAP.notifyDigest.includes(n.kind)) return settings.notifyDigest;
        return true;
      }),
    [notificationList, settings],
  );

  const pushToast = useCallback((message: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const navigate = useCallback((next: View) => {
    setView(next);
    setSidebarOpen(false);
  }, []);

  /* Global severity filter (from distribution cards) also jumps to the list. */
  const toggleSeverityFilter = useCallback(
    (sev: Severity) => {
      setSeverityFilter((prev) => {
        const next = prev === sev ? null : sev;
        return next as Severity | null;
      });
      navigate("vulnerabilities");
    },
    [navigate],
  );

  /* Typing in search while on non-list views surfaces matching findings. */
  const handleSearch = useCallback(
    (value: string) => {
      setSearch(value);
      if (value.trim() && (view === "reports" || view === "settings")) {
        setView("vulnerabilities");
      }
    },
    [view],
  );

  const handleSort = useCallback((field: SortField) => {
    setSort((prev) =>
      prev.field === field
        ? { field, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { field, dir: field === "severity" ? "asc" : "desc" },
    );
  }, []);

  const quickToggle = useCallback(
    (findingId: string) => {
      const f = findings.find((x) => x.id === findingId);
      if (!f) return;
      const next: VulnStatus = f.status === "resolved" ? "open" : "resolved";
      setFindingStatus(findingId, next);
      pushToast(
        next === "resolved"
          ? `${f.id} marked as resolved — dashboard updated`
          : `${f.id} reopened — dashboard updated`,
      );
    },
    [findings, setFindingStatus, pushToast],
  );

  const activeSort = useMemo(
    () => (sort.field === "severity" && sort.dir === "asc" ? { field: "severity" as SortField, dir: "asc" as SortDir } : sort),
    [sort],
  );

  const filters: TableFilters = useMemo(
    () => ({ query: search, severity: severityFilter, status: statusFilter }),
    [search, severityFilter, statusFilter],
  );

  const matchingFindings = useMemo(
    () => findings.filter((f) => matchesFilters(f, filters)),
    [findings, filters],
  );

  const exportCurrent = useCallback(() => {
    const { filename, content } = findingsCsv(matchingFindings);
    downloadCsv(filename, content);
    pushToast(`Exported ${matchingFindings.length} finding${matchingFindings.length === 1 ? "" : "s"} to CSV`);
  }, [matchingFindings, pushToast]);

  const openDrawer = useCallback((findingId: string) => setDrawerId(findingId), []);

  const drawerFinding = getFinding(drawerId);

  const resolvedCount = useMemo(
    () => findings.filter((f) => f.status === "resolved").length,
    [findings],
  );

  return (
    <div className="app">
      <Sidebar
        view={view}
        onNavigate={navigate}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        openTotal={openTotal}
        onToast={pushToast}
      />

      <div className="app-main">
        <Topbar
          view={view}
          search={search}
          onSearch={handleSearch}
          timeRange={timeRange}
          onTimeRange={setTimeRange}
          onExport={exportCurrent}
          notifications={visibleNotifications}
          onNotificationClose={(id) =>
            setNotificationList((prev) => prev.filter((n) => n.id !== id))
          }
          onMarkAllRead={() =>
            setNotificationList((prev) => prev.map((n) => ({ ...n, unread: false })))
          }
          onOpenMobileNav={() => setSidebarOpen(true)}
        />

        <main className="app-content" key={view}>
          {view === "overview" && (
            <OverviewView
              findings={findings}
              openCounts={openCounts}
              openTotal={openTotal}
              resolvedCount={resolvedCount}
              timeRange={timeRange}
              filters={filters}
              sort={activeSort}
              severityFilter={severityFilter}
              onSort={handleSort}
              onOpen={(f) => openDrawer(f.id)}
              onQuickToggle={(f) => quickToggle(f.id)}
              onToggleSeverity={toggleSeverityFilter}
              onClearFilters={() => {
                setSearch("");
                setSeverityFilter(null);
                setStatusFilter(null);
              }}
            />
          )}

          {view === "vulnerabilities" && (
            <VulnerabilitiesView
              findings={findings}
              matching={matchingFindings}
              filters={filters}
              sort={activeSort}
              severityFilter={severityFilter}
              statusFilter={statusFilter}
              onSort={handleSort}
              onOpen={(f) => openDrawer(f.id)}
              onQuickToggle={(f) => quickToggle(f.id)}
              onSeverityFilter={setSeverityFilter}
              onStatusFilter={setStatusFilter}
              onClearFilters={() => {
                setSearch("");
                setSeverityFilter(null);
                setStatusFilter(null);
              }}
              onExport={exportCurrent}
            />
          )}

          {view === "assets" && (
            <AssetsView
              assets={demoAssets}
              findings={findings}
              query={search}
              onClear={() => setSearch("")}
              onToast={pushToast}
            />
          )}

          {view === "reports" && <ReportsView findings={findings} onToast={pushToast} />}

          {view === "settings" && (
            <SettingsView
              settings={settings}
              onChange={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
            />
          )}
        </main>
      </div>

      <VulnerabilityDetailsDrawer
        finding={drawerFinding ?? null}
        onClose={() => setDrawerId(null)}
        onSetStatus={(id, status) => setFindingStatus(id, status)}
        onToast={pushToast}
      />

      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div className="toast" key={t.id}>
            <IconCheck size={15} />
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
