import * as React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Download,
  Lock,
  PieChart,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import type { UcpSection } from '@/src/types/discovery';
import { RevenueSplitsPanel } from '@/src/features/wallet/components/RevenueSplitsPanel';
import {
  MIN_TRANSACTION_AMOUNTS,
  PLAN_LIMITS,
  WITHDRAWAL_FEE_CAP_USD,
  formatMoney,
  makeRef,
  type CurrencyCode,
  type LedgerEntry,
  type PlatformDomainsState,
} from '@/src/features/platform/lib/platformDomains';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import { Progress } from '@/src/components/ui/controls';
import { cn } from '@/src/lib/utils';

interface UcpWalletSectionProps {
  state: PlatformDomainsState;
  onUpdateState: (updater: (prev: PlatformDomainsState) => PlatformDomainsState) => void;
  onSelectSection: (section: UcpSection) => void;
}

const CURRENCIES: CurrencyCode[] = ['USD', 'UGX', 'KES', 'NGN'];

type LedgerFilter = 'all' | 'deposit' | 'withdrawal' | 'escrow' | 'bookings' | 'sales';

export function UcpWalletSection({
  state,
  onUpdateState,
  onSelectSection,
}: UcpWalletSectionProps) {
  const [viewTab, setViewTab] = React.useState<'wallet' | 'revenue'>('wallet');
  const [actionTab, setActionTab] = React.useState<'deposit' | 'withdraw'>('deposit');
  const [currency, setCurrency] = React.useState<CurrencyCode>('USD');
  const [amountInput, setAmountInput] = React.useState('100');
  const [error, setError] = React.useState<string | null>(null);
  const [ledgerFilter, setLedgerFilter] = React.useState<LedgerFilter>('all');
  const [selectedEntry, setSelectedEntry] = React.useState<LedgerEntry | null>(null);

  const isVerified = state.trust.status === 'verified';
  const minRule = MIN_TRANSACTION_AMOUNTS[currency];
  const dailyDepositLimit = state.plan === 'membership' ? 100000 : 10000;
  const dailyWithdrawLimit = state.plan === 'membership' ? 100000 : 5000;
  const monthlyWithdrawLimit = state.plan === 'membership' ? 1000000 : 50000;

  const parsedAmount = Number(amountInput);
  const feeUsdPreview =
    actionTab === 'withdraw' && currency === 'USD' && Number.isFinite(parsedAmount) && parsedAmount > 0
      ? Math.min(WITHDRAWAL_FEE_CAP_USD, Number((parsedAmount * 0.01).toFixed(2)))
      : 0;

  const filteredLedger = React.useMemo(() => {
    return state.ledger.filter((row) => {
      if (ledgerFilter === 'all') return true;
      if (ledgerFilter === 'deposit') return row.type === 'deposit';
      if (ledgerFilter === 'withdrawal') return row.type === 'withdrawal';
      if (ledgerFilter === 'escrow') return row.type === 'escrow_fund' || row.type === 'campaign_payout';
      if (ledgerFilter === 'bookings') return row.type === 'booking';
      return (
        row.type === 'license' ||
        row.type === 'commerce' ||
        row.type === 'event_ticket' ||
        row.type === 'adspace' ||
        row.type === 'tip'
      );
    });
  }, [state.ledger, ledgerFilter]);

  const handleExportCsv = () => {
    const header = ['Reference', 'Timestamp', 'Type', 'Currency', 'Gross', 'Commission %', 'Commission', 'Net', 'Debit', 'Credit', 'Status'];
    const rows = filteredLedger.map((r) => [
      r.reference,
      r.timestamp,
      r.type,
      r.currency,
      r.grossAmount.toFixed(2),
      String(r.commissionRate),
      r.commissionAmount.toFixed(2),
      r.netAmount.toFixed(2),
      `"${r.debitAccount}"`,
      `"${r.creditAccount}"`,
      r.status,
    ]);
    const csv = [header.join(','), ...rows.map((line) => line.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ugcfyp-ledger-preview-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Exported preview ledger statement (CSV).');
  };

  /** Immutable compensating reversal entry — never erases posted financial history. */
  const handleReverseEntry = (row: LedgerEntry) => {
    if (row.status === 'reversed' || row.type === 'escrow_fund') return;
    const revRef = makeRef('REV');
    const reversal: LedgerEntry = {
      id: `led_rev_${Date.now()}`,
      reference: revRef,
      timestamp: `${new Date().toISOString().slice(0, 10)} · Just now`,
      type: row.type,
      description: `Compensating reversal of ${row.reference}`,
      currency: row.currency,
      grossAmount: row.grossAmount,
      commissionRate: row.commissionRate,
      commissionAmount: row.commissionAmount,
      netAmount: -row.netAmount,
      debitAccount: row.creditAccount,
      creditAccount: row.debitAccount,
      status: 'reversed',
    };
    const usdGross = row.currency === 'USD' ? row.grossAmount : 0;
    const usdNet = row.currency === 'USD' ? row.netAmount : 0;
    onUpdateState((prev) => ({
      ...prev,
      wallet: {
        ...prev.wallet,
        availableUsd:
          row.type === 'withdrawal'
            ? Number((prev.wallet.availableUsd + usdGross).toFixed(2))
            : Math.max(0, Number((prev.wallet.availableUsd - usdNet).toFixed(2))),
        pendingUsd:
          row.type === 'withdrawal' && row.status === 'pending'
            ? Math.max(0, Number((prev.wallet.pendingUsd - usdNet).toFixed(2)))
            : prev.wallet.pendingUsd,
      },
      ledger: [
        reversal,
        ...prev.ledger.map((item) => (item.id === row.id ? { ...item, status: 'reversed' as const } : item)),
      ],
    }));
    toast.info(`Appended compensating reversal ${revRef}. Original entry preserved.`);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Enter a positive transaction amount.');
      return;
    }

    if (parsedAmount < minRule.amount) {
      setError(`Minimum ${actionTab} for ${currency} is ${minRule.label}.`);
      return;
    }

    if (actionTab === 'deposit') {
      if (currency === 'USD' && state.wallet.depositedTodayUsd + parsedAmount > dailyDepositLimit) {
        setError(`Exceeds your ${state.plan} daily deposit limit of ${formatMoney(dailyDepositLimit)}.`);
        return;
      }

      const ref = makeRef('DEP');
      const nowLabel = `${new Date().toISOString().slice(0, 10)} · Just now`;
      const usdDelta = currency === 'USD' ? parsedAmount : 0;
      const entry: LedgerEntry = {
        id: `led_${Date.now()}`,
        reference: ref,
        timestamp: nowLabel,
        type: 'deposit',
        description: `Preview deposit (${currency})`,
        currency,
        grossAmount: parsedAmount,
        commissionRate: 0,
        commissionAmount: 0,
        netAmount: parsedAmount,
        debitAccount: `External Payment Clearing (${currency})`,
        creditAccount: `User Wallet · Available (${currency})`,
        status: 'posted',
      };

      onUpdateState((prev) => ({
        ...prev,
        wallet: {
          ...prev.wallet,
          availableUsd: Number((prev.wallet.availableUsd + usdDelta).toFixed(2)),
          depositedTodayUsd: Number((prev.wallet.depositedTodayUsd + usdDelta).toFixed(2)),
        },
        ledger: [entry, ...prev.ledger],
      }));
      toast.success(`Recorded preview deposit ${ref}. No real funds moved.`);
      return;
    }

    if (!isVerified) {
      setError('Payouts require verified Trust (KYC/KYB) eligibility. Update status in Trust & Verification.');
      return;
    }
    if (currency === 'USD') {
      if (parsedAmount > state.wallet.availableUsd) {
        setError(`Insufficient available balance (${formatMoney(state.wallet.availableUsd)}).`);
        return;
      }
      if (state.wallet.withdrawnTodayUsd + parsedAmount > dailyWithdrawLimit) {
        setError(`Exceeds your daily withdrawal limit of ${formatMoney(dailyWithdrawLimit)}.`);
        return;
      }
      if (state.wallet.withdrawnMonthUsd + parsedAmount > monthlyWithdrawLimit) {
        setError(`Exceeds your monthly withdrawal limit of ${formatMoney(monthlyWithdrawLimit)}.`);
        return;
      }
    }

    const commissionRate = 1;
    const feeAmount =
      currency === 'USD'
        ? Math.min(WITHDRAWAL_FEE_CAP_USD, Number((parsedAmount * 0.01).toFixed(2)))
        : Number((parsedAmount * 0.01).toFixed(2));
    const netAmount = Number((parsedAmount - feeAmount).toFixed(2));
    const ref = makeRef('WDR');
    const nowLabel = `${new Date().toISOString().slice(0, 10)} · Just now`;
    const usdDelta = currency === 'USD' ? parsedAmount : 0;

    const entry: LedgerEntry = {
      id: `led_${Date.now()}`,
      reference: ref,
      timestamp: nowLabel,
      type: 'withdrawal',
      description: `Preview withdrawal (${currency}) · 1% fee leg`,
      currency,
      grossAmount: parsedAmount,
      commissionRate,
      commissionAmount: feeAmount,
      netAmount,
      debitAccount: `User Wallet · Available (${currency})`,
      creditAccount: `Payout Clearing (${currency}) + Platform Fee Leg`,
      status: 'pending',
    };

    onUpdateState((prev) => ({
      ...prev,
      wallet: {
        ...prev.wallet,
        availableUsd: Number((prev.wallet.availableUsd - usdDelta).toFixed(2)),
        pendingUsd: Number((prev.wallet.pendingUsd + (currency === 'USD' ? netAmount : 0)).toFixed(2)),
        withdrawnTodayUsd: Number((prev.wallet.withdrawnTodayUsd + usdDelta).toFixed(2)),
        withdrawnMonthUsd: Number((prev.wallet.withdrawnMonthUsd + usdDelta).toFixed(2)),
      },
      ledger: [entry, ...prev.ledger],
    }));
    toast.success(`Recorded preview withdrawal ${ref}. No real payout was sent.`);
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Wallet &amp; Ledger
        </h1>
        <p className="text-sm text-muted-foreground">
          One unified UGCFYP wallet and double-entry ledger across Personal and any active
          professional capability. Preview state only — no real money movement occurs.
        </p>
      </header>

      <div className="flex flex-wrap gap-1.5 border-b border-border pb-3">
        <button
          type="button"
          aria-pressed={viewTab === 'wallet'}
          onClick={() => setViewTab('wallet')}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors',
            viewTab === 'wallet'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-card text-muted-foreground hover:text-foreground',
          )}
        >
          <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Wallet &amp; Ledger</span>
        </button>
        <button
          type="button"
          aria-pressed={viewTab === 'revenue'}
          onClick={() => setViewTab('revenue')}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors',
            viewTab === 'revenue'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-card text-muted-foreground hover:text-foreground',
          )}
        >
          <PieChart className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Revenue &amp; Royalty Splits</span>
        </button>
      </div>

      {viewTab === 'revenue' ? (
        <RevenueSplitsPanel
          state={state}
          onUpdateState={onUpdateState}
          onSelectSection={onSelectSection}
        />
      ) : (
        <>
      {/* Universal Balance Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5 space-y-1.5">
          <p className="text-xs font-semibold text-muted-foreground">Available balance (USD)</p>
          <p className="font-display text-2xl font-extrabold tabular-nums text-foreground">
            {formatMoney(state.wallet.availableUsd)}
          </p>
          <p className="text-xs text-muted-foreground">Ready for deposits, escrow, or eligible payouts.</p>
        </Card>
        <Card className="p-5 space-y-1.5">
          <p className="text-xs font-semibold text-muted-foreground">Reserved escrow (USD)</p>
          <p className="font-display text-2xl font-extrabold tabular-nums text-warning">
            {formatMoney(state.wallet.reservedEscrowUsd)}
          </p>
          <p className="text-xs text-muted-foreground">Locked until campaign deliverable approval.</p>
        </Card>
        <Card className="p-5 space-y-1.5">
          <p className="text-xs font-semibold text-muted-foreground">Pending settlement (USD)</p>
          <p className="font-display text-2xl font-extrabold tabular-nums text-primary">
            {formatMoney(state.wallet.pendingUsd)}
          </p>
          <p className="text-xs text-muted-foreground">Awaiting clearing or ledger confirmation.</p>
        </Card>
      </div>

      {/* Trust Eligibility Notice */}
      <Card
        className={cn(
          'p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between',
          isVerified ? 'border-positive/35 bg-positive/5' : 'border-warning/35 bg-warning/5',
        )}
      >
        <div className="flex items-start gap-2.5">
          {isVerified ? (
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-positive" aria-hidden="true" />
          ) : (
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
          )}
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-foreground">
              {isVerified
                ? 'Payout eligibility: Verified (preview)'
                : 'Payout eligibility: Trust verification required'}
            </p>
            <p className="text-xs text-muted-foreground">
              {isVerified
                ? 'Withdrawals are enabled up to your plan limits. Deposits and purchases stay universally available.'
                : 'Universal deposits and purchases work on Personal baseline. Complete Trust verification (KYC/KYB) to unlock payouts.'}
            </p>
          </div>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => onSelectSection('trust')}>
          {isVerified ? 'View Trust status' : 'Open Trust & Verification'}
        </Button>
      </Card>

      {/* Deposit / Withdraw Form + Limits */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-border bg-secondary/40 p-1">
              <button
                type="button"
                aria-pressed={actionTab === 'deposit'}
                onClick={() => {
                  setActionTab('deposit');
                  setError(null);
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors',
                  actionTab === 'deposit' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Deposit (0% fee)</span>
              </button>
              <button
                type="button"
                aria-pressed={actionTab === 'withdraw'}
                onClick={() => {
                  setActionTab('withdraw');
                  setError(null);
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors',
                  actionTab === 'withdraw' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Withdraw (1% capped)</span>
              </button>
            </div>
            <span className="text-xs text-muted-foreground">Minimum: {minRule.label}</span>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="wallet-currency">Currency</Label>
                <select
                  id="wallet-currency"
                  value={currency}
                  onChange={(e) => {
                    setCurrency(e.target.value as CurrencyCode);
                    setError(null);
                  }}
                  className="theme-control flex h-11 sm:h-10 w-full border border-input bg-card px-3 text-sm text-foreground"
                >
                  {CURRENCIES.map((code) => (
                    <option key={code} value={code}>
                      {code} · Min {MIN_TRANSACTION_AMOUNTS[code].label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="wallet-amount">Amount ({currency})</Label>
                <Input
                  id="wallet-amount"
                  type="number"
                  min={minRule.amount}
                  step="any"
                  value={amountInput}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    if (error) setError(null);
                  }}
                />
              </div>
            </div>

            {actionTab === 'withdraw' && currency === 'USD' && Number.isFinite(parsedAmount) && parsedAmount > 0 && (
              <div className="rounded-xl border border-border bg-secondary/30 p-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Commission leg (1%, preview cap ${WITHDRAWAL_FEE_CAP_USD})</span>
                  <span className="font-mono tabular-nums text-foreground">{formatMoney(feeUsdPreview)}</span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span className="text-foreground">Estimated net payout</span>
                  <span className="font-mono tabular-nums text-positive">
                    {formatMoney(Math.max(0, parsedAmount - feeUsdPreview))}
                  </span>
                </div>
              </div>
            )}

            {error && (
              <p className="text-xs font-medium text-destructive" role="alert">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <p className="text-[11px] text-muted-foreground">
                Every action writes a balanced debit/credit preview entry.
              </p>
              <Button type="submit">
                <Wallet className="h-4 w-4" aria-hidden="true" />
                <span>{actionTab === 'deposit' ? 'Record Preview Deposit' : 'Request Preview Withdrawal'}</span>
              </Button>
            </div>
          </form>
        </Card>

        <Card className="lg:col-span-5 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-foreground">
              Effective limits ({state.plan === 'membership' ? 'Membership' : 'Free'})
            </h2>
            <button
              type="button"
              onClick={() => onSelectSection('membership')}
              className="text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              Compare plans
            </button>
          </div>

          <div className="space-y-3.5 text-xs">
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Daily deposits</span>
                <span className="font-mono tabular-nums text-foreground">
                  {formatMoney(state.wallet.depositedTodayUsd)} / {formatMoney(dailyDepositLimit)}
                </span>
              </div>
              <Progress value={Math.min(100, (state.wallet.depositedTodayUsd / dailyDepositLimit) * 100)} />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Daily withdrawals</span>
                <span className="font-mono tabular-nums text-foreground">
                  {formatMoney(state.wallet.withdrawnTodayUsd)} / {formatMoney(dailyWithdrawLimit)}
                </span>
              </div>
              <Progress value={Math.min(100, (state.wallet.withdrawnTodayUsd / dailyWithdrawLimit) * 100)} />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Monthly withdrawals</span>
                <span className="font-mono tabular-nums text-foreground">
                  {formatMoney(state.wallet.withdrawnMonthUsd)} / {formatMoney(monthlyWithdrawLimit)}
                </span>
              </div>
              <Progress value={Math.min(100, (state.wallet.withdrawnMonthUsd / monthlyWithdrawLimit) * 100)} />
            </div>
          </div>

          <div className="border-t border-border pt-3 text-[11px] text-muted-foreground flex items-start gap-2">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              Minimums: {CURRENCIES.map((c) => MIN_TRANSACTION_AMOUNTS[c].label).join(' · ')}. Limit
              precedence: override → plan → default → safety rail ({PLAN_LIMITS.length} policy keys).
            </span>
          </div>
        </Card>
      </div>

      {/* Double-Entry Ledger Preview */}
      <Card className="overflow-hidden">
        <div className="border-b border-border px-5 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">Double-entry ledger</h2>
            <p className="text-xs text-muted-foreground">
              Immutable posted history preview with locked commission legs and compensating reversals.
              Reconciliation status: <span className="font-semibold text-positive">Balanced (preview)</span>.
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={handleExportCsv} className="self-start sm:self-auto">
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-b border-border px-5 py-3 bg-secondary/20">
          {(
            [
              ['all', 'All'],
              ['deposit', 'Deposits'],
              ['withdrawal', 'Withdrawals'],
              ['escrow', 'Escrow & Payouts'],
              ['bookings', 'Bookings'],
              ['sales', 'Marketplace'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={ledgerFilter === id}
              onClick={() => setLedgerFilter(id)}
              className={cn(
                'rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap',
                ledgerFilter === id
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-muted-foreground hover:text-foreground',
              )}
            >
              {label}
            </button>
          ))}
          <span className="ml-auto font-mono text-xs text-muted-foreground tabular-nums">
            {filteredLedger.length} entries
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-secondary/40 text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 font-semibold whitespace-nowrap">Reference</th>
                <th className="px-4 py-2.5 font-semibold">Description &amp; accounts</th>
                <th className="px-4 py-2.5 font-semibold text-right whitespace-nowrap">Gross</th>
                <th className="px-4 py-2.5 font-semibold text-right whitespace-nowrap">Commission leg</th>
                <th className="px-4 py-2.5 font-semibold text-right whitespace-nowrap">Net</th>
                <th className="px-4 py-2.5 font-semibold whitespace-nowrap">Status</th>
                <th className="px-4 py-2.5 font-semibold text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredLedger.map((row) => (
                <tr key={row.id} className="hover:bg-secondary/20 transition-colors">
                  <td className="px-4 py-3 font-mono font-semibold text-primary whitespace-nowrap">
                    {row.reference}
                    <div className="font-sans text-[11px] font-normal text-muted-foreground">
                      {row.timestamp}
                    </div>
                  </td>
                  <td className="px-4 py-3 min-w-[220px]">
                    <p className="font-medium text-foreground">{row.description}</p>
                    <p className="text-[11px] text-muted-foreground">
                      DR: {row.debitAccount} → CR: {row.creditAccount}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-foreground whitespace-nowrap">
                    {formatMoney(row.grossAmount, row.currency)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-muted-foreground whitespace-nowrap">
                    {row.commissionRate}% ({formatMoney(row.commissionAmount, row.currency)})
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-foreground whitespace-nowrap">
                    {formatMoney(row.netAmount, row.currency)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={cn(
                        'font-semibold capitalize',
                        row.status === 'posted'
                          ? 'text-positive'
                          : row.status === 'reserved'
                            ? 'text-warning'
                            : row.status === 'reversed'
                              ? 'text-muted-foreground'
                              : 'text-primary',
                      )}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setSelectedEntry(row)}
                        className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                      >
                        Details
                      </button>
                      {row.status === 'posted' && (
                        <button
                          type="button"
                          onClick={() => handleReverseEntry(row)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground hover:text-destructive cursor-pointer"
                          title="Append compensating reversal entry"
                        >
                          <RotateCcw className="h-3 w-3" aria-hidden="true" />
                          <span>Reverse</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <AdaptiveModal
        open={Boolean(selectedEntry)}
        onOpenChange={(open) => !open && setSelectedEntry(null)}
        title={selectedEntry ? `Ledger Entry · ${selectedEntry.reference}` : 'Ledger Entry'}
        description="Read-only double-entry transaction snapshot (preview only)."
      >
        {selectedEntry && (
          <div className="space-y-4 text-xs">
            <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 rounded-xl border border-border bg-secondary/25 p-4">
              <div>
                <dt className="text-muted-foreground">Status</dt>
                <dd className="font-semibold capitalize text-foreground">{selectedEntry.status}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Timestamp</dt>
                <dd className="font-medium text-foreground">{selectedEntry.timestamp}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Gross amount</dt>
                <dd className="font-mono font-semibold text-foreground">{formatMoney(selectedEntry.grossAmount, selectedEntry.currency)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Locked commission leg</dt>
                <dd className="font-mono font-semibold text-foreground">
                  {selectedEntry.commissionRate}% ({formatMoney(selectedEntry.commissionAmount, selectedEntry.currency)})
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Net movement</dt>
                <dd className="font-mono font-bold text-primary">{formatMoney(selectedEntry.netAmount, selectedEntry.currency)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Idempotency key (preview)</dt>
                <dd className="font-mono text-[11px] text-foreground break-all">
                  {selectedEntry.idempotencyKey ?? `idem_${selectedEntry.id}`}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-muted-foreground">Debit account</dt>
                <dd className="font-medium text-foreground">{selectedEntry.debitAccount}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-muted-foreground">Credit account</dt>
                <dd className="font-medium text-foreground">{selectedEntry.creditAccount}</dd>
              </div>
            </dl>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              In production Finance, posted entries are immutable and reconciled against settlement
              providers. Any material mismatch triggers a controlled wallet freeze pending review.
            </p>
            <div className="flex justify-end">
              <Button type="button" variant="outline" onClick={() => setSelectedEntry(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </AdaptiveModal>
        </>
      )}
    </div>
  );
}
