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
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setFailed(false);
    setRows([]);
    authApi<Waiting[]>("/assignments/unassigned")
      .then((data) => {
        if (!cancelled) setRows(data);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [refresh, reloadKey]);

  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
        <h2 className="text-sm font-bold text-gray-900">Waiting for a counsellor</h2>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
          failed ? "bg-red-50 text-red-700" : "bg-brand-light text-brand"
        }`}>
          {loading ? "Loading" : failed ? "Unavailable" : rows.length}
        </span>
      </div>
      <div className="p-3">
        {loading && <p role="status" className="px-1 py-2 text-sm text-gray-600">Loading unassigned enquiries…</p>}
        {failed && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 py-2">
            <p className="text-sm text-red-700">Could not load this list.</p>
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand"
            >
              Try again
            </button>
          </div>
        )}
        {!loading && !failed && rows.length === 0 && <p className="px-1 py-2 text-sm text-gray-600">Nobody is waiting.</p>}
        <ul className="max-h-60 space-y-2 overflow-y-auto pr-1">
          {!loading && !failed && rows.map((r) => (
            <li key={r.refNo}>
              <button
                type="button"
                onClick={() => onPick(r.refNo)}
                className="w-full rounded-lg border border-gray-100 bg-gray-50 px-3 py-2 text-left transition hover:border-brand/30 hover:bg-brand-light/40 focus:outline-none focus:ring-2 focus:ring-brand"
              >
                <span className="block truncate text-sm font-semibold text-gray-900">
                  {r.firstName} {r.lastName}
                </span>
                <span className="mt-0.5 block truncate text-xs text-gray-500">
                  <span className="font-mono">{r.refNo}</span> · {r.programme ?? "No programme"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}