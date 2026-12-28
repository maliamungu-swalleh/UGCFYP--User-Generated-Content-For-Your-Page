import { ArrowLeft, Compass } from 'lucide-react';
import type { PublicRouteKey } from '@/src/types/discovery';
import { Button } from '@/src/components/ui/button';

interface NotFoundPageProps {
  missingPath?: string;
  onNavigate: (route: PublicRouteKey) => void;
}

export function NotFoundPage({ missingPath, onNavigate }: NotFoundPageProps) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6 lg:px-8 space-y-5">
      <p className="font-mono text-sm font-semibold text-primary">404</p>
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
        Page or profile not found
      </h1>
      <p className="text-base leading-relaxed text-muted-foreground">
        {missingPath
          ? `We could not find a public profile or page matching “${missingPath}”. It may be misspelled, unpublished, or removed.`
          : 'The page you requested does not exist on UGCFYP Stage 01 Guest Discovery.'}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Button onClick={() => onNavigate('explore')}>
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span>Explore Public Profiles</span>
        </Button>
        <Button variant="outline" onClick={() => onNavigate('home')}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Button>
      </div>
    </div>
  );
}
