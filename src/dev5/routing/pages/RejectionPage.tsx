"use client";
// Screen for rejecting an enquiry or submitted application with a recorded reason.
import { useEffect } from "react";
import { Button, Modal, TextInput } from "@/shared/components";
import FadeIn from "../components/FadeIn";
import ReasonChips from "../components/ReasonChips";
import SignInCard from "../components/SignInCard";
import { ErrorBox, PageHeader, StatusBanner, StepBadge } from "../components/Ui";
import { REASON_MAX, REF_NO_MAX, REJECTION_TYPES } from "../constants";
import { enquiryLabel, useEnquiryOptions } from "../hooks/useEnquiryOptions";
import { useRejection } from "../hooks/useRejection";
import { REJECT_REASONS } from "../suggestions";

export default function RejectionPage() {
  const {
    form,
    update,
    errors,
    review,
    confirm,
    confirming,
    cancel,
    saving,
    done,
    error,
    needsSignIn,
    signedIn,
  } = useRejection();
  const options = useEnquiryOptions();

  // If the user came from the Enquiries list, pre-fill the reference number from the URL
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("ref");
    if (ref) update({ refNo: ref });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const typeLabel = REJECTION_TYPES.find((t) => t.value === form.entityType)?.label.toLowerCase();

  return (
    <div className="space-y-6 pb-16">
      <PageHeader
        active="rejections"
        title="Rejections"
        subtitle="Reject an enquiry or submitted application with a clear, auditable reason."
      />

      {needsSignIn ? (
        <SignInCard onDone={signedIn} />
      ) : (
        <div className="mx-auto max-w-2xl space-y-5">
          {/* Success message shown after a record is rejected */}
          {done && (
            <FadeIn key={done.refNo}>
              <StatusBanner tone="success" title="Record rejected">
                <span className="font-mono font-semibold">{done.refNo}</span> has been marked as rejected with the recorded reason.
              </StatusBanner>
            </FadeIn>
          )}

          <ErrorBox error={error} />

          <FadeIn>
            <form
              onSubmit={review}
              noValidate
              className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
            >
              {/* Step 1: Choose Enquiry or Application */}
              <fieldset className="space-y-3">
                <legend className="flex items-center gap-2.5 text-sm font-bold text-gray-900">
                  <StepBadge step={1} done /> What are you rejecting?
                </legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {REJECTION_TYPES.map((t) => {
                    const active = form.entityType === t.value;
                    return (
                      <label
                        key={t.value}
                        className={`cursor-pointer rounded-xl border p-4 transition-all duration-200 focus-within:ring-2 focus-within:ring-indigo-300 ${
                          active
                            ? "border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-200"
                            : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
                        }`}
                      >
                        <input
                          type="radio"
                          name="entityType"
                          className="sr-only"
                          checked={active}
                          onChange={() => update({ entityType: t.value })}
                        />
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-gray-900">{t.label}</span>
                          {active && (
                            <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                              Selected
                            </span>
                          )}
                        </div>
                        <span className="mt-1 block text-xs text-gray-500">{t.help}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {/* Step 2: Pick an active enquiry or type a reference manually */}
              <div className="space-y-2 border-t border-gray-100 pt-5">
                <div className="flex items-center gap-2.5 text-sm font-bold text-gray-900">
                  <StepBadge step={2} done={Boolean(form.refNo.trim())} /> Reference Number
                </div>
                {form.entityType === "ENQUIRY" && (
                  <select
                    aria-label="Choose an enquiry"
                    value={form.refNo}
                    onChange={(e) => update({ refNo: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                  >
                    <option value="">Choose an active enquiry…</option>
                    {options
                      .filter((o) => o.status !== "REJECTED")
                      .map((o) => (
                        <option key={o.refNo} value={o.refNo}>
                          {enquiryLabel(o.refNo, options)}
                        </option>
                      ))}
                  </select>
                )}
                <TextInput
                  label="Or type reference number directly"
                  placeholder="e.g. ENQ-1042"
                  maxLength={REF_NO_MAX}
                  value={form.refNo}
                  error={errors.refNo}
                  onChange={(e) => update({ refNo: e.target.value })}
                  className="rounded-lg font-mono focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>

              {/* Step 3: Enter or pick a rejection reason */}
              <div className="space-y-2 border-t border-gray-100 pt-5">
                <label htmlFor="reason" className="flex items-center gap-2.5 text-sm font-bold text-gray-900">
                  <StepBadge step={3} done={Boolean(form.reason.trim())} /> Reason for Rejection
                </label>
                <ReasonChips
                  reasons={REJECT_REASONS}
                  value={form.reason}
                  onPick={(reason) => update({ reason })}
                />
                <textarea
                  id="reason"
                  rows={4}
                  maxLength={REASON_MAX}
                  value={form.reason}
                  placeholder="Explain clearly why this record is being rejected…"
                  onChange={(e) => update({ reason: e.target.value })}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-gray-900 transition focus:outline-none focus:ring-2 ${
                    errors.reason
                      ? "border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-200"
                      : "border-gray-300 bg-white focus:border-indigo-500 focus:ring-indigo-200"
                  }`}
                />
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-red-600">{errors.reason}</span>
                  <span className="text-gray-400">
                    {form.reason.length}/{REASON_MAX}
                  </span>
                </div>
              </div>

              {/* Opens the confirmation popup before sending */}
              <div className="border-t border-gray-100 pt-5">
                <Button
                  type="submit"
                  variant="danger"
                  className="w-full rounded-lg py-2.5 text-sm font-semibold transition active:scale-[0.98]"
                >
                  Review &amp; Reject {typeLabel}
                </Button>
              </div>
            </form>
          </FadeIn>

          {/* Confirmation modal so a record is not rejected by accident */}
          <Modal open={confirming} title="Confirm rejection" onClose={cancel}>
            <FadeIn>
              <StatusBanner tone="warning" title="This action is permanent">
                You are about to reject {typeLabel}{" "}
                <strong className="font-mono">{form.refNo.trim()}</strong>.
              </StatusBanner>
              <p className="mt-4 max-h-40 overflow-y-auto break-words rounded-xl border border-gray-200 bg-gray-50 p-3.5 text-sm text-gray-700">
                {form.reason.trim()}
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <Button
                  variant="secondary"
                  onClick={cancel}
                  disabled={saving}
                  className="rounded-lg px-4 py-2 text-sm font-semibold"
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  onClick={() => void confirm()}
                  loading={saving}
                  className="rounded-lg px-5 py-2 text-sm font-semibold"
                >
                  Yes, Reject
                </Button>
              </div>
            </FadeIn>
          </Modal>
        </div>
      )}
    </div>
  );
}