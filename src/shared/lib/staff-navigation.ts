export type StaffNavGroup = "Setup" | "Operations" | "Records";

export type StaffNavIcon =
  | "dashboard"
  | "new-enquiry"
  | "documents"
  | "marketing"
  | "courses"
  | "counsellors"
  | "settings"
  | "enquiries"
  | "workload"
  | "flags"
  | "rejections"
  | "registration"
  | "audit"
  | "setup"
  | "operations"
  | "records";

export const STAFF_NAV_GROUPS: readonly StaffNavGroup[] = ["Setup", "Operations", "Records"];

export const DEV5_NAV_TABS = [
  { key: "course", href: "/staff/course-groups", label: "Course Groups", group: "Setup", icon: "courses" },
  { key: "counsellor", href: "/staff/counsellor-groups", label: "Counsellor Groups", group: "Setup", icon: "counsellors" },
  { key: "config", href: "/staff/course-config", label: "Course Config", group: "Setup", icon: "settings" },
  { key: "enquiries", href: "/staff/enquiries", label: "Enquiries", group: "Operations", icon: "enquiries" },
  { key: "workload", href: "/staff/workload", label: "Workload", group: "Operations", icon: "workload" },
  { key: "flags", href: "/staff/flags", label: "Flag Review", group: "Operations", icon: "flags" },
  { key: "rejections", href: "/staff/rejections", label: "Rejections", group: "Operations", icon: "rejections" },
  { key: "registration", href: "/staff/registration", label: "Registration", group: "Records", icon: "registration" },
  { key: "audit", href: "/staff/audit", label: "Audit Log", group: "Records", icon: "audit" },
] as const;

export const STAFF_NAV_ITEMS = [
  { key: "dashboard", href: "/staff", label: "Dashboard", group: "Operations", icon: "dashboard" },
  { key: "new-enquiry", href: "/staff/enquiries/new", label: "New Enquiry", group: "Operations", icon: "new-enquiry" },
  { key: "applications", href: "/staff/applications", label: "Applications", group: "Operations", icon: "documents" },
  ...DEV5_NAV_TABS.filter((tab) => tab.group === "Setup"),
  ...DEV5_NAV_TABS.filter((tab) => tab.group === "Operations"),
  { key: "marketing", href: "/staff/marketing", label: "Marketing", group: "Operations", icon: "marketing" },
  { key: "documents", href: "/staff/documents", label: "Documents", group: "Records", icon: "documents" },
  ...DEV5_NAV_TABS.filter((tab) => tab.group === "Records"),
  { key: "messages", href: "/staff/messages", label: "Messages", group: "Operations", icon: "enquiries" },
  { key: "engagement", href: "/staff/engagement", label: "Engagement", group: "Records", icon: "dashboard" },
  { key: "reminder-rules", href: "/staff/reminder-rules", label: "Reminders", group: "Setup", icon: "settings" },
] as const;