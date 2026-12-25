// Data shapes of the application endpoints (docs/API_CONTRACT.md, Dev4 section).

// A guest proves access with exactly one of these (from the email link, or after OTP).
export interface AccessTokens {
    linkToken?: string;
    otpToken?: string;
}

// Details of the enquiry, used to prefill the application (POST /applications).
export interface Prefill {
    refNo: string;
    title: string | null;
    firstName: string | null;
    middleName: string | null;
    lastName: string | null;
    ageGroup: string | null;
    email: string | null;
    phone: string | null;
    guardianName: string | null;
    guardianContact: string | null;
    referralSource: string | null;
    preferredProgramme: string | null;
    preferredContactMethod: string | null;
    helpMessage: string | null;
    marketingConsent: boolean;
    guardianConsent: boolean;
}

export interface StartResponse {
    applicationId: number;
    refNo: string;
    status: string;
    documentStatus: string;
    prefill: Prefill;
}

// The personal and course details the applicant fills in.
export type DetailKey = "address" | "country" | "branch" | "programme" | "intake" | "studyMode";

export type DetailsForm = Record<DetailKey, string>;

// What is sent to PUT /applications/{id}: a blank field is sent as null.
export type DetailsRequest = Record<DetailKey, string | null>;

export interface ApplicationDetails extends DetailsRequest {
    applicationId: number;
    refNo: string;
    status: string;
    documentStatus: string;
    detailsLocked: boolean;
    missingDetails: string[];
}

export interface SubmitRequest {
    detailsConfirmed: boolean;
    privacyNoticeAccepted: boolean;
    guardianConsent: boolean;
}

export interface SubmitResponse {
    applicationId: number;
    refNo: string;
    status: string;
    documentStatus: string;
    submittedAt: string;
}

// One line of the document checklist.
export interface ChecklistItem {
    documentId: number | null;
    documentCode: string;
    documentName: string;
    mandatory: boolean;
    uploadStatus: string; // NOT_UPLOADED, UPLOAD_LATER or UPLOADED
    fileName: string | null;
    fileSize: number | null;
    uploadedAt: string | null;
    verificationStatus: string | null; // null, PENDING, VERIFIED or UNCLEAR
    verificationRemarks: string | null;
}

export interface Checklist {
    applicationId: number;
    refNo: string;
    documentStatus: string; // NOT_STARTED, INCOMPLETE or COMPLETE
    documents: ChecklistItem[];
}

// Staff decision on one document.
export type VerificationDecision = "VERIFIED" | "UNCLEAR";

// What the applicant screens remember in the browser tab after the application was started.
export interface StoredAccess extends AccessTokens {
    applicationId: number;
    refNo: string;
    ageGroup: string | null;
    preferredProgramme: string | null;
}

// A programme from DEV02's catalog (GET /courses). Only the fields this module uses.
export interface CourseSummary {
    id: string;
    code: string;
    name: string;
    studyModes: string[];
    branches: string[];
}

// An intake of a programme (GET /courses/{id}/intakes).
export interface CourseIntake {
    id: string;
    label: string;
    open: boolean;
}

// One choice of a dropdown.
export interface Option {
    value: string;
    label: string;
}

// One line of the staff application list (GET /applications).
export interface ApplicationListItem {
    id: number;
    refNo: string;
    status: string;
    documentStatus: string;
    programme: string | null;
    createdAt: string;
    submittedAt: string | null;
}

// The filters of the staff list. Empty text means "any".
export interface ApplicationListFilter {
    status: string;
    documentCompletion: string;
    refNo: string;
}