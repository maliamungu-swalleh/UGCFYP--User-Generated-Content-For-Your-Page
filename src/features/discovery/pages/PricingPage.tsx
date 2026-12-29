import * as React from 'react';
import { Check, ShieldCheck } from 'lucide-react';
import type { PublicRouteKey } from '@/src/types/discovery';
import { PRICING_TIERS } from '@/src/features/discovery/data/siteContent';
import {
  COMMISSION_SCHEDULE,
  LIMIT_PRECEDENCE,
  MIN_TRANSACTION_AMOUNTS,
  PLAN_LIMITS,
} from '@/src/features/platform/lib/platformDomains';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { cn } from '@/src/lib/utils';
import type { EntryMode } from '@/src/components/shared/EntryNoticeModal';

interface PricingPageProps {
  onNavigate: (route: PublicRouteKey) => void;
  onOpenEntry: (mode: EntryMode) => void;
}

export function PricingPage({ onNavigate, onOpenEntry }: PricingPageProps) {
  const [billing, setBilling] = React.useState<'monthly' | 'annual'>('monthly');

  return (
    <div>
      {/* Header Band */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <header className="max-w-2xl space-y-3">
            <p className="text-sm font-semibold text-primary">Pricing</p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-tight text-foreground">
              Two straightforward tiers. Zero paywalled earning paths.
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground">
              Start free forever at $0, or choose Membership at $15 monthly or $150 annually. Earning
              opportunities remain open on both plans.
            </p>
          </header>

          {/* Interactive Billing Focus Control */}
          <div
            role="group"
            aria-label="Highlight billing cycle"
            className="inline-flex rounded-xl border border-border bg-secondary/50 p-1 self-start sm:self-auto shrink-0"
          >
            <button
              type="button"
              aria-pressed={billing === 'monthly'}
              onClick={() => setBilling('monthly')}
              className={cn(
                'rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap',
                billing === 'monthly' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Monthly ($15)
            </button>
            <button
              type="button"
              aria-pressed={billing === 'annual'}
              onClick={() => setBilling('annual')}
              className={cn(
                'rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap',
                billing === 'annual' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Annual ($150 · Save $30)
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 space-y-16">
        {/* Three pricing options representing Free ($0), Membership ($15 monthly), Membership ($150 annually) */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PRICING_TIERS.map((tier) => {
            const isHighlighted =
              (billing === 'monthly' && tier.id === 'monthly') ||
              (billing === 'annual' && tier.id === 'annual');
            return (
              <Card
                key={tier.id}
                className={cn(
                  'flex flex-col p-6 sm:p-7 rounded-2xl space-y-5 transition-colors',
                  isHighlighted && 'border-primary ring-1 ring-primary/25 shadow-sm',
                )}
              >
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-foreground">{tier.name}</h2>
                    {tier.id === 'annual' && (
                      <span className="text-xs font-semibold text-positive">Save $30 / yr</span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display text-4xl font-extrabold tabular-nums text-foreground">
                      {tier.price}
                    </span>
                    <span className="text-sm text-muted-foreground">{tier.cadence}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">{tier.summary}</p>
                </div>

                <ul className="space-y-2.5 border-t border-border pt-5 text-sm text-foreground/90 flex-1">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-positive" aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  variant={isHighlighted ? 'default' : 'outline'}
                  className="w-full"
                  onClick={() => onOpenEntry('join')}
                >
                  {tier.id === 'free'
                    ? 'Get Started Free'
                    : tier.id === 'monthly'
                      ? 'Choose Monthly ($15)'
                      : 'Choose Annual ($150)'}
                </Button>
              </Card>
            );
          })}
        </div>

        {/* Plan Limits Matrix */}
        <section aria-labelledby="limits-matrix" className="space-y-4">
          <div className="space-y-1">
            <h2 id="limits-matrix" className="font-display text-2xl font-bold text-foreground">
              Usage limits &amp; policy precedence
            </h2>
            <p className="text-sm text-muted-foreground">
              Resolution precedence: {LIMIT_PRECEDENCE.join(' → ')}.
            </p>
          </div>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-secondary/40 text-xs text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Policy limit</th>
                    <th className="px-5 py-3 font-semibold text-right">Free ($0)</th>
                    <th className="px-5 py-3 font-semibold text-right">Membership ($15/mo · $150/yr)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-xs sm:text-sm">
                  {PLAN_LIMITS.map((row) => (
                    <tr key={row.key}>
                      <td className="px-5 py-3 font-medium text-foreground">{row.label}</td>
                      <td className="px-5 py-3 text-right font-mono tabular-nums text-muted-foreground">
                        {row.freeDisplay}
                      </td>
                      <td className="px-5 py-3 text-right font-mono font-semibold tabular-nums text-primary">
                        {row.membershipDisplay}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </section>

        {/* Disclosed Commission Schedule & Minimums */}
        <section aria-labelledby="commission-schedule" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-8 overflow-hidden">
            <div className="border-b border-border px-5 py-4 space-y-1">
              <h2 id="commission-schedule" className="font-display text-xl font-bold text-foreground">
                Disclosed commission schedule
              </h2>
              <p className="text-xs text-muted-foreground">
                UGCFYP earns when its users earn. Rates are nonzero (0.01%–100%), locked at
                transaction start, and recorded as a balanced ledger leg.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-secondary/40 text-muted-foreground">
                  <tr>
                    <th className="px-5 py-2.5 font-semibold">Transaction type</th>
                    <th className="px-5 py-2.5 font-semibold text-right">Rate</th>
                    <th className="px-5 py-2.5 font-semibold">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {COMMISSION_SCHEDULE.map((row) => (
                    <tr key={row.key}>
                      <td className="px-5 py-2.5 font-medium text-foreground whitespace-nowrap">{row.label}</td>
                      <td className="px-5 py-2.5 text-right font-mono font-semibold tabular-nums text-foreground whitespace-nowrap">
                        {row.ratePercent}%
                      </td>
                      <td className="px-5 py-2.5 text-muted-foreground">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="lg:col-span-4 p-5 space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-foreground">Transaction minimums</h2>
              <p className="text-xs text-muted-foreground">
                Minimum deposit and withdrawal thresholds by currency.
              </p>
            </div>
            <dl className="divide-y divide-border text-sm">
              {Object.entries(MIN_TRANSACTION_AMOUNTS).map(([code, meta]) => (
                <div key={code} className="flex items-center justify-between py-2.5">
                  <dt className="font-semibold text-foreground">{code}</dt>
                  <dd className="font-mono tabular-nums text-primary">{meta.label}</dd>
                </div>
              ))}
            </dl>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Fan Subscriptions (15% commission) are a separate user-to-creator product and are not
              UGCFYP Membership.
            </p>
          </Card>
        </section>

        {/* Open Access Commitment */}
        <Card className="p-6 sm:p-8 rounded-2xl flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-secondary/40">
          <div className="flex items-start gap-3 max-w-2xl">
            <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-positive" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-foreground">
                Earning opportunities remain open on Free ($0)
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Membership expands usage limits and presentation convenience without gating core
                earning workflows.
              </p>
            </div>
          </div>
          <Button variant="outline" onClick={() => onNavigate('help')} className="self-start md:self-auto shrink-0">
            Read Pricing FAQ
          </Button>
        </Card>
      </div>
    </div>
  );
}
