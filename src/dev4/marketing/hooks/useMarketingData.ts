"use client";
import { useCallback, useState } from "react";
import { useAsync } from "@/shared/hooks/useAsync";
import { getCampaigns, getEvents, getMarketingDashboard, getMetrics, getParticipants } from "../api";
import type { MetricKind } from "../types";

// Loading hooks: each returns { data, loading, error, reload }.
export const useCampaigns = () => useAsync(() => getCampaigns(), []);
export const useEvents = () => useAsync(() => getEvents(), []);
export const useDashboard = () => useAsync(() => getMarketingDashboard(), []);
export const useMetrics = (kind: MetricKind, id: number) => useAsync(() => getMetrics(kind, id), [kind, id]);
export const useParticipants = (eventId: number) => useAsync(() => getParticipants(eventId), [eventId]);

// Runs a save or another action and keeps its busy and error state.
//   const { busy, error, setError, run } = useAction();
//   const ok = await run(() => createCampaign(request));   // true when it worked
export function useAction() {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<unknown>(null);

    const run = useCallback(async (action: () => Promise<unknown>): Promise<boolean> => {
        setBusy(true);
        setError(null);
        try {
            await action();
            return true;
        } catch (e) {
            setError(e);
            return false;
        } finally {
            setBusy(false);
        }
    }, []);

    return { busy, error, setError, run };
}