import { describe, expect, it } from "vitest";
import { trend } from "../safety/test-helpers";
import type { TrendsResponse } from "./types";
import { sortTrends, type TrendSort } from "./sort-trends";

const asOf = "2026-11-29T12:00:00Z";
const entries: TrendsResponse["kept"] = [
  {
    item: trend({ id: "views", views: 100_000, publishedAt: "2026-11-29T04:00:00Z", likes: 100 }),
    fit: { trendId: "views", score: 60, reason: "Good fit" },
    safetyReason: "Passed",
  },
  {
    item: trend({ id: "velocity", views: 50_000, publishedAt: "2026-11-29T10:30:00Z", likes: 5_000 }),
    fit: { trendId: "velocity", score: 90, reason: "Great fit" },
    safetyReason: "Passed",
  },
  {
    item: trend({ id: "hidden-engagement", views: 500_000, publishedAt: "2026-11-29T02:00:00Z" }),
    fit: undefined,
    safetyReason: "Passed",
  },
];

describe("sortTrends", () => {
  it.each([
    ["fit", ["velocity", "views", "hidden-engagement"]],
    ["views", ["hidden-engagement", "views", "velocity"]],
    ["velocity", ["hidden-engagement", "velocity", "views"]],
    ["engagement", ["velocity", "views", "hidden-engagement"]],
  ] as [TrendSort, string[]][]) ("sorts by %s descending", (sort, ids) => {
    expect(sortTrends(entries, sort, asOf).map(({ item }) => item.id)).toEqual(ids);
  });

  it("does not mutate the input array", () => {
    const original = [...entries];
    sortTrends(entries, "views", asOf);
    expect(entries).toEqual(original);
  });
});
