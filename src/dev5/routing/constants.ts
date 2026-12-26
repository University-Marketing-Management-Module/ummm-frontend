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
  { key: "enquiries", href: "/staff/enquiries", label: "Enquiries" },
  { key: "rejections", href: "/staff/rejections", label: "Rejections" },
    { key: "config", href: "/staff/course-config", label: "Course Config" },
      { key: "registration", href: "/staff/registration", label: "Registration" }, // new tab
] as const;

export type TabKey = (typeof NAV_TABS)[number]["key"];

export const FLAG_STATUS_LABELS = {
  OPEN: "Open",
  KEPT_SEPARATE: "Kept separate",
  LINKED: "Linked",
} as const;

export const EMPTY_ENQUIRY_FILTERS = {
  source: "", programme: "", entryPath: "", status: "", year: "", intake: "",
};

// What can be rejected. The values are assumed: confirm them with the backend.
export const REJECTION_TYPES = [
  { value: "ENQUIRY", label: "Enquiry", help: "Reject before an application is made" },
  { value: "APPLICATION", label: "Application", help: "Reject a submitted application" },
] as const;

// Starting state of the rejection form
export const EMPTY_REJECTION = { entityType: "ENQUIRY", refNo: "", reason: "" } as const;