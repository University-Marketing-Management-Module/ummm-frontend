"use client";
import { useState } from "react";
import { enquiryLabel, useEnquiryOptions } from "../../routing/hooks/useEnquiryOptions";
import { AUDIT_ACTIONS } from "../../routing/suggestions";
import s from "../../routing/groups.module.css";
import { DATE_FILTERS, EMPTY_FILTERS, TEXT_FILTERS } from "../constants";
import type { AuditFilters } from "../types";
import { validateFilters } from "../utils";

/** Filter inputs. Searches only when the form is submitted. */
export default function AuditFilterForm({ onSearch }: { onSearch: (f: AuditFilters) => void }) {
  const [draft, setDraft] = useState(EMPTY_FILTERS);
  const problem = validateFilters(draft);
  const options = useEnquiryOptions();

  // One click searches the last N days (0 = today)
  function quickRange(days: number) {
    const day = (ago: number) => new Date(Date.now() - ago * 86_400_000).toLocaleDateString("en-CA");
    const next = { ...draft, fromDate: day(days), toDate: day(0) };
    setDraft(next);
    onSearch(next);
  }

  const update = (key: keyof AuditFilters, value: string) =>
    setDraft((current) => ({ ...current, [key]: value }));

  return (
    <form className="mb-4 grid gap-3 sm:grid-cols-3"
      onSubmit={(e) => { e.preventDefault(); if (!problem) onSearch(draft); }}>
      {[...TEXT_FILTERS, ...DATE_FILTERS].map(({ key, label }) => (
        <label key={key} className="text-sm text-gray-600">
          {label}
          <input className={s.input} type={key.endsWith("Date") ? "date" : "text"}
            list={`audit-${key}`} value={draft[key]} onChange={(e) => update(key, e.target.value)} />
        </label>
      ))}
      <datalist id="audit-action">{AUDIT_ACTIONS.map((a) => <option key={a} value={a} />)}</datalist>
      <datalist id="audit-actor"><option value="system" /><option value="admin@ummm.test" /></datalist>
      <datalist id="audit-refNo">
        {options.map((o) => <option key={o.refNo} value={o.refNo}>{enquiryLabel(o.refNo, options)}</option>)}
      </datalist>
      <div className="flex flex-wrap items-end gap-2">
        {[["Today", 0], ["Last 7 days", 6], ["Last 30 days", 29]].map(([label, days]) => (
          <button key={label} type="button" className={s.btn} onClick={() => quickRange(Number(days))}>{label}</button>
        ))}
        <button type="submit" className={`${s.btn} ${s.btnPrimary}`} disabled={!!problem}>Search</button>
        <button type="button" className={s.btn}
          onClick={() => { setDraft(EMPTY_FILTERS); onSearch(EMPTY_FILTERS); }}>Clear</button>
      </div>
      {problem && <p className="text-sm text-red-600 sm:col-span-3">{problem}</p>}
    </form>
  );
}