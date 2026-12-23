export interface AuditEntry {
  id: number;
  actor: string;
  action: string;
  entityType: string;
  refNo: string | null;
  details: string | null;
  createdAt: string;
}

export interface AuditPage {
  content: AuditEntry[];
  totalElements: number;
}

export interface AuditFilters {
  actor: string;
  action: string;
  refNo: string;
  fromDate: string; // yyyy-mm-dd, from the date picker
  toDate: string;
}