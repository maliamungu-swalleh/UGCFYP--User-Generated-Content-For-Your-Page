import * as React from 'react';
import {
  AlertCircle,
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  RefreshCw,
  RotateCcw,
  SearchX,
} from 'lucide-react';
import type { ExploreFilters, PublicProfile } from '@/src/types/discovery';
import { PUBLIC_PROFILES, SUBTYPE_LABELS } from '@/src/features/discovery/data/profiles';
import { filterAndSortProfiles } from '@/src/features/discovery/lib/discovery';
import { ProfileCard } from '@/src/features/discovery/components/ProfileCard';
import { YellowPagesRow } from '@/src/features/discovery/components/YellowPagesRow';
import { ProfileFilters } from '@/src/features/discovery/components/ProfileFilters';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Skeleton } from '@/src/components/ui/skeleton';
import { cn } from '@/src/lib/utils';

interface ExplorePageProps {
  profiles?: PublicProfile[];
  filters: ExploreFilters;
  savedUsernames?: string[];
  onToggleSave?: (username: string) => void;
  onFiltersChange: (patch: Partial<ExploreFilters>) => void;
  onClearFilters: () => void;
  onViewProfile: (username: string) => void;
  onOpenYellowPages?: (category?: string) => void;
  onRegister?: () => void;
}

const PAGE_SIZE = 6;

