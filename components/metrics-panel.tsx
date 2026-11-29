"use client";

import Link from "next/link";
import {
  ArrowRight,
  ChartNoAxesColumn,
  Eye,
  Heart,
  type LucideIcon,
  MousePointerClick,
  RefreshCw,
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
import { useProfile } from "@/lib/client/profile-store";
import { useSyntheticMetrics } from "@/lib/client/social-metrics-store";
import { type SocialPlatformId } from "@/lib/social/platforms";
import { Button } from "@/components/ui/button";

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
  const { profile } = useProfile();
  const { result: syntheticFetch, fetch: fetchDemoMetrics, clear: clearDemoMetrics } = useSyntheticMetrics();
  const [platformFilter, setPlatformFilter] = useState("all");
  const [view, setView] = useState<"overview" | "fetch">("overview");
  const platformNames = [...profile.postingPlatforms, ...entries.map((entry) => entry.concept.platform)];
  const platforms = Array.from(
    platformNames.reduce((unique, value) => {
      const platform = value.trim();
      const key = platform.toLocaleLowerCase();
      if (key && !unique.has(key)) unique.set(key, platform);
      return unique;
    }, new Map<string, string>()).values(),
  ).sort((a, b) => a.localeCompare(b));
  const normalizePlatform = (platform: string) => platform.trim().toLocaleLowerCase();
  const visibleEntries = platformFilter === "all"
    ? entries
    : entries.filter((entry) => normalizePlatform(entry.concept.platform) === normalizePlatform(platformFilter));
  const totals = computeTotals(visibleEntries, state.values);
  const sorted = [...visibleEntries].sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
  const channelSummaries = platforms.map((platform) => {
    const channelEntries = entries.filter((entry) => normalizePlatform(entry.concept.platform) === normalizePlatform(platform));
    return { platform, totals: computeTotals(channelEntries, state.values) };
  });
  const enteredMetrics = METRICS.filter((m) => m.key !== "speed" && isEnabled(m.key)) as {
    key: Exclude<MetricKey, "speed">;
    label: string;
  }[];

  return (
    <>
      <div role="status" className="flex gap-3 rounded-2xl border border-warning/30 bg-warning-soft p-4 text-sm text-warning-foreground">
        <RefreshCw aria-hidden className="mt-0.5 size-5 shrink-0" />
        <p>
          <strong>Manual fetch uses synthetic data.</strong> Until social accounts are connected and verified, Fetch data only shows
          clearly labeled sample numbers. No live platform data is requested, and sample values do not overwrite your manual entries.
        </p>
      </div>

      <div role="group" aria-label="Metrics sections" className="flex gap-2 border-b">
        <button
          type="button"
          aria-pressed={view === "overview"}
          onClick={() => setView("overview")}
          className={`border-b-2 px-4 py-2.5 text-sm font-medium ${view === "overview" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
        >
          Overview
        </button>
        <button
          type="button"
          aria-pressed={view === "fetch"}
          onClick={() => setView("fetch")}
          className={`border-b-2 px-4 py-2.5 text-sm font-medium ${view === "fetch" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
        >
          Fetch data
        </button>
      </div>

      {view === "fetch" ? (
        <SyntheticFetchPanel result={syntheticFetch} onFetch={fetchDemoMetrics} onClear={clearDemoMetrics} />
      ) : <>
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

      <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border bg-card p-4 shadow-xs">
        <div className="space-y-1">
          <label htmlFor="metrics-platform-filter" className="text-sm font-medium">Channel view</label>
          <p className="text-xs text-muted-foreground">Filter planned and posted results by the platform selected for each post.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            id="metrics-platform-filter"
            value={platformFilter}
            onChange={(event) => setPlatformFilter(event.target.value)}
            className="h-9 min-w-44 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="all">All channels</option>
            {platforms.map((platform) => <option key={platform} value={platform}>{platform}</option>)}
          </select>
          <Link href="/connections" className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-primary hover:bg-brand-soft">
            Manage connections <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </div>

      <div role="status" className="rounded-xl border border-dashed px-4 py-3 text-sm text-muted-foreground">
        Social accounts are not connected yet. The figures below come from results entered manually in this browser;
        provider analytics will appear here after account authorization and secure storage are implemented.
      </div>

      <section aria-labelledby="channel-summary-heading" className="space-y-3">
        <div>
          <h2 id="channel-summary-heading" className="text-lg font-semibold">Channel overview</h2>
          <p className="text-sm text-muted-foreground">A side-by-side view of platforms selected in your profile and saved calendar posts.</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Channel summaries">
          {channelSummaries.map(({ platform, totals: channelTotals }) => (
            <li key={platform} className="rounded-2xl border bg-card p-4 shadow-xs">
              <h3 className="font-semibold">{platform}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{channelTotals.posted} posted · {channelTotals.planned} planned</p>
              <dl className="mt-4 grid grid-cols-3 gap-2 text-sm">
                <div><dt className="text-xs text-muted-foreground">Attention</dt><dd className="font-semibold tabular-nums">{nf.format(channelTotals.impressions)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Interactions</dt><dd className="font-semibold tabular-nums">{nf.format(channelTotals.engagements)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Clicks</dt><dd className="font-semibold tabular-nums">{nf.format(channelTotals.clicks)}</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      </section>

      {visibleEntries.length === 0 ? (
        <div className="grid place-items-center gap-2 rounded-2xl border border-dashed bg-card/60 px-6 py-10 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-brand-soft text-primary">
            <ChartNoAxesColumn aria-hidden className="size-6" />
          </span>
          <p className="max-w-md text-sm text-muted-foreground">
            {platformFilter === "all" ? "No posts to measure yet. Approve some post ideas from the " : `No ${platformFilter} posts to measure yet. Approve an idea for that channel from the `}
            <Link href="/" className="underline underline-offset-2">
              dashboard
            </Link>{" "}and mark them posted on the calendar.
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
        Values are entered by the owner and stored in this browser only. Account connections are not active in this proof of concept.
      </p>
      </>}
    </>
  );
}

function SyntheticFetchPanel({ result, onFetch, onClear }: { result: ReturnType<typeof useSyntheticMetrics>["result"]; onFetch: () => void; onClear: () => void }) {
  const totals = result?.channels.reduce(
    (sum, channel) => ({
      posts: sum.posts + channel.posts,
      attention: sum.attention + channel.attention,
      interactions: sum.interactions + channel.interactions,
      clicks: sum.clicks + channel.clicks,
    }),
    { posts: 0, attention: 0, interactions: 0, clicks: 0 },
  );
  const platformNames: Record<SocialPlatformId, string> = {
    youtube: "YouTube",
    x: "X",
    facebook: "Facebook",
    instagram: "Instagram",
    tiktok: "TikTok",
  };

  return (
    <section className="space-y-5 rounded-2xl border bg-card p-5 shadow-xs" aria-labelledby="manual-fetch-heading">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 id="manual-fetch-heading" className="text-lg font-semibold">Manual demo fetch</h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            This simulates one user-requested refresh and aggregates example results across YouTube, X, Facebook, Instagram, and TikTok. The numbers are invented for demonstration and are not fetched from any platform.
          </p>
        </div>
        <div className="flex gap-2">
          {result && <Button type="button" variant="outline" onClick={onClear}>Clear sample</Button>}
          <Button type="button" onClick={onFetch}>
            <RefreshCw aria-hidden className="size-4" /> {result ? "Fetch again" : "Fetch synthetic data"}
          </Button>
        </div>
      </div>

      {!result ? (
        <p className="rounded-xl border border-dashed px-4 py-5 text-sm text-muted-foreground">
          No demo fetch has run in this view. Click <strong>Fetch synthetic data</strong> to load sample channel totals.
        </p>
      ) : (
        <div className="space-y-4" aria-live="polite">
          <p role="status" className="text-sm text-muted-foreground">
            Synthetic sample fetched {new Intl.DateTimeFormat("en-CA", { dateStyle: "medium", timeStyle: "short" }).format(new Date(result.fetchedAt))}.
          </p>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Synthetic aggregate metrics">
            <Stat icon={Send} label="Sample posts" value={String(totals?.posts ?? 0)} sub="across all sample channels" />
            <Stat icon={Eye} label="Sample attention" value={nf.format(totals?.attention ?? 0)} sub="synthetic views / reach" />
            <Stat icon={Heart} label="Sample interactions" value={nf.format(totals?.interactions ?? 0)} sub="synthetic total" />
            <Stat icon={MousePointerClick} label="Sample clicks" value={nf.format(totals?.clicks ?? 0)} sub="synthetic total" />
          </ul>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Synthetic channel results">
            {result.channels.map((channel) => (
              <li key={channel.platform} className="rounded-xl border p-4">
                <h3 className="font-semibold">{platformNames[channel.platform]}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{channel.posts} synthetic posts</p>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
                  <div><dt className="text-xs text-muted-foreground">Attention</dt><dd className="font-semibold tabular-nums">{nf.format(channel.attention)}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Interactions</dt><dd className="font-semibold tabular-nums">{nf.format(channel.interactions)}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Clicks</dt><dd className="font-semibold tabular-nums">{nf.format(channel.clicks)}</dd></div>
                </dl>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">These demo totals are separate from the manual per-post entries on the Overview tab.</p>
        </div>
      )}
    </section>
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
