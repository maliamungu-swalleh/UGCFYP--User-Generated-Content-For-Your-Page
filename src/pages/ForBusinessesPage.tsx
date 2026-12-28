import { ArrowRight } from 'lucide-react';
import type { ProfileFamily, ProfileSubtype, PublicRouteKey } from '@/src/types/discovery';
import { PUBLIC_PROFILES, STAGE1_ASSETS } from '@/src/data/profiles';
import { ProfileCard } from '@/src/components/profiles/ProfileCard';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { SafeImage } from '@/src/components/ui/controls';

interface ForBusinessesPageProps {
  onNavigate: (route: PublicRouteKey) => void;
  onExplorePreset: (family: 'all' | ProfileFamily, subtype?: 'all' | ProfileSubtype) => void;
  onViewProfile: (username: string) => void;
}

export function ForBusinessesPage({
  onNavigate,
  onExplorePreset,
  onViewProfile,
}: ForBusinessesPageProps) {
  const businessSamples = PUBLIC_PROFILES.filter((p) => p.family === 'business').slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-16">
      <section className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-sm font-semibold text-positive">For Businesses</p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Clear public identity for Brands, Agencies, and Record Labels.
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            Discover Creative professionals based on real capabilities, languages, and locations —
            while presenting your organization transparently under one unified Business profile
            family.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button onClick={() => onExplorePreset('business', 'all')}>
              <span>Explore Business Profiles</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="outline" onClick={() => onExplorePreset('creative', 'all')}>
              Browse Creative Talent
            </Button>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-border bg-secondary">
            <SafeImage
              src={STAGE1_ASSETS.agencyOffice}
              alt="Modern business and creative agency office"
              fallbackTitle="For Businesses"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card className="flex flex-col p-6 rounded-2xl space-y-3">
          <p className="text-xs font-semibold text-positive">Business subtype</p>
          <h2 className="font-display text-xl font-bold text-foreground">Brands</h2>
          <p className="text-sm leading-relaxed text-muted-foreground flex-1">
            Share your industry focus, founding context, regions served, and featured public
            releases so creative talent immediately understands your aesthetic and values.
          </p>
          <Button variant="outline" size="sm" onClick={() => onExplorePreset('business', 'brand')}>
            Browse Brands
          </Button>
        </Card>

        <Card className="flex flex-col p-6 rounded-2xl space-y-3">
          <p className="text-xs font-semibold text-positive">Business subtype</p>
          <h2 className="font-display text-xl font-bold text-foreground">Agencies</h2>
          <p className="text-sm leading-relaxed text-muted-foreground flex-1">
            Present your services, creative disciplines, and multi-market experience while
            discovering specialized Creators and Musicians across languages.
          </p>
          <Button variant="outline" size="sm" onClick={() => onExplorePreset('business', 'agency')}>
            Browse Agencies
          </Button>
        </Card>

        <Card className="flex flex-col p-6 rounded-2xl space-y-3">
          <p className="text-xs font-semibold text-positive">Business subtype</p>
          <h2 className="font-display text-xl font-bold text-foreground">Record Labels</h2>
          <p className="text-sm leading-relaxed text-muted-foreground flex-1">
            Highlight your label identity, musical genres, and public catalog focus cleanly without
            exposing internal contracts or private business documents.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onExplorePreset('business', 'record_label')}
          >
            Browse Record Labels
          </Button>
        </Card>
      </section>

      <section className="space-y-6 border-t border-border pt-12">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-foreground">
              Sample Business profiles
            </h2>
            <p className="text-sm text-muted-foreground">
              Demonstration profiles showing how Brands, Agencies, and Record Labels are presented.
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
              onViewProfile={onViewProfile}
            />
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8">
        <p className="text-sm text-muted-foreground">
          Questions about onboarding your organization in future stages?
        </p>
        <Button variant="outline" onClick={() => onNavigate('contact')}>
          Contact UGCFYP
        </Button>
      </div>
    </div>
  );
}
