import * as React from 'react';
import {
  BarChart3,
  CheckCircle2,
  Coins,
  ExternalLink,
  Gift,
  GraduationCap,
  Heart,
  Layers,
  Lock,
  MessageSquare,
  PenTool,
  Plus,
  Radio,
  ShoppingBag,
  Sparkles,
  Target,
  Users,
  Video,
  Wallet,
  Wand2,
} from 'lucide-react';
import { toast } from 'sonner';
import type { PublicRouteKey, UcpSection } from '@/src/types/discovery';
import type { MockAccountSession } from '@/src/features/auth/lib/authSession';
import { makeRef } from '@/src/features/platform/lib/platformDomains';
import {
  loadMonetizationState,
  MONETIZATION_CATEGORY_META,
  saveMonetizationState,
  type MonetizationCategory,
  type MonetizationFeatureId,
  type MonetizationFeatureItem,
  type MonetizationState,
} from '@/src/features/monetization/lib/monetizationStore';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Progress, Switch } from '@/src/components/ui/controls';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label, Textarea } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

type HubTab = 'catalog' | 'earnings' | 'activity';

const FEATURE_ICONS: Record<MonetizationFeatureId, React.ComponentType<{ className?: string }>> = {
  tips_donations: Heart,
  fan_subscriptions: Users,
  exclusive_content: Lock,
  paid_messages: MessageSquare,
  paid_video_responses: Video,
  fan_clubs: Layers,
  virtual_meet_greets: Video,
  physical_meet_greets: Users,
  fan_requests: Sparkles,
  personalized_greetings: Gift,
  digital_autographs: PenTool,
  fan_merchandise: ShoppingBag,
  crowdfunding: Target,
  project_sponsorship: Coins,
  livestream_contributions: Radio,
  paid_workshops: GraduationCap,
};

const SELECT_CLS =
  'h-10 w-full rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40';

interface UcpMonetizationSectionProps {
  session: MockAccountSession;
  onUpdateSession: (patch: Partial<MockAccountSession>) => void;
  onSelectSection: (section: UcpSection) => void;
  onNavigatePublic: (route: PublicRouteKey, username?: string) => void;
}

