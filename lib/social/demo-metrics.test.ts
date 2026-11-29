import { describe, expect, it } from "vitest";
import { fetchSyntheticMetrics, SyntheticFetchResultSchema } from "./demo-metrics";

describe("synthetic metrics schema", () => {
  it("accepts a fresh synthetic fetch", () => {
    expect(SyntheticFetchResultSchema.safeParse(fetchSyntheticMetrics()).success).toBe(true);
  });

  it("rejects a stored result whose fetchedAt is not a date-time, so the page can't crash formatting it", () => {
    const stored = { ...fetchSyntheticMetrics(), fetchedAt: "x" };
    expect(SyntheticFetchResultSchema.safeParse(stored).success).toBe(false);
  });
});
