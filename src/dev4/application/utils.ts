import {
    ADULT_AGE_GROUP,
    ALLOWED_FILE_EXTENSIONS,
    DETAIL_FIELDS,
    MAX_FILE_BYTES,
    MESSAGES,
    type StatusLabel,
} from "./constants";

import type {
    AccessTokens,
    ApplicationDetails,
    CourseIntake,
    CourseSummary,
    DetailKey,
    DetailsForm,
    DetailsRequest,
    Option,
} from "./types";

export interface StartParams {
    refNo: string;
    tokens: AccessTokens;
}

// Reads ?refNo=...&linkToken=... (or &otpToken=...) from the application link.
// Exactly one token is needed. Returns null when the link is not complete.
export function readStartParams(params: { get(name: string): string | null }): StartParams | null {
    const refNo = params.get("refNo")?.trim();
    const linkToken = params.get("linkToken")?.trim();
    const otpToken = params.get("otpToken")?.trim();
    if (!refNo || Boolean(linkToken) === Boolean(otpToken)) return null;
    return linkToken ? { refNo, tokens: { linkToken } } : { refNo, tokens: { otpToken } };
}

// Checks a chosen file before it is uploaded. Returns the problem, or null when the file is fine.
export function checkFile(file: { name: string; size: number }): string | null {
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ALLOWED_FILE_EXTENSIONS.includes(extension)) return MESSAGES.badFileType;
    if (file.size === 0) return MESSAGES.emptyFile;
    if (file.size > MAX_FILE_BYTES) return MESSAGES.fileTooBig;
    return null;
}

// 1536 -> "1.5 KB"
export function formatFileSize(bytes: number | null): string {
    if (bytes === null) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// The backend treats everything except the adult age group as under 18 (guardian consent needed).
export function isUnder18(ageGroup: string | null): boolean {
    return ageGroup !== ADULT_AGE_GROUP;
}

export function emptyDetails(): DetailsForm {
    return { address: "", country: "", branch: "", programme: "", intake: "", studyMode: "" };
}

// Form values from the saved details. An empty programme starts with the programme from the enquiry.
export function toDetailsForm(details: ApplicationDetails, preferredProgramme: string | null): DetailsForm {
    const form = emptyDetails();
    for (const { key } of DETAIL_FIELDS) {
        form[key] = details[key] ?? "";
    }
    if (!form.programme && preferredProgramme) form.programme = preferredProgramme;
    return form;
}

// A blank field is sent as null.
export function toDetailsRequest(form: DetailsForm): DetailsRequest {
    const request = {} as DetailsRequest;
    for (const { key } of DETAIL_FIELDS) {
        const value = form[key].trim();
        request[key] = value === "" ? null : value;
    }
    return request;
}

// The first thing that stops the applicant from submitting, or null when everything is ready.
export function submitProblem(input: {
    missingDetails: string[];
    detailsConfirmed: boolean;
    privacyAccepted: boolean;
    under18: boolean;
    guardianConsent: boolean;
}): string | null {
    if (input.missingDetails.length > 0) {
        return `Complete these details first: ${input.missingDetails.join(", ")}.`;
    }
    if (!input.detailsConfirmed) return "Confirm that your details are correct.";
    if (!input.privacyAccepted) return "Accept the privacy notice to submit.";
    if (input.under18 && !input.guardianConsent) return "Guardian consent is required for applicants under 18.";
    return null;
}

// Label and colour of a status; an unknown status is shown as it is.
export function describeStatus(labels: Record<string, StatusLabel>, status: string | null): StatusLabel {
    if (status === null) return { label: "-", tone: "gray" };
    return labels[status] ?? { label: status, tone: "gray" };
}

// Per-field messages from a backend error ({fields}); an empty object when there are none.
export function fieldErrors(error: unknown): Partial<Record<DetailKey, string>> {
    const fields = (error as { fields?: Record<string, string> | null } | null)?.fields;
    const result: Partial<Record<DetailKey, string>> = {};
    if (!fields) return result;
    for (const { key } of DETAIL_FIELDS) {
        if (fields[key]) result[key] = fields[key];
    }
    return result;
}

// Saves a downloaded file to the computer (browser only).
export function saveBlob(blob: Blob, fileName: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}
// Finds the programme the enquiry asked about. The enquiry text may be the id, the code or the name.
export function matchCourse(courses: CourseSummary[], text: string | null): CourseSummary | null {
    const wanted = text?.trim().toLowerCase();
    if (!wanted) return null;
    return (
        courses.find((c) => [c.id, c.code, c.name].some((value) => value.trim().toLowerCase() === wanted)) ?? null
    );
}

// "FULL_TIME" -> "Full time"
export function prettyLabel(code: string): string {
    const text = code.replace(/_/g, " ").trim().toLowerCase();
    return text.charAt(0).toUpperCase() + text.slice(1);
}

// Keeps an already saved value visible even if it is not one of the choices (for example old free text).
export function withCurrent(options: Option[], current: string): Option[] {
    if (!current || options.some((o) => o.value === current)) return options;
    return [...options, { value: current, label: current }];
}

// Only intakes that are open for applications. The label is what gets saved with the application.
export function openIntakeOptions(intakes: CourseIntake[]): Option[] {
    return intakes.filter((i) => i.open).map((i) => ({ value: i.label, label: i.label }));
}

// "?id=12" -> 12. Anything else (missing, text, 0, negative) -> null. Used to open a staff screen on one application.
export function readApplicationId(search: string): number | null {
    const raw = new URLSearchParams(search).get("id");
    const id = raw === null ? NaN : Number(raw);
    return Number.isInteger(id) && id > 0 ? id : null;
}

// "2027-02-03T10:15:00Z" -> "2027-02-03", null -> "-"
export function formatDay(iso: string | null): string {
    return iso ? iso.slice(0, 10) : "-";
}