"use client";
import { useEffect, useState } from "react";
import { Button } from "@/shared/components";
import { COUNSELLOR_ROLE, REASON_MAX, REF_NO_MAX } from "../constants";
import { getHistory, reassign } from "../api";
import { REASSIGN_REASONS } from "../suggestions";
import type { HistoryEntry, Workload } from "../types";
import { staffName, validateReassign } from "../utils";
import FadeIn from "./FadeIn";
import ReasonChips from "./ReasonChips";
import { ErrorBox, StatusPill, StepBadge, explainError, type FriendlyError } from "./Ui";

interface Props {
  rows: Workload[];
  refNo: string;                        // Controlled by WorkloadPage so clicking a row fills it in
  onRefNoChange: (value: string) => void;
  onSaved: (message: string) => void;   // Triggers toast + reloads workload counts in parent
}

/**
 * ReassignPanel — Right-hand form to move an enquiry to another counsellor + show its history.
 *
 
 * - Uses a `cancelled` boolean inside `useEffect` to prevent race conditions:
 *   if the user quickly clicks ENQ-1 then ENQ-2, a slow response for ENQ-1 is ignored.
 * - `version` counter forces a fresh history reload right after a successful reassignment.
 * - Numbered `StepBadge` ticks green automatically as each step is filled in (matches Dev 2 wizard feel).
 */
export default function ReassignPanel({ rows, refNo, onRefNoChange, onSaved }: Props) {
  const [counsellorId, setCounsellorId] = useState("");
  const [reason, setReason] = useState("");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [error, setError] = useState<FriendlyError | null>(null);
  const [saving, setSaving] = useState(false);
  const [version, setVersion] = useState(0); // bumped after save to re-fetch history

  // Load assignment history whenever the selected enquiry reference changes (or after save)
  useEffect(() => {
    let cancelled = false;
    setHistory([]);
    if (refNo.trim()) {
      getHistory(refNo.trim())
        .then((data) => {
          if (!cancelled) setHistory(data);
        })
        .catch((e) => {
          if (!cancelled) setError(explainError(e));
        });
    }
    return () => {
      cancelled = true;
    };
  }, [refNo, version]);

  // Client-side validation runs before hitting PUT /assignments/{refNo}
  async function save() {
    const problem = validateReassign(refNo, counsellorId, reason);
    if (problem) {
      setError({ message: problem });
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await reassign(refNo.trim(), Number(counsellorId), reason.trim());
      setReason("");
      setVersion((v) => v + 1); // triggers history refresh
      onSaved(`${refNo.trim()} reassigned successfully`);
    } catch (e) {
      setError(explainError(e));
    } finally {
      setSaving(false);
    }
  }

  // Only staff with the COUNSELLOR role are eligible reassignment targets
  const counsellors = rows.filter((r) => r.memberRole === COUNSELLOR_ROLE);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
            Reassignment
          </span>
          <h2 className="mt-0.5 text-lg font-bold text-gray-900">Move an Enquiry</h2>
          <p className="mt-0.5 text-xs text-gray-500">
            Select an enquiry from the list, pick a counsellor, and record the reason.
          </p>
        </div>
        {refNo.trim() && <StatusPill tone="indigo">{refNo.trim()}</StatusPill>}
      </div>

      <div className="mt-5 space-y-5">
        {/* Step 1: Enquiry Reference */}
        <div className="space-y-2">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-gray-900">
            <StepBadge step={1} done={Boolean(refNo.trim())} /> Enquiry Reference
          </div>
          <input
            type="text"
            placeholder="e.g. ENQ-1042"
            maxLength={REF_NO_MAX}
            value={refNo}
            onChange={(e) => {
              onRefNoChange(e.target.value);
              setError(null);
            }}
            className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 font-mono text-sm text-gray-900 placeholder-gray-400 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        {/* Step 2: Target Counsellor dropdown showing current open enquiry count */}
        <div className="space-y-2">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-gray-900">
            <StepBadge step={2} done={Boolean(counsellorId)} /> New Counsellor
          </div>
          <select
            aria-label="Choose the new counsellor"
            value={counsellorId}
            onChange={(e) => setCounsellorId(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-900 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          >
            <option value="">Choose a counsellor…</option>
            {counsellors.map((r) => (
              <option key={r.staffId} value={r.staffId}>
                {staffName(rows, r.staffId)} ({r.currentEnquiryCount} open)
              </option>
            ))}
          </select>
        </div>

        {/* Step 3: Reason presets + editable textarea with character counter */}
        <div className="space-y-2">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-gray-900">
            <StepBadge step={3} done={Boolean(reason.trim())} /> Reason for Change
          </div>
          <ReasonChips reasons={REASSIGN_REASONS} value={reason} onPick={setReason} />
          <textarea
            rows={3}
            placeholder="Describe why this enquiry is being reassigned..."
            maxLength={REASON_MAX}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-900 placeholder-gray-400 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
          <p className="text-right text-[11px] text-gray-400">
            {reason.length}/{REASON_MAX}
          </p>
        </div>

        <ErrorBox error={error} onClose={() => setError(null)} />

        <div className="border-t border-gray-100 pt-4">
          <Button
            type="button"
            loading={saving}
            onClick={() => void save()}
            className="w-full rounded-lg py-2.5 transition active:scale-[0.98]"
          >
            Reassign Enquiry
          </Button>
        </div>
      </div>

      {/* Audit timeline of past assignments for the selected enquiry */}
      {history.length > 0 && (
        <FadeIn className="mt-6 border-t border-gray-100 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Assignment History ({history.length})
          </h3>
          <ol className="mt-3 space-y-2.5 border-l-2 border-indigo-100 pl-4">
            {history.map((h) => (
              <li key={h.id} className="relative text-xs text-gray-600">
                {/* Timeline dot positioned directly on the left indigo border */}
                <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-indigo-500 ring-2 ring-white" />
                <p className="font-semibold text-gray-900">
                  Moved to {staffName(rows, h.newCounsellorId)}
                </p>
                <p className="text-gray-500">
                  {new Date(h.createdAt).toLocaleString()} · by {h.changedBy}
                  {h.reason ? ` — “${h.reason}”` : ""}
                </p>
              </li>
            ))}
          </ol>
        </FadeIn>
      )}
    </div>
  );
}