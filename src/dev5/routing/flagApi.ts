import { FLAG_STATUS_LABELS, PAGE_SIZE } from "./constants";
import { authApi } from "./session";

export type FlagStatus = keyof typeof FLAG_STATUS_LABELS;
export type FlagDecision = Exclude<FlagStatus, "OPEN">;

export interface Flag {
  id: number;
  refNo: string;
  otherRefNo: string;
  reason: string;
  status: FlagStatus;
  reviewedBy: string | null;
  createdAt: string;
}

export interface FlagPage {
  content: Flag[];
  totalElements: number;
}

export const listFlags = (status: FlagStatus, page: number) =>
  authApi<FlagPage>(`/flags?status=${status}&page=${page}&size=${PAGE_SIZE}`);

export const reviewFlag = (id: number, decision: FlagDecision, note: string) =>
  authApi<Flag>(`/flags/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ decision, note: note.trim() || null }),
  });