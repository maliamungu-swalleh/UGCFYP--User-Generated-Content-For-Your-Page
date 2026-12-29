import { ArrowRight, CalendarCheck, ShieldCheck, Wallet } from 'lucide-react';
import type { PublicRouteKey } from '@/src/types/discovery';
import { STAGE1_ASSETS } from '@/src/features/discovery/data/profiles';
import { FEATURE_CATEGORIES } from '@/src/features/discovery/data/siteContent';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { SafeImage } from '@/src/components/ui/controls';

interface FeaturesPageProps {
  onNavigate: (route: PublicRouteKey) => void;
}

const INDEPENDENT_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'One Identity, Clear Privacy',
    body: 'Every member keeps one canonical UUID and /@username handle. Public profiles expose only intentional showcase fields while account credentials, messages, and private records remain isolated.',
  },
  {
    icon: Wallet,
    title: 'Independent Wallet & Finance',
    body: 'Deposits, withdrawals, locked commission legs, and compensating reversals live in their own dedicated double-entry wallet — never duplicated across Creative or Business modes.',
  },
  {
    icon: CalendarCheck,
    title: 'Dedicated Bookings Workflow',
    body: 'Direct sessions and consultations run as an independent scheduling workflow separate from Marketplace listings, settling transparently into your unified Wallet ledger.',
  },
];

export function FeaturesPage({ onNavigate }: FeaturesPageProps) {
  return (
    <div>
      {/* Editorial Hero */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8">
          <div className="flex flex-col justify-center space-y-5 lg:col-span-6">
            <p className="text-sm font-semibold text-primary">Platform Features</p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-tight text-foreground">
              Thoughtful structure across discovery, workflows, and finance.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              From structured public discovery and A–Z Yellow Pages indexing to independent Wallet
              accounting, Campaigns, Bookings, and Marketplace tools — every capability fits cleanly
              under one account.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button size="lg" onClick={() => onNavigate('explore')}>
                <span>Explore Public Profiles</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => onNavigate('pricing')}>
                View Pricing
              </Button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="h-full min-h-[260px] overflow-hidden rounded-2xl border border-border bg-secondary">
              <SafeImage
                src={STAGE1_ASSETS.editorialFeatures}
                alt="Minimalist architectural studio desk with microphone and calibrated monitor overlooking a city skyline"
                fallbackTitle="UGCFYP Platform Features"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 space-y-20">
        {/* Core Architectural Pillars */}
        <section className="space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Three independent foundations
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Separating identity, money movement, and scheduling keeps workflows predictable as your
              work grows.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {INDEPENDENT_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Card key={pillar.title} className="p-6 sm:p-7 space-y-3 rounded-2xl">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-foreground">{pillar.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{pillar.body}</p>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Full 12-Capability Index */}
        <section className="space-y-8 border-t border-border pt-16">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Complete capability catalog
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Twelve modular areas working together without duplicate identities, wallets, or menus.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {FEATURE_CATEGORIES.map((feature) => (
              <div
                key={feature.id}
                className="flex flex-col gap-2.5 border-t border-border pt-6"
              >
                <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                  {feature.index}.
                </span>
                <h3 className="font-display text-lg font-bold text-foreground">{feature.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground flex-1">
                  {feature.summary}
                </p>
                <p className="pt-1 text-xs font-medium text-muted-foreground">
                  {feature.availability}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <Card className="p-8 sm:p-10 rounded-2xl flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between bg-secondary/40">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="font-display text-2xl font-bold text-foreground">
              See how these capabilities come together
            </h2>
            <p className="text-sm text-muted-foreground">
              Browse sample profiles in Explore, scan listings in Yellow Pages, or compare plan
              limits and transparent commissions.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button variant="outline" onClick={() => onNavigate('yellow_pages')}>
              Open Yellow Pages
            </Button>
            <Button onClick={() => onNavigate('explore')}>
              <span>Explore Profiles</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
