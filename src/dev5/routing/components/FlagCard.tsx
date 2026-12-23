"use client";
import { useState } from "react";
import { FLAG_STATUS_LABELS, NOTE_MAX } from "../constants";
import type { Flag, FlagDecision } from "../flagApi";
import s from "../groups.module.css";

interface Props {
  flag: Flag;
  onDecide: (flag: Flag, decision: FlagDecision, note: string) => Promise<void>;
}

/** One shared-contact flag. A decision cannot be undone, so it is confirmed first. */
export default function FlagCard({ flag, onDecide }: Props) {
  const [note, setNote] = useState("");
  const [pending, setPending] = useState<FlagDecision | null>(null);
  const [saving, setSaving] = useState(false);

  async function confirm() {
    if (!pending) return;
    setSaving(true);
    await onDecide(flag, pending, note);
    setSaving(false);
    setPending(null);
  }

  return (
    <article className={s.card}>
      <div className={s.cardTop}>
        <h3 className={s.cardTitle}>{flag.refNo} and {flag.otherRefNo}</h3>
        <span className={`${s.badge} ${flag.status === "OPEN" ? s.badgeAmber : s.badgeGreen}`}>
          {FLAG_STATUS_LABELS[flag.status]}
        </span>
      </div>
      <p className={s.cardMeta}>
        {flag.reason}, raised {new Date(flag.createdAt).toLocaleDateString()}
        {flag.reviewedBy && `, reviewed by ${flag.reviewedBy}`}
      </p>

      {flag.status === "OPEN" && (pending ? (
        <div className={s.confirmRow}>
          <span>Mark as {FLAG_STATUS_LABELS[pending].toLowerCase()}?</span>
          <button type="button" className={`${s.btn} ${s.btnSm} ${s.btnPrimary}`}
            onClick={confirm} disabled={saving}>{saving ? "Saving…" : "Confirm"}</button>
          <button type="button" className={`${s.btn} ${s.btnSm}`}
            onClick={() => setPending(null)} disabled={saving}>Cancel</button>
        </div>
      ) : (
        <>
          <input className={s.input} placeholder="Note (optional)" maxLength={NOTE_MAX}
            value={note} onChange={(e) => setNote(e.target.value)} />
          <div className={s.cardActions}>
            <button type="button" className={`${s.btn} ${s.btnSm}`}
              onClick={() => setPending("KEPT_SEPARATE")}>Keep separate</button>
            <button type="button" className={`${s.btn} ${s.btnSm} ${s.btnPrimary}`}
              onClick={() => setPending("LINKED")}>Link enquiries</button>
          </div>
        </>
      ))}
    </article>
  );
}