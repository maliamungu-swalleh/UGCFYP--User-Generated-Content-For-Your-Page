import { ArrowRight } from 'lucide-react';
import type { PublicRouteKey } from '@/src/types/discovery';
import { FEATURE_CATEGORIES } from '@/src/data/siteContent';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';

interface FeaturesPageProps {
  onNavigate: (route: PublicRouteKey) => void;
}

export function FeaturesPage({ onNavigate }: FeaturesPageProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-14">
      <header className="max-w-2xl space-y-3">
        <p className="text-sm font-semibold text-primary">Platform Features</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Thoughtful structure for public discovery and future growth.
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Stage 01 delivers the public discovery website, profile directories, shareable URLs, and
          privacy boundaries. Below are the major feature categories shaping UGCFYP.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {FEATURE_CATEGORIES.map((feature) => (
          <Card key={feature.id} className="flex flex-col p-6 rounded-xl space-y-3">
            <span className="font-mono text-xs font-semibold text-primary tabular-nums">
              {feature.index}.
            </span>
            <h2 className="font-display text-xl font-bold text-foreground">{feature.title}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground flex-1">
              {feature.summary}
            </p>
            <p className="border-t border-border pt-3 text-xs font-medium text-muted-foreground">
              {feature.availability}
            </p>
          </Card>
        ))}
      </div>

      {/* Planned Scope Explanation (No authenticated features built in Stage 01) */}
      <section className="space-y-6 border-t border-border pt-12">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Architectural clarity for future stages
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Stage 01 intentionally excludes login walls, private dashboards, and payment processors
            so visitors can experience the public product foundation cleanly.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card className="p-6 space-y-2 rounded-xl">
            <h3 className="font-display text-lg font-bold text-foreground">
              Strict Public Projection Model
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Every profile displayed in Explore passes through an explicit public schema. No private
              credentials, emails, financial records, or unpublished drafts are rendered on public
              routes.
            </p>
          </Card>
          <Card className="p-6 space-y-2 rounded-xl">
            <h3 className="font-display text-lg font-bold text-foreground">
              Laravel 13 & Inertia.js Friendly
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Modular React 19 components, semantic routing, TypeScript contracts, and adaptive
              mobile drawers are organized so server-rendered Inertia props can slot in directly in
              subsequent stages.
            </p>
          </Card>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Button onClick={() => onNavigate('explore')}>
          <span>Explore Public Profiles</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button variant="outline" onClick={() => onNavigate('pricing')}>
          View Pricing
        </Button>
      </div>
    </div>
  );
}
