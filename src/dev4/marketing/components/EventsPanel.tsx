"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import { Button, ErrorMessage, Modal, Table, Textarea, TextInput } from "@/shared/components";
import type { Column } from "@/shared/components";
import { createEvent, updateEvent } from "../api";
import { LIMITS } from "../constants";
import { useAction, useEvents } from "../hooks/useMarketingData";
import type { EventForm, MarketingEvent } from "../types";
import { emptyEventForm, eventProblem, toEventForm, toEventRequest } from "../utils";
import MetricsModal from "./MetricsModal";
import ParticipantsModal from "./ParticipantsModal";

// Events tab: list, create, edit, participants and spend and revenue (FR-EVT).
export default function EventsPanel() {
    const list = useEvents();
    const [editing, setEditing] = useState<MarketingEvent | "new" | null>(null);
    const [peopleFor, setPeopleFor] = useState<MarketingEvent | null>(null);
    const [metricsFor, setMetricsFor] = useState<MarketingEvent | null>(null);

    const columns: Column<MarketingEvent>[] = [
        { header: "Event", render: (e) => e.name },
        { header: "Date", render: (e) => e.eventDate },
        { header: "Location", render: (e) => e.location ?? "-" },
        { header: "Programmes", render: (e) => (e.programmeCodes.length > 0 ? e.programmeCodes.join(", ") : "-") },
        { header: "Registered / attended", render: (e) => `${e.registeredCount} / ${e.attendedCount}` },
        {
            header: "Actions",
            render: (e) => (
                <span className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setEditing(e)}>Edit</Button>
          <Button variant="secondary" onClick={() => setPeopleFor(e)}>Participants</Button>
          <Button variant="secondary" onClick={() => setMetricsFor(e)}>Spend and revenue</Button>
        </span>
            ),
        },
    ];

    return (
        <div>
            <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-gray-600">Open days, fairs and school visits.</p>
                <Button onClick={() => setEditing("new")}>New event</Button>
            </div>
            <ErrorMessage error={list.error} />
            {list.loading ? (
                <p className="text-sm text-gray-500">Loading...</p>
            ) : (
                <Table columns={columns} rows={list.data ?? []} rowKey={(e) => e.id} empty="No events yet." />
            )}

            {editing !== null && (
                <EventFormModal
                    key={editing === "new" ? "new" : editing.id}
                    event={editing === "new" ? null : editing}
                    onClose={() => setEditing(null)}
                    onSaved={() => {
                        setEditing(null);
                        list.reload();
                    }}
                />
            )}
            {peopleFor && <ParticipantsModal event={peopleFor} onClose={() => setPeopleFor(null)} onChanged={list.reload} />}
            {metricsFor && (
                <MetricsModal kind="events" id={metricsFor.id} title={`Spend and revenue: ${metricsFor.name}`} onClose={() => setMetricsFor(null)} />
            )}
        </div>
    );
}

type FormProps = { event: MarketingEvent | null; onClose: () => void; onSaved: () => void };

function EventFormModal({ event, onClose, onSaved }: FormProps) {
    const [form, setForm] = useState<EventForm>(() => (event ? toEventForm(event) : emptyEventForm()));
    const { busy, error, setError, run } = useAction();

    async function save(e: FormEvent) {
        e.preventDefault();
        const problem = eventProblem(form);
        if (problem) return setError(problem);
        const request = toEventRequest(form);
        const ok = await run(() => (event ? updateEvent(event.id, request) : createEvent(request)));
        if (ok) onSaved();
    }

    return (
        <Modal open title={event ? "Edit event" : "New event"} onClose={onClose}>
            <form onSubmit={save}>
                <ErrorMessage error={error} />
                <TextInput label="Name" maxLength={LIMITS.name} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <TextInput label="Date" type="date" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} />
                <TextInput label="Location (optional)" maxLength={LIMITS.location} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                <TextInput
                    label="Programme codes (optional, separated by commas)"
                    placeholder="CS-BSC, SE-BENG"
                    value={form.programmeCodes}
                    onChange={(e) => setForm({ ...form, programmeCodes: e.target.value })}
                />
                <Textarea label="Description (optional)" maxLength={LIMITS.description} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                <div className="flex gap-2">
                    <Button type="submit" loading={busy}>Save</Button>
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                </div>
            </form>
        </Modal>
    );
}