import * as React from 'react';
import {
  Check,
  Copy,
  Handshake,
  Link2,
  MousePointerClick,
  Plus,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  formatMoney,
  makeRef,
  type PlatformDomainsState,
} from '@/src/features/platform/lib/platformDomains';
import {
  AFFILIATE_LANE_META,
  loadAffiliatesState,
  saveAffiliatesState,
  type AffiliateLane,
  type AffiliatePartnerProgram,
  type AffiliatesState,
  type AttributionEvent,
  type ReferralLinkItem,
} from '@/src/features/affiliates/lib/affiliatesStore';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

type AffiliateTab = 'links' | 'programs' | 'log';

interface UcpAffiliatesSectionProps {
  onUpdatePlatformState: (updater: (prev: PlatformDomainsState) => PlatformDomainsState) => void;
}

const LANES = Object.keys(AFFILIATE_LANE_META) as AffiliateLane[];

export function UcpAffiliatesSection({ onUpdatePlatformState }: UcpAffiliatesSectionProps) {
  const [state, setState] = React.useState<AffiliatesState>(() => loadAffiliatesState());
  const [tab, setTab] = React.useState<AffiliateTab>('links');
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  // Create referral link form
  const [linkLabel, setLinkLabel] = React.useState('');
  const [linkCode, setLinkCode] = React.useState('');
  const [linkLane, setLinkLane] = React.useState<AffiliateLane>('services');
  const [linkRate, setLinkRate] = React.useState('5');
  const [linkCookie, setLinkCookie] = React.useState('30');

  // Create partner program form
  const [partnerName, setPartnerName] = React.useState('');
  const [programTitle, setProgramTitle] = React.useState('');
  const [progLane, setProgLane] = React.useState<AffiliateLane>('marketplace');
  const [progRate, setProgRate] = React.useState('8');
  const [progAvgOrder, setProgAvgOrder] = React.useState('120');

  const updateState = React.useCallback((updater: (prev: AffiliatesState) => AffiliatesState) => {
    setState((prev) => {
      const next = updater(prev);
      saveAffiliatesState(next);
      return next;
    });
  }, []);

  const totalClicks = state.links.reduce((s, l) => s + l.clicks, 0);
  const totalConversions = state.links.reduce((s, l) => s + l.conversions, 0);
  const totalEarned = state.links.reduce((s, l) => s + l.earnedUsd, 0);
  const conversionRate = totalClicks > 0 ? ((totalConversions / totalClicks) * 100).toFixed(1) : '0.0';

  const handleCopyLink = (item: ReferralLinkItem) => {
    const fullUrl = `${window.location.origin}${item.destinationPath}`;
    navigator.clipboard?.writeText(fullUrl).catch(() => {});
    setCopiedId(item.id);
    window.setTimeout(() => setCopiedId(null), 1600);
    toast.success(`Copied referral link (${item.code}).`);
  };

  const handleCreateLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkLabel.trim()) return;
    const rawCode = (linkCode.trim() || `REF-${Math.floor(1000 + Math.random() * 8999)}`)
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, '-');
    const laneMeta = AFFILIATE_LANE_META[linkLane];
    const item: ReferralLinkItem = {
      id: `aff_${Date.now()}`,
      code: rawCode,
      label: linkLabel.trim(),
      lane: linkLane,
      destinationPath: `${laneMeta.defaultPath}?ref=${rawCode}`,
      commissionPercent: Math.min(40, Math.max(1, Number(linkRate) || laneMeta.defaultFee)),
      cookieDays: Math.min(180, Math.max(7, Number(linkCookie) || 30)),
      clicks: 0,
      conversions: 0,
      earnedUsd: 0,
      status: 'active',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    updateState((prev) => ({ ...prev, links: [item, ...prev.links] }));
    setLinkLabel('');
    setLinkCode('');
    toast.success(`Created referral link ${item.code}.`);
  };

  const handleSimulateClick = (id: string) => {
    updateState((prev) => ({
      ...prev,
      links: prev.links.map((l) => (l.id === id ? { ...l, clicks: l.clicks + 1 } : l)),
    }));
  };

  const handleRecordConversion = (item: ReferralLinkItem) => {
    const grossOrderUsd = item.lane === 'events' ? 40 : item.lane === 'marketplace' ? 75 : item.lane === 'campaigns' ? 400 : 250;
    const earned = Number((grossOrderUsd * (item.commissionPercent / 100)).toFixed(2));
    const ref = makeRef('ATR');
    const event: AttributionEvent = {
      id: `atr_${Date.now()}`,
      reference: ref,
      linkCode: item.code,
      partnerOrLabel: item.label,
      lane: item.lane,
      grossOrderUsd,
      commissionPercent: item.commissionPercent,
      commissionEarnedUsd: earned,
      status: 'posted',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    updateState((prev) => ({
      ...prev,
      links: prev.links.map((l) =>
        l.id === item.id
          ? {
              ...l,
              clicks: l.clicks + 1,
              conversions: l.conversions + 1,
              earnedUsd: Number((l.earnedUsd + earned).toFixed(2)),
            }
          : l,
      ),
      attributions: [event, ...prev.attributions],
    }));

    onUpdatePlatformState((prev) => ({
      ...prev,
      wallet: {
        ...prev.wallet,
        availableUsd: Number((prev.wallet.availableUsd + earned).toFixed(2)),
      },
      ledger: [
        {
          id: `led_aff_${Date.now()}`,
          reference: ref,
          timestamp: `${new Date().toISOString().slice(0, 10)} · Just now`,
          type: 'commerce',
          description: `Affiliate commission · ${item.code} (${item.commissionPercent}% of ${formatMoney(grossOrderUsd)})`,
          currency: 'USD',
          grossAmount: grossOrderUsd,
          commissionRate: item.commissionPercent,
          commissionAmount: earned,
          netAmount: earned,
          debitAccount: 'Affiliate Attribution Clearing (USD)',
          creditAccount: 'User Wallet · Available (USD)',
          status: 'posted',
        },
        ...prev.ledger,
      ],
    }));

    toast.success(`Attributed ${ref} · ${formatMoney(earned)} credited to your Wallet ledger.`);
  };

  const handleToggleLink = (id: string) => {
    updateState((prev) => ({
      ...prev,
      links: prev.links.map((l) =>
        l.id === id ? { ...l, status: l.status === 'active' ? 'paused' : 'active' } : l,
      ),
    }));
  };

  const handleAddProgram = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerName.trim() || !programTitle.trim()) return;
    const item: AffiliatePartnerProgram = {
      id: `prg_${Date.now()}`,
      partnerName: partnerName.trim(),
      programTitle: programTitle.trim(),
      lane: progLane,
      commissionPercent: Math.min(40, Math.max(1, Number(progRate) || 8)),
      cookieDays: 30,
      avgOrderUsd: Math.max(10, Number(progAvgOrder) || 100),
      status: 'pending',
    };
    updateState((prev) => ({ ...prev, programs: [item, ...prev.programs] }));
    setPartnerName('');
    setProgramTitle('');
    toast.success(`Added affiliate program for ${item.partnerName}.`);
  };

  const handleActivateProgram = (id: string) => {
    updateState((prev) => ({
      ...prev,
      programs: prev.programs.map((p) =>
        p.id === id ? { ...p, status: p.status === 'active' ? 'paused' : 'active' } : p,
      ),
    }));
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Affiliate &amp; Referrals
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage referral links, affiliate partnerships, cookie attribution windows, and commission
          payouts posted straight into your unified Wallet ledger.
        </p>
      </header>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Total clicks</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-foreground">{totalClicks}</p>
        </Card>
        <Card className="p-4 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Conversions</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-foreground">{totalConversions}</p>
        </Card>
        <Card className="p-4 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Conversion rate</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-primary">{conversionRate}%</p>
        </Card>
        <Card className="p-4 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Earned commissions</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-positive">{formatMoney(totalEarned)}</p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-border pb-3">
        {[
          { id: 'links' as const, label: `Referral Links (${state.links.length})`, icon: Link2 },
          { id: 'programs' as const, label: `Partner Programs (${state.programs.length})`, icon: Handshake },
          { id: 'log' as const, label: `Attribution Log (${state.attributions.length})`, icon: Sparkles },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap',
              tab === id
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-muted-foreground hover:text-foreground',
            )}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: REFERRAL LINKS */}
      {tab === 'links' && (
        <div className="space-y-4">
          <Card className="p-5">
            <form onSubmit={handleCreateLink} className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-4 space-y-1">
                <Label htmlFor="aff-lbl" className="text-xs">Campaign / link label</Label>
                <Input id="aff-lbl" value={linkLabel} onChange={(e) => setLinkLabel(e.target.value)} placeholder="e.g. YouTube Description Service Link" required />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <Label htmlFor="aff-code" className="text-xs">Custom code</Label>
                <Input id="aff-code" value={linkCode} onChange={(e) => setLinkCode(e.target.value)} placeholder="AUTO-GEN" />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <Label htmlFor="aff-lane" className="text-xs">Lane</Label>
                <select id="aff-lane" value={linkLane} onChange={(e) => setLinkLane(e.target.value as AffiliateLane)} className="theme-control flex h-10 w-full border border-input bg-card px-2.5 text-xs text-foreground">
                  {LANES.map((lane) => <option key={lane} value={lane}>{AFFILIATE_LANE_META[lane].label}</option>)}
                </select>
              </div>
              <div className="sm:col-span-1 space-y-1">
                <Label htmlFor="aff-rate" className="text-xs">Fee %</Label>
                <Input id="aff-rate" type="number" min={1} max={40} value={linkRate} onChange={(e) => setLinkRate(e.target.value)} />
              </div>
              <div className="sm:col-span-1 space-y-1">
                <Label htmlFor="aff-ck" className="text-xs">Days</Label>
                <Input id="aff-ck" type="number" min={7} max={180} value={linkCookie} onChange={(e) => setLinkCookie(e.target.value)} />
              </div>
              <Button type="submit" className="sm:col-span-2">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Create</span>
              </Button>
            </form>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {state.links.map((item) => (
              <Card key={item.id} className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold text-primary">{item.code}</p>
                    <h2 className="font-display text-base font-bold text-foreground truncate">{item.label}</h2>
                    <p className="text-xs text-muted-foreground">
                      {AFFILIATE_LANE_META[item.lane].label} · {item.commissionPercent}% commission · {item.cookieDays}-day window
                    </p>
                  </div>
                  <span className={cn('text-xs font-semibold capitalize shrink-0', item.status === 'active' ? 'text-positive' : 'text-warning')}>
                    {item.status}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-secondary/20 px-3 py-2 text-[11px] font-mono text-muted-foreground">
                  <span className="truncate">{item.destinationPath}</span>
                  <button type="button" onClick={() => handleCopyLink(item)} className="inline-flex items-center gap-1 font-sans font-semibold text-primary hover:underline cursor-pointer shrink-0">
                    {copiedId === item.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                  <span className="font-mono text-muted-foreground">
                    {item.clicks} clicks · {item.conversions} conv · <strong className="text-positive">{formatMoney(item.earnedUsd)}</strong>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <Button type="button" size="sm" variant="ghost" onClick={() => handleToggleLink(item.id)}>
                      {item.status === 'active' ? 'Pause' : 'Activate'}
                    </Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => handleSimulateClick(item.id)}>
                      <MousePointerClick className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>+Click</span>
                    </Button>
                    <Button type="button" size="sm" disabled={item.status !== 'active'} onClick={() => handleRecordConversion(item)}>
                      Log Conversion
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: PARTNER PROGRAMS */}
      {tab === 'programs' && (
        <div className="space-y-4">
          <Card className="p-5">
            <form onSubmit={handleAddProgram} className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-3 space-y-1">
                <Label htmlFor="prg-name" className="text-xs">Partner / brand</Label>
                <Input id="prg-name" value={partnerName} onChange={(e) => setPartnerName(e.target.value)} placeholder="e.g. Velo Atelier" required />
              </div>
              <div className="sm:col-span-3 space-y-1">
                <Label htmlFor="prg-title" className="text-xs">Program title</Label>
                <Input id="prg-title" value={programTitle} onChange={(e) => setProgramTitle(e.target.value)} placeholder="e.g. Audio Gear Affiliates" required />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <Label htmlFor="prg-lane" className="text-xs">Lane</Label>
                <select id="prg-lane" value={progLane} onChange={(e) => setProgLane(e.target.value as AffiliateLane)} className="theme-control flex h-10 w-full border border-input bg-card px-2.5 text-xs text-foreground">
                  {LANES.map((lane) => <option key={lane} value={lane}>{AFFILIATE_LANE_META[lane].label}</option>)}
                </select>
              </div>
              <div className="sm:col-span-1 space-y-1">
                <Label htmlFor="prg-rate" className="text-xs">Fee %</Label>
                <Input id="prg-rate" type="number" min={1} max={40} value={progRate} onChange={(e) => setProgRate(e.target.value)} />
              </div>
              <div className="sm:col-span-1 space-y-1">
                <Label htmlFor="prg-avg" className="text-xs">Avg $</Label>
                <Input id="prg-avg" type="number" min={10} value={progAvgOrder} onChange={(e) => setProgAvgOrder(e.target.value)} />
              </div>
              <Button type="submit" className="sm:col-span-2">Propose</Button>
            </form>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {state.programs.map((p) => (
              <Card key={p.id} className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground">{p.partnerName} · {AFFILIATE_LANE_META[p.lane].label}</p>
                    <h2 className="font-display text-base font-bold text-foreground">{p.programTitle}</h2>
                  </div>
                  <span className={cn('text-xs font-semibold capitalize', p.status === 'active' ? 'text-positive' : p.status === 'pending' ? 'text-warning' : 'text-muted-foreground')}>
                    {p.status}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {p.commissionPercent}% commission · {p.cookieDays}-day attribution · Avg order {formatMoney(p.avgOrderUsd)}
                </p>
                <div className="flex justify-end border-t border-border pt-3">
                  <Button type="button" size="sm" variant={p.status === 'active' ? 'outline' : 'default'} onClick={() => handleActivateProgram(p.id)}>
                    {p.status === 'active' ? 'Pause Program' : 'Activate Program'}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ATTRIBUTION LOG */}
      {tab === 'log' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-secondary/40 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Reference</th>
                  <th className="px-4 py-3 font-semibold">Code</th>
                  <th className="px-4 py-3 font-semibold">Offer / order</th>
                  <th className="px-4 py-3 font-semibold">Gross</th>
                  <th className="px-4 py-3 font-semibold">Commission</th>
                  <th className="px-4 py-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {state.attributions.map((atr) => (
                  <tr key={atr.id} className="hover:bg-secondary/20 transition-colors">
                    <td className="px-4 py-3 font-mono text-primary whitespace-nowrap">{atr.reference}</td>
                    <td className="px-4 py-3 font-mono text-foreground whitespace-nowrap">{atr.linkCode}</td>
                    <td className="px-4 py-3 text-foreground/90 min-w-[200px]">{atr.partnerOrLabel}</td>
                    <td className="px-4 py-3 font-mono tabular-nums whitespace-nowrap">{formatMoney(atr.grossOrderUsd)}</td>
                    <td className="px-4 py-3 font-mono font-semibold text-positive whitespace-nowrap">
                      +{formatMoney(atr.commissionEarnedUsd)} ({atr.commissionPercent}%)
                    </td>
                    <td className="px-4 py-3 text-right capitalize font-semibold text-positive whitespace-nowrap">
                      {atr.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
