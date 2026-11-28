import { beforeEach, describe, expect, it, vi } from "vitest";

const getScoredTrends = vi.fn();
vi.mock("@/lib/generate", () => ({ getScoredTrends: (...args: unknown[]) => getScoredTrends(...args) }));

const { POST } = await import("./route");

function post(body: string) {
  return POST(new Request("http://localhost/api/trends", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  }));
}

beforeEach(() => {
  getScoredTrends.mockReset();
});

describe("POST /api/trends", () => {
  it("rejects malformed JSON instead of silently loading the demo profile", async () => {
    const response = await post("{");
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "Request body must be valid JSON." });
    expect(getScoredTrends).not.toHaveBeenCalled();
  });

  it("rejects a profile with the wrong shape", async () => {
    const response = await post(JSON.stringify({ profile: { businessName: "x" } }));
    expect(response.status).toBe(400);
    expect(getScoredTrends).not.toHaveBeenCalled();
  });
});
