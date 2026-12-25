"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import { Badge, Button, ErrorMessage, Modal, Table, TextInput } from "@/shared/components";
import type { Column } from "@/shared/components";
import { addParticipant, setAttendance } from "../api";
import { MESSAGES } from "../constants";
import { useAction, useParticipants } from "../hooks/useMarketingData";
import type { MarketingEvent, Participant } from "../types";
import { formatDay } from "../utils";

type Props = { event: MarketingEvent; onClose: () => void; onChanged: () => void };

// The people registered for an event: register an enquiry and mark who really attended (FR-EVT-05).
export default function ParticipantsModal({ event, onClose, onChanged }: Props) {
    const list = useParticipants(event.id);
    const { busy, error, setError, run } = useAction();
    const [refNo, setRefNo] = useState("");

    async function register(e: FormEvent) {
        e.preventDefault();
        const value = refNo.trim();
        if (value === "") return setError(MESSAGES.refNoRequired);
        if (await run(() => addParticipant(event.id, value))) {
            setRefNo("");
            list.reload();
            onChanged(); // the counts of the event list changed
        }
    }

    async function mark(p: Participant) {
        if (await run(() => setAttendance(event.id, p.refNo, !p.attended))) {
            list.reload();
            onChanged();
        }
    }

    const columns: Column<Participant>[] = [
        { header: "Enquiry", render: (p) => p.refNo },
        { header: "Registered", render: (p) => formatDay(p.registeredAt) },
        { header: "Attended", render: (p) => <Badge tone={p.attended ? "green" : "gray"}>{p.attended ? "Attended" : "Not yet"}</Badge> },
        {
            header: "Action",
            render: (p) => (
                <Button variant="secondary" disabled={busy} onClick={() => mark(p)}>
                    {p.attended ? "Mark not attended" : "Mark attended"}
                </Button>
            ),
        },
    ];

    return (
        <Modal open title={`Participants: ${event.name}`} onClose={onClose}>
            <ErrorMessage error={error ?? list.error} />
            {list.loading ? (
                <p className="mb-4 text-sm text-gray-500">Loading...</p>
            ) : (
                <div className="mb-4">
                    <Table columns={columns} rows={list.data ?? []} rowKey={(p) => p.refNo} empty="Nobody is registered yet." />
                </div>
            )}
            <form onSubmit={register} className="flex items-end gap-2">
                <div className="flex-1">
                    <TextInput label="Register an enquiry" placeholder="ENQ-1" value={refNo} onChange={(e) => setRefNo(e.target.value)} />
                </div>
                <Button type="submit" className="mb-4" loading={busy}>Register</Button>
            </form>
            <Button variant="secondary" onClick={onClose}>Close</Button>
        </Modal>
    );
}