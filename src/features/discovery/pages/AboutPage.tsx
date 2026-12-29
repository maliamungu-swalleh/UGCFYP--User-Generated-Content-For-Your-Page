import { ArrowRight } from 'lucide-react';
import type { PublicRouteKey } from '@/src/types/discovery';
import { STAGE1_ASSETS } from '@/src/features/discovery/data/profiles';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { SafeImage } from '@/src/components/ui/controls';

interface AboutPageProps {
  onNavigate: (route: PublicRouteKey) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div>
      {/* Editorial Hero */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8">
          <div className="flex flex-col justify-center space-y-5 lg:col-span-6">
            <p className="text-sm font-semibold text-primary">About UGCFYP</p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-tight text-foreground">
              A structured foundation for the global creator economy.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              UGCFYP (User Generated Content For You Platform) connects creative professionals and
              commercial organizations around clear public profiles, predictable pricing, independent
              financial accounting, and strict privacy boundaries.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button size="lg" onClick={() => onNavigate('explore')}>
                <span>Explore Profiles</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => onNavigate('how_it_works')}>
                How It Works
              </Button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="h-full min-h-[260px] overflow-hidden rounded-2xl border border-border bg-secondary">
              <SafeImage
                src={STAGE1_ASSETS.heroStudio}
                alt="UGCFYP modern creative production studio"
                fallbackTitle="About UGCFYP"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 space-y-20">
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
              body: 'Replace scattered link lists and opaque outreach with a calm, structured directory paired with accountable booking, campaign, and wallet workflows.',
            },
          ].map((item) => (
            <Card key={item.title} className="p-6 sm:p-7 space-y-2.5 rounded-2xl">
              <h2 className="font-display text-xl font-bold text-foreground">{item.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{item.body}</p>
            </Card>
          ))}
        </section>

        {/* Core Values */}
        <section className="space-y-8 border-t border-border pt-16">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Core principles
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Every product and architecture choice across UGCFYP reflects these four commitments.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-x-8 gap-y-8 md:grid-cols-2">
            {[
              {
                index: '01.',
                title: 'Open Access to Opportunity',
                detail: 'Earning opportunities are never locked behind a paid subscription. Our Free tier remains permanently viable for every member.',
              },
              {
                index: '02.',
                title: 'Clear Privacy Boundaries',
                detail: 'Public profiles expose only what belongs in public. Sensitive credentials, documents, and private financial records stay isolated by design.',
              },
              {
                index: '03.',
                title: 'Clarity Over Hype',
                detail: 'We avoid fabricated statistics, vanity follower counts, and dark-pattern growth gimmicks in favor of honest metadata and locked fees.',
              },
              {
                index: '04.',
                title: 'International Readiness',
                detail: 'Locations, languages, and multi-currency wallet support (USD, UGX, KES, NGN) are built in from day one.',
              },
            ].map((val) => (
              <div key={val.index} className="border-t border-border pt-5 space-y-2">
                <span className="font-mono text-xs font-semibold text-primary tabular-nums">{val.index}</span>
                <h3 className="font-display text-lg font-bold text-foreground">{val.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{val.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Who We Serve */}
        <section className="border-t border-border pt-16 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Who UGCFYP serves
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Two unified profile families cover the full creative and commercial ecosystem.
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Card className="p-6 space-y-3 rounded-2xl">
              <p className="text-xs font-semibold text-primary">Creative Family</p>
              <h3 className="font-display text-lg font-bold text-foreground">Creators &amp; Musicians</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Independent video directors, photographers, storytellers, composers, vocalists, and
                producers sharing portfolios, specialties, genres, and public releases.
              </p>
            </Card>
            <Card className="p-6 space-y-3 rounded-2xl">
              <p className="text-xs font-semibold text-positive">Business Family</p>
              <h3 className="font-display text-lg font-bold text-foreground">
                Brands, Agencies &amp; Record Labels
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Product companies, production agencies, talent advisors, and independent music labels
                publishing clear public identities and discovering Creative talent.
              </p>
            </Card>
          </div>
        </section>

        {/* Bottom CTA */}
        <Card className="p-8 sm:p-10 rounded-2xl flex flex-wrap items-center justify-between gap-4 bg-secondary/40">
          <div className="space-y-1 max-w-xl">
            <h2 className="font-display text-2xl font-bold text-foreground">
              Explore the platform firsthand
            </h2>
            <p className="text-sm text-muted-foreground">
              Browse public profiles or get in touch with questions about partnerships and onboarding.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => onNavigate('contact')}>
              Contact Us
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
