"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { explainError, type FriendlyError } from "../components/Ui";
import { HTTP_UNAUTHORIZED } from "../constants";
import { signOut } from "../session";

/** Loads data that needs a login. `loader` must be stable (module function or useCallback). */
export function useProtectedData<T>(loader: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [error, setError] = useState<FriendlyError | null>(null);
  const latest = useRef(0); // lets us ignore replies from older requests

  const reload = useCallback(async () => {
    const request = ++latest.current;
    setLoading(true);
    try {
      const result = await loader();
      if (request !== latest.current) return;
      setData(result);
      setError(null);
      setNeedsSignIn(false);
    } catch (e) {
      if (request !== latest.current) return;
      if ((e as { status?: number }).status === HTTP_UNAUTHORIZED) {
        signOut();
        setNeedsSignIn(true);
      } else {
        setError(explainError(e));
      }
    }
    setLoading(false);
  }, [loader]);

  useEffect(() => { reload(); }, [reload]);

  return { data, loading, needsSignIn, error, reload };
}