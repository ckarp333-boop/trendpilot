"use client";

import { createLocalStore, useLocalStore } from "./local-store";
import { SyntheticFetchResultSchema, type SyntheticFetchResult, fetchSyntheticMetrics } from "../social/demo-metrics";

export const syntheticMetricsStore = createLocalStore<SyntheticFetchResult | null>(
  "trendpilot.socialMetricsDemo.v1",
  SyntheticFetchResultSchema.nullable(),
  null,
);

export function useSyntheticMetrics() {
  const result = useLocalStore(syntheticMetricsStore);
  return {
    result,
    fetch: () => syntheticMetricsStore.write(fetchSyntheticMetrics()),
    clear: () => syntheticMetricsStore.write(null),
  };
}
