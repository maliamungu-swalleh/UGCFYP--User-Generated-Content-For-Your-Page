import * as React from 'react';
import { ArrowRight, BookOpen, Check, ChevronDown, ShieldCheck } from 'lucide-react';
import type { ProfileFamily, ProfileSubtype, PublicRouteKey } from '@/src/types/discovery';
import { buildCategoryIndex, FAMILY_LABELS, PUBLIC_PROFILES, STAGE1_ASSETS } from '@/src/features/discovery/data/profiles';
import { HOME_FAQS, PRICING_TIERS } from '@/src/features/discovery/data/siteContent';
import { ProfileCard } from '@/src/features/discovery/components/ProfileCard';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { SafeImage } from '@/src/components/ui/controls';
import { cn } from '@/src/lib/utils';
import type { EntryMode } from '@/src/components/shared/EntryNoticeModal';

interface HomePageProps {
  onNavigate: (route: PublicRouteKey) => void;
  onExplorePreset: (family: 'all' | ProfileFamily, subtype?: 'all' | ProfileSubtype) => void;
  onOpenYellowPages?: (category?: string) => void;
  onViewProfile: (username: string) => void;
  onOpenEntry: (mode: EntryMode) => void;
  savedUsernames?: string[];
  onToggleSave?: (username: string) => void;
}

const KEY_METRICS = [
  { value: '5', label: 'Profile subtypes', detail: 'Creator, Musician, Brand, Agency & Label' },
  { value: '2', label: 'Unified families', detail: 'Creative and Business under one directory' },
  { value: '$0', label: 'Free tier forever', detail: 'Open earning paths with zero paywall' },
  { value: '4', label: 'Wallet currencies', detail: 'USD, UGX, KES, and NGN supported' },
];

const BENTO_CAPABILITIES = [
  {
    index: '01',
    title: 'Structured Public Discovery & Yellow Pages',
    detail:
      'Search completed profiles by craft, niche, music genre, language, and location — or browse an A–Z categorized Yellow Pages directory without social-feed clutter.',
    span: 'lg:col-span-2',
  },
  {
    index: '02',
    title: 'One Canonical Identity',
    detail:
      'Every member holds one UUID, one shareable /@username URL, and one baseline account — upgrading into Creative or Business capabilities without duplicate profiles.',
    span: 'lg:col-span-1',
  },
  {
    index: '03',
    title: 'Independent Wallet & Ledger',
    detail:
      'Deposits, withdrawals, locked commissions, and compensating reversals run in one auditable double-entry wallet separate from profile settings.',
    span: 'lg:col-span-1',
  },
  {
    index: '04',
    title: 'Campaigns, Escrow & Independent Bookings',
    detail:
      'Run escrowed creator briefs across eight campaign formats, manage standalone session bookings with 15% locked settlement, and track deliverables cleanly.',
    span: 'lg:col-span-2',
  },
];

