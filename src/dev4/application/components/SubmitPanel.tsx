"use client";
import { useState } from "react";
import { Button, Checkbox, ErrorMessage } from "@/shared/components";
import { submitApplication } from "../api";
import { tokensOf } from "../hooks/useApplicationAccess";
import type { ApplicationDetails, Checklist, StoredAccess, SubmitResponse } from "../types";
import { isUnder18, submitProblem } from "../utils";

type Props = {
    access: StoredAccess;
    details: ApplicationDetails;
    checklist: Checklist | null;
    onSubmitted: (result: SubmitResponse) => void;
};

// The last step: the applicant confirms the details and submits (FR-APP-11, 13, 14).
// Missing documents do not block the submission (FR-APP-09).
export default function SubmitPanel({ access, details, checklist, onSubmitted }: Props) {
    const [detailsConfirmed, setDetailsConfirmed] = useState(false);
    const [privacyAccepted, setPrivacyAccepted] = useState(false);
    const [guardianConsent, setGuardianConsent] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<unknown>(null);

    const under18 = isUnder18(access.ageGroup);
    const problem = submitProblem({
        missingDetails: details.missingDetails,
        detailsConfirmed,
        privacyAccepted,
        under18,
        guardianConsent,
    });
    const documentsOutstanding = checklist !== null && checklist.documentStatus !== "COMPLETE";

    async function submit() {
        setBusy(true);
        setError(null);
        try {
            const result = await submitApplication(
                access.applicationId,
                { detailsConfirmed, privacyNoticeAccepted: privacyAccepted, guardianConsent },
                tokensOf(access),
            );
            onSubmitted(result);
        } catch (e) {
            setError(e);
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="max-w-xl">
            {documentsOutstanding && (
                <p className="mmb-4 rounded-lg border border-yellow-300 bg-yellow-50 p-3 text-sm text-yellow-800">
                    Some documents are still missing. You can submit now and upload them later.
                </p>
            )}
            <ErrorMessage error={error} />
            <Checkbox
                label="I confirm that the details I entered are correct."
                checked={detailsConfirmed}
                onChange={(e) => setDetailsConfirmed(e.target.checked)}
            />
            <Checkbox
                label="I have read and accept the privacy notice."
                checked={privacyAccepted}
                onChange={(e) => setPrivacyAccepted(e.target.checked)}
            />
            {under18 && (
                <Checkbox
                    label="My parent or guardian agrees to this application."
                    checked={guardianConsent}
                    onChange={(e) => setGuardianConsent(e.target.checked)}
                />
            )}
            {problem && <p className="mb-3 text-sm text-gray-600">{problem}</p>}
            <Button onClick={submit} loading={busy} disabled={problem !== null}>Submit application</Button>
        </div>
    );
}