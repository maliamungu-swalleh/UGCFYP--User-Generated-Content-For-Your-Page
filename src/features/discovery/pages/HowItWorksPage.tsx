import * as React from 'react';
import { ArrowRight } from 'lucide-react';
import type { ProfileFamily, ProfileSubtype, PublicRouteKey } from '@/src/types/discovery';
import { STAGE1_ASSETS } from '@/src/features/discovery/data/profiles';
import { HOW_IT_WORKS_GUIDES } from '@/src/features/discovery/data/siteContent';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { SafeImage } from '@/src/components/ui/controls';
import { cn } from '@/src/lib/utils';

interface HowItWorksPageProps {
  onNavigate: (route: PublicRouteKey) => void;
  onExplorePreset: (family: 'all' | ProfileFamily, subtype?: 'all' | ProfileSubtype) => void;
}

const JOURNEY_STEPS = [
  {
    num: '01.',
    title: 'Establish one canonical profile',
    detail: 'Claim your unique /@username address and start with Personal baseline access — no paywalls and no duplicate accounts.',
  },
  {
    num: '02.',
    title: 'Choose Creative or Business mode',
    detail: 'Present yourself as a Creator, Musician, Brand, Agency, or Record Label with subtype-specific showcases and discovery filters.',
  },
  {
    num: '03.',
    title: 'Collaborate, book, and settle cleanly',
    detail: 'Move directly into escrowed campaigns, independent session bookings, licensing, and unified multi-currency wallet payouts.',
  },
];

export function HowItWorksPage({ onNavigate, onExplorePreset }: HowItWorksPageProps) {
  const [selected, setSelected] = React.useState<ProfileSubtype>('creator');
  const activeGuide =
    HOW_IT_WORKS_GUIDES.find((g) => g.subtype === selected) ?? HOW_IT_WORKS_GUIDES[0];

  return (
    <div>
      {/* Hero Band */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-10 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-12 lg:px-8">
          <div className="flex flex-col justify-center space-y-4 lg:col-span-6">
            <p className="text-sm font-semibold text-primary">How It Works</p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground">
              Built specifically for all five profile subtypes.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              Select a role below to see how Creators, Musicians, Brands, Agencies, and Record Labels
              publish credible identities, get discovered, and collaborate cleanly.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="w-full aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[260px] overflow-hidden rounded-2xl border border-border bg-secondary">
              <SafeImage
                src={STAGE1_ASSETS.heroStudio}
                alt="Modern production studio setup prepared for creative collaboration"
                fallbackTitle="How UGCFYP Works"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 space-y-14">
        {/* Interactive Subtype Selector */}
        <div className="space-y-6">
          <div
            role="tablist"
            aria-label="Choose a profile subtype guide"
            className="flex flex-wrap items-center gap-1.5 rounded-xl bg-secondary p-1.5"
          >
            {HOW_IT_WORKS_GUIDES.map((guide) => (
              <button
                key={guide.subtype}
                type="button"
                role="tab"
                aria-selected={selected === guide.subtype}
                onClick={() => setSelected(guide.subtype)}
                className={cn(
                  'rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  selected === guide.subtype
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {guide.title}
              </button>
            ))}
          </div>

          <section aria-live="polite">
            <Card className="p-6 sm:p-8 rounded-2xl space-y-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-border pb-6">
                <div className="space-y-1.5 max-w-2xl">
                  <p className={cn('text-xs font-semibold', activeGuide.family === 'Creative' ? 'text-primary' : 'text-positive')}>
                    {activeGuide.family} family
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
                    {activeGuide.title}
                  </h2>
                  <p className="text-sm sm:text-base text-muted-foreground">{activeGuide.summary}</p>
                </div>
                <Button
                  size="sm"
                  onClick={() =>
                    onExplorePreset(
                      activeGuide.family === 'Creative' ? 'creative' : 'business',
                      activeGuide.subtype,
                    )
                  }
                  className="self-start sm:self-auto"
                >
                  <span>Explore {activeGuide.title}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {activeGuide.steps.map((step, idx) => (
                  <div key={step.title} className="space-y-2 border-t border-border pt-4 md:border-t-0 md:pt-0">
                    <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                      0{idx + 1}.
                    </span>
                    <h3 className="font-display text-lg font-bold text-foreground">{step.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{step.detail}</p>
                  </div>
                ))}
              </div>
            </Card>
          </section>
        </div>

        {/* End-to-End Platform Journey */}
        <section className="space-y-6 border-t border-border pt-12">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            From first visit to settled work
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {JOURNEY_STEPS.map((step) => (
              <div key={step.num} className="space-y-2 border-t border-border pt-5">
                <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                  {step.num}
                </span>
                <h3 className="font-display text-lg font-bold text-foreground">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{step.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Subtypes Overview */}
        <section className="space-y-6 border-t border-border pt-12">
          <h2 className="font-display text-2xl font-bold text-foreground">
            All five subtypes at a glance
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {HOW_IT_WORKS_GUIDES.map((guide) => (
              <Card key={guide.subtype} className="flex flex-col p-5 rounded-xl space-y-3">
                <p className={cn('text-xs font-semibold', guide.family === 'Creative' ? 'text-primary' : 'text-positive')}>
                  {guide.family} / {guide.title}
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground flex-1">{guide.summary}</p>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(guide.subtype);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-left text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  Read step-by-step guide
                </button>
              </Card>
            ))}
          </div>
        </section>

        <Card className="p-6 sm:p-8 rounded-2xl flex flex-wrap items-center justify-between gap-4 bg-secondary/40">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-foreground">
              Want to see how public profiles look in practice?
            </h2>
            <p className="text-sm text-muted-foreground">
              Browse sample profiles across every Creative and Business subtype.
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => onNavigate('features')}>
              View Features
            </Button>
            <Button onClick={() => onNavigate('explore')}>
              <span>Explore Directory</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
