import { authApi } from "./session";
import type { HistoryEntry, Workload } from "./workloadTypes";

export const getWorkload = () => authApi<Workload[]>("/workload");

export const getHistory = (refNo: string) =>
  authApi<HistoryEntry[]>(`/assignments/${encodeURIComponent(refNo)}/history`);

export const reassign = (refNo: string, counsellorId: number, reason: string) =>
  authApi<void>(`/assignments/${encodeURIComponent(refNo)}`, {
    method: "PUT",
    body: JSON.stringify({ counsellorId, reason }),
  });