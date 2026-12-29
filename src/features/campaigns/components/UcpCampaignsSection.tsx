import * as React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Lock,
  Megaphone,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import type { MockAccountSession } from '@/src/features/auth/lib/authSession';
import {
  CAMPAIGN_TYPES,
  CREATOR_TIERS,
  calculateCampaignPricing,
  formatMoney,
  makeRef,
  type CampaignItem,
  type CreatorTier,
  type PlatformDomainsState,
} from '@/src/features/platform/lib/platformDomains';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label, Textarea } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface UcpCampaignsSectionProps {
  session: MockAccountSession;
  state: PlatformDomainsState;
  onUpdateState: (updater: (prev: PlatformDomainsState) => PlatformDomainsState) => void;
}

export function UcpCampaignsSection({
  session,
  state,
  onUpdateState,
}: UcpCampaignsSectionProps) {
  const [tab, setTab] = React.useState<'discover' | 'create'>('discover');
  const [query, setQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<'all' | CampaignItem['status']>('all');

  const [title, setTitle] = React.useState('');
  const [ownerType, setOwnerType] = React.useState<'Brand' | 'Musician'>('Brand');
  const [campaignType, setCampaignType] = React.useState<string>(CAMPAIGN_TYPES[0]);
  const [tier, setTier] = React.useState<CreatorTier>('Micro');
  const [baseCost, setBaseCost] = React.useState('350');
  const [deliverables, setDeliverables] = React.useState('2');
  const [durationDays, setDurationDays] = React.useState('14');
  const [optionalExtras, setOptionalExtras] = React.useState('0');
  const [summary, setSummary] = React.useState('');
  const [formError, setFormError] = React.useState<string | null>(null);
  const [applyNote, setApplyNote] = React.useState<Record<string, string>>({});

  const currentHandle = (session.username || 'currentuser').replace(/^@/, '').toLowerCase();
  const pricing = calculateCampaignPricing({
    baseCost: Number(baseCost) || 0,
    deliverableCount: Number(deliverables) || 1,
    durationDays: Number(durationDays) || 1,
    tier,
    optionalExtras: Number(optionalExtras) || 0,
  });

  const monthlyLimit = state.plan === 'membership' ? 100 : 10;

  const filteredCampaigns = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.campaigns.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.reference.toLowerCase().includes(q) ||
        c.type.toLowerCase().includes(q) ||
        c.ownerName.toLowerCase().includes(q)
      );
    });
  }, [state.campaigns, query, statusFilter]);

  const handleCreateCampaign = (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (title.trim().length < 5) {
      setFormError('Enter a campaign title (at least 5 characters).');
      return;
    }
    if (summary.trim().length < 15) {
      setFormError('Describe deliverables and goals in at least 15 characters.');
      return;
    }
    if (state.campaigns.length >= monthlyLimit) {
      setFormError(`Monthly campaign limit reached (${monthlyLimit}).`);
      return;
    }

    const next: CampaignItem = {
      id: `camp_${Date.now()}`,
      reference: makeRef('CMP'),
      title: title.trim(),
      ownerHandle: currentHandle,
      ownerName: session.displayName || currentHandle,
      ownerType,
      type: campaignType,
      tier,
      deliverables: Math.max(1, Number(deliverables) || 1),
      durationDays: Math.max(1, Number(durationDays) || 1),
      baseCostUsd: pricing.base,
      escrowTotalUsd: pricing.escrowTotal,
      commissionRate: pricing.commissionRate,
      status: 'draft',
      summary: summary.trim(),
      applicants: [],
    };

    onUpdateState((prev) => ({
      ...prev,
      campaigns: [next, ...prev.campaigns],
    }));
    setTitle('');
    setSummary('');
    setTab('discover');
    toast.success(`Created campaign draft ${next.reference}. Fund escrow to activate.`);
  };

  const handleDeleteDraft = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.filter((c) => c.id !== id),
    }));
    toast.info('Draft campaign deleted.');
  };

  const handleFundEscrow = (camp: CampaignItem) => {
    if (state.wallet.availableUsd < camp.escrowTotalUsd) {
      toast.error(
        `Insufficient wallet balance (${formatMoney(state.wallet.availableUsd)}). Deposit at least ${formatMoney(camp.escrowTotalUsd - state.wallet.availableUsd)} in Wallet & Ledger.`,
      );
      return;
    }

    const ref = makeRef('ESC');
    onUpdateState((prev) => ({
      ...prev,
      wallet: {
        ...prev.wallet,
        availableUsd: Number((prev.wallet.availableUsd - camp.escrowTotalUsd).toFixed(2)),
        reservedEscrowUsd: Number((prev.wallet.reservedEscrowUsd + camp.escrowTotalUsd).toFixed(2)),
      },
      ledger: [
        {
          id: `led_${Date.now()}`,
          reference: ref,
          timestamp: `${new Date().toISOString().slice(0, 10)} · Just now`,
          type: 'escrow_fund',
          description: `Escrow funded · ${camp.title} (15% commission locked)`,
          currency: 'USD',
          grossAmount: camp.escrowTotalUsd,
          commissionRate: camp.commissionRate,
          commissionAmount: Number((camp.escrowTotalUsd * 0.15).toFixed(2)),
          netAmount: Number((camp.escrowTotalUsd * 0.85).toFixed(2)),
          debitAccount: 'User Wallet · Available (USD)',
          creditAccount: 'System Escrow · Reserved (USD)',
          status: 'reserved',
        },
        ...prev.ledger,
      ],
      campaigns: prev.campaigns.map((c) => (c.id === camp.id ? { ...c, status: 'active' } : c)),
    }));
    toast.success(`Escrow funded (${ref}) — ${camp.reference} is now active (preview).`);
  };

  const handleApply = (camp: CampaignItem) => {
    if (camp.ownerHandle.toLowerCase() === currentHandle) {
      toast.error('Self-application is blocked: you cannot apply to your own campaign.');
      return;
    }
    const already = camp.applicants.some((a) => a.handle === currentHandle);
    if (already) {
      toast.info('You have already submitted a preview application for this campaign.');
      return;
    }
    const note = (applyNote[camp.id] || '').trim() || 'Interested in delivering this brief.';
    onUpdateState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) =>
        c.id === camp.id
          ? {
              ...c,
              applicants: [...c.applicants, { handle: currentHandle, note, status: 'pending' }],
            }
          : c,
      ),
    }));
    setApplyNote((p) => ({ ...p, [camp.id]: '' }));
    toast.success(`Applied to ${camp.reference} (preview).`);
  };

  const handleUpdateApplicantStatus = (campId: string, handle: string, status: 'accepted' | 'rejected') => {
    onUpdateState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) =>
        c.id === campId
          ? {
              ...c,
              applicants: c.applicants.map((a) => (a.handle === handle ? { ...a, status } : a)),
            }
          : c,
      ),
    }));
    toast.success(
      status === 'accepted'
        ? `Accepted @${handle} into assignment (preview).`
        : `Declined application from @${handle} (preview).`,
    );
  };

  const handleWithdrawApplication = (campId: string) => {
    onUpdateState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) =>
        c.id === campId
          ? { ...c, applicants: c.applicants.filter((a) => a.handle !== currentHandle) }
          : c,
      ),
    }));
    toast.info('Withdrew your preview application.');
  };

  const handleTogglePauseCampaign = (camp: CampaignItem) => {
    const nextStatus = camp.status === 'paused' ? 'active' : 'paused';
    onUpdateState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) => (c.id === camp.id ? { ...c, status: nextStatus } : c)),
    }));
    toast.info(`${camp.reference} ${nextStatus === 'paused' ? 'paused' : 'resumed'} (preview).`);
  };

  const handleCancelAndRefundCampaign = (camp: CampaignItem) => {
    const ref = makeRef('REV');
    onUpdateState((prev) => ({
      ...prev,
      wallet: {
        ...prev.wallet,
        reservedEscrowUsd: Math.max(0, Number((prev.wallet.reservedEscrowUsd - camp.escrowTotalUsd).toFixed(2))),
        availableUsd: Number((prev.wallet.availableUsd + camp.escrowTotalUsd).toFixed(2)),
      },
      ledger: [
        {
          id: `led_ref_${Date.now()}`,
          reference: ref,
          timestamp: `${new Date().toISOString().slice(0, 10)} · Just now`,
          type: 'escrow_fund',
          description: `Escrow refund reversal · ${camp.title}`,
          currency: 'USD',
          grossAmount: camp.escrowTotalUsd,
          commissionRate: 0,
          commissionAmount: 0,
          netAmount: camp.escrowTotalUsd,
          debitAccount: 'System Escrow · Reserved (USD)',
          creditAccount: 'User Wallet · Available (USD)',
          status: 'reversed',
        },
        ...prev.ledger,
      ],
      campaigns: prev.campaigns.map((c) => (c.id === camp.id ? { ...c, status: 'cancelled' } : c)),
    }));
    toast.info(`Cancelled ${camp.reference} and appended escrow refund (${ref}).`);
  };

  const handleRequestRevision = (camp: CampaignItem) => {
    onUpdateState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) => (c.id === camp.id ? { ...c, status: 'active' } : c)),
    }));
    toast.info(`Revision requested on ${camp.reference}. Status returned to active.`);
  };

  const handleSubmitDeliverable = (camp: CampaignItem) => {
    onUpdateState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) =>
        c.id === camp.id
          ? { ...c, status: 'deliverable_submitted', deliverableUrl: 'https://deliverable.example.com/preview' }
          : c,
      ),
    }));
    toast.info(`Deliverable submitted for ${camp.reference} (preview).`);
  };

  const handleApproveAndRelease = (camp: CampaignItem) => {
    const commission = Number((camp.escrowTotalUsd * (camp.commissionRate / 100)).toFixed(2));
    const net = Number((camp.escrowTotalUsd - commission).toFixed(2));
    const ref = makeRef('PAY');

    onUpdateState((prev) => ({
      ...prev,
      wallet: {
        ...prev.wallet,
        reservedEscrowUsd: Math.max(0, Number((prev.wallet.reservedEscrowUsd - camp.escrowTotalUsd).toFixed(2))),
        availableUsd: Number((prev.wallet.availableUsd + net).toFixed(2)),
      },
      ledger: [
        {
          id: `led_${Date.now()}`,
          reference: ref,
          timestamp: `${new Date().toISOString().slice(0, 10)} · Just now`,
          type: 'campaign_payout',
          description: `Escrow released · ${camp.title} (${camp.commissionRate}% commission leg)`,
          currency: 'USD',
          grossAmount: camp.escrowTotalUsd,
          commissionRate: camp.commissionRate,
          commissionAmount: commission,
          netAmount: net,
          debitAccount: 'System Escrow · Reserved (USD)',
          creditAccount: 'Creator Wallet + Platform Commission Leg',
          status: 'posted',
        },
        ...prev.ledger,
      ],
      campaigns: prev.campaigns.map((c) => (c.id === camp.id ? { ...c, status: 'completed' } : c)),
    }));
    toast.success(`Approved & released escrow (${ref}) with locked 15% commission leg.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Campaigns
          </h1>
          <p className="text-sm text-muted-foreground">
            Escrow-before-activation authoring and discovery. Creators &amp; Musicians apply; owners
            cannot apply to their own campaign. Locked 15% commission snapshot.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-border bg-secondary/40 p-1 self-start sm:self-auto">
          <button
            type="button"
            aria-pressed={tab === 'discover'}
            onClick={() => setTab('discover')}
            className={cn(
              'rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer',
              tab === 'discover' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            Discover ({state.campaigns.length})
          </button>
          <button
            type="button"
            aria-pressed={tab === 'create'}
            onClick={() => setTab('create')}
            className={cn(
              'inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer',
              tab === 'create' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New Campaign</span>
          </button>
        </div>
      </div>

      {tab === 'discover' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, reference, or owner..."
                aria-label="Search campaigns"
                className="pl-9 h-9 text-xs"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'active', 'paused', 'draft', 'deliverable_submitted', 'completed', 'cancelled'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  aria-pressed={statusFilter === st}
                  onClick={() => setStatusFilter(st)}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-xs font-semibold capitalize cursor-pointer whitespace-nowrap',
                    statusFilter === st
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-muted-foreground hover:text-foreground',
                  )}
                >
                  {st === 'all' ? 'All' : st.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          {filteredCampaigns.length === 0 ? (
            <Card className="p-8 text-center text-sm text-muted-foreground">
              No campaigns match the current filter.
            </Card>
          ) : (
            filteredCampaigns.map((camp) => {
              const isOwner = camp.ownerHandle.toLowerCase() === currentHandle;
              const applied = camp.applicants.some((a) => a.handle === currentHandle);
              return (
                <Card key={camp.id} className="p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs text-muted-foreground">
                        <span className="font-mono font-semibold text-primary">{camp.reference}</span>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span>{camp.ownerType}: {camp.ownerName}</span>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span>{camp.type}</span>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span>{camp.tier}</span>
                      </p>
                      <h2 className="font-display text-lg font-bold text-foreground">{camp.title}</h2>
                      <p className="text-sm text-muted-foreground">{camp.summary}</p>
                    </div>
                    <div className="text-left sm:text-right shrink-0 space-y-0.5">
                      <p className="font-mono text-lg font-extrabold tabular-nums text-foreground">
                        {formatMoney(camp.escrowTotalUsd)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Escrow total · {camp.commissionRate}% locked
                      </p>
                      <p
                        className={cn(
                          'text-xs font-semibold capitalize',
                          camp.status === 'active' || camp.status === 'completed'
                            ? 'text-positive'
                            : camp.status === 'draft' || camp.status === 'paused'
                              ? 'text-warning'
                              : camp.status === 'cancelled'
                                ? 'text-destructive'
                                : 'text-primary',
                        )}
                      >
                        {camp.status.replace(/_/g, ' ')}
                      </p>
                    </div>
                  </div>

                  {camp.applicants.length > 0 && (
                    <div className="rounded-xl border border-border bg-secondary/20 p-3 space-y-2 text-xs">
                      <p className="font-semibold text-foreground">Applicants ({camp.applicants.length})</p>
                      {camp.applicants.map((a) => (
                        <div key={a.handle} className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono font-semibold text-primary">@{a.handle}</span>
                            <span className="text-muted-foreground"> — {a.note}</span>
                          </div>
                          {a.status === 'accepted' ? (
                            <span className="font-semibold text-positive">Accepted</span>
                          ) : a.status === 'rejected' ? (
                            <span className="font-semibold text-destructive">Declined</span>
                          ) : isOwner ? (
                            <div className="flex items-center gap-1.5">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => handleUpdateApplicantStatus(camp.id, a.handle, 'accepted')}
                              >
                                Accept
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="text-destructive hover:text-destructive"
                                onClick={() => handleUpdateApplicantStatus(camp.id, a.handle, 'rejected')}
                              >
                                Reject
                              </Button>
                            </div>
                          ) : (
                            <span className="text-warning font-semibold">Pending</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs">
                    <span className="text-muted-foreground font-mono tabular-nums">
                      {camp.deliverables} deliverables · {camp.durationDays} days · {camp.applicants.length} applicant{camp.applicants.length === 1 ? '' : 's'}
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      {camp.status === 'draft' && (
                        <>
                          <Button type="button" size="sm" onClick={() => handleFundEscrow(camp)}>
                            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Fund Escrow &amp; Activate</span>
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            aria-label={`Delete ${camp.title}`}
                            onClick={() => handleDeleteDraft(camp.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        </>
                      )}

                      {(camp.status === 'active' || camp.status === 'paused') && isOwner && (
                        <>
                          <Button type="button" size="sm" variant="outline" disabled>
                            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Self-apply blocked</span>
                          </Button>
                          <Button type="button" size="sm" variant="ghost" onClick={() => handleTogglePauseCampaign(camp)}>
                            {camp.status === 'paused' ? 'Resume' : 'Pause'}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleCancelAndRefundCampaign(camp)}
                          >
                            Cancel &amp; Refund
                          </Button>
                          {camp.status === 'active' && (
                            <Button type="button" size="sm" variant="outline" onClick={() => handleSubmitDeliverable(camp)}>
                              Simulate deliverable
                            </Button>
                          )}
                        </>
                      )}

                      {camp.status === 'active' && !isOwner && (
                        <>
                          {applied ? (
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center gap-1 font-semibold text-positive">
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Applied (preview)</span>
                              </span>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => handleWithdrawApplication(camp.id)}
                              >
                                Withdraw
                              </Button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <Input
                                value={applyNote[camp.id] ?? ''}
                                onChange={(e) => setApplyNote((p) => ({ ...p, [camp.id]: e.target.value }))}
                                placeholder="Short pitch note..."
                                className="h-8 w-44 text-xs"
                                aria-label={`Application note for ${camp.title}`}
                              />
                              <Button type="button" size="sm" onClick={() => handleApply(camp)}>
                                Apply
                              </Button>
                            </div>
                          )}
                        </>
                      )}

                      {camp.status === 'deliverable_submitted' && (
                        <div className="flex flex-wrap items-center gap-2">
                          <Button type="button" size="sm" variant="outline" onClick={() => handleRequestRevision(camp)}>
                            Request Revision
                          </Button>
                          <Button type="button" size="sm" onClick={() => handleApproveAndRelease(camp)}>
                            Approve &amp; Release Escrow
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      )}

      {tab === 'create' && (
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-foreground">
              Author campaign &amp; calculate escrow
            </h2>
            <p className="text-xs text-muted-foreground">
              Monthly plan quota: {state.campaigns.length} / {monthlyLimit}. The 8 consolidated
              campaign types are marked proposed/validate pending final taxonomy sign-off.
            </p>
          </div>

          <form onSubmit={handleCreateCampaign} noValidate className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="camp-title">Campaign title *</Label>
                <Input
                  id="camp-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Studio Headphones First-Look Series"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="camp-owner-type">Owner role</Label>
                <select
                  id="camp-owner-type"
                  value={ownerType}
                  onChange={(e) => setOwnerType(e.target.value as 'Brand' | 'Musician')}
                  className="theme-control flex h-10 w-full border border-input bg-card px-3 text-sm text-foreground"
                >
                  <option value="Brand">Brand</option>
                  <option value="Musician">Musician</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="camp-type">Campaign type (8 consolidated)</Label>
                <select
                  id="camp-type"
                  value={campaignType}
                  onChange={(e) => setCampaignType(e.target.value)}
                  className="theme-control flex h-10 w-full border border-input bg-card px-3 text-sm text-foreground"
                >
                  {CAMPAIGN_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="camp-tier">Creator tier (Nano–Mega)</Label>
                <select
                  id="camp-tier"
                  value={tier}
                  onChange={(e) => setTier(e.target.value as CreatorTier)}
                  className="theme-control flex h-10 w-full border border-input bg-card px-3 text-sm text-foreground"
                >
                  {CREATOR_TIERS.map((t) => (
                    <option key={t.tier} value={t.tier}>
                      {t.label} (+${t.feeUsd})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="camp-base">Base budget (USD)</Label>
                <Input id="camp-base" type="number" min={5} value={baseCost} onChange={(e) => setBaseCost(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="camp-deliv">Deliverables count</Label>
                <Input id="camp-deliv" type="number" min={1} max={20} value={deliverables} onChange={(e) => setDeliverables(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="camp-dur">Duration (days)</Label>
                <Input id="camp-dur" type="number" min={1} max={180} value={durationDays} onChange={(e) => setDurationDays(e.target.value)} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="camp-opt">Optional extras (USD)</Label>
                <Input id="camp-opt" type="number" min={0} value={optionalExtras} onChange={(e) => setOptionalExtras(e.target.value)} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="camp-summary">Brief &amp; deliverables *</Label>
                <Textarea
                  id="camp-summary"
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Describe creative goals, format expectations, and approval timeline..."
                />
              </div>
            </div>

            <div className="rounded-xl border border-border bg-secondary/30 p-4 space-y-2 text-xs">
              <p className="font-semibold text-foreground uppercase tracking-wider text-[11px]">
                Escrow pricing snapshot (15% commission locked at start)
              </p>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 text-muted-foreground">
                <span>Base: <strong className="font-mono text-foreground">{formatMoney(pricing.base)}</strong></span>
                <span>Deliverables: <strong className="font-mono text-foreground">{formatMoney(pricing.deliverables)}</strong></span>
                <span>Duration: <strong className="font-mono text-foreground">{formatMoney(pricing.duration)}</strong></span>
                <span>Tier fee: <strong className="font-mono text-foreground">{formatMoney(pricing.tierFee)}</strong></span>
                <span>Optional: <strong className="font-mono text-foreground">{formatMoney(pricing.optional)}</strong></span>
                <span>Contingency (5%): <strong className="font-mono text-foreground">{formatMoney(pricing.contingency)}</strong></span>
              </div>
              <div className="flex flex-wrap justify-between border-t border-border pt-2 text-sm font-bold text-foreground">
                <span>Platform fee (15%): {formatMoney(pricing.platformFee)}</span>
                <span className="font-mono tabular-nums text-primary">
                  Required Escrow: {formatMoney(pricing.escrowTotal)}
                </span>
              </div>
            </div>

            {formError && (
              <p className="text-xs font-medium text-destructive" role="alert">
                {formError}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setTab('discover')}>
                Cancel
              </Button>
              <Button type="submit">
                <Megaphone className="h-4 w-4" aria-hidden="true" />
                <span>Save Campaign Draft</span>
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
