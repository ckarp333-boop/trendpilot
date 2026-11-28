import "server-only";
import { callStructured, isLiveAiAllowed } from "../llm/client";
import type { BrandProfile } from "../profile/schema";
import { getSafeTrends, type KeptTrend, type SafeTrends } from "../safety";
import { loadConceptCache, loadFitCache } from "./cache";
import { generateConcepts, type ConceptResult } from "./concepts";
import { fitCacheKey, scoreTrends, type ScoredResult } from "./fit";
import type { FitScore } from "./schemas";

export type { Concept, FitScore } from "./schemas";

function liveCaller() {
  return isLiveAiAllowed() && process.env.ANTHROPIC_API_KEY ? callStructured : undefined;
}

/**
 * Fit scores from live LLM calls, kept for the life of this server instance, keyed by profile +
 * trend set. An edited profile is scored once, not again on every dashboard and trend page.
 */
const liveFitScores = new Map<string, FitScore[]>();
const MAX_LIVE_FIT_ENTRIES = 50;

async function scoreWithMemory(items: KeptTrend["item"][], profile: BrandProfile): Promise<ScoredResult> {
  const key = fitCacheKey(items, profile);
  const remembered = liveFitScores.get(key);
  if (remembered) return { scores: new Map(remembered.map((s) => [s.trendId, s])), source: "cache" };

  const fit = await scoreTrends(items, profile, { cache: loadFitCache(), caller: liveCaller() });
  if (fit.source === "llm") {
    if (liveFitScores.size >= MAX_LIVE_FIT_ENTRIES) liveFitScores.clear();
    liveFitScores.set(key, [...fit.scores.values()]);
  }
  return fit;
}

export interface ScoredTrend extends KeptTrend {
  fit?: FitScore;
}

export interface ScoredTrends extends Omit<SafeTrends, "kept"> {
  kept: ScoredTrend[];
  fitSource: "cache" | "llm" | "none";
  fitError?: string;
}

/** Safe trends for this profile, ranked by fit score (unscored trends last, by views). */
export async function getScoredTrends(profile: BrandProfile): Promise<ScoredTrends> {
  const safe = await getSafeTrends(profile.topicsToAvoid);
  const fit = await scoreWithMemory(
    safe.kept.map((k) => k.item),
    profile,
  );
  const kept = safe.kept
    .map((k) => ({ ...k, fit: fit.scores.get(k.item.id) }))
    .sort((a, b) => (b.fit?.score ?? -1) - (a.fit?.score ?? -1) || b.item.views - a.item.views);
  return { ...safe, kept, fitSource: fit.source, fitError: fit.error };
}

/**
 * Concepts for one trend. Returns null if the trend isn't in this profile's safe list:
 * we never generate posts for a trend that didn't pass the safety filter.
 */
export async function getConceptsForTrend(
  trendId: string,
  profile: BrandProfile,
): Promise<(ConceptResult & { trend: KeptTrend["item"] }) | null> {
  const safe = await getSafeTrends(profile.topicsToAvoid);
  const kept = safe.kept.find((k) => k.item.id === trendId);
  if (!kept) return null;
  const result = await generateConcepts(kept.item, profile, {
    cache: loadConceptCache(),
    caller: liveCaller(),
  });
  return { ...result, trend: kept.item };
}
