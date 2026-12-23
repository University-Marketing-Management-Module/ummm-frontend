import { authApi } from "../routing/session";
import { AUDIT_PAGE_SIZE } from "./constants";
import type { AuditFilters, AuditPage } from "./types";
import { buildQuery } from "./utils";

export const searchAuditLogs = (filters: AuditFilters, page: number) =>
  authApi<AuditPage>(`/audit-logs?${buildQuery(filters, page, AUDIT_PAGE_SIZE)}`);