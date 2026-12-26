"use client";
import { useEffect, useState } from "react";
import { authApi } from "../session";

interface Waiting { refNo: string; firstName: string; lastName: string; programme: string | null }

/** Lists enquiries with no counsellor. Clicking one fills in the assign form. */
export default function UnassignedPanel({ refresh, onPick }: {
  refresh: unknown; // the list reloads when this changes
  onPick: (refNo: string) => void;
}) {
  const [rows, setRows] = useState<Waiting[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    authApi<Waiting[]>("/assignments/unassigned")
      .then((data) => { setRows(data); setFailed(false); })
      .catch(() => setFailed(true));
  }, [refresh]);

  return (
    <section className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-4">
      <h2 className="mb-2 font-semibold">Waiting for a counsellor ({rows.length})</h2>
      {failed && <p className="text-sm text-red-600">Could not load this list.</p>}
      {!failed && rows.length === 0 && <p className="text-sm text-gray-600">Nobody is waiting.</p>}
      <ul className="max-h-60 space-y-2 overflow-y-auto">
        {rows.map((r) => (
          <li key={r.refNo}>
            <button type="button" onClick={() => onPick(r.refNo)}
              className="w-full rounded-lg bg-white p-2 text-left text-sm transition hover:shadow-md">
              <strong>{r.refNo}</strong> · {r.firstName} {r.lastName} · {r.programme ?? "No programme"}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}