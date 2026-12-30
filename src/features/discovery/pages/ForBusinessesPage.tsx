import { ArrowRight } from 'lucide-react';
import type { ProfileFamily, ProfileSubtype, PublicRouteKey } from '@/src/types/discovery';
import { PUBLIC_PROFILES, STAGE1_ASSETS } from '@/src/features/discovery/data/profiles';
import { ProfileCard } from '@/src/features/discovery/components/ProfileCard';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { SafeImage } from '@/src/components/ui/controls';

interface ForBusinessesPageProps {
  onNavigate: (route: PublicRouteKey) => void;
  onExplorePreset: (family: 'all' | ProfileFamily, subtype?: 'all' | ProfileSubtype) => void;
  onViewProfile: (username: string) => void;
  savedUsernames?: string[];
  onToggleSave?: (username: string) => void;
}

const BUSINESS_ADVANTAGES = [
  {
    index: '01.',
    title: 'Precision talent discovery',
    detail: 'Filter Creative profiles by subtype, category, niche, music genre, language, and region — without sifting through social vanity metrics.',
  },
  {
    index: '02.',
    title: 'Escrowed campaign workflows',
    detail: 'Lock budgets and 15% commission rates at campaign start, review deliverables cleanly, and release payouts only when work is approved.',
  },
  {
    index: '03.',
    title: 'Clear privacy boundaries',
    detail: 'Showcase your public brand, agency services, or catalog highlights while keeping private contracts, documents, and financial records off public pages.',
  },
];

export function ForBusinessesPage({
  onNavigate,
  onExplorePreset,
  onViewProfile,
  savedUsernames = [],
  onToggleSave,
}: ForBusinessesPageProps) {
  const businessSamples = PUBLIC_PROFILES.filter((p) => p.family === 'business').slice(0, 3);

  return (
    <div>
      {/* Editorial Hero */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8">
          <div className="flex flex-col justify-center space-y-5 lg:col-span-6">
            <p className="text-sm font-semibold text-positive">For Businesses</p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-tight text-foreground">
              Clear public identity for Brands, Agencies, and Record Labels.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              Discover Creative professionals based on real capabilities, languages, and locations —
              while presenting your organization transparently under one unified Business profile
              family.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button size="lg" onClick={() => onExplorePreset('business', 'all')}>
                <span>Explore Business Profiles</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => onExplorePreset('creative', 'all')}>
                Browse Creative Talent
              </Button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="h-full min-h-[260px] overflow-hidden rounded-2xl border border-border bg-secondary">
              <SafeImage
                src={STAGE1_ASSETS.editorialBusinesses}
                alt="Modern creative agency strategy room with floor-to-ceiling windows and printed lookbooks"
                fallbackTitle="For Businesses"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 space-y-20">
        {/* Subtypes */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <Card className="flex flex-col p-6 sm:p-7 rounded-2xl space-y-3">
            <p className="text-xs font-semibold text-positive">Business subtype</p>
            <h2 className="font-display text-xl font-bold text-foreground">Brands</h2>
            <p className="text-sm leading-relaxed text-muted-foreground flex-1">
              Share your industry focus, founding context, regions served, and featured public
              releases so creative talent immediately understands your aesthetic and values.
            </p>
            <Button variant="outline" size="sm" className="self-start" onClick={() => onExplorePreset('business', 'brand')}>
              Browse Brands
            </Button>
          </Card>

          <Card className="flex flex-col p-6 sm:p-7 rounded-2xl space-y-3">
            <p className="text-xs font-semibold text-positive">Business subtype</p>
            <h2 className="font-display text-xl font-bold text-foreground">Agencies</h2>
            <p className="text-sm leading-relaxed text-muted-foreground flex-1">
              Present your services, creative disciplines, and multi-market experience while
              discovering specialized Creators and Musicians across languages.
            </p>
            <Button variant="outline" size="sm" className="self-start" onClick={() => onExplorePreset('business', 'agency')}>
              Browse Agencies
            </Button>
          </Card>

          <Card className="flex flex-col p-6 sm:p-7 rounded-2xl space-y-3">
            <p className="text-xs font-semibold text-positive">Business subtype</p>
            <h2 className="font-display text-xl font-bold text-foreground">Record Labels</h2>
            <p className="text-sm leading-relaxed text-muted-foreground flex-1">
              Highlight your label identity, musical genres, and public catalog focus cleanly without
              exposing internal contracts or private business documents.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="self-start"
              onClick={() => onExplorePreset('business', 'record_label')}
            >
              Browse Record Labels
            </Button>
          </Card>
        </section>

        {/* Advantages */}
        <section className="space-y-8 border-t border-border pt-16">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Built for accountable commercial collaboration
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Run structured campaigns, license original media, and reconcile every dollar in one ledger.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {BUSINESS_ADVANTAGES.map((item) => (
              <div key={item.index} className="space-y-2 border-t border-border pt-5">
                <span className="font-mono text-xs font-semibold text-positive tabular-nums">{item.index}</span>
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
                Featured Business profiles
              </h2>
              <p className="text-sm text-muted-foreground">
                See how Brands, Agencies, and Record Labels structure their public identity.
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onExplorePreset('business', 'all')}>
              View all Business profiles
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {businessSamples.map((profile) => (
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

        <Card className="p-8 sm:p-10 rounded-2xl flex flex-wrap items-center justify-between gap-4 bg-secondary/40">
          <div className="space-y-1 max-w-xl">
            <h2 className="font-display text-2xl font-bold text-foreground">
              Questions about onboarding your organization?
            </h2>
            <p className="text-sm text-muted-foreground">
              Reach out to our team for guidance on Brand, Agency, or Record Label setup.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => onNavigate('yellow_pages')}>
              Browse Directory
            </Button>
            <Button onClick={() => onNavigate('contact')}>
              <span>Contact UGCFYP</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
