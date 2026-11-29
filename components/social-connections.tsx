import Link from "next/link";
import { ArrowRight, Check, LockKeyhole, Share2, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { SocialConnectionTabs } from "@/components/social-connection-tabs";
import { buttonVariants } from "@/components/ui/button";
import { SOCIAL_PLATFORMS, type SocialPlatformId } from "@/lib/social/platforms";

const platformStyles: Record<SocialPlatformId, string> = {
  youtube: "bg-red-600 text-white",
  x: "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950",
  facebook: "bg-blue-600 text-white",
  instagram: "bg-gradient-to-br from-fuchsia-600 via-pink-600 to-amber-500 text-white",
  tiktok: "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950",
};

const platformMark: Record<SocialPlatformId, string> = {
  youtube: "▶",
  x: "𝕏",
  facebook: "f",
  instagram: "◎",
  tiktok: "♪",
};

export function SocialConnections() {
  return (
    <section className="space-y-8">
      <PageHeader
        eyebrow="Channels"
        icon={Share2}
        title="Social connections"
        description="Choose the business channels you use. This proof of concept prepares a read-only analytics workflow; account authorization is not active yet."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link href="/connections/setup" className={buttonVariants({ variant: "outline" })}>
              API & token setup <ArrowRight aria-hidden />
            </Link>
            <Link href="/metrics" className={buttonVariants({ variant: "secondary" })}>
              View metrics <ArrowRight aria-hidden />
            </Link>
          </div>
        }
      />

      <SocialConnectionTabs active="/connections" />

      <div role="status" className="flex gap-3 rounded-2xl border border-warning/30 bg-warning-soft p-4 text-sm text-warning-foreground">
        <LockKeyhole aria-hidden className="mt-0.5 size-5 shrink-0" />
        <p>
          <strong>Future-work mock-up: no social accounts are connected.</strong> YouTube is the only live trend-discovery
          source; the other channel cards show planned connections and are not active integrations. The connect controls
          will be enabled after platform apps, approved permissions, login flow, and secure server-side token storage are
          configured. No credentials are requested or stored on this page.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SOCIAL_PLATFORMS.map((platform) => (
          <article key={platform.id} className="flex h-full flex-col gap-5 rounded-2xl border bg-card p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className={`grid size-11 place-items-center rounded-xl text-2xl font-bold ${platformStyles[platform.id]}`} aria-hidden>
                  {platformMark[platform.id]}
                </span>
                <div>
                  <h2 className="font-semibold">{platform.name}</h2>
                  <p className="text-xs text-muted-foreground">{platform.accountType}</p>
                </div>
              </div>
              <span className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground">Setup needed</span>
            </div>

            <p className="text-sm text-muted-foreground">{platform.description}</p>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Planned insights</h3>
              <ul className="space-y-1.5 text-sm">
                {platform.plannedMetrics.map((metric) => (
                  <li key={metric} className="flex items-center gap-2">
                    <Check aria-hidden className="size-3.5 text-primary" /> {metric}
                  </li>
                ))}
              </ul>
            </div>

            <details className="rounded-xl bg-muted/50 px-3 py-2.5">
              <summary className="cursor-pointer text-sm font-medium">What setup is required?</summary>
              <ul className="mt-2 space-y-1.5 pl-4 text-xs text-muted-foreground">
                {platform.setupNotes.map((note) => <li key={note} className="list-disc">{note}</li>)}
              </ul>
              <p className="mt-2 text-xs text-muted-foreground">Available fields depend on the account type and permissions approved by the platform.</p>
            </details>

            <button
              type="button"
              disabled
              aria-describedby={`${platform.id}-connect-note`}
              className="mt-auto inline-flex h-9 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium opacity-60"
            >
              <LockKeyhole aria-hidden className="size-4" /> Connect {platform.name}
            </button>
            <p id={`${platform.id}-connect-note`} className="-mt-3 text-center text-xs text-muted-foreground">
              Available after developer setup
            </p>
          </article>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="space-y-3 rounded-2xl border bg-card p-5">
          <div className="flex items-center gap-2">
            <ShieldCheck aria-hidden className="size-5 text-success" />
            <h2 className="font-semibold">Privacy-first connection plan</h2>
          </div>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>Request read-only insights needed for reporting; do not request publishing or message permissions.</li>
            <li>Keep app secrets and account tokens on the server, never in browser storage or GitHub.</li>
            <li>Show each account&apos;s platform, connection state, last refresh, and disconnect control once OAuth is implemented.</li>
          </ul>
        </section>
        <section className="space-y-3 rounded-2xl border bg-card p-5">
          <h2 className="font-semibold">One reporting view</h2>
          <p className="text-sm text-muted-foreground">
            TrendPilot already supports channel-specific post ideas and owner-entered results. The Metrics page can filter
            those results by platform while real account analytics are pending.
          </p>
          <Link href="/metrics" className={buttonVariants({ variant: "secondary" })}>
            Open Metrics <ArrowRight aria-hidden />
          </Link>
        </section>
      </div>
    </section>
  );
}
