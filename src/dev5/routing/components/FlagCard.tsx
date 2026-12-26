"use client";
import { useState } from "react";
import { Button } from "@/shared/components";
import { FLAG_STATUS_LABELS, NOTE_MAX } from "../constants";
import type { Flag, FlagDecision } from "../types";
import FadeIn from "./FadeIn";
import { StatusPill, type PillTone } from "./Ui";

interface Props {
  flag: Flag;
  /** Parent executes the API call (PATCH /flags/{id}) and reloads the list. */
  onDecide: (flag: Flag, decision: FlagDecision, note: string) => Promise<void>;
}

// Maps backend FlagStatus values to Dev 2 status pill colors so status is scannable at a glance
const FLAG_TONE: Record<Flag["status"], PillTone> = {
  OPEN: "amber",
  KEPT_SEPARATE: "green",
  LINKED: "indigo",
};

/**
 * FlagCard — Displays one shared-contact duplicate warning between two enquiries.
 *
 
 * - Two-step confirmation (`pending` state) prevents accidental permanent decisions.
 * - `saving` disables buttons during the async PATCH request to prevent duplicate submissions.
 * - Open flags pulse gently with an amber dot to draw reviewer attention.
 */
export default function FlagCard({ flag, onDecide }: Props) {
  const [note, setNote] = useState("");
  const [pending, setPending] = useState<FlagDecision | null>(null); // null = initial view; non-null = inline confirm box
  const [saving, setSaving] = useState(false);

  // Called only after the reviewer clicks "Confirm Decision" in the warning strip
  async function confirm() {
    if (!pending) return;
    setSaving(true);
    await onDecide(flag, pending, note);
    setSaving(false);
    setPending(null);
  }

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:border-gray-300 hover:shadow">
      {/* Header: pair of enquiry references + status pill */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
            Shared Contact Pair
          </p>
          {/* Monospace makes reference IDs (e.g. ENQ-1042) easy to compare character-by-character */}
          <h3 className="mt-0.5 flex flex-wrap items-center gap-2 text-base font-bold text-gray-900">
            <span className="font-mono text-slate-900">{flag.refNo}</span>
            <span className="text-xs font-medium text-gray-400">↔</span>
            <span className="font-mono text-slate-900">{flag.otherRefNo}</span>
          </h3>
        </div>
        <StatusPill tone={FLAG_TONE[flag.status]} dot pulse={flag.status === "OPEN"}>
          {FLAG_STATUS_LABELS[flag.status]}
        </StatusPill>
      </div>

      {/* Metadata line: reason, raised date, and reviewer (only once reviewed) */}
      <p className="mt-2 text-xs text-gray-600">
        {flag.reason} · Raised {new Date(flag.createdAt).toLocaleDateString()}
        {flag.reviewedBy && (
          <span className="text-gray-500"> · Reviewed by {flag.reviewedBy}</span>
        )}
      </p>

      {/* Review controls are rendered only while the flag is still OPEN */}
      {flag.status === "OPEN" && (
        <div className="mt-4 border-t border-gray-100 pt-4">
          {pending ? (
            // Step 2: Inline confirmation warning (Dev 2 amber alert palette)
            <FadeIn>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
                <span>
                  Confirm marking pair as{" "}
                  <strong>{FLAG_STATUS_LABELS[pending].toLowerCase()}</strong>? This cannot be undone.
                </span>
                <div className="flex items-center gap-2">
                  {/* Native <button> avoids Tailwind padding/color specificity clashes with shared <Button> */}
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setPending(null)}
                    className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void confirm()}
                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? "Please wait..." : "Confirm Decision"}
                  </button>
                </div>
              </div>
            </FadeIn>
          ) : (
            // Step 1: Optional review note + action buttons
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Optional review note..."
                maxLength={NOTE_MAX}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setPending("KEPT_SEPARATE")}
                  className="rounded-lg px-3.5 py-1.5 text-xs font-semibold transition active:scale-[0.98]"
                >
                  Keep Separate
                </Button>
                <Button
                  type="button"
                  onClick={() => setPending("LINKED")}
                  className="rounded-lg px-3.5 py-1.5 text-xs font-semibold transition active:scale-[0.98]"
                >
                  Link Enquiries
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </article>
  );
}