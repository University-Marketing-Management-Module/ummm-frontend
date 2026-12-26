// Backend calls of the application module only. Screens reach them through hooks.
import { api, apiBlob, buildQuery } from "@/shared/lib/api-client";
import type { PageResponse } from "@/shared/types/api";
import type { ApiInit } from "@/shared/lib/api-client";
import type {
    AccessTokens,
    ApplicationDetails,
    ApplicationListFilter,
    ApplicationListItem,
    Checklist,
    ChecklistItem,
    CourseIntake,
    CourseSummary,
    DetailsRequest,
    StartResponse,
    SubmitRequest,
    SubmitResponse,
    VerificationDecision,
} from "./types";

// Applicants are guests: they send their link or OTP token, never a staff login.
function guest(tokens: AccessTokens): ApiInit {
    return { auth: false, linkToken: tokens.linkToken, otpToken: tokens.otpToken };
}

// POST /applications: starts (or continues) the application of an enquiry.
export const startApplication = (refNo: string, tokens: AccessTokens) =>
    api<StartResponse>("/applications", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ refNo, linkToken: tokens.linkToken, otpToken: tokens.otpToken }),
    });

export const getApplication = (id: number, tokens: AccessTokens) =>
    api<ApplicationDetails>(`/applications/${id}`, guest(tokens));

export const updateDetails = (id: number, details: DetailsRequest, tokens: AccessTokens) =>
    api<ApplicationDetails>(`/applications/${id}`, {
        ...guest(tokens),
        method: "PUT",
        body: JSON.stringify(details),
    });

export const submitApplication = (id: number, request: SubmitRequest, tokens: AccessTokens) =>
    api<SubmitResponse>(`/applications/${id}/submit`, {
        method: "POST",
        auth: false,
        body: JSON.stringify({ ...request, linkToken: tokens.linkToken, otpToken: tokens.otpToken }),
    });

export const getChecklist = (id: number, tokens: AccessTokens) =>
    api<Checklist>(`/applications/${id}/documents`, guest(tokens));

// Uploads the first file of a document.
export function uploadDocument(id: number, documentCode: string, file: File, tokens: AccessTokens) {
    const body = new FormData();
    body.append("documentCode", documentCode);
    body.append("file", file);
    return api<Checklist>(`/applications/${id}/documents`, { ...guest(tokens), method: "POST", body });
}

// "I will upload this later" (FR-APP-09).
export function markUploadLater(id: number, documentCode: string, tokens: AccessTokens) {
    const body = new FormData();
    body.append("documentCode", documentCode);
    body.append("uploadLater", "true");
    return api<Checklist>(`/applications/${id}/documents`, { ...guest(tokens), method: "POST", body });
}

// Replaces a file that was uploaded before.
export function replaceDocument(documentId: number, file: File, tokens: AccessTokens) {
    const body = new FormData();
    body.append("file", file);
    return api<Checklist>(`/documents/${documentId}`, { ...guest(tokens), method: "PUT", body });
}

// ---- Programme choices (DEV02 catalog, public) ----

export const getCourses = () => api<CourseSummary[]>("/courses", { auth: false });

export const getIntakes = (courseId: string) =>
    api<CourseIntake[]>(`/courses/${encodeURIComponent(courseId)}/intakes`, { auth: false });

// ---- Staff (they are signed in: the login token is added automatically) ----

export const getStaffChecklist = (applicationId: number) =>
    api<Checklist>(`/applications/${applicationId}/documents`);

export const verifyDocument = (documentId: number, status: VerificationDecision, remarks: string | null) =>
    api<ChecklistItem>(`/documents/${documentId}/verification`, {
        method: "PATCH",
        body: JSON.stringify({ status, remarks }),
    });

export const downloadDocument = (documentId: number) => apiBlob(`/documents/${documentId}/file`);

// GET /applications: the staff list with filters and paging (staff login needed).
export const getApplications = (filter: ApplicationListFilter, page: number, size: number) =>
    api<PageResponse<ApplicationListItem>>(
        `/applications${buildQuery({
            status: filter.status,
            documentCompletion: filter.documentCompletion,
            refNo: filter.refNo.trim(),
            page,
            size,
        })}`,
    );

