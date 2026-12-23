import type { AuditFilters } from "./types";

/** Returns a message if the filters are invalid, otherwise "". */
export function validateFilters({ fromDate, toDate }: AuditFilters): string {
  return fromDate && toDate && fromDate > toDate ? "The From date is after the To date." : "";
}

/** Builds the query string. Empty filters are left out; dates cover the whole local day. */
export function buildQuery(filters: AuditFilters, page: number, size: number): string {
  const query = new URLSearchParams({ page: String(page), size: String(size) });
  const { actor, action, refNo, fromDate, toDate } = filters;

  Object.entries({ actor, action, refNo }).forEach(([key, value]) => {
    if (value.trim()) query.set(key, value.trim());
  });
  if (fromDate) query.set("from", new Date(`${fromDate}T00:00:00`).toISOString());
  if (toDate) query.set("to", new Date(`${toDate}T23:59:59.999`).toISOString());

  return query.toString();
}