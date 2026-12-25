"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export interface AsyncState<T> {
    data: T | null;
    error: unknown; // the backend error {status, code, message, fields}, or null
    loading: boolean;
    reload: () => void;
}

// Loads data when the component opens and again when `deps` change.
//
//   const { data, loading, error, reload } = useAsync(() => getCampaigns(active), [active]);
//   if (loading) return <Spinner />;
//   if (error) return <ErrorMessage error={error} />;
export function useAsync<T>(load: () => Promise<T>, deps: unknown[] = []): AsyncState<T> {
    const [data, setData] = useState<T | null>(null);
    const [error, setError] = useState<unknown>(null);
    const [loading, setLoading] = useState(true);
    const [reloadCount, setReloadCount] = useState(0);
    const loadRef = useRef(load);
    loadRef.current = load;

    useEffect(() => {
        let cancelled = false; // ignore an answer that arrives after the component changed or closed
        setLoading(true);
        setError(null);
        loadRef.current()
            .then((result) => {
                if (!cancelled) {
                    setData(result);
                    setLoading(false);
                }
            })
            .catch((e: unknown) => {
                if (!cancelled) {
                    setError(e);
                    setLoading(false);
                }
            });
        return () => {
            cancelled = true;
        };
    }, [...deps, reloadCount]);

    const reload = useCallback(() => setReloadCount((n) => n + 1), []);
    return { data, error, loading, reload };
}