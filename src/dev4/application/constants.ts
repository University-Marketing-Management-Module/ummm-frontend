import type { BadgeTone } from "@/shared/components";
import type { DetailKey } from "./types";

// Where the applicant continues after the link was checked.
export const APPLICANT_APPLICATION_PATH = "/applicant/application";

// sessionStorage key for the applicant's access (cleared when the tab closes).
export const ACCESS_STORAGE_KEY = "ummm.application.access";

// Age group value of an adult applicant (enquiry form). Anything else needs guardian consent.
export const ADULT_AGE_GROUP = "18_OR_OVER";

// Upload rules of the backend: PDF, JPG or PNG, up to 10 MB.
export const ALLOWED_FILE_EXTENSIONS = ["pdf", "jpg", "jpeg", "png"];
export const MAX_FILE_BYTES = 10 * 1024 * 1024;

export const MESSAGES = {
    badLink: "This application link is not complete. Please open the link from your email again.",
    noAccess: "Open your application from the link in your email to continue.",
    badFileType: "Choose a PDF, JPG or PNG file.",
    fileTooBig: "The file is too large. The limit is 10 MB.",
    emptyFile: "The file is empty.",
    chooseFile: "Choose a file first.",
    detailsSaved: "Your details were saved.",
    unclearNeedsRemarks: "Write a short reason so the applicant knows what to fix.",
    notStaff: "This account is not a staff account.",
    enterApplicationId: "Enter the application number.",
} as const;

// The detail fields of the form (FR-APP-05). Free text: the backend does not fix the values.
export const DETAIL_FIELDS: { key: DetailKey; label: string; maxLength: number }[] = [
    { key: "address", label: "Address", maxLength: 500 },
    { key: "country", label: "Country", maxLength: 100 },
    { key: "branch", label: "Branch", maxLength: 100 },
    { key: "programme", label: "Programme", maxLength: 100 },
    { key: "intake", label: "Intake", maxLength: 100 },
    { key: "studyMode", label: "Study mode", maxLength: 50 },
];

export interface StatusLabel {
    label: string;
    tone: BadgeTone;
}

export const UPLOAD_STATUS: Record<string, StatusLabel> = {
    NOT_UPLOADED: { label: "Not uploaded", tone: "gray" },
    UPLOAD_LATER: { label: "Upload later", tone: "yellow" },
    UPLOADED: { label: "Uploaded", tone: "blue" },
};

export const VERIFICATION_STATUS: Record<string, StatusLabel> = {
    PENDING: { label: "Waiting for check", tone: "yellow" },
    VERIFIED: { label: "Verified", tone: "green" },
    UNCLEAR: { label: "Unclear, please upload again", tone: "red" },
};

export const DOCUMENT_STATUS: Record<string, StatusLabel> = {
    NOT_STARTED: { label: "Not started", tone: "gray" },
    INCOMPLETE: { label: "Incomplete", tone: "yellow" },
    COMPLETE: { label: "Complete", tone: "green" },
};

export const APPLICATION_STATUS: Record<string, StatusLabel> = {
    DRAFT: { label: "Draft", tone: "yellow" },
    SUBMITTED: { label: "Submitted", tone: "green" },
};