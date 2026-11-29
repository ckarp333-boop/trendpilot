"use client";

import { useEffect, type ReactNode } from "react";
import { FONT_STACKS, useAppearance } from "@/lib/client/appearance-store";
import { contrastingText } from "@/lib/client/color-utils";

const WHITE = "#ffffff";

const THEME_PROPERTIES = [
  "--background",
  "--foreground",
  "--card",
  "--card-foreground",
  "--card-muted-foreground",
  "--popover",
  "--popover-foreground",
  "--secondary",
  "--secondary-foreground",
  "--muted",
  "--muted-foreground",
  "--accent",
  "--accent-foreground",
  "--border",
  "--input",
  "--field-background",
  "--primary",
  "--primary-foreground",
  "--ring",
  "--brand-soft",
  "--font-sans",
  "--font-heading",
] as const;

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const { appearance } = useAppearance();

  useEffect(() => {
    const root = document.documentElement;
    for (const property of THEME_PROPERTIES) root.style.removeProperty(property);

    const background = appearance.backgroundColor;
    let panelBackground: string | undefined = appearance.panelColor ?? undefined;
    let panelForeground: string | undefined;
    if (background) {
      const foreground = contrastingText(background);
      panelForeground = foreground;
      const darkForeground = foreground === WHITE;
      const defaultPanel = darkForeground
        ? `color-mix(in oklch, ${background} 88%, white)`
        : `color-mix(in oklch, ${background} 94%, white)`;
      panelBackground ??= defaultPanel;
      const secondary = `color-mix(in oklch, ${background} 92%, ${foreground})`;
      const muted = `color-mix(in oklch, ${background} 95%, ${foreground})`;
      root.style.setProperty("--background", background);
      root.style.setProperty("--foreground", foreground);
      root.style.setProperty("--card", defaultPanel);
      root.style.setProperty("--card-foreground", foreground);
      root.style.setProperty("--popover", defaultPanel);
      root.style.setProperty("--popover-foreground", foreground);
      root.style.setProperty("--secondary", secondary);
      root.style.setProperty("--secondary-foreground", foreground);
      root.style.setProperty("--muted", muted);
      root.style.setProperty("--muted-foreground", `color-mix(in oklch, ${foreground} 88%, ${background})`);
      root.style.setProperty("--accent", secondary);
      root.style.setProperty("--accent-foreground", foreground);
      root.style.setProperty("--border", `color-mix(in oklch, ${background} 84%, ${foreground})`);
      root.style.setProperty("--input", `color-mix(in oklch, ${background} 78%, ${foreground})`);
    }

    if (appearance.panelColor) {
      panelForeground = appearance.fontColor ?? contrastingText(appearance.panelColor);
      root.style.setProperty("--card", appearance.panelColor);
      root.style.setProperty("--card-foreground", panelForeground);
      root.style.setProperty("--popover", appearance.panelColor);
      root.style.setProperty("--popover-foreground", panelForeground);
    }

    if (appearance.fieldColor) root.style.setProperty("--field-background", appearance.fieldColor);

    if (appearance.fontColor) {
      panelForeground = appearance.fontColor;
      root.style.setProperty("--foreground", appearance.fontColor);
      root.style.setProperty("--card-foreground", appearance.fontColor);
      root.style.setProperty("--popover-foreground", appearance.fontColor);
      root.style.setProperty("--secondary-foreground", appearance.fontColor);
      root.style.setProperty("--muted-foreground", appearance.fontColor);
      root.style.setProperty("--accent-foreground", appearance.fontColor);
    }

    if (panelBackground || appearance.fontColor) {
      root.style.setProperty(
        "--card-muted-foreground",
        `color-mix(in oklch, ${panelForeground ?? "var(--foreground)"} 80%, ${panelBackground ?? "var(--card)"})`,
      );
    }

    if (appearance.brandColor) {
      root.style.setProperty("--primary", appearance.brandColor);
      root.style.setProperty("--ring", appearance.brandColor);
      root.style.setProperty("--primary-foreground", contrastingText(appearance.brandColor));
      root.style.setProperty(
        "--brand-soft",
        `color-mix(in oklch, ${appearance.brandColor} 13%, var(--background))`,
      );
    }

    root.style.setProperty("--font-sans", FONT_STACKS[appearance.fontFamily]);
    root.style.setProperty("--font-heading", FONT_STACKS[appearance.fontFamily]);
  }, [appearance]);

  return children;
}
