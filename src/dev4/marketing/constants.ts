// Fixed values and messages of the marketing module.

export const TABS = [
    { key: "dashboard", label: "Dashboard" },
    { key: "campaigns", label: "Campaigns" },
    { key: "events", label: "Events" },
] as const;

export type TabKey = (typeof TABS)[number]["key"];

export const LIMITS = {
    name: 255,
    code: 50,
    description: 2000,
    location: 255,
    note: 500,
} as const;

export const MESSAGES = {
    notStaff: "This screen is for staff only.",
    codeRequired: "Enter a tracking code, for example OPEN-DAY-2027.",
    nameRequired: "Enter a name.",
    dateRequired: "Choose a date.",
    endBeforeStart: "The end date cannot be before the start date.",
    moneyInvalid: "Spend and revenue must be 0 or more, with at most 2 decimals.",
    refNoRequired: "Enter the enquiry reference number, for example ENQ-1.",
    leadsDemo: "Leads and cost per lead are demo numbers, not real enquiries.",
    leadsMissing: "Leads and cost per lead show - until the enquiry module counts enquiries per campaign.",
    noRoi: "ROI shows - when nothing was spent.",
} as const;