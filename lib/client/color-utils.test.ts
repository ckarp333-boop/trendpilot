import { describe, expect, it } from "vitest";
import { contrastingText } from "./color-utils";

describe("contrasting text color", () => {
  it("selects light text for a dark color", () => {
    expect(contrastingText("#000000")).toBe("#ffffff");
  });

  it("selects dark text for a light color", () => {
    expect(contrastingText("#ffffff")).toBe("#231a14");
  });
});
