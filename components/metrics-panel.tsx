"use client";

import Link from "next/link";
import {
  ChartNoAxesColumn,
  Eye,
  Heart,
  type LucideIcon,
  MousePointerClick,
  Send,
  Timer,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Input } from "@/components/ui/input";
import { useCalendar, type CalendarEntry } from "@/lib/client/calendar-store";
import { formatDay, fromISODate } from "@/lib/client/dates";
import { useHydrated } from "@/lib/client/local-store";
import {
  computeTotals,
  formatHours,
  METRICS,
  MAX_COUNT,
  isValidCountInput,
  parseCount,
  speedHours,
  type EnteredField,
  type MetricKey,
} from "@/lib/client/metrics";
import { useMetrics } from "@/lib/client/metrics-store";

const nf = new Intl.NumberFormat("en-CA");

/** Which owner-entered field each metric uses (speed is automatic). */
const FIELD: Record<Exclude<MetricKey, "speed">, { field: EnteredField; unit: string }> = {
  timeSaved: { field: "timeSavedMinutes", unit: "minutes" },
  attention: { field: "impressions", unit: "views" },
  engagement: { field: "engagements", unit: "interactions" },
  clicks: { field: "clicks", unit: "clicks" },
};

export function MetricsPanel() {
  const hydrated = useHydrated();
  return (
    <section className="space-y-8">
      <PageHeader
        eyebrow="Results"
        icon={ChartNoAxesColumn}
        title="Value metrics"
        description="Track whether trend-based posts are worth it. Speed to market is measured automatically; enter the rest from each platform's own insights."
      />
      {hydrated ? <Metrics /> : <p className="text-muted-foreground">Loading metrics…</p>}
    </section>
  );
}