export function ExplorePage({
  profiles = PUBLIC_PROFILES,
  filters,
  savedUsernames = [],
  onToggleSave,
  onFiltersChange,
  onClearFilters,
  onViewProfile,
  onOpenYellowPages,
  onRegister,
}: ExplorePageProps) {
  const [mobileFilterOpen, setMobileFilterOpen] = React.useState(false);
  const [page, setPage] = React.useState(1);
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [viewMode, setViewMode] = React.useState<'grid' | 'directory'>('grid');
  const [savedOnly, setSavedOnly] = React.useState(false);

  const savedSet = React.useMemo(() => new Set(savedUsernames), [savedUsernames]);

  // Reset pagination whenever filters change
  React.useEffect(() => {
    setPage(1);
  }, [filters.query, filters.family, filters.subtype, filters.location, filters.language, filters.sort, savedOnly]);

  const filtered = React.useMemo(() => {
    const base = filterAndSortProfiles(profiles, filters);
    return savedOnly ? base.filter((p) => savedSet.has(p.username.toLowerCase())) : base;
  }, [profiles, filters, savedOnly, savedSet]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated: PublicProfile[] = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const activeFilterCount =
    (filters.family !== 'all' ? 1 : 0) +
    (filters.subtype !== 'all' ? 1 : 0) +
    (filters.location ? 1 : 0) +
    (filters.language ? 1 : 0) +
    (filters.sort !== 'recent' ? 1 : 0) +
    (savedOnly ? 1 : 0);

  const handleRefresh = () => {
    setErrorMsg(null);
    setLoading(true);
    window.setTimeout(() => setLoading(false), 450);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 space-y-8">
      {/* Page Header */}
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Explore Public Profiles
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            Discover completed Creative profiles (Creators and Musicians) and Business profiles
            (Brands, Agencies, and Record Labels) without signing in.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          {onOpenYellowPages && (
            <Button variant="outline" size="sm" onClick={() => onOpenYellowPages()}>
              <BookOpen className="h-4 w-4 text-warning" aria-hidden="true" />
              <span>UGCFYP Listings</span>
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh</span>
          </Button>
        </div>
      </header>

      {/* Quiet Demonstration Data Notice */}
      <p className="text-xs text-muted-foreground border-y border-border py-3">
        Demonstration dataset: profiles shown below are sample public records created to preview
        discovery, search, filtering, bookmarking, and sorting — not verified live accounts.
        Unpublished or incomplete records are automatically excluded.
      </p>

      {/* Search & Filters */}
      <ProfileFilters
        filters={filters}
        mobileOpen={mobileFilterOpen}
        onMobileOpenChange={setMobileFilterOpen}
        onChange={onFiltersChange}
        onClear={() => {
          setSavedOnly(false);
          onClearFilters();
        }}
        activeFilterCount={activeFilterCount}
      />

      {/* Result Count Summary & View Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <div className="flex flex-wrap items-center gap-3">
          <p aria-live="polite">
            Showing{' '}
            <span className="font-mono font-semibold tabular-nums text-foreground">
              {filtered.length}
            </span>{' '}
            {filtered.length === 1 ? 'public profile' : 'public profiles'}
            {filters.subtype !== 'all' ? ` · ${SUBTYPE_LABELS[filters.subtype]}` : ''}
            {filters.location ? ` · ${filters.location}` : ''}
            {filters.language ? ` · ${filters.language}` : ''}
            {savedOnly ? ' · Saved' : ''}
          </p>
          {(activeFilterCount > 0 || filters.query) && (
            <button
              type="button"
              onClick={() => {
                setSavedOnly(false);
                onClearFilters();
              }}
              className="text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              Clear all filters
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onToggleSave && (
            <Button
              type="button"
              variant={savedOnly ? 'secondary' : 'outline'}
              size="sm"
              aria-pressed={savedOnly}
              onClick={() => setSavedOnly((v) => !v)}
              className={cn(savedOnly && 'text-warning border-warning/40')}
            >
              <Bookmark className={cn('h-3.5 w-3.5', savedOnly && 'fill-current')} aria-hidden="true" />
              <span className="tabular-nums">Saved ({savedUsernames.length})</span>
            </Button>
          )}

          <div
            role="group"
            aria-label="Explore view mode"
            className="theme-control inline-flex items-center gap-1 bg-secondary p-1"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              className={cn(
                'theme-control inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors',
                viewMode === 'grid'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'directory'}
              onClick={() => setViewMode('directory')}
              className={cn(
                'theme-control inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors',
                viewMode === 'directory'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>List</span>
            </button>
          </div>
        </div>
      </div>

      {/* States: Error / Loading / Empty / Results */}
      {errorMsg ? (
        <Card className="p-10 text-center space-y-4">
          <AlertCircle className="mx-auto h-8 w-8 text-destructive" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-foreground">Unable to load profiles</h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">{errorMsg}</p>
          </div>
          <Button onClick={handleRefresh}>Try Again</Button>
        </Card>
      ) : loading ? (
        <div
          aria-busy="true"
          aria-label="Loading public profiles"
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: PAGE_SIZE }).map((_, i) => (
            <Card key={i} className="overflow-hidden rounded-xl">
              <Skeleton className="h-28 w-full rounded-none" />
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-14 w-14 rounded-full -mt-10" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-3.5 w-28" />
                </div>
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            </Card>
          ))}
        </div>
      ) : paginated.length === 0 ? (
        <Card className="p-12 text-center space-y-4">
          <SearchX className="mx-auto h-9 w-9 text-muted-foreground" aria-hidden="true" />
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-bold text-foreground">
              {savedOnly ? 'No saved profiles yet' : 'No matching profiles'}
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              {savedOnly
                ? 'Save any profile card or directory row to build your local shortlist.'
                : 'No public demonstration profiles matched your current search and filter criteria. Try broadening your query or clearing active filters.'}
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              setSavedOnly(false);
              onClearFilters();
            }}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Clear filters</span>
          </Button>
        </Card>
      ) : (
        <>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {paginated.map((profile) => (
                <ProfileCard
                  key={profile.id}
                  profile={profile}
                  saved={savedSet.has(profile.username.toLowerCase())}
                  onToggleSave={onToggleSave}
                  onViewProfile={onViewProfile}
                />
              ))}
            </div>
          ) : (
            <Card className="divide-y divide-border overflow-hidden">
              {paginated.map((profile) => (
                <YellowPagesRow
                  key={profile.id}
                  profile={profile}
                  saved={savedSet.has(profile.username.toLowerCase())}
                  onToggleSave={onToggleSave}
                  onViewProfile={onViewProfile}
                  onSelectCategory={(cat) => onOpenYellowPages?.(cat)}
                />
              ))}
            </Card>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <nav
              aria-label="Profile directory pagination"
              className="flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row"
            >
              <p className="text-xs text-muted-foreground">
                Page{' '}
                <span className="font-mono font-semibold tabular-nums text-foreground">{safePage}</span>{' '}
                of{' '}
                <span className="font-mono font-semibold tabular-nums text-foreground">{totalPages}</span>
                {' · '}
                Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of{' '}
                {filtered.length}
              </p>

              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Previous</span>
                </Button>

                {Array.from({ length: totalPages }).map((_, idx) => {
                  const num = idx + 1;
                  return (
                    <Button
                      key={num}
                      variant={num === safePage ? 'default' : 'ghost'}
                      size="sm"
                      aria-current={num === safePage ? 'page' : undefined}
                      onClick={() => {
                        setPage(num);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-9 px-0 font-mono tabular-nums"
                    >
                      {num}
                    </Button>
                  );
                })}

                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() => {
                    setPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </nav>
          )}
        </>
      )}

      {onRegister && (
        <Card className="p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-foreground">
              Want to start with a canonical UGCFYP account?
            </h2>
            <p className="text-sm text-muted-foreground">
              Preview registration with Personal baseline provisioning — free forever at $0.
            </p>
          </div>
          <Button onClick={onRegister} className="self-start sm:self-auto shrink-0">
            Create Account
          </Button>
        </Card>
      )}
    </div>
  );
}
