"use client";

import { useAsync } from "@/shared/hooks/useAsync";
import { getSources } from "../api";
import { DEFAULT_SOURCE_OPTIONS } from "../constants";
import type { SourceOption, SourcesResponse } from "../types";

// Loads response.sources ({code, name}[]) and optional matched campaign from /api/v1/sources.
export function useEnquirySources(cmp?: string) {
  const state = useAsync<SourcesResponse>(async () => {
    try {
      const res = await getSources(cmp);
      const valid = Array.isArray(res?.sources)
        ? res.sources.filter((s): s is SourceOption => Boolean(s?.code && s?.name))
        : [];
      return {
        ...res,
        sources: valid.length > 0 ? valid : DEFAULT_SOURCE_OPTIONS,
      };
    } catch {
      return { sources: DEFAULT_SOURCE_OPTIONS, campaign: null };
    }
  }, [cmp ?? ""]);

  return {
    sources: state.data?.sources ?? DEFAULT_SOURCE_OPTIONS,
    matchedCampaign: state.data?.campaign ?? null,
    loading: state.loading,
  };
}
