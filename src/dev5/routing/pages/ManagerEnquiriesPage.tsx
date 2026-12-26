"use client";
// Screen where managers filter all enquiries and export the results as a CSV file.
import Link from "next/link";
import { useState } from "react";
import { Button, TextInput } from "@/shared/components";
import FadeIn from "../components/FadeIn";
import SignInCard from "../components/SignInCard";
import {
  EmptyState,
  ErrorBox,
  HeaderStat,
  ListSkeleton,
  PageHeader,
  PaginationBar,
  StatusPill,
  explainError,
  type PillTone,
} from "../components/Ui";
import { EMPTY_ENQUIRY_FILTERS, PAGE_SIZE } from "../constants";
import { useEnquiryOptions } from "../hooks/useEnquiryOptions";
import { useManagerEnquiries } from "../hooks/useManagerEnquiries";
import { pageCount } from "../paging";
import type { EnquiryFilters } from "../types";
import { validateYear } from "../utils";

// List of filter fields rendered in the top card
const FILTER_FIELDS: { key: keyof EnquiryFilters; label: string }[] = [
  { key: "source", label: "Source" },
  { key: "programme", label: "Programme" },
  { key: "entryPath", label: "Entry path" },
  { key: "status", label: "Status" },
  { key: "year", label: "Year" },
  { key: "intake", label: "Intake" },
];

// Pick a badge color based on the enquiry status text
function statusTone(status: string): PillTone {
  const s = status.toUpperCase();
  if (s.includes("REJECT") || s.includes("CANCEL")) return "red";
  if (s.includes("ENROLL") || s.includes("COMPLETE") || s.includes("CONVERT")) return "green";
  if (s.includes("PENDING") || s.includes("NEW") || s.includes("OPEN")) return "amber";
  return "indigo";
}

export default function ManagerEnquiriesPage() {
  const {
    data,
    loading,
    needsSignIn,
    error,
    reload,
    page,
    search,
    goTo,
    exportCsv,
    exporting,
    exportError,
  } = useManagerEnquiries();

  // What the user is currently typing before clicking Search
  const [draft, setDraft] = useState<EnquiryFilters>(EMPTY_ENQUIRY_FILTERS);
  const options = useEnquiryOptions();

  // Collect unique autocomplete values for each filter box
  const choices = (key: keyof EnquiryFilters) =>
    Array.from(
      new Set(options.map((o) => (o as unknown as Record<string, string | null>)[key]).filter(Boolean)),
    ) as string[];

  const yearError = validateYear(draft.year);
  const pages = pageCount(data?.totalElements ?? 0, PAGE_SIZE);
  const activeFilters = Object.values(draft).filter((v) => v.trim()).length;
  const rows = data?.content ?? [];

  return (
    <div className="space-y-6 pb-16">
      <PageHeader
        active="enquiries"
        title="Enquiries"
        subtitle="Filter all prospective student enquiries and export results to CSV."
        summary={
          !needsSignIn && !loading && !error ? (
            <HeaderStat label="Matching" value={data?.totalElements ?? 0} tone="indigo" />
          ) : undefined
        }
      />

      {needsSignIn ? (
        <SignInCard onDone={reload} />
      ) : (
        <div className="space-y-5">
          {/* Filter card + CSV export button */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!yearError) search(draft);
            }}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                  Filter Enquiries
                </span>
                <p className="text-xs text-gray-500">
                  {activeFilters > 0
                    ? `${activeFilters} filter${activeFilters === 1 ? "" : "s"} entered`
                    : "Choose any combination of filters below."}
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                loading={exporting}
                disabled={!data?.totalElements}
                onClick={exportCsv}
                className="rounded-lg px-4 py-1.5 text-xs font-semibold transition active:scale-[0.98]"
              >
                Export CSV
              </Button>
            </div>

            <div className="grid gap-x-4 sm:grid-cols-2 lg:grid-cols-3">
              {FILTER_FIELDS.map(({ key, label }) => (
                <TextInput
                  key={key}
                  label={label}
                  value={draft[key]}
                  list={`list-${key}`}
                  placeholder="Any value…"
                  error={key === "year" ? yearError : undefined}
                  onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                  className="rounded-lg focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              ))}
            </div>

            {/* Browser suggestions for each filter field */}
            {FILTER_FIELDS.map(({ key }) => (
              <datalist key={key} id={`list-${key}`}>
                {choices(key).map((v) => (
                  <option key={v} value={v} />
                ))}
              </datalist>
            ))}

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setDraft(EMPTY_ENQUIRY_FILTERS);
                  search(EMPTY_ENQUIRY_FILTERS);
                }}
                className="rounded-lg px-4 py-2 text-xs font-semibold"
              >
                Clear Filters
              </Button>
              <Button
                type="submit"
                disabled={Boolean(yearError)}
                className="rounded-lg px-5 py-2 text-xs font-semibold transition active:scale-[0.98]"
              >
                Search Enquiries
              </Button>
            </div>
          </form>

          <ErrorBox error={error} />
          <ErrorBox error={exportError ? explainError(exportError) : null} />

          {/* Results table */}
          {loading ? (
            <ListSkeleton count={4} />
          ) : !error && rows.length === 0 ? (
            <EmptyState
              title="No matching enquiries"
              text="Try removing or adjusting some filters to see more results."
            />
          ) : !error && (
            <FadeIn>
              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Reference</th>
                        <th className="px-4 py-3 font-semibold">Name</th>
                        <th className="px-4 py-3 font-semibold">Programme</th>
                        <th className="px-4 py-3 font-semibold">Source</th>
                        <th className="px-4 py-3 font-semibold">Entry Path</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                        <th className="px-4 py-3 text-right font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {rows.map((e) => (
                        <tr key={e.refNo} className="transition-colors hover:bg-gray-50/80">
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-bold text-slate-900">
                            {e.refNo}
                          </td>
                          <td className="px-4 py-3 font-medium text-gray-900">
                            {e.firstName} {e.lastName ?? ""}
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-700">
                            {e.programme ?? <span className="text-gray-400">—</span>}
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-600">
                            {e.source ?? <span className="text-gray-400">—</span>}
                          </td>
                          {/* Show friendly names instead of raw enum strings */}
                          <td className="px-4 py-3 text-xs text-gray-600">
                            {e.entryPath === "KNOW_PROCESS"
                              ? "Self-service"
                              : e.entryPath === "NEED_COUNSELLOR"
                                ? "Guided"
                                : e.entryPath ?? <span className="text-gray-400">—</span>}
                          </td>
                          <td className="px-4 py-3">
                            <StatusPill tone={statusTone(e.status)} dot>
                              {e.status.replace(/_/g, " ")}
                            </StatusPill>
                          </td>
                          <td className="px-4 py-3 text-right">
                            {/* Already rejected enquiries cannot be rejected again */}
                            {e.status === "REJECTED" ? (
                              <span className="text-xs text-gray-400">—</span>
                            ) : (
                              // Opens the Rejections page with this ref number already filled in
                              <Link
                                href={`/staff/rejections?ref=${encodeURIComponent(e.refNo)}`}
                                className="inline-flex rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-100"
                              >
                                Reject
                              </Link>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </FadeIn>
          )}

          <PaginationBar page={page} pages={pages} total={data?.totalElements} onChange={goTo} />
        </div>
      )}
    </div>
  );
}