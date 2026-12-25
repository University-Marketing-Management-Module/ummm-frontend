"use client";

import { useAsync } from "@/shared/hooks/useAsync";
import { getSources } from "../api";
import { DEFAULT_SOURCES } from "../constants";

// Loads enquiry sources from /api/v1/sources and falls back to DEFAULT_SOURCES if unavailable.
export function useEnquirySources() {
  const state = useAsync<string[]>(async () => {
    try {
      const list = await getSources();
      return list.length > 0 ? list : DEFAULT_SOURCES;
    } catch {
      return DEFAULT_SOURCES;
    }
  }, []);

  return {
    sources: state.data ?? DEFAULT_SOURCES,
    loading: state.loading,
  };
}
