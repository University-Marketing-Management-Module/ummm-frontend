"use client";
import { useState } from "react";
import { Badge, Button, ErrorMessage, Spinner } from "@/shared/components";
import PaymentPanel from "@/dev4/payment/components/PaymentPanel";
import DetailsForm from "../components/DetailsForm";
import DocumentList from "../components/DocumentList";
import SubmitPanel from "../components/SubmitPanel";
import { APPLICATION_STATUS, DOCUMENT_STATUS, MESSAGES } from "../constants";
import { useApplicationAccess } from "../hooks/useApplicationAccess";
import { useApplicationData } from "../hooks/useApplicationData";
import type { StoredAccess, SubmitResponse } from "../types";
import { describeStatus } from "../utils";

type Tab = "details" | "documents" | "submit" | "payment";

const TABS: { id: Tab; label: string }[] = [
    { id: "details", label: "1. Your details" },
    { id: "documents", label: "2. Documents" },
    { id: "submit", label: "3. Submit" },
    { id: "payment", label: "4. Payment" },
];

// The applicant's application: details, documents and submit (FR-APP-05 to FR-APP-14).
export default function ApplicationPage() {
    const access = useApplicationAccess();
    if (access === undefined) return <Spinner />;
    if (access === null) return <ErrorMessage error={MESSAGES.noAccess} />;
    return <Workspace access={access} />;
}

function Workspace({ access }: { access: StoredAccess }) {
    const { details, checklist } = useApplicationData(access);
    const [tab, setTab] = useState<Tab>("details");
    const [submitted, setSubmitted] = useState<SubmitResponse | null>(null);

    if (details.error) return <ErrorMessage error={details.error} />;
    if (details.data === null) return <Spinner />;

    const application = details.data;
    const status = describeStatus(APPLICATION_STATUS, application.status);
    const documentStatus = describeStatus(DOCUMENT_STATUS, checklist.data?.documentStatus ?? application.documentStatus);
    const alreadySubmitted = application.status !== "DRAFT";

    return (
        <div>
            <h1 className="mb-1 text-2xl font-semibold">Your application</h1>
            <p className="mb-4 flex flex-wrap items-center gap-2 text-sm text-gray-600">
                Reference {application.refNo}
                <Badge tone={status.tone}>{status.label}</Badge>
                <span>Documents:</span>
                <Badge tone={documentStatus.tone}>{documentStatus.label}</Badge>
            </p>

            {(alreadySubmitted || submitted) && (
                <p className="mb-4 rounded border border-green-300 bg-green-50 p-3 text-sm text-green-800">
                    Your application was submitted. You can still upload missing documents below.
                </p>
            )}

            <div className="mb-6 flex flex-wrap gap-2">
                {TABS.map((t) => (
                    <Button key={t.id} variant={tab === t.id ? "primary" : "secondary"} onClick={() => setTab(t.id)}>
                        {t.label}
                    </Button>
                ))}
            </div>

            {tab === "details" && <DetailsForm
                access={access}
                details={application}
                onSaved={() => {
                    // The document list depends on the programme, so read it again too.
                    details.reload();
                    checklist.reload();
                }}
            />}

            {tab === "documents" && (
                <>
                    <ErrorMessage error={checklist.error} />
                    {checklist.data === null ? (
                        <Spinner />
                    ) : (
                        <DocumentList access={access} documents={checklist.data.documents} onChanged={checklist.reload} />
                    )}
                </>
            )}

            {tab === "submit" &&
                (alreadySubmitted ? (
                    <p className="text-sm text-gray-700">This application has already been submitted.</p>
                ) : (
                    <SubmitPanel
                        access={access}
                        details={application}
                        checklist={checklist.data}
                        onSubmitted={(result) => {
                            setSubmitted(result);
                            details.reload();
                        }}
                    />
                ))}

            {tab === "payment" && (
                <PaymentPanel access={access} programme={application.programme} submitted={alreadySubmitted || submitted !== null} />
            )}
        </div>
    );
}