import { Check, ShieldCheck } from 'lucide-react';
import type { PublicRouteKey } from '@/src/types/discovery';
import { PRICING_TIERS } from '@/src/data/siteContent';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { cn } from '@/src/lib/utils';
import type { EntryMode } from '@/src/components/shared/EntryNoticeModal';

interface PricingPageProps {
  onNavigate: (route: PublicRouteKey) => void;
  onOpenEntry: (mode: EntryMode) => void;
}

export function PricingPage({ onNavigate, onOpenEntry }: PricingPageProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-14">
      <header className="max-w-2xl space-y-3">
        <p className="text-sm font-semibold text-primary">Pricing</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Two straightforward tiers. Zero paywalled earning paths.
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Start free forever at $0, or choose Membership at $15 monthly or $150 annually. Earning
          opportunities on UGCFYP are never restricted to paid membership.
        </p>
      </header>

      {/* Three pricing options representing exactly Free ($0), Membership ($15 monthly), Membership ($150 annually) */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {PRICING_TIERS.map((tier) => (
          <Card
            key={tier.id}
            className={cn(
              'flex flex-col p-6 sm:p-7 rounded-2xl space-y-5',
              tier.highlighted && 'border-primary ring-1 ring-primary/20 shadow-sm',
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
              variant={tier.highlighted ? 'default' : 'outline'}
              className="w-full"
              onClick={() => onOpenEntry('join')}
            >
              {tier.id === 'free'
                ? 'Get Started Free'
                : tier.id === 'monthly'
                  ? 'Select Monthly ($15)'
                  : 'Select Annual ($150)'}
            </Button>
          </Card>
        ))}
      </div>

      {/* Open Access Commitment */}
      <Card className="p-6 sm:p-8 rounded-2xl flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3 max-w-2xl">
          <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-positive" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-foreground">
              Earning opportunities remain open on Free ($0)
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Paying for Membership never unlocks exclusive access to earning opportunities. No
              checkout or payment integration is active in Stage 01 Guest Discovery.
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={() => onNavigate('help')} className="self-start md:self-auto shrink-0">
          Read Pricing FAQ
        </Button>
      </Card>
    </div>
  );
}
