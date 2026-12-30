import * as React from 'react';
import { ArrowUpRight, PieChart, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { UcpSection } from '@/src/types/discovery';
import {
  formatMoney,
  makeRef,
  type PlatformDomainsState,
} from '@/src/features/platform/lib/platformDomains';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import { Progress } from '@/src/components/ui/controls';
import { cn } from '@/src/lib/utils';

interface RevenueSplitsPanelProps {
  state: PlatformDomainsState;
  onUpdateState: (updater: (prev: PlatformDomainsState) => PlatformDomainsState) => void;
  onSelectSection: (section: UcpSection) => void;
}

interface SplitRecipient {
  id: string;
  name: string;
  role: string;
  percent: number;
}

const STREAM_LABELS: Record<string, { label: string; section: UcpSection }> = {
  commerce: { label: 'Services, Products & Affiliates', section: 'marketplace' },
  license: { label: 'IP & Music Licensing', section: 'marketplace' },
  campaign_payout: { label: 'Brand Campaigns & UGC', section: 'campaigns' },
  booking: { label: 'Bookings & Resources', section: 'bookings' },
  event_ticket: { label: 'Events & Tickets', section: 'marketplace' },
  adspace: { label: 'AdSpace Placements', section: 'marketplace' },
  tip: { label: 'Tips & Fan Support', section: 'monetization' },
};

export function RevenueSplitsPanel({
  state,
  onUpdateState,
  onSelectSection,
}: RevenueSplitsPanelProps) {
  const [releaseTitle, setReleaseTitle] = React.useState('Quiet Harbor (Sync & Master Split)');
  const [grossAmount, setGrossAmount] = React.useState('1000');
  const [feeRate, setFeeRate] = React.useState('20');
  const [recipients, setRecipients] = React.useState<SplitRecipient[]>([
    { id: 'sp_1', name: 'Canonical Account Holder', role: 'Producer / Lead', percent: 55 },
    { id: 'sp_2', name: 'Maya Okafor', role: 'Vocalist / Co-writer', percent: 30 },
    { id: 'sp_3', name: 'Blue Harbor Records', role: 'Publishing / Sync', percent: 15 },
  ]);

  // Compute live income stream diversification from posted ledger legs
  const streamTotals = React.useMemo(() => {
    const map: Record<string, number> = {};
    state.ledger.forEach((entry) => {
      if (entry.status !== 'posted' || entry.netAmount <= 0) return;
      if (entry.type === 'deposit' || entry.type === 'withdrawal' || entry.type === 'escrow_fund') return;
      map[entry.type] = Number(((map[entry.type] ?? 0) + entry.netAmount).toFixed(2));
    });
    return Object.entries(map)
      .map(([type, total]) => ({
        type,
        label: STREAM_LABELS[type]?.label ?? type,
        section: STREAM_LABELS[type]?.section ?? ('monetization' as UcpSection),
        total,
      }))
      .sort((a, b) => b.total - a.total);
  }, [state.ledger]);

  const totalEarned = streamTotals.reduce((s, x) => s + x.total, 0);
  const activeStreamsCount = streamTotals.length;
  const diversificationScore = Math.min(100, activeStreamsCount * 20 + (totalEarned > 0 ? 15 : 0));

  const parsedGross = Math.max(0, Number(grossAmount) || 0);
  const parsedFeeRate = Math.min(30, Math.max(0, Number(feeRate) || 0));
  const platformFeeUsd = Number((parsedGross * (parsedFeeRate / 100)).toFixed(2));
  const distributableUsd = Number((parsedGross - platformFeeUsd).toFixed(2));
  const totalSplitPercent = recipients.reduce((s, r) => s + (Number(r.percent) || 0), 0);
  const splitValid = Math.abs(totalSplitPercent - 100) < 0.01;

  const updateRecipient = (id: string, patch: Partial<SplitRecipient>) => {
    setRecipients((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const addRecipient = () => {
    setRecipients((prev) => [
      ...prev,
      { id: `sp_${Date.now()}`, name: 'Collaborator', role: 'Contributor', percent: 0 },
    ]);
  };

  const removeRecipient = (id: string) => {
    setRecipients((prev) => prev.filter((r) => r.id !== id));
  };

  const handlePostRoyaltySplit = () => {
    if (!splitValid || parsedGross <= 0) {
      toast.error('Split percentages must total exactly 100% with a positive gross amount.');
      return;
    }
    const ref = makeRef('ROY');
    const leadShare = Number((distributableUsd * ((recipients[0]?.percent ?? 0) / 100)).toFixed(2));
    onUpdateState((prev) => ({
      ...prev,
      wallet: {
        ...prev.wallet,
        availableUsd: Number((prev.wallet.availableUsd + leadShare).toFixed(2)),
      },
      ledger: [
        {
          id: `led_roy_${Date.now()}`,
          reference: ref,
          timestamp: `${new Date().toISOString().slice(0, 10)} · Just now`,
          type: 'license',
          description: `Royalty split statement · ${releaseTitle.trim() || 'Release'} (${recipients.length} payees, ${parsedFeeRate}% fee)`,
          currency: 'USD',
          grossAmount: parsedGross,
          commissionRate: parsedFeeRate,
          commissionAmount: platformFeeUsd,
          netAmount: leadShare,
          debitAccount: 'Royalty Clearing Pool (USD)',
          creditAccount: `Lead Wallet (${formatMoney(leadShare)}) + Co-Payees + Fee (${parsedFeeRate}%)`,
          status: 'posted',
        },
        ...prev.ledger,
      ],
    }));
    toast.success(`Posted royalty split ${ref} · Lead share ${formatMoney(leadShare)} credited.`);
  };

  return (
    <div className="space-y-5">
      {/* Income Diversification Summary */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <PieChart className="h-4 w-4 text-primary" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-foreground">
                Income Stream Diversification
              </h2>
            </div>
            <p className="text-xs text-muted-foreground">
              Live posted revenue across UGCFYP domains—reducing reliance on any single income source.
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-xl font-bold text-primary tabular-nums">{diversificationScore} / 100</p>
            <p className="text-[11px] text-muted-foreground">{activeStreamsCount} active stream{activeStreamsCount === 1 ? '' : 's'}</p>
          </div>
        </div>

        <Progress value={diversificationScore} />

        {streamTotals.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Settle a service order, booking, license, campaign, or affiliate conversion to see your live breakdown.
          </p>
        ) : (
          <div className="space-y-3">
            {streamTotals.map((row) => {
              const pct = totalEarned > 0 ? Math.round((row.total / totalEarned) * 100) : 0;
              return (
                <div key={row.type} className="space-y-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectSection(row.section)}
                      className="inline-flex items-center gap-1 font-semibold text-foreground hover:text-primary cursor-pointer"
                    >
                      <span>{row.label}</span>
                      <ArrowUpRight className="h-3 w-3 text-muted-foreground" aria-hidden="true" />
                    </button>
                    <span className="font-mono tabular-nums text-foreground">
                      {formatMoney(row.total)} <span className="text-muted-foreground">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                    <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Royalty & Revenue Split Calculator (Domain #20 consolidated into Licensing & Finance) */}
      <Card className="p-5 space-y-4">
        <div className="space-y-0.5">
          <h2 className="font-display text-base font-bold text-foreground">
            Royalty &amp; Revenue Split Allocator
          </h2>
          <p className="text-xs text-muted-foreground">
            Consolidated across Licensing &amp; Finance. Allocate percentages totaling 100% and post a
            statement preview directly into your double-entry ledger.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-6 space-y-1">
            <Label htmlFor="roy-title" className="text-xs">Release / project statement</Label>
            <Input id="roy-title" value={releaseTitle} onChange={(e) => setReleaseTitle(e.target.value)} />
          </div>
          <div className="sm:col-span-3 space-y-1">
            <Label htmlFor="roy-gross" className="text-xs">Gross pool (USD)</Label>
            <Input id="roy-gross" type="number" min={10} value={grossAmount} onChange={(e) => setGrossAmount(e.target.value)} />
          </div>
          <div className="sm:col-span-3 space-y-1">
            <Label htmlFor="roy-fee" className="text-xs">UGCFYP fee % (0% grants)</Label>
            <Input id="roy-fee" type="number" min={0} max={30} value={feeRate} onChange={(e) => setFeeRate(e.target.value)} />
          </div>
        </div>

        <div className="space-y-2">
          {recipients.map((r) => {
            const shareUsd = Number((distributableUsd * ((Number(r.percent) || 0) / 100)).toFixed(2));
            return (
              <div key={r.id} className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center rounded-lg border border-border bg-secondary/15 p-2.5">
                <Input
                  value={r.name}
                  onChange={(e) => updateRecipient(r.id, { name: e.target.value })}
                  className="h-8 text-xs sm:col-span-4"
                  aria-label="Payee name"
                />
                <Input
                  value={r.role}
                  onChange={(e) => updateRecipient(r.id, { role: e.target.value })}
                  className="h-8 text-xs sm:col-span-3"
                  aria-label="Payee role"
                />
                <div className="flex items-center gap-1 sm:col-span-2">
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={r.percent}
                    onChange={(e) => updateRecipient(r.id, { percent: Math.max(0, Number(e.target.value) || 0) })}
                    className="h-8 text-xs font-mono"
                    aria-label="Split percentage"
                  />
                  <span className="text-xs text-muted-foreground">%</span>
                </div>
                <span className="font-mono text-xs font-bold text-foreground sm:col-span-2 sm:text-right">
                  {formatMoney(shareUsd)}
                </span>
                <div className="flex justify-end sm:col-span-1">
                  {recipients.length > 1 && (
                    <button type="button" onClick={() => removeRecipient(r.id)} aria-label="Remove payee" className="text-muted-foreground hover:text-destructive cursor-pointer">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs">
          <div className="space-y-0.5">
            <p className={cn('font-mono font-semibold', splitValid ? 'text-positive' : 'text-destructive')}>
              Allocated: {totalSplitPercent}% {splitValid ? '(Balanced)' : '(Must equal 100%)'}
            </p>
            <p className="text-muted-foreground">
              Distributable after {parsedFeeRate}% fee ({formatMoney(platformFeeUsd)}):{' '}
              <strong className="font-mono text-foreground">{formatMoney(distributableUsd)}</strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" onClick={addRecipient}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Payee</span>
            </Button>
            <Button type="button" size="sm" disabled={!splitValid || parsedGross <= 0} onClick={handlePostRoyaltySplit}>
              Post Royalty Statement
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
