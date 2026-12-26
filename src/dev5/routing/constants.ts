/** Fixed values used by the Dev 5 screens (no magic numbers or strings in the logic). */
export const REF_NO_MAX = 50;
export const REASON_MAX = 500;
export const TOKEN_KEY = "ummm.dev5.token";
export const HTTP_UNAUTHORIZED = 401;
export const COUNSELLOR_ROLE = "COUNSELLOR";

export const PAGE_SIZE = 10;
export const NOTE_MAX = 500;

export type NavGroup = "Setup" | "Operations" | "Records";

/** Tabs shown on every Dev 5 screen, grouped cleanly for the minimal nav bar. */
export const NAV_TABS = [
  { key: "course", href: "/staff/course-groups", label: "Course Groups", group: "Setup" },
  { key: "counsellor", href: "/staff/counsellor-groups", label: "Counsellor Groups", group: "Setup" },
  { key: "config", href: "/staff/course-config", label: "Course Config", group: "Setup" },
  { key: "enquiries", href: "/staff/enquiries", label: "Enquiries", group: "Operations" },
  { key: "workload", href: "/staff/workload", label: "Workload", group: "Operations" },
  { key: "flags", href: "/staff/flags", label: "Flag Review", group: "Operations" },
  { key: "rejections", href: "/staff/rejections", label: "Rejections", group: "Operations" },
  { key: "registration", href: "/staff/registration", label: "Registration", group: "Records" },
  { key: "audit", href: "/staff/audit", label: "Audit Log", group: "Records" },
] as const;

export type TabKey = (typeof NAV_TABS)[number]["key"];

export const NAV_GROUP_LABELS: Record<NavGroup, string> = {
  Setup: "Configuration & Routing",
  Operations: "Admissions Operations",
  Records: "Registration & Audit",
};

export const FLAG_STATUS_LABELS = {
  OPEN: "Open",
  KEPT_SEPARATE: "Kept separate",
  LINKED: "Linked",
} as const;

export const EMPTY_ENQUIRY_FILTERS = {
  source: "",
  programme: "",
  entryPath: "",
  status: "",
  year: "",
  intake: "",
};

// What can be rejected. The values are assumed: confirm them with the backend.
export const REJECTION_TYPES = [
  { value: "ENQUIRY", label: "Enquiry", help: "Reject before an application is made" },
  { value: "APPLICATION", label: "Application", help: "Reject a submitted application" },
] as const;

// Starting state of the rejection form
export const EMPTY_REJECTION = { entityType: "ENQUIRY", refNo: "", reason: "" } as const;