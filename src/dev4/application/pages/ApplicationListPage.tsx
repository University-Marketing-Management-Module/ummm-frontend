"use client";
import { useState } from "react";
import Link from "next/link";
import { Badge, Button, ErrorMessage, Pagination, Select, Spinner, Table, TextInput } from "@/shared/components";
import type { Column } from "@/shared/components";
import { useAsync } from "@/shared/hooks/useAsync";
import { useSession } from "@/shared/hooks/useSession";
import { logout } from "@/shared/lib/auth";
import { getApplications } from "../api";
import StaffSignIn from "../components/StaffSignIn";
import { APPLICATION_STATUS, DOCUMENT_STATUS } from "../constants";
import type { ApplicationListFilter, ApplicationListItem } from "../types";
import { describeStatus, formatDay } from "../utils";

const PAGE_SIZE = 20;
const NO_FILTER: ApplicationListFilter = { status: "", documentCompletion: "", refNo: "" };

const toOptions = (labels: Record<string, { label: string }>) =>
    Object.entries(labels).map(([value, { label }]) => ({ value, label }));

// Staff list of applications with filters. From here staff open the documents of an application (FR-APP-16, FR-APP-17).
export default function ApplicationListPage() {
    const session = useSession();
    if (session === null || session.userType !== "STAFF") return <StaffSignIn />;
    return <List />;
}

function List() {
    // "form" is what is typed; "filter" is what the list uses after the Search button.
    const [form, setForm] = useState<ApplicationListFilter>(NO_FILTER);
    const [filter, setFilter] = useState<ApplicationListFilter>(NO_FILTER);
    const [page, setPage] = useState(0);
    const list = useAsync(() => getApplications(filter, page, PAGE_SIZE), [filter, page]);

    const columns: Column<ApplicationListItem>[] = [
        { header: "No.", render: (a) => a.id },
        { header: "Enquiry", render: (a) => a.refNo },
        { header: "Programme", render: (a) => a.programme ?? "-" },
        { header: "Status", render: (a) => <Badge tone={describeStatus(APPLICATION_STATUS, a.status).tone}>{describeStatus(APPLICATION_STATUS, a.status).label}</Badge> },
        { header: "Documents", render: (a) => <Badge tone={describeStatus(DOCUMENT_STATUS, a.documentStatus).tone}>{describeStatus(DOCUMENT_STATUS, a.documentStatus).label}</Badge> },
        { header: "Submitted", render: (a) => formatDay(a.submittedAt) },
        { header: "Actions", render: (a) => <Link className="text-brand underline" href={`/staff/documents?id=${a.id}`}>Check documents</Link> },
    ];

    function search() {
        setPage(0);
        setFilter(form);
    }

    function clear() {
        setForm(NO_FILTER);
        setPage(0);
        setFilter(NO_FILTER);
    }

    return (
        <div>
            <div className="mb-4 flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Applications</h1>
                <Button variant="secondary" onClick={logout}>Sign out</Button>
            </div>

            <div className="mb-4 grid gap-3 sm:grid-cols-4 sm:items-end">
                <Select label="Status" options={toOptions(APPLICATION_STATUS)} placeholder="Any" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} />
                <Select label="Documents" options={toOptions(DOCUMENT_STATUS)} placeholder="Any" value={form.documentCompletion} onChange={(e) => setForm({ ...form, documentCompletion: e.target.value })} />
                <TextInput label="Enquiry number" placeholder="ENQ-1" value={form.refNo} onChange={(e) => setForm({ ...form, refNo: e.target.value })} />
                <div className="mb-4 flex gap-2">
                    <Button onClick={search}>Search</Button>
                    <Button variant="secondary" onClick={clear}>Clear</Button>
                </div>
            </div>

            <ErrorMessage error={list.error} />
            {list.loading && list.data === null ? (
                <Spinner />
            ) : (
                list.data && (
                    <>
                        <Table columns={columns} rows={list.data.content} rowKey={(a) => a.id} empty="No applications found." />
                        <Pagination page={list.data.page} size={list.data.size} totalElements={list.data.totalElements} onPageChange={setPage} />
                    </>
                )
            )}
        </div>
    );
}