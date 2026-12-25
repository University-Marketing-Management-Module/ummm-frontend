"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import { Button, ErrorMessage, Modal, Table, TextInput } from "@/shared/components";
import type { Column } from "@/shared/components";
import { addMetric } from "../api";
import { LIMITS } from "../constants";
import { useAction, useMetrics } from "../hooks/useMarketingData";
import type { Metric, MetricForm, MetricKind } from "../types";
import { emptyMetricForm, formatMoney, metricProblem, toMetricRequest } from "../utils";

type Props = { kind: MetricKind; id: number; title: string; onClose: () => void };

// Shows the spend and revenue rows of one campaign or event and adds a new row.
// The dashboard ROI is worked out from these rows (docs/MARKETING_METRICS.md).
export default function MetricsModal({ kind, id, title, onClose }: Props) {
    const list = useMetrics(kind, id);
    const { busy, error, setError, run } = useAction();
    const [form, setForm] = useState<MetricForm>(() => emptyMetricForm());

    async function save(event: FormEvent) {
        event.preventDefault();
        const problem = metricProblem(form);
        if (problem) return setError(problem);
        if (await run(() => addMetric(kind, id, toMetricRequest(form)))) {
            setForm(emptyMetricForm());
            list.reload();
        }
    }

    const columns: Column<Metric>[] = [
        { header: "Date", render: (m) => m.recordedOn },
        { header: "Spend", render: (m) => formatMoney(m.spend) },
        { header: "Revenue", render: (m) => formatMoney(m.revenue) },
        { header: "Note", render: (m) => m.note ?? "-" },
    ];

    return (
        <Modal open title={title} onClose={onClose}>
            <ErrorMessage error={list.error} />
            {list.loading ? (
                <p className="mb-4 text-sm text-gray-500">Loading...</p>
            ) : (
                <div className="mb-4">
                    <Table columns={columns} rows={list.data ?? []} rowKey={(m) => m.id} empty="Nothing recorded yet." />
                </div>
            )}

            <form onSubmit={save}>
                <h3 className="mb-2 text-sm font-semibold">Add spend and revenue</h3>
                <ErrorMessage error={error} />
                <TextInput label="Date" type="date" value={form.recordedOn} onChange={(e) => setForm({ ...form, recordedOn: e.target.value })} />
                <div className="grid grid-cols-2 gap-3">
                    <TextInput label="Spend" inputMode="decimal" value={form.spend} onChange={(e) => setForm({ ...form, spend: e.target.value })} />
                    <TextInput label="Revenue" inputMode="decimal" value={form.revenue} onChange={(e) => setForm({ ...form, revenue: e.target.value })} />
                </div>
                <TextInput label="Note (optional)" maxLength={LIMITS.note} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
                <div className="flex gap-2">
                    <Button type="submit" loading={busy}>Add</Button>
                    <Button type="button" variant="secondary" onClick={onClose}>Close</Button>
                </div>
            </form>
        </Modal>
    );
}