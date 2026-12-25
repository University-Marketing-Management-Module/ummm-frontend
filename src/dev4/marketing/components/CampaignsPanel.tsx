"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import { Badge, Button, Checkbox, ErrorMessage, Modal, Table, Textarea, TextInput } from "@/shared/components";
import type { Column } from "@/shared/components";
import { createCampaign, updateCampaign } from "../api";
import { LIMITS } from "../constants";
import { useAction, useCampaigns } from "../hooks/useMarketingData";
import type { Campaign, CampaignForm } from "../types";
import { campaignProblem, emptyCampaignForm, formatDateRange, toCampaignForm, toCampaignRequest } from "../utils";
import MetricsModal from "./MetricsModal";

// Campaigns tab: list, create, edit and enter spend and revenue (FR-CMP).
export default function CampaignsPanel() {
    const list = useCampaigns();
    const [editing, setEditing] = useState<Campaign | "new" | null>(null);
    const [metricsFor, setMetricsFor] = useState<Campaign | null>(null);

    const columns: Column<Campaign>[] = [
        { header: "Code", render: (c) => <span className="font-mono text-xs">{c.code}</span> },
        { header: "Name", render: (c) => c.name },
        { header: "Dates", render: (c) => formatDateRange(c.startDate, c.endDate) },
        { header: "Status", render: (c) => <Badge tone={c.active ? "green" : "gray"}>{c.active ? "Active" : "Inactive"}</Badge> },
        {
            header: "Actions",
            render: (c) => (
                <span className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setEditing(c)}>Edit</Button>
          <Button variant="secondary" onClick={() => setMetricsFor(c)}>Spend and revenue</Button>
        </span>
            ),
        },
    ];

    return (
        <div>
            <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-gray-600">Each campaign has a tracking code for links like ?cmp=CODE.</p>
                <Button onClick={() => setEditing("new")}>New campaign</Button>
            </div>
            <ErrorMessage error={list.error} />
            {list.loading ? (
                <p className="text-sm text-gray-500">Loading...</p>
            ) : (
                <Table columns={columns} rows={list.data ?? []} rowKey={(c) => c.id} empty="No campaigns yet." />
            )}

            {editing !== null && (
                <CampaignFormModal
                    key={editing === "new" ? "new" : editing.id}
                    campaign={editing === "new" ? null : editing}
                    onClose={() => setEditing(null)}
                    onSaved={() => {
                        setEditing(null);
                        list.reload();
                    }}
                />
            )}
            {metricsFor && (
                <MetricsModal kind="campaigns" id={metricsFor.id} title={`Spend and revenue: ${metricsFor.name}`} onClose={() => setMetricsFor(null)} />
            )}
        </div>
    );
}

type FormProps = { campaign: Campaign | null; onClose: () => void; onSaved: () => void };

function CampaignFormModal({ campaign, onClose, onSaved }: FormProps) {
    const creating = campaign === null;
    const [form, setForm] = useState<CampaignForm>(() => (campaign ? toCampaignForm(campaign) : emptyCampaignForm()));
    const { busy, error, setError, run } = useAction();

    async function save(event: FormEvent) {
        event.preventDefault();
        const problem = campaignProblem(form, creating);
        if (problem) return setError(problem);
        const request = toCampaignRequest(form, creating);
        const ok = await run(() => (campaign ? updateCampaign(campaign.id, request) : createCampaign(request)));
        if (ok) onSaved();
    }

    return (
        <Modal open title={creating ? "New campaign" : "Edit campaign"} onClose={onClose}>
            <form onSubmit={save}>
                <ErrorMessage error={error} />
                <TextInput
                    label="Tracking code"
                    maxLength={LIMITS.code}
                    disabled={!creating}
                    placeholder="OPEN-DAY-2027"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                />
                <TextInput label="Name" maxLength={LIMITS.name} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <Textarea label="Description (optional)" maxLength={LIMITS.description} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                <div className="grid grid-cols-2 gap-3">
                    <TextInput label="Start date" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
                    <TextInput label="End date" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
                </div>
                <Checkbox label="Active" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                <div className="flex gap-2">
                    <Button type="submit" loading={busy}>Save</Button>
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                </div>
            </form>
        </Modal>
    );
}