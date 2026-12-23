import type { AuditFilters } from "./types";

export const AUDIT_PAGE_SIZE = 20;

export const EMPTY_FILTERS: AuditFilters = {
  actor: "", action: "", refNo: "", fromDate: "", toDate: "",
};

export const TEXT_FILTERS = [
  { key: "actor", label: "Done by" },
  { key: "action", label: "Action" },
  { key: "refNo", label: "Reference number" },
] as const;

export const DATE_FILTERS = [
  { key: "fromDate", label: "From" },
  { key: "toDate", label: "To" },
] as const;

export const TABLE_HEADINGS = ["When", "Done by", "Action", "Type", "Reference", "Details"];