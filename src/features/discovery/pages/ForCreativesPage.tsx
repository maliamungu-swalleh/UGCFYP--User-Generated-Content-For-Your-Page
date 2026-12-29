import { ArrowRight } from 'lucide-react';
import type { ProfileFamily, ProfileSubtype, PublicRouteKey } from '@/src/types/discovery';
import { PUBLIC_PROFILES, STAGE1_ASSETS } from '@/src/features/discovery/data/profiles';
import { ProfileCard } from '@/src/features/discovery/components/ProfileCard';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { SafeImage } from '@/src/components/ui/controls';

interface ForCreativesPageProps {
  onNavigate: (route: PublicRouteKey) => void;
  onExplorePreset: (family: 'all' | ProfileFamily, subtype?: 'all' | ProfileSubtype) => void;
  onViewProfile: (username: string) => void;
  savedUsernames?: string[];
  onToggleSave?: (username: string) => void;
}

const CREATIVE_BENEFITS = [
  {
    index: '01.',
    title: 'Portfolio-first visibility',
    detail: 'Highlight video, photography, design, and audio work with structured metadata instead of chasing short-lived feed algorithms.',
  },
  {
    index: '02.',
    title: 'Independent Bookings & Campaigns',
    detail: 'Manage direct consultations in your standalone Bookings view and apply to escrowed campaigns with locked 15% commission terms.',
  },
  {
    index: '03.',
    title: 'One unified wallet',
    detail: 'Receive campaign payouts, booking settlements, licensing fees, and tips inside one transparent multi-currency ledger — even on Free ($0).',
  },
];

export function ForCreativesPage({
  onNavigate,
  onExplorePreset,
  onViewProfile,
  savedUsernames = [],
  onToggleSave,
}: ForCreativesPageProps) {
  const creativeSamples = PUBLIC_PROFILES.filter((p) => p.family === 'creative').slice(0, 3);

  return (
    <div>
      {/* Editorial Hero */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8">
          <div className="flex flex-col justify-center space-y-5 lg:col-span-6">
            <p className="text-sm font-semibold text-primary">For Creatives</p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-tight text-foreground">
              One Creative home for Creators and Musicians.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              Showcase your craft with clarity instead of chasing noisy social feeds. UGCFYP groups
              Creators and Musicians under one Creative family so businesses can evaluate real
              specialties, niches, genres, and completed work directly.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button size="lg" onClick={() => onExplorePreset('creative', 'all')}>
                <span>Explore Creative Profiles</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => onNavigate('pricing')}>
                See Free ($0) Plan
              </Button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="h-full min-h-[260px] overflow-hidden rounded-2xl border border-border bg-secondary">
              <SafeImage
                src={STAGE1_ASSETS.editorialCreatives}
                alt="Independent filmmaker adjusting a cinema camera rig beside audio monitors and vinyl records"
                fallbackTitle="For Creatives"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 space-y-20">
        {/* Subtypes */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card className="p-6 sm:p-8 rounded-2xl space-y-4 flex flex-col">
            <p className="text-xs font-semibold text-primary">Creative subtype</p>
            <h2 className="font-display text-2xl font-bold text-foreground">Creators</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Built for short-form video directors, photographers, visual storytellers, and product
              demonstrators. Organize your content specialties, categories, niches, languages, and
              public portfolio pieces cleanly.
            </p>
            <ul className="space-y-2 border-t border-border pt-4 text-sm text-foreground/90 flex-1">
              <li>Dedicated content specialties and niche tags</li>
              <li>Public portfolio showcase with format context</li>
              <li>Shareable /@username profile URL with preview metadata</li>
            </ul>
            <Button variant="outline" size="sm" className="self-start" onClick={() => onExplorePreset('creative', 'creator')}>
              Browse Creators
            </Button>
          </Card>

          <Card className="p-6 sm:p-8 rounded-2xl space-y-4 flex flex-col">
            <p className="text-xs font-semibold text-primary">Creative subtype</p>
            <h2 className="font-display text-2xl font-bold text-foreground">Musicians</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Built for composers, vocalists, producers, and instrumentalists. Share music genres,
              featured releases, label affiliations, and licensing-ready catalog metadata with
              brands, agencies, and record labels.
            </p>
            <ul className="space-y-2 border-t border-border pt-4 text-sm text-foreground/90 flex-1">
              <li>Genre, primary role, and release overview</li>
              <li>Optional record label affiliation display</li>
              <li>Direct streaming and licensing showcase links</li>
            </ul>
            <Button variant="outline" size="sm" className="self-start" onClick={() => onExplorePreset('creative', 'musician')}>
              Browse Musicians
            </Button>
          </Card>
        </section>

        {/* Workflow Advantages */}
        <section className="space-y-8 border-t border-border pt-16">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Built for sustainable creative work
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Keep full access to core earning opportunities without paying a monthly gatekeeper fee.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {CREATIVE_BENEFITS.map((item) => (
              <div key={item.index} className="space-y-2 border-t border-border pt-5">
                <span className="font-mono text-xs font-semibold text-primary tabular-nums">{item.index}</span>
                <h3 className="font-display text-lg font-bold text-foreground">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Sample Profiles */}
        <section className="space-y-6 border-t border-border pt-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-bold text-foreground">
                Featured Creative profiles
              </h2>
              <p className="text-sm text-muted-foreground">
                See how Creators and Musicians present specialties, releases, and public links.
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onExplorePreset('creative', 'all')}>
              View all Creative profiles
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {creativeSamples.map((profile) => (
              <ProfileCard
                key={profile.id}
                profile={profile}
                compact
                saved={savedUsernames.includes(profile.username.toLowerCase())}
                onToggleSave={onToggleSave}
                onViewProfile={onViewProfile}
              />
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <Card className="p-8 sm:p-10 rounded-2xl flex flex-wrap items-center justify-between gap-4 bg-secondary/40">
          <div className="space-y-1 max-w-xl">
            <h2 className="font-display text-2xl font-bold text-foreground">
              Publish your /@username showcase
            </h2>
            <p className="text-sm text-muted-foreground">
              Start free with Personal baseline access and add your Creative profile mode anytime.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => onNavigate('how_it_works')}>
              Read How It Works
            </Button>
            <Button onClick={() => onNavigate('register')}>
              <span>Create Account</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
