import {
  DIMENSION_META,
  type CompatibilityDimensionKey,
  type DimensionResult,
} from '@/src/features/matching/lib/matchingEngine';
import { cn } from '@/src/lib/utils';

const ORDER: CompatibilityDimensionKey[] = [
  'audience',
  'geographic',
  'budget',
  'niche',
  'deliverable',
];

function scoreToneClass(score: number): string {
  if (score >= 80) return 'bg-positive';
  if (score >= 64) return 'bg-primary';
  return 'bg-warning';
}

function scoreTextClass(score: number): string {
  if (score >= 80) return 'text-positive';
  if (score >= 64) return 'text-primary';
  return 'text-warning';
}

interface CompatibilityBreakdownProps {
  dimensions: Record<CompatibilityDimensionKey, DimensionResult>;
  compact?: boolean;
}

export function CompatibilityBreakdown({
  dimensions,
  compact = false,
}: CompatibilityBreakdownProps) {
  if (compact) {
    return (
      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-5">
        {ORDER.map((key) => {
          const item = dimensions[key];
          return (
            <div key={key} className="space-y-1 min-w-0">
              <div className="flex items-center justify-between gap-1 text-[11px]">
                <span className="truncate text-muted-foreground">
                  {DIMENSION_META[key].shortLabel}
                </span>
                <span
                  className={cn(
                    'font-mono font-semibold tabular-nums shrink-0',
                    scoreTextClass(item.score),
                  )}
                >
                  {item.score}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className={cn('h-full rounded-full transition-all duration-300', scoreToneClass(item.score))}
                  style={{ width: `${item.score}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {ORDER.map((key) => {
        const item = dimensions[key];
        return (
          <div key={key} className="space-y-1.5 border-b border-border pb-3.5 last:border-b-0 last:pb-0">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">{item.label}</p>
                <p className="text-xs text-muted-foreground">{DIMENSION_META[key].description}</p>
              </div>
              <span
                className={cn(
                  'font-mono text-base font-bold tabular-nums shrink-0',
                  scoreTextClass(item.score),
                )}
              >
                {item.score}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className={cn('h-full rounded-full transition-all duration-300', scoreToneClass(item.score))}
                style={{ width: `${item.score}%` }}
              />
            </div>
            <p className="text-xs text-foreground/90">{item.summary}</p>
            {item.gapNote && (
              <p className="text-xs text-warning">{item.gapNote}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
