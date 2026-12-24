/** Fixed values used by the Dev 5 screens (no magic numbers or strings in the logic). */
export const REF_NO_MAX = 50;
export const REASON_MAX = 500;
export const TOKEN_KEY = "ummm.dev5.token";
export const HTTP_UNAUTHORIZED = 401;
export const COUNSELLOR_ROLE = "COUNSELLOR";

export const PAGE_SIZE = 10;
export const NOTE_MAX = 500;

/** Tabs shown on every Dev 5 screen. Add new screens here. */
export const NAV_TABS = [
  { key: "course", href: "/staff/course-groups", label: "Course Groups" },
  { key: "counsellor", href: "/staff/counsellor-groups", label: "Counsellor Groups" },
  { key: "workload", href: "/staff/workload", label: "Workload" },
  { key: "flags", href: "/staff/flags", label: "Flag Review" },
  { key: "audit", href: "/staff/audit", label: "Audit Log" },
  { key: "enquiries", href: "/staff/enquiries", label: "Enquiries" }
] as const;

export type TabKey = (typeof NAV_TABS)[number]["key"];

export const FLAG_STATUS_LABELS = {
  OPEN: "Open",
  KEPT_SEPARATE: "Kept separate",
  LINKED: "Linked",
} as const;

// (b) Add at bottom: starting value, also used by the Clear button
export const EMPTY_ENQUIRY_FILTERS = {
  source: "", programme: "", entryPath: "", status: "", year: "", intake: "",
};