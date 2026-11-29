import { describe, expect, it } from "vitest";
import { fetchSyntheticMetrics, SyntheticFetchResultSchema } from "./demo-metrics";
import { SOCIAL_PLATFORMS } from "./platforms";

const expectedPlatforms = ["youtube", "x", "facebook", "instagram", "tiktok"];

describe("social platform coverage", () => {
  it("keeps YouTube and X alongside the additional channels", () => {
    expect(SOCIAL_PLATFORMS.map(({ id }) => id)).toEqual(expectedPlatforms);
  });

  it("includes valid synthetic sample metrics for every supported channel", () => {
    const result = fetchSyntheticMetrics(new Date("2026-11-29T12:00:00.000Z"));

    expect(SyntheticFetchResultSchema.safeParse(result).success).toBe(true);
    expect(result.channels.map(({ platform }) => platform)).toEqual(expectedPlatforms);
    expect(result.channels.every(({ posts, attention, interactions, clicks }) =>
      [posts, attention, interactions, clicks].every(Number.isInteger),
    )).toBe(true);
  });
});