export function UcpMonetizationSection({
  session,
  onUpdateSession,
  onSelectSection,
  onNavigatePublic,
}: UcpMonetizationSectionProps) {
  const [state, setState] = React.useState<MonetizationState>(() => loadMonetizationState());
  const [tab, setTab] = React.useState<HubTab>('catalog');
  const [catFilter, setCatFilter] = React.useState<'all' | MonetizationCategory>('all');

  // Edit offer modal
  const [editing, setEditing] = React.useState<MonetizationFeatureItem | null>(null);
  const [editPrice, setEditPrice] = React.useState('');
  const [editBilling, setEditBilling] = React.useState('');
  const [editCta, setEditCta] = React.useState('');
  const [editNote, setEditNote] = React.useState('');
  const [editGoal, setEditGoal] = React.useState('');

  // Record earning modal
  const [logOpen, setLogOpen] = React.useState(false);
  const [logFeatureId, setLogFeatureId] = React.useState<MonetizationFeatureId>('tips_donations');
  const [logSupporter, setLogSupporter] = React.useState('@fan_supporter');
  const [logAmount, setLogAmount] = React.useState('25');
  const [logNote, setLogNote] = React.useState('');

  const syncToPublicProfile = React.useCallback(
    (features: MonetizationFeatureItem[]) => {
      const existing = session.industryProfile?.monetization ?? [];
      const tip = features.find((f) => f.id === 'tips_donations');
      const sub = features.find((f) => f.id === 'fan_subscriptions');
      const crowd = features.find((f) => f.id === 'crowdfunding');
      const meet = features.find((f) => f.id === 'virtual_meet_greets');

      const mapped = [
        {
          id: 'mon_tip',
          kind: 'tip' as const,
          enabled: tip?.enabled ?? true,
          label: tip?.name ?? 'Tips and donations',
          priceLabel: tip ? `From $${tip.priceUsd}` : 'From $5',
          description: tip?.offerNote ?? 'Direct fan appreciation.',
          ctaLabel: tip?.ctaLabel ?? 'Send tip',
        },
        {
          id: 'mon_donation',
          kind: 'donation' as const,
          enabled: crowd?.enabled ?? true,
          label: crowd?.name ?? 'Crowdfunding',
          priceLabel: crowd ? `Back from $${crowd.priceUsd}` : 'Custom amount',
          description: crowd?.offerNote ?? 'Support upcoming creative projects.',
          ctaLabel: crowd?.ctaLabel ?? 'Back project',
        },
        {
          id: 'mon_booking',
          kind: 'booking' as const,
          enabled: meet?.enabled ?? true,
          label: meet?.name ?? 'Virtual meet-and-greets',
          priceLabel: meet ? `$${meet.priceUsd} / slot` : 'From $40',
          description: meet?.offerNote ?? 'Online 1-on-1 interaction.',
          ctaLabel: meet?.ctaLabel ?? 'Book virtual slot',
        },
        {
          id: 'mon_sub',
          kind: 'subscription' as const,
          enabled: sub?.enabled ?? true,
          label: sub?.name ?? 'Fan subscriptions',
          priceLabel: sub?.billingLabel ?? '$9/mo',
          description: sub?.offerNote ?? 'Monthly or annual fan access.',
          ctaLabel: sub?.ctaLabel ?? 'Subscribe',
        },
      ];

      // Preserve any unrelated entries if present
      const kept = existing.filter(
        (item) => !['tip', 'donation', 'booking', 'subscription'].includes(item.kind),
      );
      onUpdateSession({
        industryProfile: {
          ...session.industryProfile,
          monetization: [...mapped, ...kept],
        },
      });
    },
    [onUpdateSession, session.industryProfile],
  );

  const commit = (next: MonetizationState, shouldSyncProfile = false) => {
    setState(next);
    saveMonetizationState(next);
    if (shouldSyncProfile) syncToPublicProfile(next.features);
  };

  const handleToggleEnabled = (id: MonetizationFeatureId) => {
    const target = state.features.find((f) => f.id === id);
    const nextFeatures = state.features.map((f) =>
      f.id === id ? { ...f, enabled: !f.enabled } : f,
    );
    commit({ ...state, features: nextFeatures }, true);
    if (target) {
      toast.success(`${target.name} ${target.enabled ? 'paused' : 'enabled'}.`);
    }
  };

  const openEditModal = (item: MonetizationFeatureItem) => {
    setEditing(item);
    setEditPrice(String(item.priceUsd));
    setEditBilling(item.billingLabel);
    setEditCta(item.ctaLabel);
    setEditNote(item.offerNote);
    setEditGoal(item.goalUsd ? String(item.goalUsd) : '');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const priceNum = Math.max(1, Number(editPrice) || editing.priceUsd);
    const goalNum = editGoal.trim() ? Math.max(50, Number(editGoal) || 0) : editing.goalUsd;
    const nextFeatures = state.features.map((f) =>
      f.id === editing.id
        ? {
            ...f,
            priceUsd: priceNum,
            billingLabel: editBilling.trim() || f.billingLabel,
            ctaLabel: editCta.trim() || f.ctaLabel,
            offerNote: editNote.trim() || f.offerNote,
            goalUsd: goalNum,
          }
        : f,
    );
    commit({ ...state, features: nextFeatures }, true);
    toast.success(`Updated "${editing.name}".`);
    setEditing(null);
  };

  const handleRecordEarning = (e: React.FormEvent) => {
    e.preventDefault();
    const feature = state.features.find((f) => f.id === logFeatureId);
    if (!feature) return;
    const gross = Math.max(1, Number(logAmount) || feature.priceUsd);
    const commissionUsd = Number(((gross * feature.commissionRate) / 100).toFixed(2));
    const netUsd = Number((gross - commissionUsd).toFixed(2));
    const today = new Date().toISOString().slice(0, 10);

    const tx = {
      id: `mtx_${Date.now()}`,
      reference: makeRef('MON'),
      featureId: feature.id,
      featureName: feature.name,
      supporterHandle: logSupporter.trim() || '@supporter',
      note: logNote.trim() || `Preview ${feature.name.toLowerCase()} transaction`,
      grossUsd: gross,
      commissionRate: feature.commissionRate,
      commissionUsd,
      netUsd,
      createdAt: today,
    };

    const nextFeatures = state.features.map((f) =>
      f.id === feature.id
        ? {
            ...f,
            enabled: true,
            supportersCount: f.supportersCount + 1,
            grossRevenueUsd: Number((f.grossRevenueUsd + gross).toFixed(2)),
          }
        : f,
    );

    commit({
      features: nextFeatures,
      transactions: [tx, ...state.transactions],
    });
    toast.success(`Recorded $${gross.toFixed(2)} for ${feature.name} ($${netUsd.toFixed(2)} net).`);
    setLogNote('');
    setLogOpen(false);
  };

  const totals = React.useMemo(() => {
    let activeCount = 0;
    let gross = 0;
    let commission = 0;
    let supporters = 0;
    for (const f of state.features) {
      if (f.enabled) activeCount += 1;
      gross += f.grossRevenueUsd;
      commission += (f.grossRevenueUsd * f.commissionRate) / 100;
      supporters += f.supportersCount;
    }
    return {
      activeCount,
      gross,
      commission,
      net: gross - commission,
      supporters,
    };
  }, [state.features]);

  const filteredFeatures = React.useMemo(
    () =>
      catFilter === 'all'
        ? state.features
        : state.features.filter((f) => f.category === catFilter),
    [state.features, catFilter],
  );

  const rankedByEarnings = React.useMemo(
    () =>
      [...state.features].sort((a, b) => b.grossRevenueUsd - a.grossRevenueUsd),
    [state.features],
  );
  const maxFeatureGross = Math.max(1, ...state.features.map((f) => f.grossRevenueUsd));

  const cleanHandle = (session.username || '').replace(/^@/, '');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
            <Coins className="h-3.5 w-3.5" aria-hidden="true" />
            <span>16 Talent Earning Streams</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Fan Monetization
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Manage tips, subscriptions, exclusive content, paid messages, video replies, fan clubs,
            meet-and-greets, requests, greetings, autographs, merch, crowdfunding, sponsorships,
            livestreams, and paid workshops—all settling into one Wallet ledger.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          {cleanHandle && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onNavigatePublic('profile', cleanHandle)}
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>Public Storefront</span>
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setLogFeatureId('tips_donations');
              setLogAmount('25');
              setLogOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Record Earning</span>
          </Button>
        </div>
      </div>

      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Enabled Streams</span>
            <CheckCircle2 className="h-4 w-4 text-positive" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-extrabold text-foreground tabular-nums">
            {totals.activeCount}
            <span className="ml-1 text-xs font-medium text-muted-foreground">/ 16</span>
          </p>
          <p className="text-[11px] text-muted-foreground">Earning paths never paywalled</p>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Gross Fan Earnings</span>
            <Coins className="h-4 w-4 text-primary" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-extrabold text-foreground tabular-nums">
            ${totals.gross.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </p>
          <p className="text-[11px] text-muted-foreground">Preview earnings across all streams</p>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Estimated Net Payout</span>
            <Wallet className="h-4 w-4 text-positive" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-extrabold text-positive tabular-nums">
            ${totals.net.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </p>
          <p className="text-[11px] text-muted-foreground">
            After ${totals.commission.toFixed(0)} reference commission legs
          </p>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Supporters &amp; Orders</span>
            <Users className="h-4 w-4 text-info" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-extrabold text-foreground tabular-nums">
            {totals.supporters}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {state.transactions.length} recent ledger records
          </p>
        </Card>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Monetization hub views"
        className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3"
      >
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'catalog', label: 'All 16 Features', icon: Coins },
              { id: 'earnings', label: 'Earnings Breakdown', icon: BarChart3 },
              { id: 'activity', label: `Supporter Activity (${state.transactions.length})`, icon: Wallet },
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

        <button
          type="button"
          onClick={() => onSelectSection('ai_tools')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer"
        >
          <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Optimize pricing with AI</span>
        </button>
      </div>

      {/* TAB 1: ALL 16 FEATURES */}
      {tab === 'catalog' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCatFilter('all')}
              className={cn(
                'h-9 rounded-lg px-3 text-xs font-semibold cursor-pointer transition-colors',
                catFilter === 'all'
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-border bg-card text-muted-foreground hover:text-foreground',
              )}
            >
              All (16)
            </button>
            {(Object.keys(MONETIZATION_CATEGORY_META) as MonetizationCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={cn(
                  'h-9 rounded-lg px-3 text-xs font-semibold cursor-pointer transition-colors',
                  catFilter === cat
                    ? 'bg-primary text-primary-foreground'
                    : 'border border-border bg-card text-muted-foreground hover:text-foreground',
                )}
              >
                {MONETIZATION_CATEGORY_META[cat].label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredFeatures.map((item) => {
              const Icon = FEATURE_ICONS[item.id];
              const netRevenue = item.grossRevenueUsd * (1 - item.commissionRate / 100);
              const fundingPct = item.goalUsd
                ? Math.min(100, Math.round((item.grossRevenueUsd / item.goalUsd) * 100))
                : null;

              return (
                <Card
                  key={item.id}
                  className={cn(
                    'p-5 flex flex-col gap-3.5 transition-colors',
                    !item.enabled && 'opacity-80 bg-secondary/15',
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={cn(
                          'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                          item.enabled ? 'bg-primary/15 text-primary' : 'bg-secondary text-muted-foreground',
                        )}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <h3 className="font-display text-base font-bold text-foreground">
                          {item.name}
                        </h3>
                        <p className="text-xs text-muted-foreground">{item.howTalentsEarn}</p>
                      </div>
                    </div>

                    <Switch
                      checked={item.enabled}
                      onCheckedChange={() => handleToggleEnabled(item.id)}
                      label={`Toggle ${item.name}`}
                    />
                  </div>

                  <p className="text-xs leading-relaxed text-foreground/85">{item.offerNote}</p>

                  {fundingPct !== null && item.goalUsd && (
                    <div className="space-y-1.5 rounded-lg border border-border bg-secondary/25 p-3">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-semibold text-foreground">
                          ${item.grossRevenueUsd.toLocaleString()} raised
                        </span>
                        <span className="font-mono text-muted-foreground tabular-nums">
                          {fundingPct}% of ${item.goalUsd.toLocaleString()} goal
                        </span>
                      </div>
                      <Progress value={fundingPct} />
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-2 border-y border-border py-2.5 text-xs">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Price</p>
                      <p className="font-mono font-semibold text-foreground truncate">
                        {item.billingLabel}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Fee</p>
                      <p className="font-mono font-semibold text-foreground tabular-nums">
                        {item.commissionRate}% ref.
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Net</p>
                      <p className="font-mono font-bold text-positive tabular-nums">
                        ${netRevenue.toFixed(0)} ({item.supportersCount})
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 mt-auto">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {MONETIZATION_CATEGORY_META[item.category].label}
                    </span>
                    <div className="flex gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openEditModal(item)}
                      >
                        Configure
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => {
                          setLogFeatureId(item.id);
                          setLogAmount(String(item.priceUsd));
                          setLogOpen(true);
                        }}
                      >
                        + Test Order
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: EARNINGS BREAKDOWN */}
      {tab === 'earnings' && (
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-1 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-foreground">
                Revenue by monetization feature
              </h2>
              <p className="text-xs text-muted-foreground">
                All 16 streams settle with a locked reference commission leg in your Wallet ledger.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => onSelectSection('wallet')}>
              Open Wallet &amp; Ledger
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-secondary/40 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Feature</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Supporters</th>
                  <th className="px-4 py-3 font-semibold text-right">Gross</th>
                  <th className="px-4 py-3 font-semibold text-right">Fee %</th>
                  <th className="px-4 py-3 font-semibold text-right">Net Payout</th>
                  <th className="px-4 py-3 font-semibold min-w-[120px]">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rankedByEarnings.map((f) => {
                  const net = f.grossRevenueUsd * (1 - f.commissionRate / 100);
                  const pct = Math.round((f.grossRevenueUsd / maxFeatureGross) * 100);
                  return (
                    <tr key={f.id} className="hover:bg-secondary/20">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-foreground">{f.name}</p>
                        <p className="text-[11px] text-muted-foreground">{f.howTalentsEarn}</p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={cn(
                            'rounded-md border px-2 py-0.5 text-[11px] font-semibold',
                            f.enabled
                              ? 'border-positive/30 bg-positive/15 text-positive'
                              : 'border-border bg-secondary text-muted-foreground',
                          )}
                        >
                          {f.enabled ? 'Active' : 'Paused'}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-right tabular-nums">
                        {f.supportersCount}
                      </td>
                      <td className="px-4 py-3 font-mono text-right tabular-nums">
                        ${f.grossRevenueUsd.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 font-mono text-right text-muted-foreground tabular-nums">
                        {f.commissionRate}%
                      </td>
                      <td className="px-4 py-3 font-mono text-right font-bold text-positive tabular-nums">
                        ${net.toFixed(2)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${f.grossRevenueUsd > 0 ? Math.max(4, pct) : 0}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 3: SUPPORTER ACTIVITY */}
      {tab === 'activity' && (
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="font-display text-base font-bold text-foreground">
                Recent fan monetization activity
              </h2>
              <p className="text-xs text-muted-foreground">
                Preview transaction log with locked commission legs.
              </p>
            </div>
            <Button type="button" size="sm" onClick={() => setLogOpen(true)}>
              + Record Earning
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-secondary/40 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Ref</th>
                  <th className="px-4 py-3 font-semibold">Feature</th>
                  <th className="px-4 py-3 font-semibold">Supporter</th>
                  <th className="px-4 py-3 font-semibold">Note</th>
                  <th className="px-4 py-3 font-semibold text-right">Gross</th>
                  <th className="px-4 py-3 font-semibold text-right">Fee</th>
                  <th className="px-4 py-3 font-semibold text-right">Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {state.transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-secondary/20">
                    <td className="px-4 py-3 font-mono text-muted-foreground whitespace-nowrap">
                      {tx.reference}
                    </td>
                    <td className="px-4 py-3 font-semibold text-foreground whitespace-nowrap">
                      {tx.featureName}
                    </td>
                    <td className="px-4 py-3 font-mono text-foreground">{tx.supporterHandle}</td>
                    <td className="px-4 py-3 text-muted-foreground min-w-[180px]">{tx.note}</td>
                    <td className="px-4 py-3 font-mono text-right tabular-nums">
                      ${tx.grossUsd.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 font-mono text-right text-warning tabular-nums">
                      -${tx.commissionUsd.toFixed(2)} ({tx.commissionRate}%)
                    </td>
                    <td className="px-4 py-3 font-mono text-right font-bold text-positive tabular-nums">
                      ${tx.netUsd.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Configure Feature Modal */}
      <AdaptiveModal
        open={Boolean(editing)}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        title={editing ? `Configure ${editing.name}` : 'Configure'}
        description={editing?.howTalentsEarn}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="mon-price">Base price (USD)</Label>
              <Input
                id="mon-price"
                type="number"
                min="1"
                step="0.5"
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mon-billing">Public price label</Label>
              <Input
                id="mon-billing"
                value={editBilling}
                onChange={(e) => setEditBilling(e.target.value)}
                placeholder="e.g. $9/mo or $90/yr"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="mon-cta">Button CTA label</Label>
              <Input
                id="mon-cta"
                value={editCta}
                onChange={(e) => setEditCta(e.target.value)}
              />
            </div>
            {editing?.goalUsd !== undefined && (
              <div className="space-y-1.5">
                <Label htmlFor="mon-goal">Funding goal (USD)</Label>
                <Input
                  id="mon-goal"
                  type="number"
                  min="50"
                  value={editGoal}
                  onChange={(e) => setEditGoal(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="mon-note">Offer description</Label>
            <Textarea
              id="mon-note"
              rows={3}
              value={editNote}
              onChange={(e) => setEditNote(e.target.value)}
            />
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end border-t border-border pt-3">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit">Save Settings</Button>
          </div>
        </form>
      </AdaptiveModal>

      {/* Record Earning / Test Order Modal */}
      <AdaptiveModal
        open={logOpen}
        onOpenChange={setLogOpen}
        title="Record fan monetization earning"
        description="Preview how incoming fan support updates totals and locks the platform commission leg."
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleRecordEarning} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="log-feature">Monetization feature</Label>
            <select
              id="log-feature"
              className={SELECT_CLS}
              value={logFeatureId}
              onChange={(e) => {
                const nextId = e.target.value as MonetizationFeatureId;
                setLogFeatureId(nextId);
                const found = state.features.find((f) => f.id === nextId);
                if (found) setLogAmount(String(found.priceUsd));
              }}
            >
              {state.features.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.commissionRate}% ref. fee)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="log-supporter">Supporter handle</Label>
              <Input
                id="log-supporter"
                value={logSupporter}
                onChange={(e) => setLogSupporter(e.target.value)}
                placeholder="@supporter"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="log-amount">Amount (USD)</Label>
              <Input
                id="log-amount"
                type="number"
                min="1"
                step="0.5"
                value={logAmount}
                onChange={(e) => setLogAmount(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="log-note">Transaction note</Label>
            <Input
              id="log-note"
              value={logNote}
              onChange={(e) => setLogNote(e.target.value)}
              placeholder="e.g. Birthday greeting order or EP backing"
            />
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end border-t border-border pt-3">
            <Button type="button" variant="outline" onClick={() => setLogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Record Earning</Button>
          </div>
        </form>
      </AdaptiveModal>
    </div>
  );
}
