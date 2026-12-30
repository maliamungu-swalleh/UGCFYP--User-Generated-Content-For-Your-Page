import * as React from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  GitCompareArrows,
  RotateCcw,
  Search,
  Send,
  SlidersHorizontal,
} from 'lucide-react';
import { toast } from 'sonner';
import type { PublicRouteKey, UcpSection } from '@/src/types/discovery';
import type { MockAccountSession } from '@/src/features/auth/lib/authSession';
import type { PlatformDomainsState } from '@/src/features/platform/lib/platformDomains';
import {
  ACCOUNT_MODE_DEFINITIONS,
  getSubtypeLabel,
} from '@/src/features/account-modes/lib/accountModes';
import {
  buildAllMatches,
  DEFAULT_MATCHING_FILTERS,
  DEFAULT_WEIGHTS,
  DIMENSION_META,
  filterAndSortMatches,
  formatBudgetRange,
  getFilterOptions,
  loadMatchActions,
  loadMatchingWeights,
  MATCHING_LANES,
  saveMatchActions,
  saveMatchingWeights,
  type CompatibilityDimensionKey,
  type CompatibilityWeights,
  type MatchActionState,
  type MatchingFilters,
  type MatchingLane,
  type MatchRecord,
} from '@/src/features/matching/lib/matchingEngine';
import { CompatibilityBreakdown } from '@/src/features/matching/components/CompatibilityBreakdown';
import { MatchDetailModal } from '@/src/features/matching/components/MatchDetailModal';
import { Avatar } from '@/src/components/ui/controls';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface UcpMatchingSectionProps {
  session: MockAccountSession;
  platformState: PlatformDomainsState;
  onSelectSection: (section: UcpSection) => void;
  onNavigatePublic: (route: PublicRouteKey, username?: string) => void;
}

type ViewFilter = 'all' | 'shortlisted' | 'sent';

const WEIGHT_KEYS: CompatibilityDimensionKey[] = [
  'audience',
  'geographic',
  'budget',
  'niche',
  'deliverable',
];

const SELECT_CLS =
  'h-10 w-full rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40';

