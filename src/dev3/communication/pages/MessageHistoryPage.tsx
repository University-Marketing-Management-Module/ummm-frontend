"use client";
import { useCallback, useState, type FormEvent } from "react";
import { Badge, Button, Pagination, Select, Spinner, Table, Textarea, TextInput } from "@/shared/components";
import SignInCard from "@/dev5/routing/components/SignInCard";
import { ErrorBox, explainError, type FriendlyError } from "@/dev5/routing/components/Ui";
import { useProtectedData } from "@/dev5/routing/hooks/useProtectedData";
import { communicationApi, MESSAGE_PAGE_SIZE } from "../api";
import type { Message } from "../types";

const TONES = { SENT: "green", PENDING: "yellow", FAILED: "red" } as const;
const LABELS = { SENT: "Sent", PENDING: "Pending", FAILED: "Failed" } as const;
const EMPTY = { refNo: "", subject: "", messageBody: "" };

export default function MessageHistoryPage() {
  const [query, setQuery] = useState({ status: "", refNo: "", page: 0 });
  const [refFilter, setRefFilter] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<FriendlyError | null>(null);
  const loader = useCallback(() => communicationApi.getMessages(query.status, query.refNo, query.page), [query]);
  const { data, loading, needsSignIn, error, reload } = useProtectedData(loader);

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setActionError(null);
    try {
      await action();
      await reload();
    } catch (e) {
      setActionError(explainError(e));
    }
    setBusy(false);
  }

  function send(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      await communicationApi.sendMessage(form);
      setForm(EMPTY);
    });
  }

  if (needsSignIn) return <SignInCard onDone={reload} />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Message History</h1>
      <ErrorBox error={actionError ?? error} />

      <form onSubmit={send} className="rounded border border-gray-200 bg-white p-4">
        <h2 className="mb-3 font-semibold">Send an email</h2>
        <TextInput label="Reference number" required value={form.refNo}
          onChange={(e) => setForm({ ...form, refNo: e.target.value })} />
        <TextInput label="Subject" required maxLength={255} value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        <Textarea label="Message" required maxLength={10000} value={form.messageBody}
          onChange={(e) => setForm({ ...form, messageBody: e.target.value })} />
        <Button type="submit" loading={busy}>Send</Button>
      </form>

      <form className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => { e.preventDefault(); setQuery({ ...query, refNo: refFilter.trim(), page: 0 }); }}>
        <Select label="Status" value={query.status}
          onChange={(e) => setQuery({ ...query, status: e.target.value, page: 0 })}
          options={[{ value: "", label: "All" }, { value: "SENT", label: "Sent" },
            { value: "PENDING", label: "Pending" }, { value: "FAILED", label: "Failed" }]} />
        <TextInput label="Filter by reference" value={refFilter} onChange={(e) => setRefFilter(e.target.value)} />
        <Button type="submit" variant="secondary" className="mb-4">Search</Button>
      </form>

      {loading ? <Spinner /> : (
        <>
          <Table<Message> rows={data?.content ?? []} rowKey={(m) => m.id} empty="No messages found." columns={[
            { header: "Date", render: (m) => new Date(m.createdAt).toLocaleString() },
            { header: "To", render: (m) => m.recipient },
            { header: "Subject", render: (m) => m.subject ?? "Automatic notice" },
            { header: "Status", render: (m) => <Badge tone={TONES[m.status]}>{LABELS[m.status]}</Badge> },
            { header: "Action", render: (m) => m.status === "FAILED" && m.subject
              ? <Button variant="secondary" disabled={busy}
                  onClick={() => void run(() => communicationApi.retryMessage(m.id))}>Retry</Button>
              : null },
          ]} />
          <Pagination page={query.page} size={MESSAGE_PAGE_SIZE} totalElements={data?.totalElements ?? 0}
            onPageChange={(page) => setQuery({ ...query, page })} />
        </>
      )}
    </div>
  );
}
