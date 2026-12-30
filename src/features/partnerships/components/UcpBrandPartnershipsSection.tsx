import * as React from 'react';
import {
  Activity,
  BadgeCheck,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  Circle,
  Download,
  Eye,
  Filter,
  GitCompareArrows,
  Handshake,
  Plus,
  Search,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import type { PublicRouteKey } from '@/src/types/discovery';
import type { MockAccountSession } from '@/src/features/auth/lib/authSession';
import { makeRef, type PlatformDomainsState } from '@/src/features/platform/lib/platformDomains';
import {
  buildCriteriaFromCampaign,
  computePartnershipKpis,
  exportPartnershipsCsv,
  formatCompactNumber,
  getAnalyticsFilterOptions,
  getCreatorAnalyticsProfiles,
  loadPartnershipsState,
  PARTNERSHIP_STATUS_META,
  savePartnershipsState,
  scoreCreatorsForCampaign,
  type BrandPartnership,
  type CampaignMatchCriteria,
  type CreatorAnalyticsProfile,
  type PartnershipStatus,
  type PartnershipsState,
} from '@/src/features/partnerships/lib/partnershipsStore';
import { PerformanceChart, type PerformanceChartPoint } from '@/src/features/partnerships/components/PerformanceChart';
import { CreatorAnalyticsDrawer } from '@/src/features/partnerships/components/CreatorAnalyticsDrawer';
import { PerformanceLogModal } from '@/src/features/partnerships/components/PerformanceLogModal';
import { CreatePartnershipModal } from '@/src/features/partnerships/components/CreatePartnershipModal';
import { Avatar, Progress } from '@/src/components/ui/controls';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

type PartnershipsTab = 'matching' | 'analytics' | 'pipeline' | 'performance';

const SELECT_CLS =
  'h-10 w-full rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40';

interface UcpBrandPartnershipsSectionProps {
  session: MockAccountSession;
  platformState: PlatformDomainsState;
  onNavigatePublic: (route: PublicRouteKey, username?: string) => void;
}

export function UcpBrandPartnershipsSection({
  session,
  platformState,
  onNavigatePublic,
}: UcpBrandPartnershipsSectionProps) {
  const [tab, setTab] = React.useState<PartnershipsTab>('matching');
  const [state, setState] = React.useState<PartnershipsState>(() => loadPartnershipsState());

  const creators = React.useMemo(() => getCreatorAnalyticsProfiles(), []);
  const filterOpts = React.useMemo(() => getAnalyticsFilterOptions(creators), [creators]);

  // Campaign Matching state
  const [selectedCampaignId, setSelectedCampaignId] = React.useState<string>(
    platformState.campaigns[0]?.id ?? 'custom',
  );
  const [criteria, setCriteria] = React.useState<CampaignMatchCriteria>(() => {
    const first = platformState.campaigns[0];
    return first
      ? buildCriteriaFromCampaign(first)
      : {
          title: 'Q1 Product Storytelling Campaign',
          category: 'all',
          region: 'Europe',
          budgetUsd: 1400,
          minEngagementRate: 4.5,
          deliverableFormat: 'Vertical Video (9:16)',
          niches: ['Product Storytelling', 'Consumer Tech'],
        };
  });

  // Creator Analytics directory filters
  const [analyticsQuery, setAnalyticsQuery] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState('all');
  const [regionFilter, setRegionFilter] = React.useState('all');
  const [platformFilter, setPlatformFilter] = React.useState('all');
  const [minEngagement, setMinEngagement] = React.useState(0);
  const [verifiedOnly, setVerifiedOnly] = React.useState(false);

  // Pipeline filter
  const [statusFilter, setStatusFilter] = React.useState<'all' | PartnershipStatus>('all');

  // Performance chart metric
  const [chartMetric, setChartMetric] = React.useState<'impressions' | 'revenue' | 'conversions'>('impressions');

  // Modals
  const [inspectCreator, setInspectCreator] = React.useState<CreatorAnalyticsProfile | null>(null);
  const [logTarget, setLogTarget] = React.useState<BrandPartnership | null>(null);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [preselectedCreator, setPreselectedCreator] = React.useState<CreatorAnalyticsProfile | null>(null);

  const updateState = (updater: (prev: PartnershipsState) => PartnershipsState) => {
    setState((prev) => {
      const next = updater(prev);
      savePartnershipsState(next);
      return next;
    });
  };

  const handleCampaignSelect = (id: string) => {
    setSelectedCampaignId(id);
    if (id === 'custom') return;
    const camp = platformState.campaigns.find((c) => c.id === id);
    if (camp) {
      setCriteria(buildCriteriaFromCampaign(camp));
    }
  };

  const rankedMatches = React.useMemo(
    () => scoreCreatorsForCampaign(creators, criteria),
    [creators, criteria],
  );

  const filteredCreators = React.useMemo(() => {
    const q = analyticsQuery.trim().toLowerCase();
    return creators.filter((c) => {
      if (categoryFilter !== 'all' && c.primaryCategory !== categoryFilter && !c.categories.includes(categoryFilter)) {
        return false;
      }
      if (regionFilter !== 'all' && !c.regions.includes(regionFilter)) return false;
      if (platformFilter !== 'all' && !c.platforms.some((p) => p.platform === platformFilter)) return false;
      if (c.engagementRate < minEngagement) return false;
      if (verifiedOnly && !c.verified) return false;
      if (q) {
        const hay = [
          c.displayName,
          c.username,
          c.primaryCategory,
          c.location,
          ...c.categories,
          ...c.audienceSegments,
          ...c.deliverables,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [creators, analyticsQuery, categoryFilter, regionFilter, platformFilter, minEngagement, verifiedOnly]);

  const filteredPartnerships = React.useMemo(
    () =>
      statusFilter === 'all'
        ? state.partnerships
        : state.partnerships.filter((p) => p.status === statusFilter),
    [state.partnerships, statusFilter],
  );

  // Aggregate KPI totals
  const totals = React.useMemo(() => {
    let impressions = 0;
    let views = 0;
    let engagements = 0;
    let clicks = 0;
    let conversions = 0;
    let spend = 0;
    let revenue = 0;
    let emv = 0;
    let activeCount = 0;

    for (const p of state.partnerships) {
      if (p.status === 'active' || p.status === 'delivered') activeCount += 1;
      impressions += p.metrics.impressions;
      views += p.metrics.views;
      engagements += p.metrics.engagements;
      clicks += p.metrics.clicks;
      conversions += p.metrics.conversions;
      spend += p.metrics.spendToDateUsd;
      revenue += p.metrics.revenueAttributedUsd;
      emv += computePartnershipKpis(p).emv;
    }

    const blendedEr = impressions > 0 ? (engagements / impressions) * 100 : 0;
    const blendedCtr = impressions > 0 ? (clicks / impressions) * 100 : 0;
    const blendedRoas = spend > 0 ? revenue / spend : 0;
    const blendedCpm = impressions > 0 ? (spend / impressions) * 1000 : 0;
    const blendedCpa = conversions > 0 ? spend / conversions : 0;

    return {
      impressions,
      views,
      engagements,
      clicks,
      conversions,
      spend,
      revenue,
      emv,
      activeCount,
      blendedEr,
      blendedCtr,
      blendedRoas,
      blendedCpm,
      blendedCpa,
    };
  }, [state.partnerships]);

  // Aggregate chart series from snapshots
  const chartSeries = React.useMemo<PerformanceChartPoint[]>(() => {
    const byLabel = new Map<string, PerformanceChartPoint>();
    for (const p of state.partnerships) {
      for (const s of p.snapshots) {
        const existing = byLabel.get(s.label) ?? {
          label: s.label,
          impressions: 0,
          engagements: 0,
          conversions: 0,
          revenueUsd: 0,
        };
        existing.impressions += s.impressions;
        existing.engagements += s.engagements;
        existing.conversions += s.conversions;
        existing.revenueUsd += s.revenueUsd;
        byLabel.set(s.label, existing);
      }
    }
    return Array.from(byLabel.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [state.partnerships]);

  // Category performance breakdown
  const categoryBreakdown = React.useMemo(() => {
    const map = new Map<string, { spend: number; revenue: number; impressions: number; count: number }>();
    for (const p of state.partnerships) {
      const entry = map.get(p.creatorCategory) ?? { spend: 0, revenue: 0, impressions: 0, count: 0 };
      entry.spend += p.metrics.spendToDateUsd;
      entry.revenue += p.metrics.revenueAttributedUsd;
      entry.impressions += p.metrics.impressions;
      entry.count += 1;
      map.set(p.creatorCategory, entry);
    }
    return Array.from(map.entries())
      .map(([category, data]) => ({
        category,
        ...data,
        roas: data.spend > 0 ? data.revenue / data.spend : 0,
      }))
      .sort((a, b) => b.impressions - a.impressions);
  }, [state.partnerships]);

  const handleCreatePartnership = (
    payload: Omit<BrandPartnership, 'id' | 'reference' | 'updatedAt' | 'metrics' | 'snapshots'>,
  ) => {
    const now = new Date().toISOString().slice(0, 10);
    const created: BrandPartnership = {
      ...payload,
      id: `bp_${Date.now()}`,
      reference: makeRef('PRT'),
      updatedAt: now,
      metrics: {
        impressions: 0,
        views: 0,
        engagements: 0,
        clicks: 0,
        conversions: 0,
        spendToDateUsd: 0,
        revenueAttributedUsd: 0,
      },
      snapshots: [],
    };
    updateState((prev) => ({ partnerships: [created, ...prev.partnerships] }));
    toast.success(`Created partnership ${created.reference} with ${created.creatorName}.`);
    setTab('pipeline');
  };

  const handleQuickShortlist = (creator: CreatorAnalyticsProfile) => {
    const already = state.partnerships.some(
      (p) => p.creatorUsername === creator.username && p.campaignTitle === criteria.title,
    );
    if (already) {
      toast.info(`${creator.displayName} is already in your pipeline for this brief.`);
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const end = new Date(Date.now() + 28 * 86400_000).toISOString().slice(0, 10);
    const item: BrandPartnership = {
      id: `bp_${Date.now()}`,
      reference: makeRef('PRT'),
      brandName: session.displayName || 'Your Brand',
      creatorUsername: creator.username,
      creatorName: creator.displayName,
      creatorAvatar: creator.avatarUrl,
      creatorCategory: creator.primaryCategory,
      campaignId: selectedCampaignId !== 'custom' ? selectedCampaignId : undefined,
      campaignTitle: criteria.title,
      status: 'shortlisted',
      budgetUsd: criteria.budgetUsd,
      commissionRate: 15,
      startDate: today,
      endDate: end,
      notes: `Shortlisted via Campaign Matching (${criteria.category} · ${criteria.region}).`,
      deliverables: [
        { id: `d_${Date.now()}_1`, label: criteria.deliverableFormat === 'all' ? 'Primary content deliverable' : criteria.deliverableFormat, dueDate: end, completed: false },
        { id: `d_${Date.now()}_2`, label: 'Performance report & usage handoff', dueDate: end, completed: false },
      ],
      metrics: {
        impressions: 0,
        views: 0,
        engagements: 0,
        clicks: 0,
        conversions: 0,
        spendToDateUsd: 0,
        revenueAttributedUsd: 0,
      },
      snapshots: [],
      updatedAt: today,
    };
    updateState((prev) => ({ partnerships: [item, ...prev.partnerships] }));
    toast.success(`${creator.displayName} shortlisted for "${criteria.title}".`);
  };

  const handleAdvanceStatus = (id: string, next: PartnershipStatus) => {
    const today = new Date().toISOString().slice(0, 10);
    updateState((prev) => ({
      partnerships: prev.partnerships.map((p) =>
        p.id === id ? { ...p, status: next, updatedAt: today } : p,
      ),
    }));
    toast.success(`Partnership moved to ${PARTNERSHIP_STATUS_META[next].label}.`);
  };

  const handleToggleDeliverable = (partnershipId: string, deliverableId: string) => {
    const today = new Date().toISOString().slice(0, 10);
    updateState((prev) => ({
      partnerships: prev.partnerships.map((p) => {
        if (p.id !== partnershipId) return p;
        return {
          ...p,
          updatedAt: today,
          deliverables: p.deliverables.map((d) =>
            d.id === deliverableId ? { ...d, completed: !d.completed } : d,
          ),
        };
      }),
    }));
  };

  const handleSubmitSnapshot = (
    partnershipId: string,
    payload: {
      label: string;
      impressions: number;
      views: number;
      engagements: number;
      clicks: number;
      conversions: number;
      spendUsd: number;
      revenueUsd: number;
    },
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    updateState((prev) => ({
      partnerships: prev.partnerships.map((p) => {
        if (p.id !== partnershipId) return p;
        const snapshot = {
          id: `snp_${Date.now()}`,
          date: today,
          ...payload,
        };
        return {
          ...p,
          updatedAt: today,
          status: p.status === 'invited' || p.status === 'shortlisted' ? 'active' : p.status,
          metrics: {
            impressions: p.metrics.impressions + payload.impressions,
            views: p.metrics.views + payload.views,
            engagements: p.metrics.engagements + payload.engagements,
            clicks: p.metrics.clicks + payload.clicks,
            conversions: p.metrics.conversions + payload.conversions,
            spendToDateUsd: p.metrics.spendToDateUsd + payload.spendUsd,
            revenueAttributedUsd: p.metrics.revenueAttributedUsd + payload.revenueUsd,
          },
          snapshots: [...p.snapshots, snapshot],
        };
      }),
    }));
    toast.success('Performance snapshot saved and KPIs recalculated.');
  };

  const handleExportCsv = () => {
    const csv = exportPartnershipsCsv(state.partnerships);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ugcfyp-brand-partnerships-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported partnership performance CSV.');
  };

  const openInviteModal = (creator: CreatorAnalyticsProfile) => {
    setPreselectedCreator(creator);
    setCreateOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Brand Partnerships
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Connect brands with suitable creators using audience analytics, professional categories,
            campaign matching, and live performance tracking.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <Button type="button" variant="outline" size="sm" onClick={handleExportCsv}>
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Export CSV</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setPreselectedCreator(null);
              setCreateOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Partnership</span>
          </Button>
        </div>
      </div>

      {/* Top KPI Summary Row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Active / Pipeline</span>
            <Handshake className="h-4 w-4 text-primary" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-extrabold text-foreground tabular-nums">
            {totals.activeCount}
            <span className="ml-1.5 text-xs font-medium text-muted-foreground">
              / {state.partnerships.length} total
            </span>
          </p>
          <p className="text-[11px] text-muted-foreground">Locked 15% commission snapshot</p>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Tracked Impressions</span>
            <Eye className="h-4 w-4 text-info" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-extrabold text-foreground tabular-nums">
            {formatCompactNumber(totals.impressions)}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {formatCompactNumber(totals.views)} views · ${totals.blendedCpm.toFixed(2)} CPM
          </p>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Blended Engagement</span>
            <Activity className="h-4 w-4 text-positive" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-extrabold text-positive tabular-nums">
            {totals.blendedEr.toFixed(1)}%
          </p>
          <p className="text-[11px] text-muted-foreground">
            {formatCompactNumber(totals.engagements)} interactions · {totals.blendedCtr.toFixed(2)}% CTR
          </p>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Attributed ROAS</span>
            <TrendingUp className="h-4 w-4 text-positive" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-extrabold text-foreground tabular-nums">
            {totals.blendedRoas.toFixed(2)}x
          </p>
          <p className="text-[11px] text-muted-foreground">
            ${formatCompactNumber(totals.revenue)} rev · ${formatCompactNumber(totals.emv)} EMV
          </p>
        </Card>
      </div>

      {/* Section Tabs */}
      <div
        role="tablist"
        aria-label="Brand partnership views"
        className="flex flex-wrap gap-2 border-b border-border pb-3"
      >
        {(
          [
            { id: 'matching', label: 'Campaign Matching', icon: GitCompareArrows },
            { id: 'analytics', label: 'Creator Analytics', icon: Users },
            { id: 'pipeline', label: `Partnerships (${state.partnerships.length})`, icon: Handshake },
            { id: 'performance', label: 'Performance Tracking', icon: BarChart3 },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={cn(
                'inline-flex h-10 items-center gap-2 rounded-xl px-3.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: CAMPAIGN MATCHING */}
      {tab === 'matching' && (
        <div className="space-y-5">
          <Card className="p-5 space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-foreground">
                  Campaign brief &amp; scoring criteria
                </h2>
              </div>
              <span className="text-[11px] text-muted-foreground">
                Weighted: 25% Audience · 25% Category · 18% Format · 18% Budget · 14% Geography
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="match-campaign">Campaign brief</Label>
                <select
                  id="match-campaign"
                  className={SELECT_CLS}
                  value={selectedCampaignId}
                  onChange={(e) => handleCampaignSelect(e.target.value)}
                >
                  {platformState.campaigns.map((camp) => (
                    <option key={camp.id} value={camp.id}>
                      {camp.title} ({camp.reference})
                    </option>
                  ))}
                  <option value="custom">Custom criteria</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="match-cat">Professional category</Label>
                <select
                  id="match-cat"
                  className={SELECT_CLS}
                  value={criteria.category}
                  onChange={(e) => setCriteria((prev) => ({ ...prev, category: e.target.value }))}
                >
                  <option value="all">All categories</option>
                  {filterOpts.categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="match-format">Deliverable format</Label>
                <select
                  id="match-format"
                  className={SELECT_CLS}
                  value={criteria.deliverableFormat}
                  onChange={(e) =>
                    setCriteria((prev) => ({ ...prev, deliverableFormat: e.target.value }))
                  }
                >
                  <option value="all">Any format</option>
                  {filterOpts.deliverables.map((del) => (
                    <option key={del} value={del}>
                      {del}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="match-region">Target market</Label>
                <select
                  id="match-region"
                  className={SELECT_CLS}
                  value={criteria.region}
                  onChange={(e) => setCriteria((prev) => ({ ...prev, region: e.target.value }))}
                >
                  <option value="all">Global / Any</option>
                  {filterOpts.regions.map((reg) => (
                    <option key={reg} value={reg}>
                      {reg}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="match-budget">Target budget (USD)</Label>
                <Input
                  id="match-budget"
                  type="number"
                  min="200"
                  step="50"
                  value={criteria.budgetUsd}
                  onChange={(e) =>
                    setCriteria((prev) => ({
                      ...prev,
                      budgetUsd: Math.max(200, Number(e.target.value) || 1000),
                    }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="match-er">Min engagement rate (%)</Label>
                <Input
                  id="match-er"
                  type="number"
                  min="1"
                  max="12"
                  step="0.5"
                  value={criteria.minEngagementRate}
                  onChange={(e) =>
                    setCriteria((prev) => ({
                      ...prev,
                      minEngagementRate: Math.max(1, Number(e.target.value) || 4),
                    }))
                  }
                />
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-4">
            {rankedMatches.map((match) => {
              const { creator } = match;
              const toneCls =
                match.overallScore >= 82
                  ? 'text-positive bg-positive/15 border-positive/30'
                  : match.overallScore >= 68
                    ? 'text-primary bg-primary/15 border-primary/30'
                    : 'text-warning bg-warning/15 border-warning/30';

              return (
                <Card key={creator.username} className="p-5 space-y-4">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <Avatar src={creator.avatarUrl} name={creator.displayName} size={48} />
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-base font-bold text-foreground">
                            {creator.displayName}
                          </h3>
                          {creator.verified && (
                            <BadgeCheck className="h-4 w-4 text-positive shrink-0" aria-hidden="true" />
                          )}
                          <span className="text-xs text-muted-foreground">
                            {creator.subtypeLabel} · {creator.primaryCategory}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {creator.location} · {formatCompactNumber(creator.totalFollowers)} followers ·{' '}
                          <span className="font-semibold text-positive">
                            {creator.engagementRate.toFixed(1)}% ER
                          </span>{' '}
                          · {creator.audienceAuthenticity}% authentic
                        </p>
                        {match.matchedSignals.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {match.matchedSignals.map((sig) => (
                              <span
                                key={sig}
                                className="rounded-md border border-border bg-secondary/40 px-2 py-0.5 text-[11px] font-medium text-foreground"
                              >
                                {sig}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 md:flex-col md:items-end shrink-0">
                      <div
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-sm font-extrabold tabular-nums',
                          toneCls,
                        )}
                      >
                        <span>{match.overallScore}%</span>
                        <span className="font-sans text-[11px] font-semibold">{match.fitLabel}</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground text-right">
                        Est. {formatCompactNumber(match.estCampaignImpressions)} impr. · $
                        {match.estCampaignCpm.toFixed(1)} CPM · ${formatCompactNumber(match.estCampaignEmv)} EMV
                      </p>
                    </div>
                  </div>

                  {/* 5 Dimension Bars */}
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-5 border-t border-border pt-3.5">
                    {match.dimensions.map((dim) => (
                      <div key={dim.key} className="space-y-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 text-[11px]">
                          <span className="truncate text-muted-foreground">{dim.label}</span>
                          <span className="font-mono font-semibold text-foreground tabular-nums">
                            {dim.score}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                          <div
                            className={cn(
                              'h-full rounded-full transition-all',
                              dim.score >= 82
                                ? 'bg-positive'
                                : dim.score >= 68
                                  ? 'bg-primary'
                                  : 'bg-warning',
                            )}
                            style={{ width: `${dim.score}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setInspectCreator(creator)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
                    >
                      <span>View Audience Analytics</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickShortlist(creator)}
                      >
                        Shortlist
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => openInviteModal(creator)}
                      >
                        Invite to Campaign
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: CREATOR ANALYTICS */}
      {tab === 'analytics' && (
        <div className="space-y-5">
          <Card className="p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <Filter className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>Filter by audience analytics &amp; professional category</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <div className="relative lg:col-span-2">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                  value={analyticsQuery}
                  onChange={(e) => setAnalyticsQuery(e.target.value)}
                  placeholder="Search creator, niche, or audience segment..."
                  className="pl-9"
                />
              </div>
              <select
                aria-label="Filter by professional category"
                className={SELECT_CLS}
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All categories</option>
                {filterOpts.categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by region"
                className={SELECT_CLS}
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
              >
                <option value="all">All markets</option>
                {filterOpts.regions.map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by platform"
                className={SELECT_CLS}
                value={platformFilter}
                onChange={(e) => setPlatformFilter(e.target.value)}
              >
                <option value="all">All platforms</option>
                {filterOpts.platforms.map((pl) => (
                  <option key={pl} value={pl}>
                    {pl}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="inline-flex items-center gap-2 text-muted-foreground">
                  <span>Min ER:</span>
                  <select
                    className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground"
                    value={minEngagement}
                    onChange={(e) => setMinEngagement(Number(e.target.value))}
                  >
                    <option value={0}>Any</option>
                    <option value={4}>4%+</option>
                    <option value={5}>5%+</option>
                    <option value={5.5}>5.5%+</option>
                    <option value={6}>6%+</option>
                  </select>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer text-foreground">
                  <input
                    type="checkbox"
                    checked={verifiedOnly}
                    onChange={(e) => setVerifiedOnly(e.target.checked)}
                    className="h-4 w-4 rounded border-input accent-primary"
                  />
                  <span>Verified only</span>
                </label>
              </div>
              <p className="text-xs text-muted-foreground">
                Showing {filteredCreators.length} of {creators.length} creative profiles
              </p>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-secondary/40 text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Creator</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold text-right">Followers</th>
                    <th className="px-4 py-3 font-semibold text-right">Eng. Rate</th>
                    <th className="px-4 py-3 font-semibold text-right">Authenticity</th>
                    <th className="px-4 py-3 font-semibold text-right">Est. CPM</th>
                    <th className="px-4 py-3 font-semibold text-right">Rate Band</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredCreators.map((c) => (
                    <tr key={c.username} className="hover:bg-secondary/20 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5 min-w-[180px]">
                          <Avatar src={c.avatarUrl} name={c.displayName} size={32} />
                          <div className="min-w-0">
                            <p className="font-semibold text-foreground flex items-center gap-1 truncate">
                              {c.displayName}
                              {c.verified && (
                                <BadgeCheck className="h-3.5 w-3.5 text-positive shrink-0" aria-hidden="true" />
                              )}
                            </p>
                            <p className="text-[11px] text-muted-foreground truncate">
                              {c.location} · {c.platforms.map((p) => p.platform).join(', ')}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <p className="font-medium text-foreground">{c.primaryCategory}</p>
                        <p className="text-[11px] text-muted-foreground">{c.tierLabel} tier</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-right tabular-nums text-foreground">
                        {formatCompactNumber(c.totalFollowers)}
                      </td>
                      <td className="px-4 py-3 font-mono text-right font-semibold text-positive tabular-nums">
                        {c.engagementRate.toFixed(1)}%
                      </td>
                      <td className="px-4 py-3 font-mono text-right tabular-nums text-foreground">
                        {c.audienceAuthenticity}%
                      </td>
                      <td className="px-4 py-3 font-mono text-right tabular-nums text-muted-foreground">
                        ${c.estCpmUsd.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 font-mono text-right tabular-nums whitespace-nowrap text-foreground">
                        ${c.rateMinUsd.toLocaleString()}–${c.rateMaxUsd.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setInspectCreator(c)}
                          >
                            Analytics
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => openInviteModal(c)}
                          >
                            Invite
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredCreators.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">
                        No creators match the selected audience analytics filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 3: PARTNERSHIP PIPELINE */}
      {tab === 'pipeline' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: 'All stages' },
                { id: 'shortlisted', label: 'Shortlisted' },
                { id: 'invited', label: 'Invited' },
                { id: 'active', label: 'Active' },
                { id: 'delivered', label: 'Delivered' },
                { id: 'completed', label: 'Completed' },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatusFilter(s.id)}
                className={cn(
                  'h-9 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer',
                  statusFilter === s.id
                    ? 'bg-primary text-primary-foreground'
                    : 'border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary',
                )}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {filteredPartnerships.map((p) => {
              const meta = PARTNERSHIP_STATUS_META[p.status];
              const kpis = computePartnershipKpis(p);
              return (
                <Card key={p.id} className="p-5 space-y-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <Avatar src={p.creatorAvatar} name={p.creatorName} size={48} />
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-base font-bold text-foreground">
                            {p.campaignTitle}
                          </h3>
                          <span
                            className={cn(
                              'rounded-md border px-2 py-0.5 text-[11px] font-semibold',
                              meta.badgeClass,
                            )}
                          >
                            {meta.label}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          <span className="font-medium text-foreground">{p.brandName}</span> ×{' '}
                          {p.creatorName} ({p.creatorCategory}) ·{' '}
                          <span className="font-mono">{p.reference}</span>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {p.startDate} → {p.endDate} · Budget{' '}
                          <span className="font-mono font-semibold text-foreground">
                            ${p.budgetUsd.toLocaleString()}
                          </span>{' '}
                          (15% commission snapshot)
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setLogTarget(p)}
                      >
                        Log Metrics
                      </Button>
                      {meta.next && (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleAdvanceStatus(p.id, meta.next!)}
                        >
                          {meta.nextLabel}
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Mini KPI Row */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 border-y border-border py-3 text-xs">
                    <div>
                      <p className="text-[11px] text-muted-foreground">Impressions</p>
                      <p className="font-mono font-bold text-foreground tabular-nums">
                        {formatCompactNumber(p.metrics.impressions)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">Eng. Rate</p>
                      <p className="font-mono font-bold text-positive tabular-nums">
                        {kpis.engagementRate.toFixed(1)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">Conversions</p>
                      <p className="font-mono font-bold text-foreground tabular-nums">
                        {p.metrics.conversions}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">ROAS</p>
                      <p className="font-mono font-bold text-foreground tabular-nums">
                        {kpis.roas.toFixed(2)}x
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">EMV</p>
                      <p className="font-mono font-bold text-foreground tabular-nums">
                        ${formatCompactNumber(kpis.emv)}
                      </p>
                    </div>
                  </div>

                  {/* Deliverables Checklist */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-foreground">
                        Deliverables ({kpis.deliverableDone}/{kpis.deliverableTotal})
                      </span>
                      <span className="font-mono text-muted-foreground tabular-nums">
                        {kpis.deliverablePercent}%
                      </span>
                    </div>
                    <Progress value={kpis.deliverablePercent} />
                    <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 pt-1">
                      {p.deliverables.map((del) => (
                        <li key={del.id}>
                          <button
                            type="button"
                            onClick={() => handleToggleDeliverable(p.id, del.id)}
                            className="flex w-full items-start gap-2 rounded-lg border border-border bg-secondary/20 px-3 py-2 text-left text-xs hover:bg-secondary/50 transition-colors cursor-pointer"
                          >
                            {del.completed ? (
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-positive" aria-hidden="true" />
                            ) : (
                              <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                            )}
                            <span
                              className={cn(
                                'min-w-0 flex-1',
                                del.completed ? 'line-through text-muted-foreground' : 'text-foreground',
                              )}
                            >
                              {del.label}
                            </span>
                            <span className="font-mono text-[10px] text-muted-foreground shrink-0">
                              {del.dueDate}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Card>
              );
            })}

            {filteredPartnerships.length === 0 && (
              <Card className="p-10 text-center space-y-2">
                <p className="text-sm font-semibold text-foreground">
                  No partnerships in this stage yet
                </p>
                <p className="text-xs text-muted-foreground">
                  Match creators from a campaign brief or create a partnership directly.
                </p>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: PERFORMANCE TRACKING */}
      {tab === 'performance' && (
        <div className="space-y-5">
          <Card className="p-5 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-foreground">
                  Aggregate partnership trend
                </h2>
                <p className="text-xs text-muted-foreground">
                  Combined snapshots across {state.partnerships.length} tracked brand partnerships
                  (preview metrics).
                </p>
              </div>
              <div className="flex gap-1.5">
                {(
                  [
                    { id: 'impressions', label: 'Impressions' },
                    { id: 'revenue', label: 'Revenue' },
                    { id: 'conversions', label: 'Conversions' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setChartMetric(m.id)}
                    className={cn(
                      'h-8 rounded-lg px-2.5 text-xs font-semibold cursor-pointer transition-colors',
                      chartMetric === m.id
                        ? 'bg-primary text-primary-foreground'
                        : 'border border-border bg-card text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
            <PerformanceChart data={chartSeries} metric={chartMetric} />
          </Card>

          {/* Category Performance Breakdown */}
          <Card className="p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-foreground">
              Performance by professional category
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {categoryBreakdown.map((item) => (
                <div
                  key={item.category}
                  className="rounded-xl border border-border bg-secondary/20 p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">{item.category}</span>
                    <span className="font-mono text-muted-foreground">
                      {item.count} deal{item.count === 1 ? '' : 's'}
                    </span>
                  </div>
                  <p className="font-mono text-lg font-extrabold text-foreground tabular-nums">
                    {formatCompactNumber(item.impressions)} impr.
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Spend ${formatCompactNumber(item.spend)} · Rev ${formatCompactNumber(item.revenue)} ·{' '}
                    <span className="font-semibold text-positive">{item.roas.toFixed(2)}x ROAS</span>
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* Detailed ROI Table */}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="font-display text-base font-bold text-foreground">
                Partnership ROI &amp; KPI ledger
              </h2>
              <p className="text-xs text-muted-foreground">
                Total Spend ${totals.spend.toLocaleString()} · Avg CPA ${totals.blendedCpa.toFixed(2)}
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-secondary/40 text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Partnership</th>
                    <th className="px-4 py-3 font-semibold text-right">Spend</th>
                    <th className="px-4 py-3 font-semibold text-right">Impr.</th>
                    <th className="px-4 py-3 font-semibold text-right">ER %</th>
                    <th className="px-4 py-3 font-semibold text-right">CPM</th>
                    <th className="px-4 py-3 font-semibold text-right">CPA</th>
                    <th className="px-4 py-3 font-semibold text-right">ROAS</th>
                    <th className="px-4 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {state.partnerships.map((p) => {
                    const k = computePartnershipKpis(p);
                    return (
                      <tr key={p.id} className="hover:bg-secondary/20">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-foreground">{p.creatorName}</p>
                          <p className="text-[11px] text-muted-foreground truncate max-w-[240px]">
                            {p.campaignTitle}
                          </p>
                        </td>
                        <td className="px-4 py-3 font-mono text-right tabular-nums">
                          ${p.metrics.spendToDateUsd.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 font-mono text-right tabular-nums">
                          {formatCompactNumber(p.metrics.impressions)}
                        </td>
                        <td className="px-4 py-3 font-mono text-right text-positive font-semibold tabular-nums">
                          {k.engagementRate.toFixed(1)}%
                        </td>
                        <td className="px-4 py-3 font-mono text-right tabular-nums">
                          ${k.cpm.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 font-mono text-right tabular-nums">
                          {p.metrics.conversions > 0 ? `$${k.cpa.toFixed(2)}` : '—'}
                        </td>
                        <td className="px-4 py-3 font-mono text-right font-bold tabular-nums text-foreground">
                          {k.roas.toFixed(2)}x
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setLogTarget(p)}
                          >
                            + Log
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Modals */}
      <CreatorAnalyticsDrawer
        creator={inspectCreator}
        onClose={() => setInspectCreator(null)}
        onStartPartnership={openInviteModal}
        onViewPublicProfile={(username) => onNavigatePublic('profile', username)}
      />

      <PerformanceLogModal
        partnership={logTarget}
        onClose={() => setLogTarget(null)}
        onSubmitSnapshot={handleSubmitSnapshot}
      />

      <CreatePartnershipModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        creators={creators}
        campaigns={platformState.campaigns}
        defaultBrandName={session.displayName || 'Your Brand'}
        preselectedCreator={preselectedCreator}
        preselectedCampaignTitle={criteria.title}
        preselectedBudget={criteria.budgetUsd}
        onCreate={handleCreatePartnership}
      />
    </div>
  );
}
