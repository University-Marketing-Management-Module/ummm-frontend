"use client";
import { useState } from "react";
import { Button } from "@/shared/components";
import { enquiryLabel, useEnquiryOptions } from "../../routing/hooks/useEnquiryOptions";
import { AUDIT_ACTIONS } from "../../routing/suggestions";
import { DATE_FILTERS, EMPTY_FILTERS, TEXT_FILTERS } from "../constants";
import type { AuditFilters } from "../types";
import { validateFilters } from "../utils";

/**
 * AuditFilterForm — Search & date-range filter card for the Audit Log.
 *
 
 * - Uses a `draft` state so typing doesn't spam API requests; `onSearch` fires only on submit or quick-range click.
 * - `en-CA` locale formats Date as `YYYY-MM-DD`, which HTML `<input type="date">` expects.
 * - Native `<datalist>` elements provide autocomplete hints without adding heavy dropdown dependencies.
 */
export default function AuditFilterForm({ onSearch }: { onSearch: (f: AuditFilters) => void }) {
  const [draft, setDraft] = useState(EMPTY_FILTERS);
  const problem = validateFilters(draft); // e.g. checks if "From" date is after "To" date
  const options = useEnquiryOptions();

  // One-click date shortcuts (0 = today, 6 = last 7 days inclusive, 29 = last 30 days inclusive)
  function quickRange(days: number) {
    const day = (ago: number) => new Date(Date.now() - ago * 86_400_000).toLocaleDateString("en-CA");
    const next = { ...draft, fromDate: day(days), toDate: day(0) };
    setDraft(next);
    onSearch(next);
  }

  const update = (key: keyof AuditFilters, value: string) =>
    setDraft((current) => ({ ...current, [key]: value }));

  // Displays how many filters are currently filled in for quick user clarity
  const activeCount = Object.values(draft).filter((v) => v.trim()).length;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!problem) onSearch(draft);
      }}
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      {/* Top row: section eyebrow + active filter count + quick date range pills */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
            Filters
          </span>
          <p className="text-xs text-gray-500">
            {activeCount > 0
              ? `${activeCount} active filter${activeCount === 1 ? "" : "s"}`
              : "Filter by actor, action, reference number, or date range."}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            ["Today", 0],
            ["Last 7 days", 6],
            ["Last 30 days", 29],
          ].map(([label, days]) => (
            <button
              key={label}
              type="button"
              onClick={() => quickRange(Number(days))}
              className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-semibold text-gray-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-800 active:scale-95"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive 5-column filter grid on desktop */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[...TEXT_FILTERS, ...DATE_FILTERS].map(({ key, label }) => (
          <label key={key} className="block text-xs font-semibold text-gray-700">
            {label}
            <input
              type={key.endsWith("Date") ? "date" : "text"}
              list={`audit-${key}`}
              placeholder={key.endsWith("Date") ? undefined : `Any ${label.toLowerCase()}`}
              value={draft[key]}
              onChange={(e) => update(key, e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-normal text-gray-900 placeholder-gray-400 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </label>
        ))}
      </div>

      {/* Autocomplete suggestion lists bound via the `list=` attribute above */}
      <datalist id="audit-action">
        {AUDIT_ACTIONS.map((a) => (
          <option key={a} value={a} />
        ))}
      </datalist>
      <datalist id="audit-actor">
        <option value="system" />
        <option value="admin@ummm.test" />
      </datalist>
      <datalist id="audit-refNo">
        {options.map((o) => (
          <option key={o.refNo} value={o.refNo}>
            {enquiryLabel(o.refNo, options)}
          </option>
        ))}
      </datalist>

      {/* Inline validation error (e.g. invalid date range) */}
      {problem && <p className="mt-3 text-xs font-medium text-red-600">{problem}</p>}

      {/* Action footer */}
      <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 pt-4">
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            setDraft(EMPTY_FILTERS);
            onSearch(EMPTY_FILTERS);
          }}
          className="rounded-lg px-4 py-2 text-xs font-semibold"
        >
          Clear Filters
        </Button>
        <Button
          type="submit"
          disabled={Boolean(problem)}
          className="rounded-lg px-5 py-2 text-xs font-semibold transition active:scale-[0.98]"
        >
          Search Audit Log
        </Button>
      </div>
    </form>
  );
}