import { ArrowRight } from 'lucide-react';
import type { PublicRouteKey } from '@/src/types/discovery';
import { STAGE1_ASSETS } from '@/src/data/profiles';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { SafeImage } from '@/src/components/ui/controls';

interface AboutPageProps {
  onNavigate: (route: PublicRouteKey) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-16">
      {/* Intro */}
      <section className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-sm font-semibold text-primary">About UGCFYP</p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            A structured foundation for the global creator economy.
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            UGCFYP (User Generated Content For You Platform) is designed to connect creative
            professionals and commercial organizations around clear public profiles, predictable
            pricing, and strong privacy boundaries — free from social-feed algorithms.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button onClick={() => onNavigate('explore')}>
              <span>Explore Profiles</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="outline" onClick={() => onNavigate('how_it_works')}>
              How It Works
            </Button>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-border bg-secondary">
            <SafeImage
              src={STAGE1_ASSETS.heroStudio}
              alt="UGCFYP modern creative production studio"
              fallbackTitle="About UGCFYP"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Mission, Vision, Purpose */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {[
          {
            title: 'Mission',
            body: 'Make professional discovery between Creative talent and Businesses straightforward, respectful of privacy, and open regardless of subscription tier.',
          },
          {
            title: 'Vision',
            body: 'An international creator economy where independent Creators, Musicians, Brands, Agencies, and Record Labels operate from transparent identities rather than popularity contests.',
          },
          {
            title: 'Purpose',
            body: 'Replace scattered link lists and opaque outreach with a calm, structured directory built for long-term commercial clarity and future workflow extensibility.',
          },
        ].map((item) => (
          <Card key={item.title} className="p-6 space-y-2.5 rounded-xl">
            <h2 className="font-display text-xl font-bold text-foreground">{item.title}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">{item.body}</p>
          </Card>
        ))}
      </section>

      {/* Values */}
      <section className="space-y-6 border-t border-border pt-12">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Core values
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Every design and architecture decision in Stage 01 reflects these principles.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {[
            {
              index: '01',
              title: 'Open Access to Opportunity',
              detail: 'Earning opportunities must never be locked behind a paid subscription. Our Free tier remains permanently viable.',
            },
            {
              index: '02',
              title: 'Clear Privacy Boundaries',
              detail: 'Public profiles expose only what belongs in public. Sensitive records stay separated from public discovery by design.',
            },
            {
              index: '03',
              title: 'Clarity Over Hype',
              detail: 'We avoid fabricated statistics, vanity follower counts, and dark-pattern growth gimmicks in favor of honest metadata.',
            },
            {
              index: '04',
              title: 'International Readiness',
              detail: 'Locations, languages, and cross-border specializations are first-class attributes across every profile family.',
            },
          ].map((val) => (
            <div key={val.index} className="border-t border-border pt-5 space-y-2">
              <span className="font-mono text-xs font-semibold text-primary">{val.index}.</span>
              <h3 className="font-display text-lg font-bold text-foreground">{val.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{val.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Audience & Platform Overview */}
      <section className="border-t border-border pt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Who UGCFYP serves
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Two top-level profile families cover the full creative and commercial ecosystem.
          </p>
        </div>
        <div className="lg:col-span-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Card className="p-6 space-y-3 rounded-xl">
            <p className="text-xs font-semibold text-primary">Creative Family</p>
            <h3 className="font-display text-lg font-bold text-foreground">Creators & Musicians</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Independent video directors, photographers, storytellers, composers, vocalists, and
              producers sharing portfolios, specialties, genres, and public releases.
            </p>
          </Card>
          <Card className="p-6 space-y-3 rounded-xl">
            <p className="text-xs font-semibold text-positive">Business Family</p>
            <h3 className="font-display text-lg font-bold text-foreground">
              Brands, Agencies & Record Labels
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Product companies, production agencies, talent advisors, and independent music labels
              publishing clear public identities and discovering Creative talent.
            </p>
          </Card>
        </div>
      </section>
    </div>
  );
}
