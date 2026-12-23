import type { ReactNode } from "react";

export type Column<T> = { header: string; render: (row: T) => ReactNode };

type Props<T> = { columns: Column<T>[]; rows: T[]; rowKey: (row: T) => string | number; empty?: string };

export default function Table<T>({ columns, rows, rowKey, empty = "No records found." }: Props<T>) {
  return (
    <div className="overflow-x-auto rounded border border-gray-200 bg-white">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-100 text-left">
          <tr>{columns.map((c) => <th key={c.header} className="px-4 py-2 font-medium">{c.header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr><td colSpan={columns.length} className="px-4 py-6 text-center text-gray-500">{empty}</td></tr>
          )}
          {rows.map((r) => (
            <tr key={rowKey(r)} className="border-t border-gray-100">
              {columns.map((c) => <td key={c.header} className="px-4 py-2">{c.render(r)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
