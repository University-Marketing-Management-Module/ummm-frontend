"use client";
// SCREEN: reject an enquiry or application. API: POST /rejections
import { Button, ErrorMessage, Modal, TextInput } from "@/shared/components";
import { useEffect } from "react";
import ReasonChips from "../components/ReasonChips";
import { enquiryLabel, useEnquiryOptions } from "../hooks/useEnquiryOptions";
import { REJECT_REASONS } from "../suggestions";
import FadeIn from "../components/FadeIn";
import SignInCard from "../components/SignInCard";
import { PageHeader } from "../components/Ui";
import { REASON_MAX, REF_NO_MAX, REJECTION_TYPES } from "../constants";
import { useRejection } from "../hooks/useRejection";

/** Managers reject a record, giving a reason, after confirming. */
export default function RejectionPage() {
  const {
    form, update, errors, review, confirm, confirming, cancel,
    saving, done, error, needsSignIn, signedIn,
  } = useRejection();
  const options = useEnquiryOptions();
  // Arriving from the Enquiries list: fill in the reference automatically
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("ref");
    if (ref) update({ refNo: ref });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const typeLabel = REJECTION_TYPES.find((t) => t.value === form.entityType)?.label.toLowerCase();

  return (
    <div>
      <PageHeader active="rejections" title="Rejections" subtitle="Reject an enquiry or application with a reason." />

      {needsSignIn ? <SignInCard onDone={signedIn} /> : (
        <div className="mx-auto max-w-xl">
          {/* Success message after a rejection */}
          {done && (
            <FadeIn key={done.refNo}>
              <div role="status" className="mb-4 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                <strong>✓ {done.refNo} was rejected.</strong>
              </div>
            </FadeIn>
          )}
          <ErrorMessage error={error} />

          <FadeIn>
            <form onSubmit={review} noValidate
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
              {/* Two selectable cards instead of a dropdown */}
              <fieldset className="mb-5">
                <legend className="mb-2 text-sm font-medium">What are you rejecting?</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {REJECTION_TYPES.map((t) => (
                    <label key={t.value}
                      className={`cursor-pointer rounded-lg border p-3 transition-all duration-200 focus-within:ring-2 focus-within:ring-blue-300 ${
                        form.entityType === t.value ? "border-blue-600 bg-blue-50" : "border-gray-200 hover:border-gray-400"}`}>
                      <input type="radio" name="entityType" className="sr-only"
                        checked={form.entityType === t.value}
                        onChange={() => update({ entityType: t.value })} />
                      <span className="block text-sm font-semibold">{t.label}</span>
                      <span className="block text-xs text-gray-500">{t.help}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {form.entityType === "ENQUIRY" && (
                <select aria-label="Choose an enquiry" value={form.refNo}
                  onChange={(e) => update({ refNo: e.target.value })}
                  className="mb-3 w-full rounded border border-gray-300 px-3 py-2 text-sm">
                  <option value="">Choose an enquiry…</option>
                  {options.filter((o) => o.status !== "REJECTED").map((o) => <option key={o.refNo} value={o.refNo}>{enquiryLabel(o.refNo, options)}</option>)}
                </select>
              )}
              <TextInput label="Reference number" placeholder="Or type it here" maxLength={REF_NO_MAX}
                value={form.refNo} error={errors.refNo}
                onChange={(e) => update({ refNo: e.target.value })} />

              <label htmlFor="reason" className="mb-1 block text-sm font-medium">Reason</label>
              <ReasonChips reasons={REJECT_REASONS} value={form.reason} onPick={(reason) => update({ reason })} />
              <textarea id="reason" rows={4} maxLength={REASON_MAX} value={form.reason}
                placeholder="Why is this being rejected?"
                onChange={(e) => update({ reason: e.target.value })}
                className={`w-full rounded border px-3 py-2 text-sm transition focus:outline-none focus:ring-2 focus:ring-blue-200 ${
                  errors.reason ? "border-red-500" : "border-gray-300"}`} />
              {/* Error on the left, character counter on the right */}
              <div className="mb-4 flex justify-between text-xs">
                <span className="text-red-600">{errors.reason}</span>
                <span className="text-gray-400">{form.reason.length}/{REASON_MAX}</span>
              </div>

              <Button type="submit" variant="danger" className="w-full transition active:scale-95">
                Reject {typeLabel}
              </Button>
            </form>
          </FadeIn>

          {/* Confirmation box, so nothing is rejected by one accidental click */}
          <Modal open={confirming} title="Confirm rejection" onClose={cancel}>
            <FadeIn>
              <p className="mb-2 text-sm">Reject {typeLabel} <strong>{form.refNo.trim()}</strong>?</p>
              <p className="mb-4 max-h-40 overflow-y-auto break-words rounded bg-gray-50 p-3 text-sm text-gray-600">
                {form.reason.trim()}
              </p>
              <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={cancel} disabled={saving}>Cancel</Button>
                <Button variant="danger" onClick={confirm} loading={saving}>Yes, reject</Button>
              </div>
            </FadeIn>
          </Modal>
        </div>
      )}
    </div>
  );
}