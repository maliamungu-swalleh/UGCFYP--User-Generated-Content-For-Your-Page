import * as React from 'react';
import { ArrowDown, RefreshCw } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Skeleton } from '@/src/components/ui/skeleton';
import { cn } from '@/src/lib/utils';

export interface InfiniteFeedProps<T> {
  items: T[];
  hasMore?: boolean;
  isLoadingMore?: boolean;
  isRefreshing?: boolean;
  /** Mirrors Inertia v2 `WhenVisible` / `router.reload({ only: [...] })` callback */
  onLoadMore?: () => void | Promise<void>;
  /** Triggered by mobile touch pull-to-refresh or manual Refresh button */
  onRefresh?: () => void | Promise<void>;
  renderItem: (item: T, index: number) => React.ReactNode;
  keyExtractor: (item: T, index: number) => string;
  emptyState?: React.ReactNode;
  skeletonCount?: number;
  renderSkeleton?: () => React.ReactNode;
  className?: string;
  listClassName?: string;
  refreshLabel?: string;
  showRefreshHeader?: boolean;
  /** Scroll distance threshold before sentinel triggers `onLoadMore` */
  bufferPx?: number;
}

const PULL_THRESHOLD_PX = 68;

function DefaultFeedSkeleton() {
  return (
    <div className="space-y-2.5 rounded-lg border border-border bg-card p-5">
      <Skeleton className="h-3 w-28" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-3.5 w-full" />
    </div>
  );
}

/**
 * Native-feeling InfiniteFeed (Inertia v2 `WhenVisible` + pull-to-refresh pattern):
 * - Touch pull-to-refresh gesture on mobile when scrolled to top.
 * - Accessible manual Refresh button for desktop and keyboard users.
 * - IntersectionObserver sentinel mirroring Inertia `<WhenVisible buffer={...} />`.
 * - Skeleton placeholders during initial refresh or pagination loads.
 */
export function InfiniteFeed<T>({
  items,
  hasMore = false,
  isLoadingMore = false,
  isRefreshing = false,
  onLoadMore,
  onRefresh,
  renderItem,
  keyExtractor,
  emptyState,
  skeletonCount = 3,
  renderSkeleton,
  className,
  listClassName,
  refreshLabel = 'Refresh',
  showRefreshHeader = true,
  bufferPx = 220,
}: InfiniteFeedProps<T>) {
  const sentinelRef = React.useRef<HTMLDivElement | null>(null);
  const startYRef = React.useRef<number | null>(null);
  const [pullDistance, setPullDistance] = React.useState(0);
  const loadingLockRef = React.useRef(false);

  React.useEffect(() => {
    if (!hasMore || !onLoadMore || isLoadingMore) return;
    const target = sentinelRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((entry) => entry.isIntersecting);
        if (hit && !loadingLockRef.current) {
          loadingLockRef.current = true;
          Promise.resolve(onLoadMore()).finally(() => {
            loadingLockRef.current = false;
          });
        }
      },
      { rootMargin: `0px 0px ${bufferPx}px 0px`, threshold: 0.01 },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, onLoadMore, isLoadingMore, bufferPx, items.length]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!onRefresh || isRefreshing) return;
    if (window.scrollY <= 4) {
      startYRef.current = e.touches[0].clientY;
    } else {
      startYRef.current = null;
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!onRefresh || isRefreshing || startYRef.current === null) return;
    const delta = e.touches[0].clientY - startYRef.current;
    if (delta > 0 && window.scrollY <= 4) {
      setPullDistance(Math.min(delta * 0.55, 96));
    } else {
      setPullDistance(0);
    }
  };

  const handleTouchEnd = () => {
    if (!onRefresh || startYRef.current === null) {
      setPullDistance(0);
      return;
    }
    const shouldRefresh = pullDistance >= PULL_THRESHOLD_PX;
    startYRef.current = null;
    setPullDistance(0);
    if (shouldRefresh && !isRefreshing) {
      void onRefresh();
    }
  };

  const readyToRelease = pullDistance >= PULL_THRESHOLD_PX;

  return (
    <div
      className={cn('space-y-4', className)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Touch pull-to-refresh indicator */}
      {onRefresh && (pullDistance > 6 || isRefreshing) && (
        <div
          className="flex items-center justify-center gap-2 overflow-hidden text-xs font-medium text-muted-foreground transition-[height] duration-150"
          style={{ height: isRefreshing ? 36 : Math.min(pullDistance, 44) }}
          aria-live="polite"
        >
          {isRefreshing ? (
            <>
              <RefreshCw className="h-3.5 w-3.5 animate-spin text-primary" />
              <span>Refreshing...</span>
            </>
          ) : (
            <>
              <ArrowDown
                className={cn(
                  'h-3.5 w-3.5 transition-transform',
                  readyToRelease && 'rotate-180 text-primary',
                )}
              />
              <span>{readyToRelease ? 'Release to refresh' : 'Pull to refresh'}</span>
            </>
          )}
        </div>
      )}

      {/* Manual refresh bar (accessible on desktop & keyboard) */}
      {showRefreshHeader && onRefresh && (
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="tabular-nums">
            {items.length} {items.length === 1 ? 'record' : 'records'}
            {hasMore ? ' · scroll for more' : ''}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isRefreshing}
            onClick={() => void onRefresh()}
            className="h-8 px-2.5 text-xs"
          >
            <RefreshCw className={cn('h-3.5 w-3.5', isRefreshing && 'animate-spin')} />
            <span>{isRefreshing ? 'Refreshing...' : refreshLabel}</span>
          </Button>
        </div>
      )}

      {/* Main list or empty/refresh skeleton */}
      {isRefreshing && items.length === 0 ? (
        <div className={cn('space-y-3', listClassName)} aria-busy="true">
          {Array.from({ length: skeletonCount }).map((_, idx) => (
            <React.Fragment key={idx}>
              {renderSkeleton ? renderSkeleton() : <DefaultFeedSkeleton />}
            </React.Fragment>
          ))}
        </div>
      ) : items.length === 0 ? (
        emptyState ?? null
      ) : (
        <div className={cn(isRefreshing && 'opacity-70 transition-opacity', listClassName)}>
          {items.map((item, index) => (
            <React.Fragment key={keyExtractor(item, index)}>
              {renderItem(item, index)}
            </React.Fragment>
          ))}
        </div>
      )}

      {/* Inertia v2 WhenVisible-compatible sentinel */}
      {(hasMore || isLoadingMore) && (
        <div ref={sentinelRef} className="space-y-3 pt-1" aria-busy={isLoadingMore}>
          {isLoadingMore ? (
            Array.from({ length: Math.min(skeletonCount, 2) }).map((_, idx) => (
              <React.Fragment key={idx}>
                {renderSkeleton ? renderSkeleton() : <DefaultFeedSkeleton />}
              </React.Fragment>
            ))
          ) : (
            <div className="flex justify-center">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onLoadMore && void onLoadMore()}
              >
                Load more
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
