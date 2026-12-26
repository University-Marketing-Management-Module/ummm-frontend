"use client";
import { useState } from "react";
import { explainError, type FriendlyError } from "../components/Ui";
import { HTTP_UNAUTHORIZED } from "../constants";
import { signOut } from "../session";

/** Runs a save: tracks progress, errors and an expired sign-in. */
export function useSubmit() {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<FriendlyError | null>(null);
  const [needsSignIn, setNeedsSignIn] = useState(false);

  async function run(task: () => Promise<void>) {
    setSaving(true);
    setError(null);
    try {
      await task();
    } catch (e) {
      if ((e as { status?: number }).status === HTTP_UNAUTHORIZED) {
        signOut();
        setNeedsSignIn(true);
      } else setError(explainError(e));
    } finally {
      setSaving(false);
    }
  }
  return { run, saving, error, needsSignIn, signedIn: () => setNeedsSignIn(false) };
}