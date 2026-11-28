import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { AppearanceSettings } from "./appearance-settings";

describe("AppearanceSettings", () => {
  beforeEach(() => localStorage.clear());

  it("keeps color edits as a draft until Save Changes is clicked", () => {
    render(<AppearanceSettings />);

    const saveButton = screen.getByRole("button", { name: "Save Changes" });
    expect(saveButton).toBeDisabled();

    fireEvent.change(screen.getByLabelText("Background color"), {
      target: { value: "#dce8f5" },
    });

    expect(saveButton).toBeEnabled();
    expect(localStorage.getItem("trendpilot.appearance.v1")).toBeNull();

    fireEvent.click(saveButton);

    expect(JSON.parse(localStorage.getItem("trendpilot.appearance.v1") ?? "{}").backgroundColor).toBe("#dce8f5");
    expect(screen.getByRole("status")).toHaveTextContent("Changes saved in this browser");
  });
});
