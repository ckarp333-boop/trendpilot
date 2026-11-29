import { z } from "zod";
import type { SocialPlatformId } from "./platforms";

export interface SyntheticChannelMetrics {
  platform: SocialPlatformId;
  posts: number;
  attention: number;
  interactions: number;
  clicks: number;
}

export interface SyntheticFetchResult {
  source: "synthetic";
  fetchedAt: string;
  channels: SyntheticChannelMetrics[];
}

export const SyntheticFetchResultSchema = z.object({
  source: z.literal("synthetic"),
  fetchedAt: z.iso.datetime(),
  channels: z.array(z.object({
    platform: z.enum(["youtube", "x", "facebook", "instagram", "tiktok"]),
    posts: z.number().int().nonnegative(),
    attention: z.number().int().nonnegative(),
    interactions: z.number().int().nonnegative(),
    clicks: z.number().int().nonnegative(),
  })),
});

/** Clearly synthetic sample values for demonstrating the multi-channel report. */
const SAMPLE_CHANNELS: readonly SyntheticChannelMetrics[] = [
  { platform: "youtube", posts: 6, attention: 35_640, interactions: 2_310, clicks: 148 },
  { platform: "x", posts: 12, attention: 18_950, interactions: 1_426, clicks: 203 },
  { platform: "facebook", posts: 8, attention: 12_480, interactions: 693, clicks: 84 },
  { platform: "instagram", posts: 11, attention: 23_910, interactions: 2_104, clicks: 173 },
  { platform: "tiktok", posts: 9, attention: 41_280, interactions: 3_612, clicks: 216 },
];

export function fetchSyntheticMetrics(now = new Date()): SyntheticFetchResult {
  return {
    source: "synthetic",
    fetchedAt: now.toISOString(),
    channels: SAMPLE_CHANNELS.map((channel) => ({ ...channel })),
  };
}
