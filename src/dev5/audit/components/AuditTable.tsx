import { TABLE_HEADINGS } from "../constants";
import type { AuditEntry } from "../types";

/** Read-only table: audit entries can never be edited. */
export default function AuditTable({ entries }: { entries: AuditEntry[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-gray-600">
          <tr>{TABLE_HEADINGS.map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody>
          {entries.map((e) => (
            <tr key={e.id} className="border-t align-top">
              <td className="whitespace-nowrap p-3">{new Date(e.createdAt).toLocaleString()}</td>
              <td className="p-3">{e.actor}</td>
              <td className="p-3">{e.action}</td>
              <td className="p-3">{e.entityType}</td>
              <td className="p-3">{e.refNo ?? "-"}</td>
              <td className="p-3">{e.details ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}