"use client";
// SCREEN: manager enquiry list. API: /manager/enquiries and export.csv
import Link from "next/link";
import { useState } from "react";
import { useEnquiryOptions } from "../hooks/useEnquiryOptions";
import { Button, ErrorMessage, Spinner, Table, TextInput, type Column } from "@/shared/components";
import SignInCard from "../components/SignInCard";
import { PageHeader } from "../components/Ui";
import { EMPTY_ENQUIRY_FILTERS, PAGE_SIZE } from "../constants";
import { useManagerEnquiries } from "../hooks/useManagerEnquiries";
import { pageCount } from "../paging";
import type { EnquiryFilters, ManagerEnquiry } from "../types";
import { validateYear } from "../utils";

// One entry per filter box
const FILTER_FIELDS: { key: keyof EnquiryFilters; label: string }[] = [
  { key: "source", label: "Source" },
  { key: "programme", label: "Programme" },
  { key: "entryPath", label: "Entry path" },
  { key: "status", label: "Status" },
  { key: "year", label: "Year" },
  { key: "intake", label: "Intake" },
];

// One entry per table column; "-" means no value
const COLUMNS: Column<ManagerEnquiry>[] = [
  { header: "Reference", render: (e) => e.refNo },
  { header: "Name", render: (e) => `${e.firstName} ${e.lastName ?? ""}` },
  { header: "Programme", render: (e) => e.programme ?? "-" },
  { header: "Source", render: (e) => e.source ?? "-" },
  { header: "Entry path", render: (e) => e.entryPath ?? "-" },
  { header: "Status", render: (e) => e.status },
  { header: "Action", render: (e) => e.status === "REJECTED" ? "-" : (
    <Link className="text-red-600 hover:underline" href={`/staff/rejections?ref=${encodeURIComponent(e.refNo)}`}>Reject</Link>
  ) },
];

/** Managers filter all enquiries and download the result as CSV. */
export default function ManagerEnquiriesPage() {
  const {
    data, loading, needsSignIn, error, reload,
    page, search, goTo, exportCsv, exporting, exportError,
  } = useManagerEnquiries();
  // "draft" is what is being typed; nothing is requested until Search
  const [draft, setDraft] = useState<EnquiryFilters>(EMPTY_ENQUIRY_FILTERS);
  const options = useEnquiryOptions();
  // Choices come from real data, so nothing has to be typed or guessed
  const choices = (key: keyof EnquiryFilters) => Array.from(new Set(
    options.map((o) => (o as unknown as Record<string, string | null>)[key]).filter(Boolean))) as string[];
  const yearError = validateYear(draft.year);
  const pages = pageCount(data?.totalElements ?? 0, PAGE_SIZE);

  return (
    <div>
      <PageHeader active="enquiries" title="Enquiries" subtitle="Filter all enquiries and export them." />

      {needsSignIn ? <SignInCard onDone={reload} /> : (
        <>
          {/* Filter form: Enter key or Search button submits */}
          <form onSubmit={(e) => { e.preventDefault(); if (!yearError) search(draft); }}>
            <div className="grid gap-x-3 sm:grid-cols-3">
              {FILTER_FIELDS.map(({ key, label }) => (
                <TextInput key={key} label={label} value={draft[key]} list={`list-${key}`}
                  placeholder="Click to choose"
                  error={key === "year" ? yearError : undefined}
                  onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} />
              ))}
            </div>
            {FILTER_FIELDS.map(({ key }) => (
              <datalist key={key} id={`list-${key}`}>
                {choices(key).map((v) => <option key={v} value={v} />)}
              </datalist>
            ))}
            <div className="mb-4 flex gap-2">
              <Button type="submit" disabled={!!yearError}>Search</Button>
              <Button type="button" variant="secondary"
                onClick={() => { setDraft(EMPTY_ENQUIRY_FILTERS); search(EMPTY_ENQUIRY_FILTERS); }}>
                Clear
              </Button>
              <Button type="button" variant="secondary" loading={exporting}
                disabled={!data?.totalElements} onClick={exportCsv}>
                Export CSV
              </Button>
            </div>
          </form>

          <ErrorMessage error={error} />
          <ErrorMessage error={exportError} />

          {/* Spinner while loading, then the table (it has its own empty message) */}
          {loading ? <Spinner /> : !error && (
            <Table columns={COLUMNS} rows={data?.content ?? []} rowKey={(e) => e.refNo}
              empty="No enquiries match these filters." />
          )}

          {/* Paging buttons, only when there is more than one page */}
          {pages > 1 && (
            <div className="mt-4 flex items-center gap-3 text-sm">
              <Button variant="secondary" disabled={page === 0} onClick={() => goTo(page - 1)}>Previous</Button>
              <span>Page {page + 1} of {pages}</span>
              <Button variant="secondary" disabled={page + 1 >= pages} onClick={() => goTo(page + 1)}>Next</Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}