import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteNav } from "@/components/site-nav";
import { AppearanceProvider } from "@/components/appearance-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "TrendPilot", template: "%s · TrendPilot" },
  description:
    "Safe YouTube trends turned into post ideas for a local bakery. Proof of concept for ENTI 633.",
};

const appearanceBootstrap = `
try {
  const saved = JSON.parse(localStorage.getItem("trendpilot.appearance.v1") || "null");
  if (saved && typeof saved === "object") {
    const root = document.documentElement;
    const color = (value) => typeof value === "string" && /^#[\\da-f]{6}$/i.test(value) ? value : null;
    const luminance = (hex) => {
      const channels = hex.slice(1).match(/.{2}/g).map((part) => parseInt(part, 16) / 255);
      const linear = channels.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
      return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    };
    const contrast = (hex) => {
      const light = 1.05 / (luminance(hex) + 0.05);
      const dark = (luminance(hex) + 0.05) / (luminance("#231a14") + 0.05);
      return light > dark ? "#ffffff" : "#231a14";
    };
    const set = (key, value) => root.style.setProperty(key, value);
    const background = color(saved.backgroundColor);
    const panel = color(saved.panelColor);
    const font = color(saved.fontColor);
    let panelBackground = panel;
    let panelForeground;
    if (background) {
      const foreground = contrast(background);
      panelForeground = foreground;
      const dark = foreground === "#ffffff";
      panelBackground ||= dark
        ? "color-mix(in oklch, " + background + " 88%, white)"
        : "color-mix(in oklch, " + background + " 94%, white)";
      const secondary = "color-mix(in oklch, " + background + " 92%, " + foreground + ")";
      set("--background", background);
      set("--foreground", foreground);
      set("--card", panelBackground);
      set("--card-foreground", foreground);
      set("--popover", panelBackground);
      set("--popover-foreground", foreground);
      set("--secondary", secondary);
      set("--secondary-foreground", foreground);
      set("--muted", "color-mix(in oklch, " + background + " 95%, " + foreground + ")");
      set("--muted-foreground", "color-mix(in oklch, " + foreground + " 88%, " + background + ")");
      set("--accent", secondary);
      set("--accent-foreground", foreground);
      set("--border", "color-mix(in oklch, " + background + " 84%, " + foreground + ")");
      set("--input", "color-mix(in oklch, " + background + " 78%, " + foreground + ")");
    }
    if (panel) {
      const foreground = font || contrast(panel);
      panelForeground = foreground;
      set("--card", panel);
      set("--card-foreground", foreground);
      set("--popover", panel);
      set("--popover-foreground", foreground);
    }
    if (color(saved.fieldColor)) set("--field-background", color(saved.fieldColor));
    if (font) {
      panelForeground = font;
      set("--foreground", font);
      set("--card-foreground", font);
      set("--popover-foreground", font);
      set("--secondary-foreground", font);
      set("--muted-foreground", font);
      set("--accent-foreground", font);
    }
    if (panelBackground || font) {
      const foreground = panelForeground || "var(--foreground)";
      set("--card-muted-foreground", "color-mix(in oklch, " + foreground + " 80%, " + (panelBackground || "var(--card)") + ")");
    }
    if (color(saved.brandColor)) {
      const brand = color(saved.brandColor);
      set("--primary", brand);
      set("--ring", brand);
      set("--primary-foreground", contrast(brand));
      set("--brand-soft", "color-mix(in oklch, " + brand + " 13%, var(--background))");
    }
    const fonts = {
      geist: "var(--font-geist-sans), ui-sans-serif, sans-serif",
      system: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      serif: "Georgia, 'Times New Roman', serif",
      mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
    };
    if (fonts[saved.fontFamily]) {
      set("--font-sans", fonts[saved.fontFamily]);
      set("--font-heading", fonts[saved.fontFamily]);
    }
  }
} catch {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <Script
          id="appearance-bootstrap"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: appearanceBootstrap }}
        />
        <AppearanceProvider>
          <SiteNav />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>
          <footer className="border-t border-border/70">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:justify-between sm:px-6">
              <p>AI-generated ideas need human approval before posting. Demo business is fictional.</p>
              <p>TrendPilot · ENTI 633 proof of concept · Haskayne School of Business</p>
            </div>
          </footer>
        </AppearanceProvider>
      </body>
    </html>
  );
}