export function HomePage({
  onNavigate,
  onExplorePreset,
  onOpenYellowPages,
  onViewProfile,
  onOpenEntry,
  savedUsernames = [],
  onToggleSave,
}: HomePageProps) {
  const [openFaq, setOpenFaq] = React.useState<string | null>(HOME_FAQS[0]?.id ?? null);
  const savedSet = React.useMemo(() => new Set(savedUsernames), [savedUsernames]);
  const topCategories = React.useMemo(() => buildCategoryIndex(PUBLIC_PROFILES).slice(0, 8), []);

  const featuredProfiles = [
    PUBLIC_PROFILES.find((p) => p.username === 'mayaokafor'),
    PUBLIC_PROFILES.find((p) => p.username === 'tomasvega'),
    PUBLIC_PROFILES.find((p) => p.username === 'solacebotanicals'),
    PUBLIC_PROFILES.find((p) => p.username === 'meridiancollective'),
    PUBLIC_PROFILES.find((p) => p.username === 'blueharborrecords'),
    PUBLIC_PROFILES.find((p) => p.username === 'liamchen'),
  ].filter(Boolean) as typeof PUBLIC_PROFILES;

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24 space-y-12">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center space-y-6 lg:col-span-6">
              <p className="text-sm font-semibold text-primary">
                User Generated Content For You Platform
              </p>
              <h1 className="font-display text-[clamp(2.25rem,4.2vw,3.75rem)] font-extrabold leading-[1.06] tracking-tight text-foreground">
                Where creative talent and modern businesses discover each other clearly.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Connect Creators, Musicians, Brands, Agencies, and Record Labels through structured
                public profiles, transparent pricing, escrowed campaigns, and privacy-first discovery.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button size="lg" onClick={() => onNavigate('explore')}>
                  <span>Explore Public Profiles</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button size="lg" variant="outline" onClick={() => onNavigate('how_it_works')}>
                  How It Works
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] overflow-hidden rounded-2xl border border-border bg-secondary">
                <SafeImage
                  src={STAGE1_ASSETS.heroCollective}
                  alt="Creative professionals and brand directors reviewing photography prints in a sunlit modern studio"
                  fallbackTitle="UGCFYP Creative Studio"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Factual Architecture Strip */}
          <dl className="grid grid-cols-2 gap-6 border-t border-border pt-8 lg:grid-cols-4">
            {KEY_METRICS.map((item) => (
              <div key={item.label} className="space-y-1">
                <dd className="font-display text-3xl font-extrabold tabular-nums tracking-tight text-foreground">
                  {item.value}
                </dd>
                <dt className="text-sm font-semibold text-foreground">{item.label}</dt>
                <p className="text-xs leading-relaxed text-muted-foreground">{item.detail}</p>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 2. Two Profile Families */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-3">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
            Built around two clear profile families
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground">
            Instead of fragmenting professionals across disconnected networks, UGCFYP organizes every
            public presence under one coherent structure for individuals and organizations.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Creative Family */}
          <Card className="overflow-hidden rounded-2xl flex flex-col">
            <div className="aspect-[16/9] w-full bg-secondary overflow-hidden">
              <SafeImage
                src={STAGE1_ASSETS.editorialCreatives}
                alt="Independent filmmaker adjusting a cinema camera beside studio monitors and vinyl records"
                fallbackTitle="Creative Profiles"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col gap-4 p-6 sm:p-8">
              <p className="text-xs font-semibold text-primary">Creative family</p>
              <h3 className="font-display text-2xl font-bold text-foreground">For Creatives</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Creators and Musicians share a single Creative identity family — presenting visual
                specialties, niches, music genres, releases, and public links in a calm, portfolio-first format.
              </p>
              <dl className="grid grid-cols-2 gap-4 border-t border-border pt-4 text-sm">
                <div>
                  <dt className="font-semibold text-foreground">Creator</dt>
                  <dd className="text-xs text-muted-foreground mt-0.5">Video, stills, storytelling</dd>
                </div>
                <div>
                  <dt className="font-semibold text-foreground">Musician</dt>
                  <dd className="text-xs text-muted-foreground mt-0.5">Composers, vocalists, artists</dd>
                </div>
              </dl>
              <div className="mt-auto flex flex-wrap gap-3 pt-2">
                <Button size="sm" onClick={() => onNavigate('for_creatives')}>
                  Explore For Creatives
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onExplorePreset('creative', 'all')}
                >
                  Browse Creative Profiles
                </Button>
              </div>
            </div>
          </Card>

          {/* Business Family */}
          <Card className="overflow-hidden rounded-2xl flex flex-col">
            <div className="aspect-[16/9] w-full bg-secondary overflow-hidden">
              <SafeImage
                src={STAGE1_ASSETS.editorialBusinesses}
                alt="Modern creative agency strategy room with floor-to-ceiling windows and photography lookbooks"
                fallbackTitle="Business Profiles"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col gap-4 p-6 sm:p-8">
              <p className="text-xs font-semibold text-positive">Business family</p>
              <h3 className="font-display text-2xl font-bold text-foreground">For Businesses</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Brands, Agencies, and Record Labels represent their industry focus, services, and
                public catalogs while discovering Creative professionals by craft, language, and location.
              </p>
              <dl className="grid grid-cols-3 gap-3 border-t border-border pt-4 text-sm">
                <div>
                  <dt className="font-semibold text-foreground">Brand</dt>
                  <dd className="text-xs text-muted-foreground mt-0.5">Product companies</dd>
                </div>
                <div>
                  <dt className="font-semibold text-foreground">Agency</dt>
                  <dd className="text-xs text-muted-foreground mt-0.5">Production &amp; advisory</dd>
                </div>
                <div>
                  <dt className="font-semibold text-foreground">Record Label</dt>
                  <dd className="text-xs text-muted-foreground mt-0.5">Catalog &amp; curation</dd>
                </div>
              </dl>
              <div className="mt-auto flex flex-wrap gap-3 pt-2">
                <Button size="sm" onClick={() => onNavigate('for_businesses')}>
                  Explore For Businesses
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onExplorePreset('business', 'all')}
                >
                  Browse Business Profiles
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* 3. Featured Public Profiles & Yellow Pages */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 space-y-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-2">
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
                Featured public profiles
              </h2>
              <p className="text-base text-muted-foreground">
                Sample profiles across Creators, Musicians, Brands, Agencies, and Record Labels —
                each accessible via a clean /@username link.
              </p>
            </div>
            <Button variant="outline" onClick={() => onNavigate('explore')} className="self-start sm:self-auto">
              <span>View all {PUBLIC_PROFILES.length} profiles</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredProfiles.map((profile) => (
              <ProfileCard
                key={profile.id}
                profile={profile}
                compact
                saved={savedSet.has(profile.username.toLowerCase())}
                onToggleSave={onToggleSave}
                onViewProfile={onViewProfile}
              />
            ))}
          </div>

          {/* Yellow Pages Directory Index */}
          <div className="border-t border-border pt-10 space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-warning">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Yellow Pages Directory</span>
                </div>
                <h3 className="font-display text-2xl font-bold text-foreground">
                  Browse listings by category
                </h3>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => (onOpenYellowPages ? onOpenYellowPages() : onNavigate('yellow_pages'))}
                className="self-start sm:self-auto"
              >
                <span>Open Yellow Pages</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {topCategories.map((entry) => (
                <button
                  key={entry.category}
                  type="button"
                  onClick={() =>
                    onOpenYellowPages
                      ? onOpenYellowPages(entry.category)
                      : onNavigate('yellow_pages')
                  }
                  className="theme-card flex flex-col items-start gap-1 border border-border bg-background p-4 text-left transition-colors hover:border-warning/60 hover:bg-secondary/40 cursor-pointer"
                >
                  <div className="flex w-full items-baseline justify-between gap-2">
                    <span className="font-display text-sm font-bold text-foreground truncate">
                      {entry.category}
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-warning shrink-0">
                      {entry.count}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {entry.families.map((f) => FAMILY_LABELS[f]).join(' · ')}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Asymmetric Platform Pillars Bento */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 space-y-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
              Designed for clarity, not clutter
            </h2>
            <p className="text-base text-muted-foreground">
              Every module prioritizes readable information, strict separation between public and
              private records, and independent financial accountability.
            </p>
          </div>
          <Button variant="outline" onClick={() => onNavigate('features')} className="self-start sm:self-auto">
            <span>View all 12 capabilities</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {BENTO_CAPABILITIES.map((item) => (
            <Card key={item.index} className={cn('flex flex-col gap-3 p-6 sm:p-8', item.span)}>
              <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                {item.index}.
              </span>
              <h3 className="font-display text-xl font-bold text-foreground">{item.title}</h3>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* 5. How It Works (Summary Band) */}
      <section className="bg-navy text-slate-100">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 space-y-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-2">
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-white">
                How discovery works
              </h2>
              <p className="text-base text-slate-300">
                Evaluate fit and share verified profile references without creating an account first.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => onNavigate('how_it_works')}
              className="self-start sm:self-auto border-slate-700 bg-transparent text-white hover:bg-slate-800"
            >
              Read role-by-role guide
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                num: '01.',
                title: 'Explore by family & subtype',
                detail:
                  'Browse Creative (Creator, Musician) and Business (Brand, Agency, Record Label) profiles in one structured directory.',
              },
              {
                num: '02.',
                title: 'Filter what actually matters',
                detail:
                  'Combine keyword search with location, language, category, niche, and genre filters — sorted by relevance or update date.',
              },
              {
                num: '03.',
                title: 'Inspect & share /@username pages',
                detail:
                  'Open complete subtype-specific showcases with built-in copy links, native sharing, and clean preview metadata.',
              },
            ].map((step) => (
              <div key={step.num} className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-3">
                <span className="font-mono text-xs font-semibold text-blue-400 tabular-nums">
                  {step.num}
                </span>
                <h3 className="font-display text-lg font-bold text-white">{step.title}</h3>
                <p className="text-sm leading-relaxed text-slate-300">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Trust & Privacy */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <Card className="p-6 sm:p-10 rounded-2xl grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-positive">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <span>Trust &amp; Privacy by Architecture</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Public visitors see only public profiles — never private records.
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
              Private emails, passwords, wallet balances, transaction histories, verification
              documents, and unpublished profiles never appear in public discovery. Every public
              page reads strictly from intentional, shareable profile fields.
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Button variant="outline" onClick={() => onNavigate('privacy')} className="justify-between">
              <span>Read Privacy Policy</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="outline" onClick={() => onNavigate('terms')} className="justify-between">
              <span>Read Terms of Service</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Card>
      </section>

      {/* 7. Pricing Preview */}
      <section className="border-t border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 space-y-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-2">
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
                Simple, honest pricing
              </h2>
              <p className="text-base text-muted-foreground">
                Earning opportunities on UGCFYP are never restricted to paid Membership.
              </p>
            </div>
            <Button variant="outline" onClick={() => onNavigate('pricing')} className="self-start sm:self-auto">
              Full pricing &amp; commission table
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PRICING_TIERS.map((tier) => (
              <Card
                key={tier.id}
                className={cn(
                  'flex flex-col p-6 rounded-xl space-y-4',
                  tier.highlighted && 'border-primary ring-1 ring-primary/20',
                )}
              >
                <div className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground">{tier.name}</p>
                    {tier.id === 'annual' && (
                      <span className="text-xs font-semibold text-positive">Save $30/yr</span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display text-4xl font-extrabold tabular-nums text-foreground">
                      {tier.price}
                    </span>
                    <span className="text-sm text-muted-foreground">/ {tier.cadence}</span>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{tier.summary}</p>
                <ul className="space-y-2 border-t border-border pt-4 text-sm text-foreground/90">
                  {tier.features.slice(0, 3).map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-positive" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-2">
                  <Button
                    variant={tier.highlighted ? 'default' : 'outline'}
                    className="w-full"
                    onClick={() => onOpenEntry('join')}
                  >
                    {tier.id === 'free' ? 'Start Free' : `Choose ${tier.cadence === 'monthly' ? 'Monthly' : 'Annual'}`}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
            Frequently asked questions
          </h2>
          <p className="text-base text-muted-foreground">
            Clear answers about public discovery, profile types, pricing, and privacy.
          </p>
        </div>

        <div className="divide-y divide-border rounded-xl border border-border bg-card">
          {HOME_FAQS.map((faq) => {
            const expanded = openFaq === faq.id;
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenFaq((cur) => (cur === faq.id ? null : faq.id))}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-base font-semibold text-foreground hover:bg-secondary/40 transition-colors cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150',
                      expanded && 'rotate-180',
                    )}
                    aria-hidden="true"
                  />
                </button>
                {expanded && (
                  <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. Bottom Call to Action */}
      <section className="border-t border-border bg-secondary/60">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8 space-y-5">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
            Ready to join or browse public profiles?
          </h2>
          <p className="mx-auto max-w-xl text-base text-muted-foreground">
            Explore completed profiles across all five subtypes, or claim your canonical /@username
            handle in minutes.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Button size="lg" onClick={() => onOpenEntry('join')}>
              <span>Create Free Account</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => onNavigate('explore')}>
              Explore Profiles
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
