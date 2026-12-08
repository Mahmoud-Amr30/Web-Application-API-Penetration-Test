import { useCallback, useMemo, useState } from "react";
import type { Severity, VulnStatus, Vulnerability } from "../types";
import { vulnerabilities as seedFindings } from "../data/mockData";
import { openSeverityCounts } from "../utils/format";

export interface VulnStore {
  findings: Vulnerability[];
  /** Current counts of non-resolved findings by severity. */
  openCounts: Record<Severity, number>;
  /** Total non-resolved findings. */
  openTotal: number;
  setFindingStatus: (id: string, status: VulnStatus) => void;
  getFinding: (id: string | null) => Vulnerability | undefined;
}

/**
 * Single source of truth for the sanitized DEPI findings. Derives aggregate
 * counts so that resolving or reopening a finding immediately refreshes the
 * dashboard.
 */
export function useVulnStore(): VulnStore {
  const [findings, setFindings] = useState<Vulnerability[]>(seedFindings);

  const setFindingStatus = useCallback((id: string, status: VulnStatus) => {
    setFindings((prev) => prev.map((f) => (f.id === id ? { ...f, status } : f)));
  }, []);

  const openCounts = useMemo(() => openSeverityCounts(findings), [findings]);
  const openTotal = useMemo(
    () => findings.filter((f) => f.status !== "resolved").length,
    [findings],
  );

  const getFinding = useCallback(
    (id: string | null) => (id === null ? undefined : findings.find((f) => f.id === id)),
    [findings],
  );

  return { findings, openCounts, openTotal, setFindingStatus, getFinding };
}
