import * as React from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SearchX,
} from 'lucide-react';
import type { ProfileFamily, ProfileSortOption, ProfileSubtype, PublicProfile, PublicRouteKey } from '@/src/types/discovery';
import {
  AVAILABLE_LANGUAGES,
  AVAILABLE_LOCATIONS,
  FAMILY_LABELS,
  FAMILY_SUBTYPES,
  PUBLIC_PROFILES,
  SUBTYPE_LABELS,
  buildCategoryIndex,
} from '@/src/features/discovery/data/profiles';
import { ProfileCard } from '@/src/features/discovery/components/ProfileCard';
import { YellowPagesRow } from '@/src/features/discovery/components/YellowPagesRow';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label, Select } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface YellowPagesPageProps {
  profiles?: PublicProfile[];
  initialCategory?: string;
  isAuthenticated?: boolean;
  savedUsernames: string[];
  onToggleSave: (username: string) => void;
  onViewProfile: (username: string) => void;
  onNavigate: (route: PublicRouteKey) => void;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function YellowPagesPage({
  profiles = PUBLIC_PROFILES,
  initialCategory = '',
  isAuthenticated = false,
  savedUsernames,
  onToggleSave,
  onViewProfile,
  onNavigate,
}: YellowPagesPageProps) {
  const [query, setQuery] = React.useState('');
  const [family, setFamily] = React.useState<'all' | ProfileFamily>('all');
  const [subtype, setSubtype] = React.useState<'all' | ProfileSubtype>('all');
  const [category, setCategory] = React.useState(initialCategory);
  const [letter, setLetter] = React.useState<string>('');
  const [location, setLocation] = React.useState('');
  const [language, setLanguage] = React.useState('');
  const [sort, setSort] = React.useState<ProfileSortOption>('name_asc');
  const [savedOnly, setSavedOnly] = React.useState(false);
  const [viewMode, setViewMode] = React.useState<'directory' | 'grid'>('directory');

  React.useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  const savedSet = React.useMemo(() => new Set(savedUsernames), [savedUsernames]);

  const categoryIndex = React.useMemo(() => buildCategoryIndex(profiles), [profiles]);

  const citiesCount = React.useMemo(
    () => new Set(profiles.filter((p) => p.locationVisible && p.location).map((p) => p.location)).size,
    [profiles],
  );

  // Profiles filtered by everything EXCEPT letter so the A-Z index shows live reachable letters
  const preLetterFiltered = React.useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^@/, '');
    return profiles.filter((p) => {
      if (family !== 'all' && p.family !== family) return false;
      if (subtype !== 'all' && p.subtype !== subtype) return false;
      if (category && p.primaryCategory !== category) return false;
      if (location && (!p.locationVisible || p.location !== location)) return false;
      if (language && !p.languages.includes(language)) return false;
      if (savedOnly && !savedSet.has(p.username.toLowerCase())) return false;
      if (!q) return true;
      const hay = [
        p.displayName,
        p.handle,
        p.username,
        p.primaryCategory,
        p.shortBio,
        p.locationVisible ? p.location : '',
        ...p.categories,
        ...p.niches,
        ...p.genres,
        ...(p.specialties ?? []),
        ...(p.services ?? []),
        ...(p.catalogFocus ?? []),
        p.businessInfo?.industry ?? '',
        p.musicInfo?.primaryRole ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [profiles, query, family, subtype, category, location, language, savedOnly, savedSet]);

  const letterCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    for (const ch of ALPHABET) counts[ch] = 0;
    for (const p of preLetterFiltered) {
      const normalized = p.displayName
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .charAt(0)
        .toUpperCase();
      if (counts[normalized] !== undefined) {
        counts[normalized] += 1;
      }
    }
    return counts;
  }, [preLetterFiltered]);

  const filtered = React.useMemo(() => {
    const items = letter
      ? preLetterFiltered.filter((p) => {
          const normalized = p.displayName
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .charAt(0)
            .toUpperCase();
          return normalized === letter;
        })
      : preLetterFiltered;

    const sorted = [...items];
    if (sort === 'name_asc') {
      sorted.sort((a, b) => a.displayName.localeCompare(b.displayName));
    } else if (sort === 'name_desc') {
      sorted.sort((a, b) => b.displayName.localeCompare(a.displayName));
    } else if (sort === 'showcase_desc') {
      sorted.sort(
        (a, b) => b.portfolio.length - a.portfolio.length || a.displayName.localeCompare(b.displayName),
      );
    } else {
      sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }
    return sorted;
  }, [preLetterFiltered, letter, sort]);

  // Group directory rows by first letter when sorted alphabetically A–Z
  const groupedByLetter = React.useMemo(() => {
    if (sort !== 'name_asc' || viewMode !== 'directory') return null;
    const groups = new Map<string, PublicProfile[]>();
    for (const item of filtered) {
      const first = item.displayName
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .charAt(0)
        .toUpperCase();
      const key = /[A-Z]/.test(first) ? first : '#';
      const arr = groups.get(key) ?? [];
      arr.push(item);
      groups.set(key, arr);
    }
    return Array.from(groups.entries());
  }, [filtered, sort, viewMode]);

  const availableSubtypes: ProfileSubtype[] =
    family === 'all'
      ? [...FAMILY_SUBTYPES.creative, ...FAMILY_SUBTYPES.business]
      : FAMILY_SUBTYPES[family];

  const hasFilters = Boolean(
    query || family !== 'all' || subtype !== 'all' || category || letter || location || language || savedOnly,
  );

  const resetAll = () => {
    setQuery('');
    setFamily('all');
    setSubtype('all');
    setCategory('');
    setLetter('');
    setLocation('');
    setLanguage('');
    setSavedOnly(false);
    setSort('name_asc');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 space-y-10">
      {/* Header */}
      <header className="flex flex-col gap-6 border-b border-border pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-warning">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>UGCFYP Yellow Pages</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Creative &amp; Business Directory
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            Scan categorized listings for Creators, Musicians, Brands, Agencies, and Record Labels.
            Jump by industry or A–Z index, save a shortlist locally, and open full /@username
            profiles without signing in.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          <Button variant="outline" size="sm" onClick={() => onNavigate('explore')}>
            Open Explore
          </Button>
          <Button
            size="sm"
            onClick={() => onNavigate(isAuthenticated ? 'account' : 'register')}
          >
            <span>{isAuthenticated ? 'Manage Listing' : 'Add Your Listing'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </header>

      {/* Live Directory Summary Strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Public Listings', value: profiles.length },
          { label: 'Categories', value: categoryIndex.length },
          { label: 'Cities Represented', value: citiesCount },
          { label: 'Saved Shortlist', value: savedUsernames.length },
        ].map((metric) => (
          <Card key={metric.label} className="p-4 sm:p-5 space-y-1">
            <p className="text-xs font-medium text-muted-foreground">{metric.label}</p>
            <p className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums text-foreground">
              {metric.value}
            </p>
          </Card>
        ))}
      </div>

      {/* Category Index Cards */}
      <section aria-labelledby="yp-categories" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="yp-categories" className="font-display text-xl font-bold text-foreground">
            Browse by category
          </h2>
          {category && (
            <button
              type="button"
              onClick={() => setCategory('')}
              className="text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              Show all categories
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categoryIndex.map((entry) => {
            const active = category === entry.category;
            return (
              <button
                key={entry.category}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory((cur) => (cur === entry.category ? '' : entry.category))}
                className={cn(
                  'theme-card flex flex-col items-start gap-1.5 border p-4 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active
                    ? 'border-warning bg-warning/10'
                    : 'border-border bg-card hover:bg-secondary/50',
                )}
              >
                <div className="flex w-full items-baseline justify-between gap-2">
                  <span className="font-display text-sm font-bold text-foreground truncate">
                    {entry.category}
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-warning shrink-0">
                    {entry.count}
                  </span>
                </div>
                <p className="text-[11px] font-medium text-muted-foreground">
                  {entry.families.map((f) => FAMILY_LABELS[f]).join(' · ')}
                </p>
                <p className="text-xs text-muted-foreground truncate w-full">
                  {entry.sampleNames.join(', ')}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Search, Filters & View Controls */}
      <section aria-label="Directory controls" className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-xl">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, category, service, genre, city, or @handle..."
              aria-label="Search Yellow Pages directory"
              className="pl-9 h-11"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Family Segmented */}
            <div
              role="group"
              aria-label="Filter by family"
              className="theme-control inline-flex items-center gap-1 bg-secondary p-1"
            >
              {(
                [
                  ['all', 'All'],
                  ['creative', 'Creative'],
                  ['business', 'Business'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  aria-pressed={family === val}
                  onClick={() => {
                    setFamily(val);
                    if (
                      val !== 'all' &&
                      subtype !== 'all' &&
                      !FAMILY_SUBTYPES[val].includes(subtype)
                    ) {
                      setSubtype('all');
                    }
                  }}
                  className={cn(
                    'theme-control px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors',
                    family === val
                      ? 'bg-card text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Saved shortlist toggle */}
            <Button
              type="button"
              variant={savedOnly ? 'secondary' : 'outline'}
              size="sm"
              aria-pressed={savedOnly}
              onClick={() => setSavedOnly((v) => !v)}
              className={cn('h-10', savedOnly && 'text-warning border-warning/40')}
            >
              <Bookmark className={cn('h-4 w-4', savedOnly && 'fill-current')} aria-hidden="true" />
              <span className="tabular-nums">Saved ({savedUsernames.length})</span>
            </Button>

            {/* View mode toggle */}
            <div
              role="group"
              aria-label="Directory view mode"
              className="theme-control inline-flex items-center gap-1 bg-secondary p-1"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'directory'}
                onClick={() => setViewMode('directory')}
                className={cn(
                  'theme-control inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors',
                  viewMode === 'directory'
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Directory</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
                className={cn(
                  'theme-control inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors',
                  viewMode === 'grid'
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cards</span>
              </button>
            </div>
          </div>
        </div>

        {/* Secondary Selectors */}
        <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-3 space-y-1.5">
            <Label htmlFor="yp-subtype">Subtype</Label>
            <Select
              id="yp-subtype"
              value={subtype}
              onChange={(e) => setSubtype(e.target.value as 'all' | ProfileSubtype)}
            >
              <option value="all">
                {family === 'all' ? 'All subtypes' : `All ${family} subtypes`}
              </option>
              {availableSubtypes.map((sub) => (
                <option key={sub} value={sub}>
                  {SUBTYPE_LABELS[sub]}
                </option>
              ))}
            </Select>
          </div>
          <div className="lg:col-span-3 space-y-1.5">
            <Label htmlFor="yp-location">City / Location</Label>
            <Select
              id="yp-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            >
              <option value="">All locations</option>
              {AVAILABLE_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </Select>
          </div>
          <div className="lg:col-span-2 space-y-1.5">
            <Label htmlFor="yp-language">Language</Label>
            <Select
              id="yp-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="">All languages</option>
              {AVAILABLE_LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </Select>
          </div>
          <div className="lg:col-span-2 space-y-1.5">
            <Label htmlFor="yp-sort">Sort</Label>
            <Select
              id="yp-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as ProfileSortOption)}
            >
              <option value="name_asc">Name (A–Z)</option>
              <option value="name_desc">Name (Z–A)</option>
              <option value="recent">Recently updated</option>
              <option value="showcase_desc">Most showcases</option>
            </Select>
          </div>
          <div className="lg:col-span-2">
            <Button
              type="button"
              variant="ghost"
              disabled={!hasFilters}
              onClick={resetAll}
              className="w-full"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset</span>
            </Button>
          </div>
        </div>

        {/* A–Z Alphabetical Jump Index */}
        <nav
          aria-label="Alphabetical index"
          className="overflow-x-auto pb-1"
        >
          <div className="inline-flex min-w-max items-center gap-1 rounded-xl border border-border bg-card p-1.5">
            <button
              type="button"
              aria-pressed={!letter}
              onClick={() => setLetter('')}
              className={cn(
                'h-8 rounded-lg px-2.5 text-xs font-semibold cursor-pointer transition-colors',
                !letter
                  ? 'bg-warning/15 text-warning'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary',
              )}
            >
              All
            </button>
            {ALPHABET.map((ch) => {
              const count = letterCounts[ch] ?? 0;
              const active = letter === ch;
              return (
                <button
                  key={ch}
                  type="button"
                  disabled={count === 0}
                  aria-pressed={active}
                  title={count > 0 ? `${ch} (${count} listing${count === 1 ? '' : 's'})` : `${ch} (none)`}
                  onClick={() => setLetter((cur) => (cur === ch ? '' : ch))}
                  className={cn(
                    'h-8 w-8 rounded-lg font-mono text-xs font-semibold transition-colors',
                    active
                      ? 'bg-warning/15 text-warning cursor-pointer'
                      : count > 0
                        ? 'text-foreground hover:bg-secondary cursor-pointer'
                        : 'text-muted-foreground/35 cursor-not-allowed',
                  )}
                >
                  {ch}
                </button>
              );
            })}
          </div>
        </nav>
      </section>

      {/* Result Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <p aria-live="polite">
          Showing{' '}
          <span className="font-mono font-semibold tabular-nums text-foreground">
            {filtered.length}
          </span>{' '}
          {filtered.length === 1 ? 'listing' : 'listings'}
          {category ? ` · ${category}` : ''}
          {letter ? ` · Starting with "${letter}"` : ''}
          {savedOnly ? ' · Saved shortlist' : ''}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={resetAll}
            className="text-xs font-semibold text-primary hover:underline cursor-pointer"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <Card className="p-12 text-center space-y-4">
          <SearchX className="mx-auto h-9 w-9 text-muted-foreground" aria-hidden="true" />
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-bold text-foreground">
              {savedOnly ? 'No saved listings yet' : 'No matching Yellow Pages listings'}
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              {savedOnly
                ? 'Tap Save on any Creative or Business listing to build your local browser shortlist.'
                : 'Try clearing a category, letter, or search filter to browse more public profiles.'}
            </p>
          </div>
          <Button variant="outline" onClick={resetAll}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset filters</span>
          </Button>
        </Card>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((profile) => (
            <ProfileCard
              key={profile.id}
              profile={profile}
              saved={savedSet.has(profile.username.toLowerCase())}
              onToggleSave={onToggleSave}
              onViewProfile={onViewProfile}
            />
          ))}
        </div>
      ) : groupedByLetter ? (
        <div className="space-y-6">
          {groupedByLetter.map(([groupKey, items]) => (
            <section key={groupKey} aria-label={`Listings starting with ${groupKey}`} className="space-y-2">
              <div className="flex items-baseline justify-between border-b border-border pb-2 px-1">
                <h3 className="font-display text-xl font-extrabold text-warning">{groupKey}</h3>
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {items.length} {items.length === 1 ? 'listing' : 'listings'}
                </span>
              </div>
              <Card className="divide-y divide-border overflow-hidden">
                {items.map((profile) => (
                  <YellowPagesRow
                    key={profile.id}
                    profile={profile}
                    saved={savedSet.has(profile.username.toLowerCase())}
                    onToggleSave={onToggleSave}
                    onViewProfile={onViewProfile}
                    onSelectCategory={(cat) => setCategory(cat)}
                  />
                ))}
              </Card>
            </section>
          ))}
        </div>
      ) : (
        <Card className="divide-y divide-border overflow-hidden">
          {filtered.map((profile) => (
            <YellowPagesRow
              key={profile.id}
              profile={profile}
              saved={savedSet.has(profile.username.toLowerCase())}
              onToggleSave={onToggleSave}
              onViewProfile={onViewProfile}
              onSelectCategory={(cat) => setCategory(cat)}
            />
          ))}
        </Card>
      )}

      {/* Privacy & Dataset Note */}
      <p className="text-xs text-muted-foreground border-t border-border pt-6">
        Demonstration dataset: listings contain only public-safe demonstration records (names,
        handles, categories, specialties, cities, languages, websites, and showcases). Private
        emails, credentials, wallets, and unpublished drafts are excluded. Bookmarks are stored
        locally in your browser.
      </p>
    </div>
  );
}
