import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import type { ExploreFilters, ProfileFamily, ProfileSubtype } from '@/src/types/discovery';
import { AVAILABLE_LANGUAGES, AVAILABLE_LOCATIONS, FAMILY_SUBTYPES, SUBTYPE_LABELS } from '@/src/features/discovery/data/profiles';
import { Button } from '@/src/components/ui/button';
import { Input, Label, Select } from '@/src/components/ui/input';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { cn } from '@/src/lib/utils';

interface ProfileFiltersProps {
  filters: ExploreFilters;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
  onChange: (patch: Partial<ExploreFilters>) => void;
  onClear: () => void;
  activeFilterCount: number;
}

export function ProfileFilters({
  filters,
  mobileOpen,
  onMobileOpenChange,
  onChange,
  onClear,
  activeFilterCount,
}: ProfileFiltersProps) {
  const availableSubtypes: ProfileSubtype[] =
    filters.family === 'all'
      ? [...FAMILY_SUBTYPES.creative, ...FAMILY_SUBTYPES.business]
      : FAMILY_SUBTYPES[filters.family];

  const handleFamilySelect = (family: 'all' | ProfileFamily) => {
    const validSubtypes = family === 'all' ? null : FAMILY_SUBTYPES[family];
    const nextSubtype =
      filters.subtype !== 'all' && validSubtypes && !validSubtypes.includes(filters.subtype)
        ? 'all'
        : filters.subtype;
    onChange({ family, subtype: nextSubtype });
  };

  return (
    <div className="space-y-4">
      {/* Primary search + Family tabs + Mobile filter trigger */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Search Input */}
        <div className="relative flex-1 max-w-xl">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={filters.query}
            onChange={(e) => onChange({ query: e.target.value })}
            placeholder="Search handle, name, category, niche, or genre..."
            aria-label="Search public profiles"
            className="pl-9 h-11"
          />
        </div>

        {/* Interactive Family Segmented Control */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter by profile family"
            className="theme-control inline-flex items-center gap-1 bg-secondary p-1"
          >
            {(
              [
                ['all', 'All'],
                ['creative', 'Creative'],
                ['business', 'Business'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={filters.family === value}
                onClick={() => handleFamilySelect(value)}
                className={cn(
                  'theme-control px-3.5 py-2 text-xs font-semibold transition-all duration-150 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
                  filters.family === value
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <Button
            variant="outline"
            onClick={() => onMobileOpenChange(true)}
            className="lg:hidden h-11"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
          </Button>
        </div>
      </div>

      {/* Desktop Secondary Filters */}
      <div className="hidden lg:grid grid-cols-12 gap-3 items-end rounded-xl border border-border bg-card p-4">
        <div className="col-span-3 space-y-1.5">
          <Label htmlFor="filter-subtype">Profile subtype</Label>
          <Select
            id="filter-subtype"
            value={filters.subtype}
            onChange={(e) => onChange({ subtype: e.target.value as ExploreFilters['subtype'] })}
          >
            <option value="all">
              {filters.family === 'all' ? 'All subtypes' : `All ${filters.family} subtypes`}
            </option>
            {availableSubtypes.map((sub) => (
              <option key={sub} value={sub}>
                {SUBTYPE_LABELS[sub]}
              </option>
            ))}
          </Select>
        </div>

        <div className="col-span-3 space-y-1.5">
          <Label htmlFor="filter-location">Location</Label>
          <Select
            id="filter-location"
            value={filters.location}
            onChange={(e) => onChange({ location: e.target.value })}
          >
            <option value="">All locations</option>
            {AVAILABLE_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </Select>
        </div>

        <div className="col-span-2 space-y-1.5">
          <Label htmlFor="filter-language">Language</Label>
          <Select
            id="filter-language"
            value={filters.language}
            onChange={(e) => onChange({ language: e.target.value })}
          >
            <option value="">All languages</option>
            {AVAILABLE_LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </Select>
        </div>

        <div className="col-span-2 space-y-1.5">
          <Label htmlFor="filter-sort">Sort by</Label>
          <Select
            id="filter-sort"
            value={filters.sort}
            onChange={(e) => onChange({ sort: e.target.value as ExploreFilters['sort'] })}
          >
            <option value="recent">Recently updated</option>
            <option value="name_asc">Name (A–Z)</option>
            <option value="name_desc">Name (Z–A)</option>
            <option value="showcase_desc">Most showcases</option>
          </Select>
        </div>

        <div className="col-span-2 flex justify-end">
          <Button
            variant="ghost"
            onClick={onClear}
            disabled={activeFilterCount === 0 && !filters.query}
            className="w-full"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Clear filters</span>
          </Button>
        </div>
      </div>

      {/* Mobile Adaptive Drawer/Dialog Filters */}
      <AdaptiveModal
        open={mobileOpen}
        onOpenChange={onMobileOpenChange}
        title="Filter public profiles"
        description="Narrow results by subtype, location, language, or sort order."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="m-filter-subtype">Profile subtype</Label>
            <Select
              id="m-filter-subtype"
              value={filters.subtype}
              onChange={(e) => onChange({ subtype: e.target.value as ExploreFilters['subtype'] })}
            >
              <option value="all">
                {filters.family === 'all' ? 'All subtypes' : `All ${filters.family} subtypes`}
              </option>
              {availableSubtypes.map((sub) => (
                <option key={sub} value={sub}>
                  {SUBTYPE_LABELS[sub]}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="m-filter-location">Location</Label>
            <Select
              id="m-filter-location"
              value={filters.location}
              onChange={(e) => onChange({ location: e.target.value })}
            >
              <option value="">All locations</option>
              {AVAILABLE_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="m-filter-language">Language</Label>
            <Select
              id="m-filter-language"
              value={filters.language}
              onChange={(e) => onChange({ language: e.target.value })}
            >
              <option value="">All languages</option>
              {AVAILABLE_LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="m-filter-sort">Sort by</Label>
            <Select
              id="m-filter-sort"
              value={filters.sort}
              onChange={(e) => onChange({ sort: e.target.value as ExploreFilters['sort'] })}
            >
              <option value="recent">Recently updated</option>
              <option value="name_asc">Name (A–Z)</option>
              <option value="name_desc">Name (Z–A)</option>
              <option value="showcase_desc">Most showcases</option>
            </Select>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-between">
            <Button
              variant="outline"
              onClick={() => {
                onClear();
                onMobileOpenChange(false);
              }}
            >
              Clear filters
            </Button>
            <Button onClick={() => onMobileOpenChange(false)}>Apply Filters</Button>
          </div>
        </div>
      </AdaptiveModal>
    </div>
  );
}
