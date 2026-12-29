import type { BadgeTone } from "@/shared/components";
import type { GuardianRelationship, SourceOption, SourceType } from "./types";

// Fixed options, limits, notices, and step labels for the enquiry flow (FR-ENQ-01 to FR-ENQ-09).
export const WIZARD_STEPS = [
  { id: 1, label: "How to Start" },
  { id: 2, label: "Programme" },
  { id: 3, label: "Your Details" },
  { id: 4, label: "Verify & Consent" },
] as const;

export const TITLE_OPTIONS = [
  { value: "Mr", label: "Mr" },
  { value: "Ms", label: "Ms" },
  { value: "Mrs", label: "Mrs" },
  { value: "Dr", label: "Dr" },
];

export const DEFAULT_SOURCES: SourceType[] = [
  "WEB",
  "SOCIAL_MEDIA",
  "EVENT",
  "WALK_IN",
  "TELEPHONE",
  "CAMPAIGN",
];

export const SOURCE_LABELS: Record<string, string> = {
  WEB: "Website",
  SOCIAL_MEDIA: "Social Media",
  EVENT: "Open Day / Event",
  WALK_IN: "Walk-in",
  TELEPHONE: "Telephone",
  CAMPAIGN: "Campaign / Advertisement",
};

export const DEFAULT_SOURCE_OPTIONS: SourceOption[] = DEFAULT_SOURCES.map((code) => ({
  code,
  name: SOURCE_LABELS[code] ?? code,
}));

export const GUARDIAN_RELATIONSHIPS: { value: GuardianRelationship; label: string; hint: string }[] = [
  { value: "MOTHER", label: "Mother", hint: "Parent" },
  { value: "FATHER", label: "Father", hint: "Parent" },
  { value: "LEGAL_GUARDIAN", label: "Guardian", hint: "Legal guardian" },
];

export const OTP_PURPOSE = {
  enquiryVerify: "ENQUIRY_SUBMIT",
  enquiryStatus: "ENQUIRY_STATUS",
  startApplication: "START_APPLICATION",
} as const;

export const OTP_CODE_LENGTH = 6;
export const HELP_MESSAGE_MAX_LENGTH = 2000;

export const DELETION_NOTICE =
  "Enquiry data is automatically deleted after 12 months of inactivity in line with our data retention policy. Do not enter NIC, passport number, date of birth, home address, or exam results on this form.";

export const STATUS_BADGE_TONES: Record<string, BadgeTone> = {
  NEW: "blue",
  ASSIGNED: "yellow",
  IN_PROGRESS: "yellow",
  PENDING_PROGRAMME_MATCH: "yellow",
  APPLIED: "green",
  REJECTED: "red",
};

export const STATUS_LABELS: Record<string, string> = {
  NEW: "Received",
  ASSIGNED: "Counsellor Assigned",
  IN_PROGRESS: "In Progress",
  PENDING_PROGRAMME_MATCH: "Awaiting Programme Match",
  APPLIED: "Application Started",
  REJECTED: "Closed",
};
