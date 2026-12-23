"use client";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import s from "../groups.module.css";

export type Tone = "green" | "amber" | "grey" | "blue";

/** One row in the list. */
export interface PickItem {
  id: string;                                   // unique id
  title: string;                                // main text (also searched)
  subtitle?: string;                            // small grey text (also searched)
  tags?: { text: string; tone: Tone }[];        // small coloured labels
}

interface Props {
  items: PickItem[];
  selected: Set<string>;                        // ids that are added
  onChange: (next: Set<string>) => void;
  searchPlaceholder: string;
  noun: string;                                 // e.g. "course" (used in the counters)
  emptyText?: string;
  bulk?: boolean;                               // show "Add all shown / Remove all shown"
}

const PAGE = 8;   // how many rows are visible before "Show more"
const toneClass: Record<Tone, string> = { green: s.badgeGreen, amber: s.badgeAmber, grey: s.badgeGrey, blue: s.badgeBlue };

/** Wraps the search text in a yellow highlight so matches are easy to see. */
function Highlight({ text, term }: { text: string; term: string }) {
  if (!term) return <>{text}</>;
  const safe = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // escape special regex characters
  const parts = text.split(new RegExp(`(${safe})`, "ig"));
  return (
    <>
      {parts.map((p, i) =>
        p.toLowerCase() === term.toLowerCase() ? <mark key={i} className={s.mark}>{p}</mark> : <span key={i}>{p}</span>
      )}
    </>
  );
}

export default function SelectList({ items, selected, onChange, searchPlaceholder, noun, emptyText, bulk }: Props) {
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(PAGE);        // how many rows are currently visible
  const term = useDeferredValue(q.trim());         // keeps typing smooth even with long lists

  // every row that matches the search (title or subtitle)
  const shown = useMemo(() => {
    if (!term) return items;
    const t = term.toLowerCase();
    return items.filter((i) => i.title.toLowerCase().includes(t) || (i.subtitle ?? "").toLowerCase().includes(t));
  }, [items, term]);

  // a new search starts again from the first 8 rows
  useEffect(() => setLimit(PAGE), [term]);

  const visible = shown.slice(0, limit);           // rows actually drawn
  const hidden = shown.length - visible.length;    // rows still hidden behind "Show more"

  // rows that are already added (shown as chips on top)
  const chosen = useMemo(() => items.filter((i) => selected.has(i.id)), [items, selected]);

  function toggle(id: string) {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    onChange(next);
  }
  // "Add all shown" works on every search match, not only the 8 visible rows
  function setAllShown(on: boolean) {
    const next = new Set(selected);
    shown.forEach((i) => (on ? next.add(i.id) : next.delete(i.id)));
    onChange(next);
  }

  return (
    <div className={s.picker}>
      {/* Added items, each can be removed with the x */}
      {chosen.length === 0 ? (
        <div className={s.chipsEmpty}>Nothing added yet. Press “+ Add” next to an item below.</div>
      ) : (
        <div className={s.chips}>
          {chosen.map((i) => (
            <span key={i.id} className={s.chip}>
              {i.title}
              <button type="button" className={s.chipX} onClick={() => toggle(i.id)} aria-label={`Remove ${i.title}`}>×</button>
            </span>
          ))}
        </div>
      )}

      <input className={s.input} placeholder={searchPlaceholder} value={q} onChange={(e) => setQ(e.target.value)} />

      <div className={s.pickerBar}>
        {bulk && (
          <>
            <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setAllShown(true)} disabled={shown.length === 0}>
              {term ? "Add all matches" : "Add all"}
            </button>
            <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setAllShown(false)} disabled={shown.length === 0}>
              {term ? "Remove all matches" : "Remove all"}
            </button>
          </>
        )}
        <span className={s.pickerCount}>{selected.size} added · showing {visible.length} of {shown.length}</span>
      </div>

      {/* No inner scrolling: the list simply grows and the page scrolls */}
      <ul className={s.listBox}>
        {shown.length === 0 && <li className={s.empty}>{items.length === 0 ? (emptyText ?? `No ${noun}s available`) : `No ${noun} matches “${term}”`}</li>}
        {visible.map((i) => {
          const on = selected.has(i.id);
          return (
            <li key={i.id} className={`${s.row} ${on ? s.rowSelected : ""}`}>
              <div className={s.rowMain}>
                <div className={s.rowTitle}><Highlight text={i.title} term={term} /></div>
                {i.subtitle && <div className={s.rowSub}><Highlight text={i.subtitle} term={term} /></div>}
                {i.tags && i.tags.length > 0 && (
                  <div className={s.rowTags}>
                    {i.tags.map((t, n) => <span key={n} className={`${s.badge} ${toneClass[t.tone]}`}>{t.text}</span>)}
                  </div>
                )}
              </div>
              <button type="button" className={`${s.addBtn} ${on ? s.addBtnOn : ""}`} onClick={() => toggle(i.id)} aria-pressed={on}>
                {on ? (<><span className={s.lblOn}>✓ Added</span><span className={s.lblHover}>Remove</span></>) : "+ Add"}
              </button>
            </li>
          );
        })}

        {/* Buttons to reveal more rows, or collapse back */}
        {(hidden > 0 || limit > PAGE) && (
          <li className={s.moreRow}>
            {hidden > 0 && (
              <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setLimit((l) => l + PAGE)}>
                Show {Math.min(PAGE, hidden)} more
              </button>
            )}
            {hidden > PAGE && (
              <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setLimit(shown.length)}>
                Show all {shown.length}
              </button>
            )}
            {limit > PAGE && (
              <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setLimit(PAGE)}>Show less</button>
            )}
          </li>
        )}
      </ul>
    </div>
  );
}