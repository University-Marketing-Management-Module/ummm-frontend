"use client";
import { useState, type FormEvent } from "react";
import { rejectRecord } from "../api";
import { explainError, type FriendlyError } from "../components/Ui";
import { EMPTY_REJECTION, HTTP_UNAUTHORIZED } from "../constants";
import { signOut } from "../session";
import type { RejectionInput } from "../types";
import { validateRejection } from "../utils";

/** Form state for rejecting: check, confirm, send, show the result. */
export function useRejection() {
  const [form, setForm] = useState<RejectionInput>(EMPTY_REJECTION);
  const [tried, setTried] = useState(false); // show field errors only after a first attempt
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState<RejectionInput | null>(null);
  const [error, setError] = useState<FriendlyError | null>(null);
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const errors = validateRejection(form);

  const update = (changes: Partial<RejectionInput>) => {
    setForm((f) => ({ ...f, ...changes }));
    setError(null);
    setDone(null);
  };

  // Step 1: open the confirmation box only if the form is valid
  function review(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    if (!errors.refNo && !errors.reason) setConfirming(true);
  }

  // Step 2: the manager confirmed, so send it
  async function confirm() {
    setSaving(true);
    const input = { ...form, refNo: form.refNo.trim(), reason: form.reason.trim() };
    try {
      await rejectRecord(input);
      setDone(input);
      setForm(EMPTY_REJECTION);
      setTried(false);
    } catch (e) {
      // Session expired: ask to sign in again, keeping what was typed
      if ((e as { status?: number }).status === HTTP_UNAUTHORIZED) {
        signOut();
        setNeedsSignIn(true);
      } else {
        setError(explainError(e));
      }
    } finally {
      setSaving(false);
      setConfirming(false);
    }
  }

  return {
    form, update, errors: tried ? errors : { refNo: "", reason: "" },
    review, confirm, confirming, cancel: () => { if (!saving) setConfirming(false); },
    saving, done, error, needsSignIn, signedIn: () => setNeedsSignIn(false),
  };
}