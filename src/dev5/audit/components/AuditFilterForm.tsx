"use client";
import { useState } from "react";
import s from "../../routing/groups.module.css";
import { DATE_FILTERS, EMPTY_FILTERS, TEXT_FILTERS } from "../constants";
import type { AuditFilters } from "../types";
import { validateFilters } from "../utils";

/** Filter inputs. Searches only when the form is submitted. */
export default function AuditFilterForm({ onSearch }: { onSearch: (f: AuditFilters) => void }) {
  const [draft, setDraft] = useState(EMPTY_FILTERS);
  const problem = validateFilters(draft);

  const update = (key: keyof AuditFilters, value: string) =>
    setDraft((current) => ({ ...current, [key]: value }));

  return (
    <form className="mb-4 grid gap-3 sm:grid-cols-3"
      onSubmit={(e) => { e.preventDefault(); if (!problem) onSearch(draft); }}>
      {[...TEXT_FILTERS, ...DATE_FILTERS].map(({ key, label }) => (
        <label key={key} className="text-sm text-gray-600">
          {label}
          <input className={s.input} type={key.endsWith("Date") ? "date" : "text"}
            value={draft[key]} onChange={(e) => update(key, e.target.value)} />
        </label>
      ))}
      <div className="flex items-end gap-2">
        <button type="submit" className={`${s.btn} ${s.btnPrimary}`} disabled={!!problem}>Search</button>
        <button type="button" className={s.btn}
          onClick={() => { setDraft(EMPTY_FILTERS); onSearch(EMPTY_FILTERS); }}>Clear</button>
      </div>
      {problem && <p className="text-sm text-red-600 sm:col-span-3">{problem}</p>}
    </form>
  );
}