import { REASON_MAX, REF_NO_MAX } from "./constants";
import type { RejectionInput, Workload } from "./types";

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

/** Year is optional, but if typed it must be 4 digits. */
export function validateYear(year: string): string {
  return !year.trim() || /^\d{4}$/.test(year.trim()) ? "" : "Year must be 4 digits.";
}

/** Turns filters into ?key=value, skipping empty boxes. */
export function filterParams(filters: object): URLSearchParams {
  const query = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (String(value).trim()) query.set(key, String(value).trim());
  });
  return query;
}

/** One message per field; "" means that field is fine. */
export function validateRejection({ refNo, reason }: RejectionInput) {
  return {
    refNo: !refNo.trim() ? "Enter a reference number."
      : refNo.trim().length > REF_NO_MAX ? `Use at most ${REF_NO_MAX} characters.` : "",
    reason: !reason.trim() ? "A reason is required."
      : reason.trim().length > REASON_MAX ? `Use at most ${REASON_MAX} characters.` : "",
  };
}