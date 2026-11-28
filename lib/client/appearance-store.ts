"use client";

import { z } from "zod";
import { createLocalStore, useLocalStore } from "./local-store";

export const FONT_FAMILIES = ["geist", "system", "serif", "mono"] as const;
export type FontFamily = (typeof FONT_FAMILIES)[number];

export const FONT_LABELS: Record<FontFamily, string> = {
  geist: "Geist (default)",
  system: "System sans-serif",
  serif: "Georgia (serif)",
  mono: "System monospace",
};

export const FONT_STACKS: Record<FontFamily, string> = {
  geist: "var(--font-geist-sans), ui-sans-serif, sans-serif",
  system: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
};

export const DEFAULT_BRAND_COLOR = "#875231";
export const DEFAULT_BACKGROUND_COLOR = "#fbf8f3";
export const MAX_LOGO_BYTES = 1_000_000;
export const MAX_LOGO_DATA_URL_LENGTH = 1_400_100;

export const AppearanceSchema = z.object({
  brandColor: z.string().regex(/^#[\da-f]{6}$/i).nullable().default(null),
  backgroundColor: z.string().regex(/^#[\da-f]{6}$/i).nullable().default(null),
  panelColor: z.string().regex(/^#[\da-f]{6}$/i).nullable().default(null),
  fieldColor: z.string().regex(/^#[\da-f]{6}$/i).nullable().default(null),
  fontColor: z.string().regex(/^#[\da-f]{6}$/i).nullable().default(null),
  fontFamily: z.enum(FONT_FAMILIES).default("geist"),
  logoDataUrl: z
    .string()
    .max(MAX_LOGO_DATA_URL_LENGTH)
    .regex(/^data:image\/(?:png|jpeg|webp);base64,/i)
    .nullable(),
});

export type Appearance = z.infer<typeof AppearanceSchema>;

export const DEFAULT_APPEARANCE: Appearance = {
  brandColor: null,
  backgroundColor: null,
  panelColor: null,
  fieldColor: null,
  fontColor: null,
  fontFamily: "geist",
  logoDataUrl: null,
};

export const appearanceStore = createLocalStore(
  "trendpilot.appearance.v1",
  AppearanceSchema,
  DEFAULT_APPEARANCE,
);

export function useAppearance() {
  const appearance = useLocalStore(appearanceStore);
  return {
    appearance,
    update: (updates: Partial<Appearance>) => appearanceStore.write({ ...appearance, ...updates }),
    reset: () => appearanceStore.write(DEFAULT_APPEARANCE),
  };
}
