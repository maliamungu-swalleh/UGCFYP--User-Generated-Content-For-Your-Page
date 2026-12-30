import * as React from 'react';
import {
  BadgeCheck,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Circle,
  FileCheck2,
  Globe2,
  Handshake,
  MapPin,
  Megaphone,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import type { UcpSection } from '@/src/types/discovery';
import type { MockAccountSession } from '@/src/features/auth/lib/authSession';
import { makeRef } from '@/src/features/platform/lib/platformDomains';
import {
  AFRICAN_REGION_FILTERS,
  CURRENCY_RATES_FROM_USD,
  formatConvertedCurrency,
  GLOBAL_KIND_META,
  loadGlobalTalentState,
  saveGlobalTalentState,
  type GlobalOpportunity,
  type GlobalOpportunityKind,
  type GlobalTalentState,
  type PayoutCurrency,
} from '@/src/features/global-talent/lib/globalTalentStore';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Progress } from '@/src/components/ui/controls';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label, Textarea } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

type TalentTab = 'all' | GlobalOpportunityKind | 'saved' | 'applied' | 'readiness';

const SELECT_CLS =
  'h-10 w-full rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40';

const KIND_ICONS: Record<GlobalOpportunityKind, React.ComponentType<{ className?: string }>> = {
  booking: CalendarClock,
  licensing: FileCheck2,
  collaboration: Handshake,
  client: Users,
  campaign: Megaphone,
};

interface UcpGlobalTalentSectionProps {
  session: MockAccountSession;
  onSelectSection: (section: UcpSection) => void;
}

