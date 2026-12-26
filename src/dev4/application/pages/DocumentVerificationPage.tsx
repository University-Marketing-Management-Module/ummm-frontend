"use client";
import { useEffect, useState } from "react";
import { Badge, Button, ErrorMessage, Modal, Table, Textarea, TextInput } from "@/shared/components";
import type { Column } from "@/shared/components";
import { useSession } from "@/shared/hooks/useSession";
import { logout } from "@/shared/lib/auth";
import PageShell from "@/dev4/common/PageShell";
import { downloadDocument, getStaffChecklist, verifyDocument } from "../api";
import StaffSignIn from "../components/StaffSignIn";
import { DOCUMENT_STATUS, MESSAGES, UPLOAD_STATUS, VERIFICATION_STATUS } from "../constants";
import type { Checklist, ChecklistItem, VerificationDecision } from "../types";
import { describeStatus, readApplicationId, saveBlob } from "../utils";

// Staff check the documents of an application: download, then mark Verified or Unclear.
export default function DocumentVerificationPage() {
    const session = useSession();
    if (session === null || session.userType !== "STAFF") return <StaffSignIn />;
    return <Verification />;
}

function Verification() {
    const [applicationId, setApplicationId] = useState("");
    const [checklist, setChecklist] = useState<Checklist | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<unknown>(null);
    const [unclearItem, setUnclearItem] = useState<ChecklistItem | null>(null);
    const [remarks, setRemarks] = useState("");

    async function load(id: number) {
        setBusy(true);
        setError(null);
        try {
            setChecklist(await getStaffChecklist(id));
        } catch (e) {
            setChecklist(null);
            setError(e);
        } finally {
            setBusy(false);
        }

    }
    // Opened from the application list with ?id=12: show that application at once.
    useEffect(() => {
        const id = readApplicationId(window.location.search);
        if (id !== null) {
            setApplicationId(String(id));
            void load(id);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Opened from the application list with ?id=12: show that application at once.
    useEffect(() => {
        const id = readApplicationId(window.location.search);
        if (id !== null) {
            setApplicationId(String(id));
            void load(id);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);


    function open() {
        const id = Number(applicationId);
        if (!Number.isInteger(id) || id <= 0) return setError(MESSAGES.enterApplicationId);
        return load(id);
    }

    // Runs one staff action and shows its error, if any.
    async function act(action: () => Promise<unknown>) {
        setBusy(true);
        setError(null);
        try {
            await action();
        } catch (e) {
            setError(e);
        } finally {
            setBusy(false);
        }
    }

    const decide = (item: ChecklistItem, status: VerificationDecision, note: string | null) =>
        act(async () => {
            await verifyDocument(item.documentId as number, status, note);
            if (checklist) setChecklist(await getStaffChecklist(checklist.applicationId));
            setUnclearItem(null);
            setRemarks("");
        });

    const download = (item: ChecklistItem) =>
        act(async () => saveBlob(await downloadDocument(item.documentId as number), item.fileName ?? "document"));

    function confirmUnclear() {
        const note = remarks.trim();
        if (!unclearItem) return;
        if (!note) return setError(MESSAGES.unclearNeedsRemarks);
        return decide(unclearItem, "UNCLEAR", note);
    }

    const columns: Column<ChecklistItem>[] = [
        { header: "Document", render: (d) => <span>{d.documentName} {d.mandatory && <Badge tone="blue">Required</Badge>}</span> },
        { header: "Upload", render: (d) => <Badge tone={describeStatus(UPLOAD_STATUS, d.uploadStatus).tone}>{describeStatus(UPLOAD_STATUS, d.uploadStatus).label}</Badge> },
        {
            header: "Check",
            render: (d) => (
                <span>
          <Badge tone={describeStatus(VERIFICATION_STATUS, d.verificationStatus).tone}>
            {describeStatus(VERIFICATION_STATUS, d.verificationStatus).label}
          </Badge>
                    {d.verificationRemarks && <span className="ml-2 text-xs text-gray-600">{d.verificationRemarks}</span>}
        </span>
            ),
        },
        {
            header: "Actions",
            render: (d) =>
                d.uploadStatus === "UPLOADED" && d.documentId !== null ? (
                    <span className="flex flex-wrap gap-2">
            <Button variant="secondary" disabled={busy} onClick={() => download(d)}>Download</Button>
            <Button disabled={busy} onClick={() => decide(d, "VERIFIED", null)}>Verified</Button>
            <Button variant="danger" disabled={busy} onClick={() => { setError(null); setUnclearItem(d); }}>Unclear</Button>
          </span>
                ) : (
                    <span className="text-gray-500">-</span>
                ),
        },
    ];

    return (
        <PageShell label="Staff" title="Document verification" actions={<Button variant="secondary" onClick={logout}>Sign out</Button>}>

            <div className="mb-4 flex max-w-sm items-end gap-2">
                <div className="flex-1">
                    <TextInput label="Application number" inputMode="numeric" value={applicationId} onChange={(e) => setApplicationId(e.target.value)} />
                </div>
                <Button className="mb-4" loading={busy && checklist === null} onClick={open}>Open</Button>
            </div>

            {!unclearItem && <ErrorMessage error={error} />}

            {checklist && (
                <>
                    <p className="mb-3 flex items-center gap-2 text-sm text-gray-600">
                        Reference {checklist.refNo}
                        <span>Documents:</span>
                        <Badge tone={describeStatus(DOCUMENT_STATUS, checklist.documentStatus).tone}>
                            {describeStatus(DOCUMENT_STATUS, checklist.documentStatus).label}
                        </Badge>
                    </p>
                    <Table columns={columns} rows={checklist.documents} rowKey={(d) => d.documentCode} empty="This application has no documents yet." />
                </>
            )}

            <Modal open={unclearItem !== null} title="Mark document unclear" onClose={() => setUnclearItem(null)}>
                <ErrorMessage error={error} />
                <p className="mb-3 text-sm text-gray-600">{unclearItem?.documentName}. The applicant will see your note and must upload the file again.</p>
                <Textarea label="Reason" value={remarks} maxLength={1000} onChange={(e) => setRemarks(e.target.value)} />
                <div className="flex gap-2">
                    <Button variant="danger" loading={busy} onClick={confirmUnclear}>Mark unclear</Button>
                    <Button variant="secondary" onClick={() => setUnclearItem(null)}>Cancel</Button>
                </div>
            </Modal>
        </PageShell>
    );
}