import { REASON_MAX, REF_NO_MAX } from "./constants";
import type { Workload } from "./workloadTypes";

/** Returns a message for the first invalid field, or "" when the form is valid. */
export function validateReassign(refNo: string, counsellorId: string, reason: string): string {
  if (!refNo.trim()) return "Enter an enquiry number.";
  if (refNo.trim().length > REF_NO_MAX) return `Enquiry number is longer than ${REF_NO_MAX} characters.`;
  if (!counsellorId) return "Choose a counsellor.";
  if (!reason.trim()) return "Give a reason for the change.";
  if (reason.trim().length > REASON_MAX) return `Reason is longer than ${REASON_MAX} characters.`;
  return "";
}

/** Name to show for a staff member. */
export const staffName = (rows: Workload[], id: number) =>
  rows.find((r) => r.staffId === id)?.displayName ?? `Staff ${id}`;