export function UcpGlobalTalentSection({
  session,
  onSelectSection,
}: UcpGlobalTalentSectionProps) {
  const [state, setState] = React.useState<GlobalTalentState>(() => loadGlobalTalentState());
  const [tab, setTab] = React.useState<TalentTab>('all');
  const [displayCurrency, setDisplayCurrency] = React.useState<PayoutCurrency>('USD');
  const [regionFilter, setRegionFilter] = React.useState<string>('all');
  const [modeFilter, setModeFilter] = React.useState<'all' | GlobalOpportunity['mode']>('all');
  const [query, setQuery] = React.useState('');

  // Payout calculator state
  const [calcGrossUsd, setCalcGrossUsd] = React.useState('2000');
  const [calcKind, setCalcKind] = React.useState<GlobalOpportunityKind>('campaign');

  // Apply modal
  const [applyingItem, setApplyingItem] = React.useState<GlobalOpportunity | null>(null);
  const [applyCity, setApplyCity] = React.useState(session.location || 'Kampala, Uganda');
  const [applyCurrency, setApplyCurrency] = React.useState<PayoutCurrency>('USD');
  const [applyPortfolioUrl, setApplyPortfolioUrl] = React.useState(
    session.username ? `https://ugcfyp.app/@${session.username.replace(/^@/, '')}` : '',
  );
  const [applyPitch, setApplyPitch] = React.useState('');

  // Post global opportunity modal
  const [postOpen, setPostOpen] = React.useState(false);
  const [postKind, setPostKind] = React.useState<GlobalOpportunityKind>('campaign');
  const [postTitle, setPostTitle] = React.useState('');
  const [postOrg, setPostOrg] = React.useState(session.displayName || '');
  const [postOrigin, setPostOrigin] = React.useState('UK · London');
  const [postRegion, setPostRegion] = React.useState<string>('Pan-African');
  const [postMode, setPostMode] = React.useState<GlobalOpportunity['mode']>('Remote');
  const [postCompUsd, setPostCompUsd] = React.useState('1800');
  const [postDeadline, setPostDeadline] = React.useState('2027-03-15');
  const [postRights, setPostRights] = React.useState('12-month global digital usage');
  const [postSummary, setPostSummary] = React.useState('');
  const [postDeliverables, setPostDeliverables] = React.useState(
    'Primary deliverable asset\nClean master & usage handoff',
  );

  const updateState = (updater: (prev: GlobalTalentState) => GlobalTalentState) => {
    setState((prev) => {
      const next = updater(prev);
      saveGlobalTalentState(next);
      return next;
    });
  };

  const savedSet = React.useMemo(() => new Set(state.savedIds), [state.savedIds]);
  const appMap = React.useMemo(() => {
    const map = new Map<string, GlobalTalentState['applications'][number]>();
    for (const a of state.applications) map.set(a.opportunityId, a);
    return map;
  }, [state.applications]);

  const filteredItems = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.opportunities.filter((item) => {
      if (tab === 'saved' && !savedSet.has(item.id)) return false;
      if (tab === 'applied' && !appMap.has(item.id)) return false;
      if (
        tab !== 'all' &&
        tab !== 'saved' &&
        tab !== 'applied' &&
        tab !== 'readiness' &&
        item.kind !== tab
      ) {
        return false;
      }
      if (
        regionFilter !== 'all' &&
        !item.targetAfricanRegions.includes(regionFilter) &&
        !item.targetAfricanRegions.includes('Pan-African')
      ) {
        return false;
      }
      if (modeFilter !== 'all' && item.mode !== modeFilter) return false;
      if (q) {
        const hay = [
          item.title,
          item.organization,
          item.originRegion,
          item.summary,
          item.rightsSummary,
          ...item.disciplines,
          ...item.targetAfricanRegions,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.opportunities, tab, regionFilter, modeFilter, query, savedSet, appMap]);

  const totalPoolUsd = React.useMemo(
    () => state.opportunities.reduce((sum, item) => sum + item.compensationUsd, 0),
    [state.opportunities],
  );
  const readinessDone = state.readinessChecklist.filter((i) => i.completed).length;
  const readinessPercent = Math.round(
    (readinessDone / Math.max(1, state.readinessChecklist.length)) * 100,
  );

  // Payout calculator
  const calcGrossNum = Math.max(0, Number(calcGrossUsd) || 0);
  const calcCommRate = GLOBAL_KIND_META[calcKind].commissionRate;
  const calcFeeUsd = Number(((calcGrossNum * calcCommRate) / 100).toFixed(2));
  const calcNetUsd = Math.max(0, calcGrossNum - calcFeeUsd);

  const handleToggleSave = (id: string) => {
    updateState((prev) => {
      const exists = prev.savedIds.includes(id);
      toast.success(exists ? 'Removed from saved global opportunities.' : 'Saved global opportunity.');
      return {
        ...prev,
        savedIds: exists ? prev.savedIds.filter((x) => x !== id) : [id, ...prev.savedIds],
      };
    });
  };

  const handleSubmitApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingItem) return;
    const today = new Date().toISOString().slice(0, 10);
    updateState((prev) => ({
      ...prev,
      applications: [
        {
          id: `ga_${Date.now()}`,
          opportunityId: applyingItem.id,
          submittedAt: today,
          baseCity: applyCity.trim() || 'Africa (Remote)',
          payoutCurrency: applyCurrency,
          pitchNote: applyPitch.trim(),
          portfolioUrl: applyPortfolioUrl.trim() || undefined,
          status: 'submitted',
        },
        ...prev.applications.filter((a) => a.opportunityId !== applyingItem.id),
      ],
    }));
    toast.success(`Pitch submitted for "${applyingItem.title}".`);
    setApplyingItem(null);
    setApplyPitch('');
  };

  const handleCreateOpportunity = (e: React.FormEvent) => {
    e.preventDefault();
    const usd = Math.max(50, Number(postCompUsd) || 1000);
    const created: GlobalOpportunity = {
      id: `gt_${Date.now()}`,
      reference: makeRef('GLB'),
      kind: postKind,
      title: postTitle.trim(),
      organization: postOrg.trim() || 'Global Buyer',
      originRegion: postOrigin.trim() || 'International',
      targetAfricanRegions: [postRegion],
      mode: postMode,
      compensationUsd: usd,
      compensationLabel: `$${usd.toLocaleString()} USD`,
      commissionRate: GLOBAL_KIND_META[postKind].commissionRate,
      deadline: postDeadline || '2027-03-15',
      rightsSummary: postRights.trim() || 'Standard digital usage rights',
      languages: ['English'],
      disciplines: [GLOBAL_KIND_META[postKind].label, 'Creative Production'],
      summary: postSummary.trim() || 'International opportunity open to African creatives.',
      deliverables: postDeliverables
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      verifiedBuyer: true,
    };
    updateState((prev) => ({ ...prev, opportunities: [created, ...prev.opportunities] }));
    toast.success(`Published global opportunity ${created.reference}.`);
    setPostOpen(false);
    setPostTitle('');
    setPostSummary('');
  };

  const handleToggleReadiness = (id: string) => {
    updateState((prev) => ({
      ...prev,
      readinessChecklist: prev.readinessChecklist.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
            <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Global Talent Access</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Global Talent Opportunities
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Connecting African creatives with international bookings, cross-border licensing,
            collaborations, direct global clients, and paid worldwide campaigns.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <label className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            <span className="sr-only">Display currency</span>
            <select
              aria-label="Display currency"
              className="h-9 rounded-lg border border-input bg-card px-2.5 text-xs font-semibold text-foreground"
              value={displayCurrency}
              onChange={(e) => setDisplayCurrency(e.target.value as PayoutCurrency)}
            >
              {(Object.keys(CURRENCY_RATES_FROM_USD) as PayoutCurrency[]).map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </label>
          <Button type="button" size="sm" onClick={() => setPostOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Post Global Brief</span>
          </Button>
        </div>
      </div>

      {/* Summary KPI Grid */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Open Briefs</span>
            <Globe2 className="h-4 w-4 text-primary" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-extrabold text-foreground tabular-nums">
            {state.opportunities.length}
          </p>
          <p className="text-[11px] text-muted-foreground">5 international access pathways</p>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Total Brief Pool</span>
            <Wallet className="h-4 w-4 text-positive" aria-hidden="true" />
          </div>
          <p className="font-mono text-xl sm:text-2xl font-extrabold text-foreground tabular-nums truncate">
            {formatConvertedCurrency(totalPoolUsd, displayCurrency)}
          </p>
          <p className="text-[11px] text-muted-foreground">
            Preview estimate · Display in {displayCurrency}
          </p>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Saved / Applied</span>
            <Briefcase className="h-4 w-4 text-info" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-extrabold text-foreground tabular-nums">
            {state.savedIds.length}
            <span className="ml-1 text-xs font-medium text-muted-foreground">
              / {state.applications.length} pitched
            </span>
          </p>
          <p className="text-[11px] text-muted-foreground">Track cross-border pitches</p>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Global Readiness</span>
            <ShieldCheck className="h-4 w-4 text-positive" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-extrabold text-positive tabular-nums">
            {readinessPercent}%
          </p>
          <p className="text-[11px] text-muted-foreground">
            {readinessDone} of {state.readinessChecklist.length} checklist items done
          </p>
        </Card>
      </div>

      {/* Category & Pathway Tabs */}
      <div
        role="tablist"
        aria-label="Global talent opportunity categories"
        className="flex flex-wrap gap-2 border-b border-border pb-3"
      >
        {(
          [
            { id: 'all', label: 'All Global' },
            { id: 'booking', label: 'Bookings' },
            { id: 'licensing', label: 'Licensing' },
            { id: 'collaboration', label: 'Collaborations' },
            { id: 'client', label: 'Clients' },
            { id: 'campaign', label: 'Campaigns' },
            { id: 'saved', label: `Saved (${state.savedIds.length})` },
            { id: 'applied', label: `Applied (${state.applications.length})` },
            { id: 'readiness', label: 'Readiness & Payouts' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={cn(
              'h-9 rounded-xl px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap',
              tab === item.id
                ? 'bg-primary text-primary-foreground'
                : 'border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* READINESS & PAYOUTS TAB */}
      {tab === 'readiness' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-foreground">
                  Cross-border readiness checklist
                </h2>
                <p className="text-xs text-muted-foreground">
                  Prepare your profile, rights metadata, and payout rails for global buyers.
                </p>
              </div>
              <span className="font-mono text-sm font-bold text-positive tabular-nums">
                {readinessPercent}%
              </span>
            </div>
            <Progress value={readinessPercent} />
            <ul className="space-y-2.5 pt-1">
              {state.readinessChecklist.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleToggleReadiness(item.id)}
                    className="flex w-full items-start gap-3 rounded-xl border border-border bg-secondary/20 p-3.5 text-left hover:bg-secondary/50 transition-colors cursor-pointer"
                  >
                    {item.completed ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-positive" aria-hidden="true" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    )}
                    <div className="min-w-0 space-y-0.5">
                      <p
                        className={cn(
                          'text-sm font-semibold',
                          item.completed ? 'line-through text-muted-foreground' : 'text-foreground',
                        )}
                      >
                        {item.title}
                      </p>
                      <p className="text-xs text-muted-foreground">{item.detail}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
              <Button type="button" variant="outline" size="sm" onClick={() => onSelectSection('wallet')}>
                Open Wallet &amp; Ledger
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => onSelectSection('trust')}>
                Complete Trust &amp; KYC
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => onSelectSection('profile')}>
                Update Public Profile
              </Button>
            </div>
          </Card>

          <Card className="lg:col-span-5 p-5 space-y-4">
            <div>
              <h2 className="font-display text-base font-bold text-foreground">
                Multi-currency payout preview
              </h2>
              <p className="text-xs text-muted-foreground">
                Estimate net earnings after UGCFYP&apos;s locked commission leg (reference rates).
              </p>
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="calc-kind">Opportunity type</Label>
                <select
                  id="calc-kind"
                  className={SELECT_CLS}
                  value={calcKind}
                  onChange={(e) => setCalcKind(e.target.value as GlobalOpportunityKind)}
                >
                  {(Object.keys(GLOBAL_KIND_META) as GlobalOpportunityKind[]).map((k) => (
                    <option key={k} value={k}>
                      {GLOBAL_KIND_META[k].pluralLabel} ({GLOBAL_KIND_META[k].commissionRate}% fee)
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="calc-gross">Contract value (USD)</Label>
                <Input
                  id="calc-gross"
                  type="number"
                  min="50"
                  step="50"
                  value={calcGrossUsd}
                  onChange={(e) => setCalcGrossUsd(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="calc-curr">Local payout currency</Label>
                <select
                  id="calc-curr"
                  className={SELECT_CLS}
                  value={displayCurrency}
                  onChange={(e) => setDisplayCurrency(e.target.value as PayoutCurrency)}
                >
                  {(Object.keys(CURRENCY_RATES_FROM_USD) as PayoutCurrency[]).map((code) => (
                    <option key={code} value={code}>
                      {CURRENCY_RATES_FROM_USD[code].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-secondary/30 p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Gross contract</span>
                <span className="font-mono font-semibold text-foreground tabular-nums">
                  ${calcGrossNum.toLocaleString()} ({formatConvertedCurrency(calcGrossNum, displayCurrency)})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Platform commission ({calcCommRate}%)</span>
                <span className="font-mono text-warning tabular-nums">
                  -${calcFeeUsd.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-sm">
                <span className="font-semibold text-foreground">Estimated net payout</span>
                <span className="font-mono font-extrabold text-positive tabular-nums">
                  {formatConvertedCurrency(calcNetUsd, displayCurrency)}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground pt-1">
                FX conversion rates shown are preview estimates. Final settlement rates lock in your
                Wallet ledger.
              </p>
            </div>
          </Card>
        </div>
      ) : (
        <>
          {/* Filter Bar */}
          <Card className="p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative lg:col-span-2">
                <Search
                  className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search bookings, licensing, clients, disciplines..."
                  className="pl-9"
                />
              </div>
              <select
                aria-label="Filter by African region"
                className={SELECT_CLS}
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
              >
                <option value="all">All African regions</option>
                {AFRICAN_REGION_FILTERS.map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by engagement mode"
                className={SELECT_CLS}
                value={modeFilter}
                onChange={(e) => setModeFilter(e.target.value as 'all' | GlobalOpportunity['mode'])}
              >
                <option value="all">Any mode (Remote / Travel)</option>
                <option value="Remote">Remote</option>
                <option value="Travel Sponsored">Travel Sponsored</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
          </Card>

          {/* Opportunities List */}
          <div className="grid grid-cols-1 gap-4">
            {filteredItems.map((item) => {
              const Icon = KIND_ICONS[item.kind];
              const meta = GLOBAL_KIND_META[item.kind];
              const saved = savedSet.has(item.id);
              const application = appMap.get(item.id);
              const netUsd = item.compensationUsd * (1 - item.commissionRate / 100);

              return (
                <Card key={item.id} className="p-5 space-y-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          {meta.label}
                        </span>
                        <span className="rounded-md border border-border bg-secondary/40 px-2 py-0.5 text-[11px] font-medium text-foreground">
                          {item.mode}
                        </span>
                        {item.verifiedBuyer && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-positive">
                            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            Verified Buyer
                          </span>
                        )}
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {item.reference}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-foreground">
                        {item.title}
                      </h3>
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="font-semibold text-foreground">{item.organization}</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                          {item.originRegion}
                        </span>
                        <span>Open to: {item.targetAfricanRegions.join(', ')}</span>
                      </p>
                    </div>

                    <div className="text-left md:text-right shrink-0 space-y-0.5">
                      <p className="font-mono text-lg font-extrabold text-foreground tabular-nums">
                        {formatConvertedCurrency(item.compensationUsd, displayCurrency)}
                      </p>
                      <p className="text-[11px] text-positive font-medium">
                        Est. net {formatConvertedCurrency(netUsd, displayCurrency)} (after{' '}
                        {item.commissionRate}% fee)
                      </p>
                      <p className="text-[11px] text-muted-foreground">Deadline {item.deadline}</p>
                    </div>
                  </div>

                  <p className="text-sm text-foreground/90 leading-relaxed">{item.summary}</p>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-xl border border-border bg-secondary/20 p-3.5 text-xs">
                    <div className="space-y-1">
                      <p className="font-semibold text-foreground">Deliverables</p>
                      <p className="text-muted-foreground">{item.deliverables.join(' · ')}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-foreground">Rights &amp; Usage Window</p>
                      <p className="text-muted-foreground">{item.rightsSummary}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap gap-1.5">
                      {item.disciplines.map((disc) => (
                        <span
                          key={disc}
                          className="rounded-md border border-border bg-card px-2 py-0.5 text-[11px] text-muted-foreground"
                        >
                          {disc}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleSave(item.id)}
                      >
                        {saved ? (
                          <BookmarkCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                        ) : (
                          <Bookmark className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>{saved ? 'Saved' : 'Save'}</span>
                      </Button>

                      {application ? (
                        <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-positive/30 bg-positive/15 px-3 text-xs font-semibold text-positive">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          Pitched ({application.payoutCurrency})
                        </span>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => {
                            setApplyingItem(item);
                            setApplyCurrency(displayCurrency);
                          }}
                        >
                          <Send className="h-4 w-4" aria-hidden="true" />
                          <span>Pitch / Apply</span>
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}

            {filteredItems.length === 0 && (
              <Card className="p-10 text-center space-y-2">
                <p className="text-sm font-semibold text-foreground">
                  No global opportunities match these filters
                </p>
                <p className="text-xs text-muted-foreground">
                  Try widening your African region, mode, or keyword filter.
                </p>
              </Card>
            )}
          </div>
        </>
      )}

      {/* Apply / Pitch Modal */}
      <AdaptiveModal
        open={Boolean(applyingItem)}
        onOpenChange={(open) => {
          if (!open) setApplyingItem(null);
        }}
        title={applyingItem ? `Pitch for ${applyingItem.title}` : 'Pitch'}
        description={
          applyingItem
            ? `${applyingItem.organization} · ${applyingItem.originRegion} · ${formatConvertedCurrency(applyingItem.compensationUsd, displayCurrency)}`
            : undefined
        }
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSubmitApplication} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="gt-apply-city">Your base city / country</Label>
              <Input
                id="gt-apply-city"
                value={applyCity}
                onChange={(e) => setApplyCity(e.target.value)}
                placeholder="e.g. Lagos, Nigeria"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="gt-apply-curr">Preferred payout currency</Label>
              <select
                id="gt-apply-curr"
                className={SELECT_CLS}
                value={applyCurrency}
                onChange={(e) => setApplyCurrency(e.target.value as PayoutCurrency)}
              >
                {(Object.keys(CURRENCY_RATES_FROM_USD) as PayoutCurrency[]).map((code) => (
                  <option key={code} value={code}>
                    {CURRENCY_RATES_FROM_USD[code].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="gt-apply-url">Portfolio / showreel URL</Label>
            <Input
              id="gt-apply-url"
              type="url"
              value={applyPortfolioUrl}
              onChange={(e) => setApplyPortfolioUrl(e.target.value)}
              placeholder="https://ugcfyp.app/@yourhandle"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="gt-apply-pitch">Creative pitch &amp; turnaround note</Label>
            <Textarea
              id="gt-apply-pitch"
              rows={4}
              value={applyPitch}
              onChange={(e) => setApplyPitch(e.target.value)}
              placeholder="Share relevant past work, local production setup, rights readiness, and availability..."
              required
            />
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end border-t border-border pt-3">
            <Button type="button" variant="outline" onClick={() => setApplyingItem(null)}>
              Cancel
            </Button>
            <Button type="submit">Submit Pitch</Button>
          </div>
        </form>
      </AdaptiveModal>

      {/* Post Global Opportunity Modal */}
      <AdaptiveModal
        open={postOpen}
        onOpenChange={setPostOpen}
        title="Post global opportunity"
        description="Invite African creatives to international bookings, licensing, collaborations, retainers, or campaigns."
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleCreateOpportunity} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="gt-post-kind">Opportunity pathway</Label>
              <select
                id="gt-post-kind"
                className={SELECT_CLS}
                value={postKind}
                onChange={(e) => setPostKind(e.target.value as GlobalOpportunityKind)}
              >
                {(Object.keys(GLOBAL_KIND_META) as GlobalOpportunityKind[]).map((k) => (
                  <option key={k} value={k}>
                    {GLOBAL_KIND_META[k].pluralLabel}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="gt-post-mode">Work mode</Label>
              <select
                id="gt-post-mode"
                className={SELECT_CLS}
                value={postMode}
                onChange={(e) => setPostMode(e.target.value as GlobalOpportunity['mode'])}
              >
                <option value="Remote">Remote</option>
                <option value="Travel Sponsored">Travel Sponsored</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="gt-post-title">Opportunity title</Label>
            <Input
              id="gt-post-title"
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              placeholder="e.g. Global Brand Launch Video Series"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="gt-post-org">Organization / Brand</Label>
              <Input
                id="gt-post-org"
                value={postOrg}
                onChange={(e) => setPostOrg(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="gt-post-origin">Buyer market / city</Label>
              <Input
                id="gt-post-origin"
                value={postOrigin}
                onChange={(e) => setPostOrigin(e.target.value)}
                placeholder="e.g. Germany · Berlin"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="gt-post-region">Target region</Label>
              <select
                id="gt-post-region"
                className={SELECT_CLS}
                value={postRegion}
                onChange={(e) => setPostRegion(e.target.value)}
              >
                {AFRICAN_REGION_FILTERS.map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="gt-post-budget">Budget (USD)</Label>
              <Input
                id="gt-post-budget"
                type="number"
                min="50"
                value={postCompUsd}
                onChange={(e) => setPostCompUsd(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="gt-post-deadline">Deadline</Label>
              <Input
                id="gt-post-deadline"
                type="date"
                value={postDeadline}
                onChange={(e) => setPostDeadline(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="gt-post-rights">Rights &amp; usage scope</Label>
            <Input
              id="gt-post-rights"
              value={postRights}
              onChange={(e) => setPostRights(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="gt-post-summary">Brief summary</Label>
            <Textarea
              id="gt-post-summary"
              rows={3}
              value={postSummary}
              onChange={(e) => setPostSummary(e.target.value)}
              placeholder="Describe the project, creative direction, and what international buyers expect..."
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="gt-post-deliv">Deliverables (one per line)</Label>
            <Textarea
              id="gt-post-deliv"
              rows={2}
              value={postDeliverables}
              onChange={(e) => setPostDeliverables(e.target.value)}
            />
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end border-t border-border pt-3">
            <Button type="button" variant="outline" onClick={() => setPostOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Publish Brief</Button>
          </div>
        </form>
      </AdaptiveModal>
    </div>
  );
}
