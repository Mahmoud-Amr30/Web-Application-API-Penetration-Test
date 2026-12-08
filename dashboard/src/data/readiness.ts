/**
 * Honest week-by-week readiness for the DEPI Project 2 deliverables.
 *
 * Derived from the team repository state. Areas that are not yet documented
 * in the repository are marked pending and are never presented as complete.
 */

export type DeliverableState = "Complete" | "In Progress" | "Pending";

export interface Deliverable {
  week: string;
  title: string;
  state: DeliverableState;
  /** Honest completion estimate for the week's scoped deliverables (0–100). */
  progress: number;
  summary: string;
  done: string[];
  pending: string[];
}

export const DELIVERABLE_READINESS: Deliverable[] = [
  {
    week: "Week 1",
    title: "Foundation, mapping & tooling",
    state: "Complete",
    progress: 100,
    summary:
      "DVWA v1.10 deployed in the local Podman/Docker lab at 127.0.0.1:8080, Burp Suite configured as the intercepting proxy, and the application map documented.",
    done: [
      "Lab deployment and loopback-only access",
      "Burp Suite proxy, CA certificate and browser setup",
      "Application mapping and endpoint inventory notes",
    ],
    pending: [],
  },
  {
    week: "Week 2",
    title: "Web application exploitation",
    state: "In Progress",
    progress: 80,
    summary:
      "Eight documented vulnerability classes with per-level payloads and evidence. Two requested areas are still pending in the repository.",
    done: [
      "SQL injection and Boolean-based blind SQL injection",
      "OS command injection",
      "Reflected and stored XSS",
      "CSRF, local file inclusion and insecure file upload",
    ],
    pending: ["XSS (DOM)", "SSRF"],
  },
  {
    week: "Week 3",
    title: "Authentication, session & API testing",
    state: "In Progress",
    progress: 50,
    summary:
      "Authentication brute force and weak session identifiers are documented at Low, Medium and High. API collection and the remaining authentication tests are not finished.",
    done: [
      "Brute force at Low, Medium and High",
      "Weak session identifiers with Burp Sequencer evidence",
    ],
    pending: ["API endpoint collection", "Remaining authentication tests"],
  },
  {
    week: "Week 4",
    title: "Reporting & developer handoff",
    state: "In Progress",
    progress: 60,
    summary:
      "This dashboard provides the sanitized findings view, CSV exports, remediation snippets and a retest workspace. Final report consolidation and reviewer sign-off are pending.",
    done: [
      "Sanitized findings dashboard and CSV handoff",
      "Root-cause notes and secure-code fix examples",
      "Resolve / reopen retest workflow",
    ],
    pending: ["Final report consolidation", "Independent reviewer sign-off"],
  },
];
