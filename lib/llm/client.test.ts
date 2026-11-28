import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { callStructured, isLiveAiAllowed } from "./client";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("live AI guard", () => {
  it.each([undefined, "", "false", "1", "yes", "TRUE", " true "])('keeps live AI disabled when ALLOW_LIVE_AI is %j', (value) => {
    if (value === undefined) delete process.env.ALLOW_LIVE_AI;
    else vi.stubEnv("ALLOW_LIVE_AI", value);
    expect(isLiveAiAllowed()).toBe(false);
  });

  it("requires the explicit true value", () => {
    vi.stubEnv("ALLOW_LIVE_AI", "true");
    expect(isLiveAiAllowed()).toBe(true);
  });

  it("blocks a paid call before the SDK can contact Anthropic", async () => {
    vi.stubEnv("ALLOW_LIVE_AI", "false");
    vi.stubEnv("ANTHROPIC_API_KEY", "test-key-must-not-be-used");

    await expect(
      callStructured({
        schema: z.object({ ok: z.boolean() }),
        system: "test",
        user: "test",
      }),
    ).rejects.toMatchObject({ kind: "disabled", userMessage: expect.stringMatching(/Fresh AI results aren't available/) });
  });
});
