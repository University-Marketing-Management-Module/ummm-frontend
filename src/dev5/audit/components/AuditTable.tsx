import { StatusPill, type PillTone } from "../../routing/components/Ui";
import { TABLE_HEADINGS } from "../constants";
import type { AuditEntry } from "../types";

/**
 * Maps audit action names to semantic badge tones so reviewers can spot critical events immediately:
 * - red: destructive actions (REJECT, DELETE)
 * - amber: review alerts (FLAG)
 * - green: positive / creation events (CREATED, ASSIGNED, VERIFIED)
 * - indigo: modifications (UPDATED, REASSIGNED)
 */
function actionTone(action: string): PillTone {
  const a = action.toUpperCase();
  if (a.includes("REJECT") || a.includes("DELETE")) return "red";
  if (a.includes("FLAG")) return "amber";
  if (a.includes("CREATED") || a.includes("ASSIGNED") || a.includes("VERIFIED")) return "green";
  if (a.includes("UPDATED") || a.includes("REASSIGNED")) return "indigo";
  return "blue";
}

/**
 * AuditTable — Read-only immutable history table styled with Dev 2 card framing.
 * No edit/delete buttons exist because audit records must never be modified.
 */
export default function AuditTable({ entries }: { entries: AuditEntry[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      {/* Horizontal scroll wrapper keeps wide tables usable on smaller screens */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              {TABLE_HEADINGS.map((h) => (
                <th key={h} className="whitespace-nowrap px-4 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {entries.map((e) => (
              <tr key={e.id} className="align-top transition-colors hover:bg-gray-50/80">
                <td className="whitespace-nowrap px-4 py-3 text-xs text-gray-600">
                  {new Date(e.createdAt).toLocaleString()}
                </td>
                <td className="px-4 py-3 font-medium text-gray-900">{e.actor}</td>
                <td className="px-4 py-3">
                  <StatusPill tone={actionTone(e.action)}>{e.action}</StatusPill>
                </td>
                <td className="px-4 py-3 text-xs font-medium text-gray-600">{e.entityType}</td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-800">
                  {e.refNo ?? <span className="text-gray-400">—</span>}
                </td>
                <td className="max-w-xs px-4 py-3 text-xs text-gray-600">
                  {e.details ?? <span className="text-gray-400">—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}