import { ArrowRight } from 'lucide-react';
import type { ProfileFamily, ProfileSubtype, PublicRouteKey } from '@/src/types/discovery';
import { PUBLIC_PROFILES, STAGE1_ASSETS } from '@/src/data/profiles';
import { ProfileCard } from '@/src/components/profiles/ProfileCard';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { SafeImage } from '@/src/components/ui/controls';

interface ForCreativesPageProps {
  onNavigate: (route: PublicRouteKey) => void;
  onExplorePreset: (family: 'all' | ProfileFamily, subtype?: 'all' | ProfileSubtype) => void;
  onViewProfile: (username: string) => void;
}

export function ForCreativesPage({
  onNavigate,
  onExplorePreset,
  onViewProfile,
}: ForCreativesPageProps) {
  const creativeSamples = PUBLIC_PROFILES.filter((p) => p.family === 'creative').slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-16">
      <section className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-sm font-semibold text-primary">For Creatives</p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            One Creative home for Creators and Musicians.
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            Showcase your craft with clarity instead of chasing noisy social feeds. UGCFYP groups
            Creators and Musicians under the Creative profile family so businesses can evaluate
            specialties, niches, genres, and completed work directly.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button onClick={() => onExplorePreset('creative', 'all')}>
              <span>Explore Creative Profiles</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="outline" onClick={() => onNavigate('pricing')}>
              See Free ($0) Plan
            </Button>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-border bg-secondary">
            <SafeImage
              src={STAGE1_ASSETS.creativeShowcase}
              alt="Creator and musician workspace showcase"
              fallbackTitle="For Creatives"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card className="p-6 sm:p-8 rounded-2xl space-y-4">
          <p className="text-xs font-semibold text-primary">Creative subtype</p>
          <h2 className="font-display text-2xl font-bold text-foreground">Creators</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Built for short-form video directors, photographers, visual storytellers, and product
            demonstrators. Organize your content specialties, categories, niches, languages, and
            public portfolio pieces cleanly.
          </p>
          <ul className="space-y-2 border-t border-border pt-4 text-sm text-foreground/90">
            <li>Dedicated content specialties and niche tags</li>
            <li>Public portfolio showcase with format context</li>
            <li>Shareable /@username profile URL with social preview</li>
          </ul>
          <Button variant="outline" size="sm" onClick={() => onExplorePreset('creative', 'creator')}>
            Browse Creators
          </Button>
        </Card>

        <Card className="p-6 sm:p-8 rounded-2xl space-y-4">
          <p className="text-xs font-semibold text-primary">Creative subtype</p>
          <h2 className="font-display text-2xl font-bold text-foreground">Musicians</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Built for composers, vocalists, producers, and instrumentalists. Share music genres,
            featured releases, label affiliations, and public audio showcases ready for discovery by
            brands, agencies, and record labels.
          </p>
          <ul className="space-y-2 border-t border-border pt-4 text-sm text-foreground/90">
            <li>Genre, primary role, and release overview</li>
            <li>Optional record label affiliation display</li>
            <li>Direct public streaming and showcase links</li>
          </ul>
          <Button variant="outline" size="sm" onClick={() => onExplorePreset('creative', 'musician')}>
            Browse Musicians
          </Button>
        </Card>
      </section>

      <section className="space-y-6 border-t border-border pt-12">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-foreground">
              Sample Creative profiles
            </h2>
            <p className="text-sm text-muted-foreground">
              Demonstration profiles illustrating how Creators and Musicians appear to guests.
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
              onViewProfile={onViewProfile}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
