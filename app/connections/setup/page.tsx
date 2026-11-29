import type { Metadata } from "next";
import { ArrowRight, KeyRound, LockKeyhole, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { SocialConnectionTabs } from "@/components/social-connection-tabs";
import { buttonVariants } from "@/components/ui/button";
import { SOCIAL_PLATFORMS } from "@/lib/social/platforms";

export const metadata: Metadata = { title: "API and token setup" };

export default function SocialSetupPage() {
  return (
    <section className="space-y-8">
      <PageHeader
        eyebrow="Channels"
        icon={KeyRound}
        title="API & token setup"
        description="See what a future platform connection will require and where credentials belong. This proof of concept does not accept or store secrets."
        actions={
          <Link href="/metrics" className={buttonVariants({ variant: "outline" })}>
            View metrics <ArrowRight aria-hidden />
          </Link>
        }
      />

      <SocialConnectionTabs active="/connections/setup" />

      <div role="status" className="rounded-2xl border border-primary/25 bg-brand-soft px-4 py-3 text-sm text-primary">
        <strong>Next phase of the TrendPilot build:</strong> configure approved platform apps, add secure server-side credential storage, and implement account authorization before live connections can be enabled.
      </div>

      <div role="alert" className="flex gap-3 rounded-2xl border border-warning/30 bg-warning-soft p-4 text-sm text-warning-foreground">
        <ShieldAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
        <p>
          <strong>Do not paste API keys, app secrets, or account tokens into this page.</strong> TrendPilot has no authenticated
          server-side credential vault yet. Browser storage is not appropriate for these secrets, and the provider routes are
          not implemented. The variable names below are placeholders for future server configuration; adding values now will
          not enable a connection.
        </p>
      </div>

      <section aria-labelledby="developer-credentials-heading" className="space-y-4">
        <div>
          <h2 id="developer-credentials-heading" className="text-lg font-semibold">Developer app credentials</h2>
          <p className="text-sm text-muted-foreground">
            These identify TrendPilot to a platform. Configure them only in a server-side environment after app registration and approval.
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {SOCIAL_PLATFORMS.map((platform) => (
            <article key={platform.id} className="space-y-4 rounded-2xl border bg-card p-5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold">{platform.name}</h3>
                <span className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground">Not wired in this build</span>
              </div>
              <p className="text-sm text-muted-foreground">{platform.developerApp}</p>
              <dl className="space-y-2">
                {platform.serverVariables.map((variable) => (
                  <div key={variable} className="flex items-center justify-between gap-3 rounded-lg bg-muted/50 px-3 py-2">
                    <dt className="font-mono text-xs">{variable}</dt>
                    <dd className="text-xs text-muted-foreground">server env</dd>
                  </div>
                ))}
              </dl>
              <p className="text-xs text-muted-foreground">{platform.credentialNote}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="account-token-heading" className="grid gap-4 lg:grid-cols-2">
        <article className="space-y-3 rounded-2xl border bg-card p-5">
          <div className="flex items-center gap-2">
            <LockKeyhole aria-hidden className="size-5 text-primary" />
            <h2 id="account-token-heading" className="font-semibold">Account access tokens</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            A business owner should authorize their own YouTube channel, X account, Page, professional account, or TikTok account through
            the platform&apos;s login flow. TrendPilot should receive tokens server-side, store them securely, refresh them when required,
            and let the owner disconnect. Users should not copy personal tokens into a form.
          </p>
        </article>
        <article className="space-y-3 rounded-2xl border bg-card p-5">
          <h2 className="font-semibold">Safe setup for this build</h2>
          <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
            <li>Keep local secrets in <code>.env.local</code>; never commit that file.</li>
            <li>For a hosted deployment, configure app credentials in the hosting provider&apos;s server-side environment settings.</li>
            <li>Only add values after provider approvals and the secure authorization/storage flow have been implemented.</li>
          </ol>
          <p className="text-xs text-muted-foreground">
            Existing <code>YOUTUBE_API_KEY</code> is for public trend discovery only; it does not connect a business social account.
          </p>
        </article>
      </section>
    </section>
  );
}
