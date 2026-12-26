"use client";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { StatusPill, type PillTone } from "./Ui";

export type Tone = "green" | "brand" | "gray";

/** Generic selectable row used by CoursePicker, Course Groups, and Counsellor Groups. */
export interface PickItem {
  id: string;
  title: string;
  subtitle?: string;
  tags?: { text: string; tone: Tone }[];
}

interface Props {
  items: PickItem[];
  selected: Set<string>;              // Controlled Set of selected item IDs owned by parent
  onChange: (next: Set<string>) => void;
  searchPlaceholder: string;
  noun: string;                       // Used for empty-state messages (e.g. "course", "staff member")
  emptyText?: string;
  bulk?: boolean;                     // Enables "Add all / Remove all" buttons
}

const PAGE = 8; // Progressive reveal keeps long lists clean without nested inner scrollbars

// Keep item badges aligned with the shared Dev5 palette.
const TONE_MAP: Record<Tone, PillTone> = {
  green: "green",
  brand: "brand",
  gray: "gray",
};

/**
 * Highlight — Wraps matching substrings in a subtle brand-tinted <mark> tag.
 * Regex special characters are escaped so searching strings like "BSc (Hons)" never throws.
 */
function Highlight({ text, term }: { text: string; term: string }) {
  if (!term) return <>{text}</>;
  const safe = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${safe})`, "ig"));
  return (
    <>
      {parts.map((p, i) =>
        p.toLowerCase() === term.toLowerCase() ? (
          <mark key={i} className="rounded bg-brand-light px-0.5 text-gray-900">
            {p}
          </mark>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

/**
 * SelectList — Reusable searchable multi-select picker styled in Dev 2's theme.
 *

 * - `useDeferredValue` keeps typing responsive even when the catalogue contains hundreds of items.
 * - `useMemo` avoids re-filtering `items` or recomputing `chosen` chips on unrelated renders.
 * - Always clones the `Set` before mutating so React detects the new reference and re-renders.
 * - Hovering "✓ Added" flips to red "Remove" purely with Tailwind `group-hover:` (zero extra JS state).
 */
export default function SelectList({
  items,
  selected,
  onChange,
  searchPlaceholder,
  noun,
  emptyText,
  bulk,
}: Props) {
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const term = useDeferredValue(q.trim());

  // Filter items against both title and subtitle (case-insensitive)
  const shown = useMemo(() => {
    if (!term) return items;
    const t = term.toLowerCase();
    return items.filter(
      (i) => i.title.toLowerCase().includes(t) || (i.subtitle ?? "").toLowerCase().includes(t),
    );
  }, [items, term]);

  // Reset pagination back to first 8 rows whenever the search query changes
  useEffect(() => setLimit(PAGE), [term]);

  const visible = shown.slice(0, limit);
  const hidden = shown.length - visible.length;
  const chosen = useMemo(() => items.filter((i) => selected.has(i.id)), [items, selected]);

  // Toggle a single item by cloning the Set (immutable state update)
  function toggle(id: string) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(next);
  }

  // Bulk action applies to ALL filtered matches (`shown`), not just the currently expanded slice
  function setAllShown(on: boolean) {
    const next = new Set(selected);
    shown.forEach((i) => {
      if (on) next.add(i.id);
      else next.delete(i.id);
    });
    onChange(next);
  }

  return (
    <div className="space-y-2.5 rounded-xl border border-gray-200 bg-gray-50/70 p-3">
      {/* Selected chips summary at top for instant visibility */}
      {chosen.length === 0 ? (
        <p className="text-xs text-gray-500">
          Nothing selected yet. Click <strong className="text-gray-700">+ Add</strong> next to an item below.
        </p>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {chosen.map((i) => (
            <span
              key={i.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-light bg-brand-light py-0.5 pl-2.5 pr-1 text-xs font-semibold text-brand transition-all duration-150"
            >
              {i.title}
              <button
                type="button"
                onClick={() => toggle(i.id)}
                aria-label={`Remove ${i.title}`}
                className="inline-flex h-4 w-4 items-center justify-center rounded-full text-brand transition hover:bg-brand-light hover:text-brand"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Search input */}
      <input
        type="text"
        placeholder={searchPlaceholder}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-900 placeholder-gray-400 transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-light"
      />

      {/* Bulk action bar + live selection counter */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
        {bulk && (
          <>
            <button
              type="button"
              disabled={shown.length === 0}
              onClick={() => setAllShown(true)}
              className="rounded-lg border border-gray-300 bg-white px-2.5 py-1 font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {term ? "Add all matches" : "Add all"}
            </button>
            <button
              type="button"
              disabled={shown.length === 0}
              onClick={() => setAllShown(false)}
              className="rounded-lg border border-gray-300 bg-white px-2.5 py-1 font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {term ? "Remove all matches" : "Remove all"}
            </button>
          </>
        )}
        <span className="ml-auto font-medium text-gray-600">
          <strong className="text-brand">{selected.size}</strong> added · showing {visible.length} of {shown.length}
        </span>
      </div>

      {/* Results list */}
      <ul className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {shown.length === 0 && (
          <li className="px-4 py-6 text-center text-xs text-gray-500">
            {items.length === 0 ? emptyText ?? `No ${noun}s available` : `No ${noun} matches “${term}”`}
          </li>
        )}
        {visible.map((i) => {
          const on = selected.has(i.id);
          return (
            <li
              key={i.id}
              className={`flex items-center justify-between gap-3 px-4 py-2.5 transition-colors duration-150 ${
                on ? "bg-brand-light/60" : "hover:bg-gray-50"
              }`}
            >
              <div className="min-w-0">
                <p className="break-words text-sm font-semibold text-gray-900">
                  <Highlight text={i.title} term={term} />
                </p>
                {i.subtitle && (
                  <p className="text-xs text-gray-500">
                    <Highlight text={i.subtitle} term={term} />
                  </p>
                )}
                {/* Optional status/warning tags (e.g. "Saved in this group" or "Also in: Business") */}
                {i.tags && i.tags.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {i.tags.map((t, n) => (
                      <StatusPill key={n} tone={TONE_MAP[t.tone]}>
                        {t.text}
                      </StatusPill>
                    ))}
                  </div>
                )}
              </div>

              {/* Action button swaps label from "✓ Added" to "Remove" on hover */}
              <button
                type="button"
                aria-pressed={on}
                onClick={() => toggle(i.id)}
                className={`group min-w-[88px] shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all duration-150 active:scale-95 ${
                  on
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                    : "border-brand-light bg-white text-brand hover:border-brand/50 hover:bg-brand-light"
                }`}
              >
                {on ? (
                  <>
                    <span className="group-hover:hidden">✓ Added</span>
                    <span className="hidden group-hover:inline">Remove</span>
                  </>
                ) : (
                  "+ Add"
                )}
              </button>
            </li>
          );
        })}

        {/* Progressive reveal controls ("Show more / Show all / Show less") */}
        {(hidden > 0 || limit > PAGE) && (
          <li className="flex flex-wrap gap-2 bg-gray-50 px-4 py-2.5">
            {hidden > 0 && (
              <button
                type="button"
                onClick={() => setLimit((l) => l + PAGE)}
                className="rounded-lg border border-gray-300 bg-white px-3 py-1 text-xs font-semibold text-gray-700 transition hover:bg-gray-100"
              >
                Show {Math.min(PAGE, hidden)} more
              </button>
            )}
            {hidden > PAGE && (
              <button
                type="button"
                onClick={() => setLimit(shown.length)}
                className="rounded-lg border border-gray-300 bg-white px-3 py-1 text-xs font-semibold text-gray-700 transition hover:bg-gray-100"
              >
                Show all {shown.length}
              </button>
            )}
            {limit > PAGE && (
              <button
                type="button"
                onClick={() => setLimit(PAGE)}
                className="rounded-lg border border-gray-300 bg-white px-3 py-1 text-xs font-semibold text-gray-700 transition hover:bg-gray-100"
              >
                Show less
              </button>
            )}
          </li>
        )}
      </ul>
    </div>
  );
}