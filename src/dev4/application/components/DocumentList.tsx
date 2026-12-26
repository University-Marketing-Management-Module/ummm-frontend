"use client";
import { useState } from "react";
import { Badge, Button, ErrorMessage, FileInput } from "@/shared/components";
import { markUploadLater, replaceDocument, uploadDocument } from "../api";
import { MESSAGES, UPLOAD_STATUS, VERIFICATION_STATUS } from "../constants";
import { tokensOf } from "../hooks/useApplicationAccess";
import type { ChecklistItem, StoredAccess } from "../types";
import { checkFile, describeStatus, formatFileSize } from "../utils";

type Props = { access: StoredAccess; documents: ChecklistItem[]; onChanged: () => void };

// The document checklist of the applicant: upload, replace, or "upload later" (FR-APP-09).
export default function DocumentList({ access, documents, onChanged }: Props) {
    if (documents.length === 0) {
        return <p className="text-sm text-gray-600">No documents are required for your programme yet.</p>;
    }
    return (
        <ul className="space-y-4">
            {documents.map((item) => (
                <DocumentRow key={item.documentCode} access={access} item={item} onChanged={onChanged} />
            ))}
        </ul>
    );
}

function DocumentRow({ access, item, onChanged }: { access: StoredAccess; item: ChecklistItem; onChanged: () => void }) {
    const [file, setFile] = useState<File | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<unknown>(null);

    const upload = describeStatus(UPLOAD_STATUS, item.uploadStatus);
    const verification = describeStatus(VERIFICATION_STATUS, item.verificationStatus);
    const isUploaded = item.uploadStatus === "UPLOADED";
    // A verified file is final: it cannot be replaced.
    const canChange = item.verificationStatus !== "VERIFIED";

    async function run(action: () => Promise<unknown>) {
        setBusy(true);
        setError(null);
        try {
            await action();
            setFile(null);
            onChanged();
        } catch (e) {
            setError(e);
        } finally {
            setBusy(false);
        }
    }

    function send() {
        if (!file) return setError(MESSAGES.chooseFile);
        const problem = checkFile(file);
        if (problem) return setError(problem);
        const tokens = tokensOf(access);
        if (isUploaded && item.documentId !== null) {
            return run(() => replaceDocument(item.documentId as number, file, tokens));
        }
        return run(() => uploadDocument(access.applicationId, item.documentCode, file, tokens));
    }

    return (
        <li className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="font-medium">{item.documentName}</span>
                <Badge tone={item.mandatory ? "blue" : "gray"}>{item.mandatory ? "Required" : "Optional"}</Badge>
                <Badge tone={upload.tone}>{upload.label}</Badge>
                {isUploaded && <Badge tone={verification.tone}>{verification.label}</Badge>}
            </div>

            {isUploaded && (
                <p className="mb-2 text-sm text-gray-600">
                    {item.fileName} {item.fileSize !== null && `(${formatFileSize(item.fileSize)})`}
                </p>
            )}
            {item.verificationStatus === "UNCLEAR" && item.verificationRemarks && (
                <p className="mb-2 text-sm text-red-700">Staff note: {item.verificationRemarks}</p>
            )}

            {canChange && (
                <div>
                    <ErrorMessage error={error} />
                    <FileInput
                        label={isUploaded ? "Choose a new file" : "Choose a file"}
                        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    />
                    <div className="flex flex-wrap gap-2">
                        <Button onClick={send} loading={busy} disabled={!file}>
                            {isUploaded ? "Replace file" : "Upload"}
                        </Button>
                        {item.uploadStatus === "NOT_UPLOADED" && (
                            <Button
                                variant="secondary"
                                disabled={busy}
                                onClick={() => run(() => markUploadLater(access.applicationId, item.documentCode, tokensOf(access)))}
                            >
                                I will upload this later
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </li>
    );
}