export function UcpMatchingSection({
  session,
  platformState,
  onSelectSection,
  onNavigatePublic,
}: UcpMatchingSectionProps) {
  const [lane, setLane] = React.useState<MatchingLane>('opportunities');
  const [viewFilter, setViewFilter] = React.useState<ViewFilter>('all');
  const [filters, setFilters] = React.useState<MatchingFilters>(DEFAULT_MATCHING_FILTERS);
  const [weights, setWeights] = React.useState<CompatibilityWeights>(() => loadMatchingWeights());
  const [actions, setActions] = React.useState<MatchActionState>(() => loadMatchActions());
  const [showWeights, setShowWeights] = React.useState(false);
  const [selectedMatchId, setSelectedMatchId] = React.useState<string | null>(null);

  const activeMode = session.capabilityState.activeProfessionalMode;
  const activeSubtype = session.capabilityState.activeSubtype;
  const activeModeLabel = activeMode
    ? `${ACCOUNT_MODE_DEFINITIONS[activeMode].name}${
        activeSubtype ? ` · ${getSubtypeLabel(activeSubtype)}` : ''
      }`
    : 'Personal (Default)';

  const allMatches = React.useMemo(
    () => buildAllMatches({ session, platformState, weights }),
    [session, platformState, weights],
  );

  const filterOptions = React.useMemo(() => getFilterOptions(allMatches), [allMatches]);

  const dismissedSet = React.useMemo(() => new Set(actions.dismissedIds), [actions.dismissedIds]);
  const shortlistedSet = React.useMemo(
    () => new Set(actions.shortlistedIds),
    [actions.shortlistedIds],
  );
  const sentSet = React.useMemo(() => new Set(actions.sentIntroIds), [actions.sentIntroIds]);

  const laneMatches = React.useMemo(() => {
    const base = filterAndSortMatches(allMatches, lane, filters, dismissedSet);
    if (viewFilter === 'shortlisted') return base.filter((m) => shortlistedSet.has(m.id));
    if (viewFilter === 'sent') return base.filter((m) => sentSet.has(m.id));
    return base;
  }, [allMatches, lane, filters, dismissedSet, viewFilter, shortlistedSet, sentSet]);

  const selectedMatch = React.useMemo(
    () => allMatches.find((m) => m.id === selectedMatchId) ?? null,
    [allMatches, selectedMatchId],
  );

  const topOpportunityScore = React.useMemo(() => {
    const opps = allMatches.filter((m) => m.isUserRelevant && !dismissedSet.has(m.id));
    return opps[0]?.overallScore ?? 0;
  }, [allMatches, dismissedSet]);

  const highFitCount = React.useMemo(
    () => allMatches.filter((m) => m.overallScore >= 80 && !dismissedSet.has(m.id)).length,
    [allMatches, dismissedSet],
  );

  const handleWeightChange = (key: CompatibilityDimensionKey, value: number) => {
    setWeights((prev) => {
      const next = { ...prev, [key]: value };
      saveMatchingWeights(next);
      return next;
    });
  };

  const handleResetWeights = () => {
    setWeights(DEFAULT_WEIGHTS);
    saveMatchingWeights(DEFAULT_WEIGHTS);
    toast.success('Compatibility weights reset to balanced defaults.');
  };

  const handleToggleShortlist = (id: string) => {
    setActions((prev) => {
      const exists = prev.shortlistedIds.includes(id);
      const next: MatchActionState = {
        ...prev,
        shortlistedIds: exists
          ? prev.shortlistedIds.filter((x) => x !== id)
          : [id, ...prev.shortlistedIds],
      };
      saveMatchActions(next);
      toast.success(exists ? 'Removed from match shortlist.' : 'Saved to match shortlist.');
      return next;
    });
  };

  const handleSendIntro = (match: MatchRecord) => {
    setActions((prev) => {
      if (prev.sentIntroIds.includes(match.id)) return prev;
      const next: MatchActionState = {
        ...prev,
        sentIntroIds: [match.id, ...prev.sentIntroIds],
      };
      saveMatchActions(next);
      return next;
    });
    toast.success(`Intro sent for "${match.title}" (preview mode).`);
  };

  const handleDismiss = (id: string) => {
    setActions((prev) => {
      if (prev.dismissedIds.includes(id)) return prev;
      const next: MatchActionState = {
        ...prev,
        dismissedIds: [...prev.dismissedIds, id],
      };
      saveMatchActions(next);
      return next;
    });
    toast.info('Match dismissed from active recommendations.');
  };

  const handleRestoreDismissed = () => {
    setActions((prev) => {
      const next = { ...prev, dismissedIds: [] };
      saveMatchActions(next);
      return next;
    });
    toast.success('Restored dismissed matches.');
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_MATCHING_FILTERS);
    setViewFilter('all');
  };

  const currentLaneMeta = MATCHING_LANES.find((l) => l.id === lane) ?? MATCHING_LANES[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <GitCompareArrows className="h-5 w-5 text-primary" aria-hidden="true" />
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Matching &amp; Opportunities
            </h1>
          </div>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Structured pairing across brands, campaigns, creators, musicians, agencies, record
            labels, and products — scored on audience, geography, budget, niche, and deliverables.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setShowWeights((prev) => !prev)}
          className="self-start sm:self-auto shrink-0"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          <span>{showWeights ? 'Hide score weights' : 'Tune score weights'}</span>
        </Button>
      </header>

      {/* Account Type Context Banner */}
      <Card className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-secondary/20">
        <div className="space-y-0.5 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Personalization mode · {activeModeLabel}
          </p>
          <p className="text-xs text-muted-foreground">
            {activeMode
              ? 'Opportunity recommendations prioritize pairings tailored to your upgraded account type and public profile fields.'
              : 'Viewing cross-industry demonstration matches under the Personal baseline. Upgrade your account type (1-to-1) to personalize opportunity scoring.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onSelectSection(activeMode ? 'profile' : 'modes')}
          >
            <span>{activeMode ? 'Tune public profile' : 'Upgrade account type'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      </Card>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4 space-y-1">
          <p className="text-[11px] font-semibold text-muted-foreground">Top opportunity fit</p>
          <p className="font-mono text-2xl font-extrabold tabular-nums text-positive">
            {topOpportunityScore}%
          </p>
          <p className="text-[11px] text-muted-foreground">Weighted compatibility</p>
        </Card>
        <Card className="p-4 space-y-1">
          <p className="text-[11px] font-semibold text-muted-foreground">High-fit pairs (80%+)</p>
          <p className="font-mono text-2xl font-extrabold tabular-nums text-foreground">
            {highFitCount}
          </p>
          <p className="text-[11px] text-muted-foreground">Across all 6 lanes</p>
        </Card>
        <Card className="p-4 space-y-1">
          <p className="text-[11px] font-semibold text-muted-foreground">Shortlisted</p>
          <p className="font-mono text-2xl font-extrabold tabular-nums text-foreground">
            {actions.shortlistedIds.length}
          </p>
          <p className="text-[11px] text-muted-foreground">Saved for follow-up</p>
        </Card>
        <Card className="p-4 space-y-1">
          <p className="text-[11px] font-semibold text-muted-foreground">Intros sent</p>
          <p className="font-mono text-2xl font-extrabold tabular-nums text-foreground">
            {actions.sentIntroIds.length}
          </p>
          <p className="text-[11px] text-muted-foreground">Local preview log</p>
        </Card>
      </div>

      {/* Adjustable Score Weights Panel */}
      {showWeights && (
        <Card className="p-5 space-y-4 border-primary/30">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-foreground">
                Compatibility score weights
              </h2>
              <p className="text-xs text-muted-foreground">
                Adjust how strongly each compatibility dimension influences match ranking. Updates
                live and saves locally.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={handleResetWeights}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset weights</span>
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {WEIGHT_KEYS.map((key) => (
              <div key={key} className="space-y-2 rounded-xl border border-border bg-secondary/20 p-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <Label htmlFor={`weight-${key}`} className="font-semibold text-foreground">
                    {DIMENSION_META[key].shortLabel}
                  </Label>
                  <span className="font-mono font-bold tabular-nums text-primary">
                    {weights[key]}
                  </span>
                </div>
                <input
                  id={`weight-${key}`}
                  type="range"
                  min={5}
                  max={50}
                  step={1}
                  value={weights[key]}
                  onChange={(e) => handleWeightChange(key, Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Matching Lanes Navigation */}
      <div className="space-y-2">
        <div
          role="tablist"
          aria-label="Matching categories"
          className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1"
        >
          {MATCHING_LANES.map((item) => {
            const active = lane === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setLane(item.id)}
                className={cn(
                  'shrink-0 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer',
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground',
                )}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground">
          <strong className="text-foreground">{currentLaneMeta.label}:</strong>{' '}
          {currentLaneMeta.description}
        </p>
      </div>

      {/* Criteria Filters */}
      <Card className="p-4 space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="sm:col-span-2 lg:col-span-2 relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              aria-label="Search matches"
              value={filters.query}
              onChange={(e) => setFilters((prev) => ({ ...prev, query: e.target.value }))}
              placeholder="Search brand, creator, product, niche..."
              className="pl-9 h-10 text-xs"
            />
          </div>

          <div>
            <select
              aria-label="Filter by region"
              value={filters.region}
              onChange={(e) => setFilters((prev) => ({ ...prev, region: e.target.value }))}
              className={SELECT_CLS}
            >
              <option value="all">All regions</option>
              {filterOptions.regions.map((reg) => (
                <option key={reg} value={reg}>
                  {reg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              aria-label="Filter by budget range"
              value={filters.budgetBand}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  budgetBand: e.target.value as MatchingFilters['budgetBand'],
                }))
              }
              className={SELECT_CLS}
            >
              <option value="all">All budgets</option>
              <option value="under_500">Under $500</option>
              <option value="500_2000">$500 – $2,000</option>
              <option value="2000_5000">$2,000 – $5,000</option>
              <option value="5000_plus">$5,000+</option>
            </select>
          </div>

          <div>
            <select
              aria-label="Filter by deliverable"
              value={filters.deliverable}
              onChange={(e) => setFilters((prev) => ({ ...prev, deliverable: e.target.value }))}
              className={SELECT_CLS}
            >
              <option value="all">All deliverables</option>
              {filterOptions.deliverables.map((del) => (
                <option key={del} value={del}>
                  {del}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              aria-label="Sort matches"
              value={filters.sortBy}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  sortBy: e.target.value as MatchingFilters['sortBy'],
                }))
              }
              className={SELECT_CLS}
            >
              <option value="overall">Sort: Overall fit</option>
              <option value="audience">Sort: Audience fit</option>
              <option value="geographic">Sort: Geographic fit</option>
              <option value="budget">Sort: Budget fit</option>
              <option value="niche">Sort: Niche fit</option>
              <option value="deliverable">Sort: Deliverable fit</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by niche"
              value={filters.niche}
              onChange={(e) => setFilters((prev) => ({ ...prev, niche: e.target.value }))}
              className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <option value="all">All niches</option>
              {filterOptions.niches.map((niche) => (
                <option key={niche} value={niche}>
                  {niche}
                </option>
              ))}
            </select>

            <select
              aria-label="Minimum compatibility score"
              value={String(filters.minScore)}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, minScore: Number(e.target.value) }))
              }
              className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <option value="0">Any score</option>
              <option value="65">65%+ Good fit</option>
              <option value="75">75%+ Strong</option>
              <option value="80">80%+ High fit</option>
            </select>

            <div className="flex items-center gap-1 border-l border-border pl-2">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'shortlisted', label: `Shortlisted (${actions.shortlistedIds.length})` },
                  { id: 'sent', label: `Sent (${actions.sentIntroIds.length})` },
                ] as const
              ).map((vf) => (
                <button
                  key={vf.id}
                  type="button"
                  onClick={() => setViewFilter(vf.id)}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                    viewFilter === vf.id
                      ? 'bg-secondary text-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {vf.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            {actions.dismissedIds.length > 0 && (
              <button
                type="button"
                onClick={handleRestoreDismissed}
                className="text-muted-foreground hover:text-foreground underline cursor-pointer"
              >
                Restore {actions.dismissedIds.length} dismissed
              </button>
            )}
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-primary font-semibold hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        </div>
      </Card>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <p>
          Showing <span className="font-mono font-semibold text-foreground">{laneMatches.length}</span>{' '}
          ranked match{laneMatches.length === 1 ? '' : 'es'} in{' '}
          <span className="font-semibold text-foreground">{currentLaneMeta.label}</span>
        </p>
        <p className="hidden sm:block">Click any match to inspect full compatibility rationale.</p>
      </div>

      {/* Match Cards List */}
      {laneMatches.length === 0 ? (
        <Card className="p-10 text-center space-y-3">
          <p className="font-display text-lg font-bold text-foreground">
            No matching pairings found
          </p>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Try lowering the minimum score, clearing region or deliverable filters, or switching to
            another matching lane.
          </p>
          <div className="pt-1">
            <Button type="button" variant="outline" size="sm" onClick={handleResetFilters}>
              Clear filters
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {laneMatches.map((match) => {
            const isShortlisted = shortlistedSet.has(match.id);
            const isSent = sentSet.has(match.id);
            const scoreColor =
              match.overallScore >= 80
                ? 'text-positive'
                : match.overallScore >= 64
                  ? 'text-primary'
                  : 'text-warning';

            return (
              <Card
                key={match.id}
                className="p-5 space-y-4 hover:border-primary/40 transition-colors"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                      <span className="font-semibold uppercase tracking-wider text-primary">
                        {match.laneLabel}
                      </span>
                      <span className="text-muted-foreground">·</span>
                      <span className="text-muted-foreground font-mono">
                        {formatBudgetRange(
                          Math.min(match.left.budgetMinUsd, match.right.budgetMinUsd),
                          Math.max(match.left.budgetMaxUsd, match.right.budgetMaxUsd),
                        )}
                      </span>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar src={match.left.avatarUrl} name={match.left.title} size={48} />
                        <div className="min-w-0">
                          <p className="truncate font-display text-sm font-bold text-foreground">
                            {match.left.title}
                          </p>
                          <p className="truncate text-[11px] text-muted-foreground">
                            {match.left.location}
                          </p>
                        </div>
                      </div>
                      <span
                        className="hidden sm:inline text-muted-foreground font-mono text-xs px-1"
                        aria-hidden="true"
                      >
                        ↔
                      </span>
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar src={match.right.avatarUrl} name={match.right.title} size={48} />
                        <div className="min-w-0">
                          <p className="truncate font-display text-sm font-bold text-foreground">
                            {match.right.title}
                          </p>
                          <p className="truncate text-[11px] text-muted-foreground">
                            {match.right.location}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Overall Score */}
                  <div className="flex sm:flex-col items-baseline sm:items-end justify-between sm:justify-start gap-1 shrink-0 border-t sm:border-t-0 border-border pt-3 sm:pt-0">
                    <span
                      className={cn(
                        'font-mono text-2xl sm:text-3xl font-extrabold tabular-nums leading-none',
                        scoreColor,
                      )}
                    >
                      {match.overallScore}%
                    </span>
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      {match.strength}
                    </span>
                  </div>
                </div>

                {/* 5-Dimension Compact Bars */}
                <div className="border-t border-border pt-3.5">
                  <CompatibilityBreakdown dimensions={match.dimensions} compact />
                </div>

                {/* Highlights, Gaps & Actions */}
                <div className="flex flex-col gap-3 border-t border-border pt-3.5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-1 min-w-0 text-xs">
                    <p className="text-foreground/90 truncate">
                      {match.highlights.join('  ·  ')}
                    </p>
                    {match.gaps[0] && (
                      <p className="text-warning truncate">Note: {match.gaps[0]}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleShortlist(match.id)}
                      aria-label={isShortlisted ? 'Remove from shortlist' : 'Shortlist match'}
                    >
                      {isShortlisted ? (
                        <BookmarkCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                      ) : (
                        <Bookmark className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span className="hidden sm:inline">
                        {isShortlisted ? 'Saved' : 'Shortlist'}
                      </span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedMatchId(match.id)}
                    >
                      Inspect fit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      disabled={isSent}
                      onClick={() => handleSendIntro(match)}
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isSent ? 'Intro sent' : 'Send intro'}</span>
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <MatchDetailModal
        match={selectedMatch}
        shortlisted={selectedMatch ? shortlistedSet.has(selectedMatch.id) : false}
        introSent={selectedMatch ? sentSet.has(selectedMatch.id) : false}
        onClose={() => setSelectedMatchId(null)}
        onToggleShortlist={handleToggleShortlist}
        onSendIntro={handleSendIntro}
        onDismiss={handleDismiss}
        onViewProfile={(username) => {
          setSelectedMatchId(null);
          onNavigatePublic('profile', username);
        }}
        onOpenCampaigns={() => onSelectSection('campaigns')}
      />
    </div>
  );
}
