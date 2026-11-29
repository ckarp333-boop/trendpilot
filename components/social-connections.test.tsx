import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SocialConnections } from "./social-connections";

describe("SocialConnections", () => {
  it("shows YouTube and X together with the additional platform cards", () => {
    render(<SocialConnections />);

    for (const platform of ["YouTube", "X", "Facebook", "Instagram", "TikTok"]) {
      expect(screen.getByRole("heading", { name: platform })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: `Connect ${platform}` })).toBeDisabled();
    }
  });
});
