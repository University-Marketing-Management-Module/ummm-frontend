"use client";
import { useEffect, useState } from "react";
import { COUNSELLOR_ROLE, REASON_MAX, REF_NO_MAX } from "../constants";
import s from "../groups.module.css";
import { staffName, validateReassign } from "../utils";
import { getHistory, reassign } from "../api";
import type { HistoryEntry, Workload } from "../types";
import ReasonChips from "./ReasonChips";
import { REASSIGN_REASONS } from "../suggestions";
import { ErrorBox, explainError, type FriendlyError } from "./Ui";

interface Props {
  rows: Workload[];
  refNo: string;
  onRefNoChange: (value: string) => void;
  onSaved: (message: string) => void;
}

/** Form to move an enquiry to another counsellor, with its history. */
export default function ReassignPanel({ rows, refNo, onRefNoChange, onSaved }: Props) {
  const [counsellorId, setCounsellorId] = useState("");
  const [reason, setReason] = useState("");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [error, setError] = useState<FriendlyError | null>(null);
  const [saving, setSaving] = useState(false);
  const [version, setVersion] = useState(0); // reloads history after saving

  useEffect(() => {
    let cancelled = false; // ignore replies for an enquiry no longer selected
    setHistory([]);
    if (refNo.trim()) {
      getHistory(refNo.trim())
        .then((data) => !cancelled && setHistory(data))
        .catch((e) => !cancelled && setError(explainError(e)));
    }
    return () => { cancelled = true; };
  }, [refNo, version]);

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
      setVersion((v) => v + 1);
      onSaved(`${refNo.trim()} reassigned`);
    } catch (e) {
      setError(explainError(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={s.panel}>
      <h2 className={s.panelTitle}>Reassign an enquiry</h2>
      <p className={s.panelHelp}>1. Click an enquiry. 2. Choose a counsellor. 3. Pick a reason.</p>
      <input className={s.input} placeholder="Enquiry number" maxLength={REF_NO_MAX}
        value={refNo} onChange={(e) => { onRefNoChange(e.target.value); setError(null); }} />
      <select className={s.input} value={counsellorId} onChange={(e) => setCounsellorId(e.target.value)}>
        <option value="">Choose the new counsellor</option>
        {rows.filter((r) => r.memberRole === COUNSELLOR_ROLE).map((r) => (
          <option key={r.staffId} value={r.staffId}>
            {staffName(rows, r.staffId)} ({r.currentEnquiryCount} open)
          </option>
        ))}
      </select>
      <ReasonChips reasons={REASSIGN_REASONS} value={reason} onPick={setReason} />
      <textarea className={s.input} placeholder="Reason for the change" maxLength={REASON_MAX}
        value={reason} onChange={(e) => setReason(e.target.value)} />
      <ErrorBox error={error} onClose={() => setError(null)} />
      <button type="button" className={`${s.btn} ${s.btnPrimary}`} onClick={save} disabled={saving}>
        {saving ? "Saving…" : "Reassign enquiry"}
      </button>

      {history.length > 0 && <h3 className={s.sectionHead}>History</h3>}
      {history.map((h) => (
        <p key={h.id} className={s.cardMeta}>
          {new Date(h.createdAt).toLocaleString()}: now with {staffName(rows, h.newCounsellorId)},
          by {h.changedBy}{h.reason ? ` (${h.reason})` : ""}
        </p>
      ))}
    </div>
  );
}