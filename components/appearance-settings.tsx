"use client";

import Image from "next/image";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Palette, RotateCcw, Save, Upload, X } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  AppearanceSchema,
  DEFAULT_APPEARANCE,
  DEFAULT_BACKGROUND_COLOR,
  DEFAULT_BRAND_COLOR,
  FONT_LABELS,
  FONT_STACKS,
  MAX_LOGO_BYTES,
  appearanceStore,
  useAppearance,
  type Appearance,
  type FontFamily,
} from "@/lib/client/appearance-store";
import { contrastingText } from "@/lib/client/color-utils";
import { useHydrated } from "@/lib/client/local-store";

const ACCEPTED_LOGO_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

export function AppearanceSettings() {
  const hydrated = useHydrated();
  return <AppearanceEditor key={hydrated ? "ready" : "ssr"} />;
}

function AppearanceEditor() {
  const { appearance } = useAppearance();
  const [draft, setDraft] = useState<Appearance>(() => appearance);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const hasChanges = JSON.stringify(draft) !== JSON.stringify(appearance);

  function edit<K extends keyof Appearance>(key: K, value: Appearance[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setStatus("");
    setError("");
  }

  function onSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = AppearanceSchema.safeParse(draft);
    if (!parsed.success) {
      setError("One of the appearance settings is invalid. Check the selected colors and try again.");
      setStatus("");
      return;
    }

    const stored = appearanceStore.write(parsed.data);
    setError("");
    setStatus(
      stored
        ? "Changes saved in this browser and applied across TrendPilot."
        : "Changes applied for this tab, but browser storage is full or blocked.",
    );
  }

  function onLogoSelected(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (!ACCEPTED_LOGO_TYPES.has(file.type)) {
      setError("Choose a PNG, JPEG, or WebP image.");
      setStatus("");
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setError("The logo must be 1 MB or smaller.");
      setStatus("");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setError("The image could not be read. Please try another file.");
        setStatus("");
        return;
      }
      edit("logoDataUrl", reader.result);
      setStatus("Logo selected. Save Changes to apply it.");
    };
    reader.onerror = () => {
      setError("The image could not be read. Please try another file.");
      setStatus("");
    };
    reader.readAsDataURL(file);
  }

  function onReset() {
    setDraft(DEFAULT_APPEARANCE);
    setError("");
    setStatus("Defaults selected. Click Save Changes to apply them.");
  }

  function onDiscard() {
    setDraft(appearance);
    setError("");
    setStatus("Unsaved changes discarded.");
  }

  const previewBackground = draft.backgroundColor ?? DEFAULT_BACKGROUND_COLOR;
  const previewPanel = draft.panelColor ?? "#ffffff";
  const previewButton = draft.brandColor ?? DEFAULT_BRAND_COLOR;

  return (
    <section className="space-y-8">
      <PageHeader
        eyebrow="Personalize TrendPilot"
        icon={Palette}
        title="Customize appearance"
        description="Choose colors, typography, and an optional logo. Changes stay in this browser and apply after you save."
      />

      <form onSubmit={onSave} className="space-y-5">
        <section className="grid gap-5 rounded-2xl border bg-card p-5 shadow-xs sm:p-6 lg:grid-cols-[14rem_1fr]">
          <div className="space-y-1.5">
            <span className="grid size-9 place-items-center rounded-xl bg-brand-soft text-primary">
              <Palette aria-hidden className="size-4.5" />
            </span>
            <h2 className="font-semibold">Colors</h2>
            <p className="text-sm text-muted-foreground">Set the page, panels, text fields, and primary buttons in one place.</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <ColorField
              id="appearance-background"
              label="Background color"
              value={draft.backgroundColor ?? DEFAULT_BACKGROUND_COLOR}
              valueLabel={draft.backgroundColor ?? "System default"}
              description="Main page background. Text and panels adjust for readability."
              onChange={(value) => edit("backgroundColor", value)}
            />
            <ColorField
              id="appearance-panel"
              label="Box / panel color"
              value={draft.panelColor ?? "#ffffff"}
              valueLabel={draft.panelColor ?? "System default"}
              description="Cards and content boxes across the app."
              onChange={(value) => edit("panelColor", value)}
            />
            <ColorField
              id="appearance-field"
              label="Text field color"
              value={draft.fieldColor ?? "#ffffff"}
              valueLabel={draft.fieldColor ?? "System default"}
              description="Input boxes and text areas where you type."
              onChange={(value) => edit("fieldColor", value)}
            />
            <ColorField
              id="appearance-button"
              label="Button / brand color"
              value={draft.brandColor ?? DEFAULT_BRAND_COLOR}
              valueLabel={draft.brandColor ?? "TrendPilot default"}
              description="Primary buttons, highlights, focus rings, and brand accents."
              onChange={(value) => edit("brandColor", value)}
            />
          </div>
        </section>

        <section className="grid gap-5 rounded-2xl border bg-card p-5 shadow-xs sm:p-6 lg:grid-cols-[14rem_1fr]">
          <div className="space-y-1.5">
            <span className="grid size-9 place-items-center rounded-xl bg-brand-soft text-primary">
              <Palette aria-hidden className="size-4.5" />
            </span>
            <h2 className="font-semibold">Typography</h2>
            <p className="text-sm text-muted-foreground">Choose how text looks throughout TrendPilot.</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="appearance-font">Font style</Label>
              <select
                id="appearance-font"
                value={draft.fontFamily}
                onChange={(event) => edit("fontFamily", event.currentTarget.value as FontFamily)}
                className="h-10 w-full rounded-lg border border-input bg-field px-3 text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {Object.entries(FONT_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground">Uses bundled or system fonts; no external font is downloaded.</p>
            </div>
            <ColorField
              id="appearance-font-color"
              label="Font color"
              value={draft.fontColor ?? "#231a14"}
              valueLabel={draft.fontColor ?? "Automatic"}
              description="Main text color. Status colors keep their existing meanings."
              onChange={(value) => edit("fontColor", value)}
            />
          </div>
        </section>

        <section className="grid gap-5 rounded-2xl border bg-card p-5 shadow-xs sm:p-6 lg:grid-cols-[14rem_1fr]">
          <div className="space-y-1.5">
            <span className="grid size-9 place-items-center rounded-xl bg-brand-soft text-primary">
              <Upload aria-hidden className="size-4.5" />
            </span>
            <h2 className="font-semibold">Your logo</h2>
            <p className="text-sm text-muted-foreground">Add a small logo to the navigation bar.</p>
          </div>

          <div className="space-y-4">
            {draft.logoDataUrl ? (
              <div className="flex min-h-16 items-center gap-4 rounded-xl border bg-background p-3">
                <Image
                  src={draft.logoDataUrl}
                  alt="Uploaded logo preview"
                  width={160}
                  height={64}
                  unoptimized
                  className="h-12 w-auto max-w-40 object-contain"
                />
                <span className="text-sm text-muted-foreground">Preview</span>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No custom logo selected. TrendPilot’s icon is shown in the navigation.</p>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <Label
                htmlFor="appearance-logo"
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium hover:bg-muted"
              >
                <Upload aria-hidden className="size-4" />
                Choose logo
              </Label>
              <input
                id="appearance-logo"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={onLogoSelected}
                className="sr-only"
              />
              {draft.logoDataUrl && (
                <Button type="button" variant="outline" onClick={() => edit("logoDataUrl", null)}>
                  <X aria-hidden className="size-4" />
                  Remove logo
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">PNG, JPEG, or WebP; maximum 1 MB. The file stays in this browser.</p>
          </div>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
          <h2 className="mb-4 font-semibold">Preview</h2>
          <div
            className="rounded-xl border p-4"
            style={{
              backgroundColor: previewBackground,
              color: draft.fontColor ?? undefined,
              fontFamily: FONT_STACKS[draft.fontFamily],
            }}
          >
            <div
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4"
              style={{ backgroundColor: previewPanel, color: draft.fontColor ?? undefined }}
            >
              <div className="space-y-3">
                <div className="text-lg font-semibold">Your brand style in TrendPilot</div>
                <input
                  aria-label="Sample text field"
                  readOnly
                  value="Sample text field"
                  className="h-9 rounded-lg border px-3 text-sm"
                  style={{
                    backgroundColor: draft.fieldColor ?? undefined,
                    color: draft.fontColor ?? undefined,
                  }}
                />
              </div>
              <span
                className="rounded-lg px-4 py-2 text-sm font-medium"
                style={{ backgroundColor: previewButton, color: contrastingText(previewButton) }}
              >
                Primary button
              </span>
            </div>
          </div>
        </section>

        <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-2xl border bg-card/95 p-4 shadow-lg backdrop-blur">
          <Button type="submit" size="lg" disabled={!hasChanges}>
            <Save aria-hidden className="size-4" />
            Save Changes
          </Button>
          <Button type="button" size="lg" variant="outline" disabled={!hasChanges} onClick={onDiscard}>
            Discard changes
          </Button>
          <Button type="button" size="lg" variant="ghost" onClick={onReset}>
            <RotateCcw aria-hidden className="size-4" />
            Reset to defaults
          </Button>
          {status && <p role="status" className="text-sm text-success">{status}</p>}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          {!status && !error && <p className="text-xs text-muted-foreground sm:ml-auto">Your changes apply after you save.</p>}
        </div>
      </form>
    </section>
  );
}

function ColorField({
  id,
  label,
  value,
  valueLabel,
  description,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  valueLabel: string;
  description: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-3">
        <input
          id={id}
          aria-label={label}
          type="color"
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
          className="h-10 w-14 cursor-pointer rounded-lg border border-input bg-background p-1"
        />
        <span className="font-mono text-sm uppercase text-muted-foreground">{valueLabel}</span>
      </div>
      <p className="text-xs text-muted-foreground">{description}</p>
    </div>
  );
}