function Metrics() {
  const { entries } = useCalendar();
  const { state, isEnabled, toggle, setValue } = useMetrics();
  const totals = computeTotals(entries, state.values);
  const sorted = [...entries].sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
  const enteredMetrics = METRICS.filter((m) => m.key !== "speed" && isEnabled(m.key)) as {
    key: Exclude<MetricKey, "speed">;
    label: string;
  }[];

  return (
    <>
      <fieldset className="rounded-2xl border bg-card px-5 py-4 shadow-xs">
        <legend className="px-1 text-sm font-medium">Metrics to track</legend>
        <div className="flex flex-wrap gap-2">
          {METRICS.map((m) => (
            <label
              key={m.key}
              title={m.help}
              className="flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors has-[:checked]:border-primary/40 has-[:checked]:bg-brand-soft has-[:checked]:text-primary"
            >
              <input
                type="checkbox"
                className="size-3.5 accent-primary"
                checked={isEnabled(m.key)}
                onChange={() => toggle(m.key)}
              />
              {m.label}
            </label>
          ))}
        </div>
      </fieldset>

      {entries.length === 0 ? (
        <div className="grid place-items-center gap-2 rounded-2xl border border-dashed bg-card/60 px-6 py-10 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-brand-soft text-primary">
            <ChartNoAxesColumn aria-hidden className="size-6" />
          </span>
          <p className="max-w-md text-sm text-muted-foreground">
            No posts to measure yet. Approve some post ideas from the{" "}
            <Link href="/" className="underline underline-offset-2">
              dashboard
            </Link>{" "}
            and mark them posted on the calendar.
          </p>
        </div>
      ) : (
        <>
          <ValueStatement totals={totals} showSpeed={isEnabled("speed")} showTime={isEnabled("timeSaved")} />

          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Totals">
            <Stat icon={Send} label="Posts" value={`${totals.posted} posted`} sub={`of ${totals.planned} planned`} />
            {isEnabled("speed") && (
              <Stat
                icon={Zap}
                label="Avg speed to market"
                value={totals.avgSpeedHours === null ? "—" : formatHours(totals.avgSpeedHours)}
                sub="trend captured → posted"
              />
            )}
            {isEnabled("timeSaved") && (
              <Stat icon={Timer} label="Time saved" value={formatHours(totals.timeSavedMinutes / 60)} sub="owner estimate" />
            )}
            {isEnabled("attention") && (
              <Stat icon={Eye} label="Attention" value={nf.format(totals.impressions)} sub="views" />
            )}
            {isEnabled("engagement") && (
              <Stat
                icon={Heart}
                label="Engagement"
                value={nf.format(totals.engagements)}
                sub={
                  totals.engagementRate === null
                    ? "interactions"
                    : `${(totals.engagementRate * 100).toFixed(1)}% of views`
                }
              />
            )}
            {isEnabled("clicks") && (
              <Stat icon={MousePointerClick} label="Clicks" value={nf.format(totals.clicks)} sub="link / profile" />
            )}
          </ul>

          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[640px] text-sm">
              <caption className="sr-only">Metrics per post</caption>
              <thead className="bg-muted/50 text-left">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Post
                  </th>
                  {isEnabled("speed") && (
                    <th scope="col" className="px-3 py-2 font-medium">
                      Speed to market
                    </th>
                  )}
                  {enteredMetrics.map((m) => (
                    <th key={m.key} scope="col" className="px-3 py-2 font-medium">
                      {m.label}
                      <span className="block text-xs font-normal text-muted-foreground">{FIELD[m.key].unit}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {sorted.map((e) => (
                  <PostRow
                    key={e.id}
                    entry={e}
                    showSpeed={isEnabled("speed")}
                    metrics={enteredMetrics}
                    values={state.values[e.id] ?? {}}
                    onChange={(field, v) => setValue(e.id, field, v)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <p className="text-xs text-muted-foreground">
        Values are entered by the owner and stored in this browser only. TrendPilot doesn&apos;t connect to social
        media analytics (out of scope for this proof of concept).
      </p>
    </>
  );
}

function Stat({ icon: Icon, label, value, sub }: { icon: LucideIcon; label: string; value: string; sub: string }) {
  return (
    <li className="flex items-start gap-3 rounded-2xl border bg-card p-4 shadow-xs">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-primary">
        <Icon aria-hidden className="size-5" />
      </span>
      <span>
        <span className="block text-sm text-muted-foreground">{label}</span>
        <span className="block text-2xl font-semibold tabular-nums">{value}</span>
        <span className="block text-xs text-muted-foreground">{sub}</span>
      </span>
    </li>
  );
}

function ValueStatement({
  totals,
  showSpeed,
  showTime,
}: {
  totals: ReturnType<typeof computeTotals>;
  showSpeed: boolean;
  showTime: boolean;
}) {
  if (totals.posted === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Mark posts as posted on the calendar to measure speed to market.
      </p>
    );
  }
  const parts = [`TrendPilot helped you publish ${totals.posted} trend-based ${totals.posted === 1 ? "post" : "posts"}`];
  if (showSpeed && totals.avgSpeedHours !== null) {
    parts.push(`on average ${formatHours(totals.avgSpeedHours)} after the trend was captured`);
  }
  let sentence = parts.join(", ");
  if (showTime && totals.timeSavedMinutes > 0) {
    sentence += `, saving about ${formatHours(totals.timeSavedMinutes / 60)} of writing time`;
  }
  return <p className="rounded-lg bg-muted/50 px-4 py-3 text-sm">{sentence}.</p>;
}

function PostRow({
  entry,
  showSpeed,
  metrics,
  values,
  onChange,
}: {
  entry: CalendarEntry;
  showSpeed: boolean;
  metrics: { key: Exclude<MetricKey, "speed">; label: string }[];
  values: Partial<Record<EnteredField, number>>;
  onChange: (field: EnteredField, value: number | undefined) => void;
}) {
  const hours = speedHours(entry);
  const [drafts, setDrafts] = useState<Partial<Record<EnteredField, string>>>({});
  const [invalidFields, setInvalidFields] = useState<Set<EnteredField>>(() => new Set());
  return (
    <tr>
      <th scope="row" className="max-w-xs px-3 py-2 text-left font-normal">
        <span className="block font-medium">{entry.concept.hook}</span>
        <span className="text-xs text-muted-foreground">
          {formatDay(fromISODate(entry.scheduledDate))} · {entry.concept.platform} ·{" "}
          {entry.postedAt ? "Posted" : "Not posted yet"}
        </span>
      </th>
      {showSpeed && (
        <td className="px-3 py-2">{hours === null ? <span className="text-muted-foreground">—</span> : formatHours(hours)}</td>
      )}
      {metrics.map((m) => {
        const { field } = FIELD[m.key];
        const value = drafts[field] ?? (values[field] === undefined ? "" : String(values[field]));
        const invalid = invalidFields.has(field);
        return (
          <td key={m.key} className="px-3 py-2">
            <div className="space-y-1">
              <Input
                type="text"
                inputMode="numeric"
                className="w-28"
                aria-label={`${m.label} for "${entry.concept.hook}"`}
                aria-invalid={invalid}
                aria-describedby={invalid ? `${entry.id}-${field}-error` : undefined}
                value={value}
                onChange={(e) => {
                  const raw = e.target.value;
                  const valid = isValidCountInput(raw);
                  setDrafts((current) => ({ ...current, [field]: raw }));
                  setInvalidFields((current) => {
                    const next = new Set(current);
                    if (valid) next.delete(field);
                    else next.add(field);
                    return next;
                  });
                  if (valid) onChange(field, parseCount(raw));
                }}
                onBlur={() => {
                  if (isValidCountInput(value)) {
                    setDrafts((current) => {
                      const next = { ...current };
                      delete next[field];
                      return next;
                    });
                  }
                }}
              />
              {invalid && (
                <p id={`${entry.id}-${field}-error`} className="w-32 text-xs text-destructive">
                  Enter a whole number from 0 to {nf.format(MAX_COUNT)}.
                </p>
              )}
            </div>
          </td>
        );
      })}
    </tr>
  );
}
