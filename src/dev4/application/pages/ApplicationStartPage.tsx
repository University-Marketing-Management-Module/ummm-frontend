"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ErrorMessage, Spinner } from "@/shared/components";
import { startApplication } from "../api";
import { APPLICANT_APPLICATION_PATH, MESSAGES } from "../constants";
import { saveAccess } from "../hooks/useApplicationAccess";
import { readStartParams } from "../utils";

// Opened from the link in the email: /apply?refNo=...&linkToken=... (or &otpToken=...).
// It starts the application, remembers the access for this tab, and continues to the application.
export default function ApplicationStartPage() {
    return (
        <Suspense fallback={<Spinner />}>
            <StartInner />
        </Suspense>
    );
}

function StartInner() {
    const params = useSearchParams();
    const router = useRouter();
    const [error, setError] = useState<unknown>(null);
    const started = useRef(false);
    const linkOk = readStartParams(params) !== null;

    useEffect(() => {
        const start = readStartParams(params);
        if (!start || started.current) return;
        started.current = true;
        startApplication(start.refNo, start.tokens)
            .then((result) => {
                saveAccess({
                    applicationId: result.applicationId,
                    refNo: result.refNo,
                    ageGroup: result.prefill.ageGroup,
                    preferredProgramme: result.prefill.preferredProgramme,
                    ...start.tokens,
                });
                router.replace(APPLICANT_APPLICATION_PATH);
            })
            .catch(setError);
    }, [params, router]);

    if (!linkOk) return <ErrorMessage error={MESSAGES.badLink} />;
    if (error) return <ErrorMessage error={error} />;
    return <Spinner text="Opening your application..." />;
}