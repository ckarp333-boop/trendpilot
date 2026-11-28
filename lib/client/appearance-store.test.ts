import { beforeEach, describe, expect, it } from "vitest";
import {
  AppearanceSchema,
  DEFAULT_APPEARANCE,
  appearanceStore,
} from "./appearance-store";

describe("appearance preferences", () => {
  beforeEach(() => localStorage.clear());

  it("accepts the default preferences and saves custom choices", () => {
    expect(AppearanceSchema.safeParse(DEFAULT_APPEARANCE).success).toBe(true);
    const custom = {
      brandColor: "#336699",
      backgroundColor: "#f2e7dc",
      panelColor: "#ffffff",
      fieldColor: "#f5f5f5",
      fontColor: "#241a15",
      fontFamily: "serif" as const,
      logoDataUrl: "data:image/png;base64,ZmFrZQ==",
    };

    expect(appearanceStore.write(custom)).toBe(true);
    expect(appearanceStore.read()).toEqual(custom);
  });

  it("rejects unsupported fonts, colors, and non-raster logo data", () => {
    expect(AppearanceSchema.safeParse({ ...DEFAULT_APPEARANCE, fontFamily: "comic" }).success).toBe(false);
    expect(AppearanceSchema.safeParse({ ...DEFAULT_APPEARANCE, brandColor: "red" }).success).toBe(false);
    expect(AppearanceSchema.safeParse({ ...DEFAULT_APPEARANCE, backgroundColor: "#fff" }).success).toBe(false);
    expect(
      AppearanceSchema.safeParse({ ...DEFAULT_APPEARANCE, logoDataUrl: "data:image/svg+xml;base64,PHN2Zz4=" }).success,
    ).toBe(false);
  });

  it("fills new preferences with defaults when reading an older saved appearance", () => {
    const legacy = AppearanceSchema.parse({
      brandColor: "#336699",
      backgroundColor: null,
      fontFamily: "serif",
      logoDataUrl: null,
    });

    expect(legacy.panelColor).toBeNull();
    expect(legacy.fieldColor).toBeNull();
    expect(legacy.fontColor).toBeNull();
  });
});
