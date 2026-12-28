// Data shapes matching ummm-backend dev2/enquiry/dto and Dev1/Dev4 shared contracts (API_CONTRACT.md).
export type EntryPath = "KNOW_PROCESS" | "NEED_COUNSELLOR";

export type SourceType =
  | "WEB"
  | "SOCIAL_MEDIA"
  | "EVENT"
  | "WALK_IN"
  | "TELEPHONE"
  | "CAMPAIGN"
  | (string & {});

export type AgeGroup = "18_OR_OVER" | "UNDER_18";

export type PreferredContactMethod = "EMAIL" | "PHONE";

export type GuardianRelationship = "MOTHER" | "FATHER" | "LEGAL_GUARDIAN";

export type OtpChannel = "EMAIL" | "SMS";

export type GuardianRequest = {
  guardianName: string;
  relationship: string;
  guardianPhone: string;
  guardianEmail?: string;
  guardianConsent: boolean;
  submittedByParent: boolean;
};

export type EnquirySummaryDto = {
  refNo: string;
  status: string;
  entryPath: string;
  programmeId?: string | null;
  programme?: string | null;
  source: string;
  title: string;
  firstName: string;
  middleName?: string | null;
  lastName: string;
  ageGroup: string;
  helpMessage?: string | null;
};

export type SourceOption = {
  code: string;
  name: string;
};

export type SourcesResponse = {
  sources: SourceOption[];
  events?: { id: number; name: string }[];
  campaigns?: { code: string; name: string }[];
  campaign?: { code: string; name: string } | null;
};

export type DuplicateCheckRequest = {
  email: string;
  phone: string;
  otpToken?: string;
};

export type DuplicateCheckResponse = {
  exactMatch: boolean;
  sharedContactDetected: boolean;
  otpRequired: boolean;
  matchedRefNo?: string | null;
  existingDetails?: EnquirySummaryDto | null;
};

export type EnquiryCreateRequest = {
  title: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  ageGroup: AgeGroup;
  source: SourceType;
  phone: string;
  email: string;
  helpMessage?: string;
  programmeId?: string;
  programme?: string;
  intake?: string;
  intakeYear?: number;
  preferredContactMethod: PreferredContactMethod;
  entryPath: EntryPath;
  contactConsent: boolean;
  marketingConsent: boolean;
  emailOtpToken: string;
  phoneOtpToken: string;
  campaignId?: string;
  eventId?: number;
  duplicateOfRefNo?: string;
  guardian?: GuardianRequest;
};

export type StaffEnquiryCreateRequest = {
  title: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  ageGroup: AgeGroup;
  source: SourceType;
  phone: string;
  email: string;
  helpMessage?: string;
  programmeId?: string;
  programme?: string;
  intake?: string;
  intakeYear?: number;
  preferredContactMethod: PreferredContactMethod;
  entryPath: EntryPath;
  contactConsent: boolean;
  marketingConsent: boolean;
  campaignId?: string;
  eventId?: number;
  guardian?: GuardianRequest;
};

export type EnquiryCreateResponse = {
  refNo: string;
  status: string;
  pendingProgrammeMatch: boolean;
  deletionNotice: string;
};

export type EnquiryStatusRequest = {
  refNo: string;
  otpToken: string;
};

export type EnquiryStatusResponse = {
  refNo: string;
  status: string;
  entryPath: string;
  programme?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type StartApplicationResponse = {
  refNo: string;
  applicationUrl: string;
};

export type OtpSendRequest = {
  channel: OtpChannel;
  target: string;
  purpose: string;
};

export type OtpVerifyRequest = {
  channel: OtpChannel;
  target: string;
  purpose: string;
  code: string;
};

export type OtpVerifyResponse = {
  otpToken: string;
};

export type EnquiryFormValues = {
  entryPath: EntryPath | "";
  submittedByParent: boolean;
  programmeId: string;
  programme: string;
  intake: string;
  intakeYear: string;
  title: string;
  firstName: string;
  middleName: string;
  lastName: string;
  ageGroup: AgeGroup;
  email: string;
  phone: string;
  preferredContactMethod: PreferredContactMethod;
  source: SourceType;
  helpMessage: string;
  campaignId: string;
  eventId: string;
  contactConsent: boolean;
  marketingConsent: boolean;
  duplicateOfRefNo: string;
  guardianName: string;
  relationship: GuardianRelationship;
  guardianPhone: string;
  guardianEmail: string;
  guardianConsent: boolean;
};

export type FieldErrors = Record<string, string>;
