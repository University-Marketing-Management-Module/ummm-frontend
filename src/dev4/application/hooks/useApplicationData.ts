"use client";
import { useAsync } from "@/shared/hooks/useAsync";
import { getApplication, getChecklist } from "../api";
import type { StoredAccess } from "../types";
import { tokensOf } from "./useApplicationAccess";

// Loads the application details and the document checklist of the applicant.
// reload() of each part reads it again after a save or an upload.
export function useApplicationData(access: StoredAccess) {
    const details = useAsync(() => getApplication(access.applicationId, tokensOf(access)), [access.applicationId]);
    const checklist = useAsync(() => getChecklist(access.applicationId, tokensOf(access)), [access.applicationId]);
    return { details, checklist };
}