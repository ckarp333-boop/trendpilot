import type { TrendsResponse } from "./types";
import { computeSignals } from "../youtube/signals";

export type TrendSort = "fit" | "views" | "velocity" | "engagement";
type ScoredTrend = TrendsResponse["kept"][number];

/** Sort safe dashboard trends by a selected YouTube signal, leaving ties in their original order. */
export function sortTrends(items: readonly ScoredTrend[], sort: TrendSort, asOf: string): ScoredTrend[] {
  return items
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => {
      const score = (entry: ScoredTrend): number => {
        switch (sort) {
          case "views":
            return entry.item.views;
          case "velocity":
            return computeSignals(entry.item, asOf).viewsPerHour;
          case "engagement":
            return computeSignals(entry.item, asOf).engagementRate ?? -1;
          case "fit":
            return entry.fit?.score ?? -1;
        }
      };

      const difference = score(b.entry) - score(a.entry);
      return difference || a.index - b.index;
    })
    .map(({ entry }) => entry);
}
