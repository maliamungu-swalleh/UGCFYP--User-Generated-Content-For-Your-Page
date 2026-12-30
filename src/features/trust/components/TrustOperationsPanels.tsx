import * as React from 'react';
import {
  CheckCircle2,
  Plug,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatMoney, type PlatformDomainsState } from '@/src/features/platform/lib/platformDomains';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { cn } from '@/src/lib/utils';

/* ---------------- RISK MONITORING (Domain #35) ---------------- */
export function RiskMonitoringPanel({ state }: { state: PlatformDomainsState }) {
  const dailyWithdrawalRatio = Math.min(100, Math.round((state.wallet.withdrawnTodayUsd / 5000) * 100));
  const reversedCount = state.ledger.filter((l) => l.status === 'reversed').length;
  const openDisputes = state.supportTickets.filter((t) => t.status !== 'resolved').length;
  const riskScore = Math.min(100, 12 + reversedCount * 15 + openDisputes * 10 + (dailyWithdrawalRatio > 70 ? 25 : 0));
  const riskBand = riskScore >= 60 ? 'Elevated' : riskScore >= 35 ? 'Moderate' : 'Low Risk';

  const signals = [
    {
      label: 'KYC / KYB payout gate',
      detail: state.trust.status === 'verified' ? 'Cleared for withdrawals' : 'Payouts locked until Trust verification',
      status: state.trust.status === 'verified' ? 'clear' : 'watch',
    },
    {
      label: 'Daily withdrawal velocity',
      detail: `${formatMoney(state.wallet.withdrawnTodayUsd)} used today (${dailyWithdrawalRatio}% of Free $5,000 cap)`,
      status: dailyWithdrawalRatio > 70 ? 'watch' : 'clear',
    },
    {
      label: 'Refund & reversal monitor',
      detail: `${reversedCount} reversed ledger entry${reversedCount === 1 ? '' : 'ies'} recorded`,
      status: reversedCount > 2 ? 'watch' : 'clear',
    },
    {
      label: 'Dispute & abuse queue',
      detail: `${openDisputes} active support/dispute ticket${openDisputes === 1 ? '' : 's'}`,
      status: openDisputes > 1 ? 'watch' : 'clear',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="p-4 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Account risk score</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-foreground">{riskScore} / 100</p>
        </Card>
        <Card className="p-4 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Risk decision</p>
          <p className={cn('font-display text-xl font-bold', riskScore >= 60 ? 'text-destructive' : riskScore >= 35 ? 'text-warning' : 'text-positive')}>
            {riskBand}
          </p>
        </Card>
        <Card className="p-4 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Monitored ledger legs</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-foreground">{state.ledger.length}</p>
        </Card>
      </div>

      <Card className="p-5 space-y-3">
        <h2 className="font-display text-base font-bold text-foreground">Automated Risk &amp; Fraud Signals</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {signals.map((sig) => (
            <div key={sig.label} className="rounded-xl border border-border bg-secondary/15 p-3.5 flex items-start justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-foreground">{sig.label}</p>
                <p className="text-xs text-muted-foreground">{sig.detail}</p>
              </div>
              {sig.status === 'clear' ? (
                <ShieldCheck className="h-4 w-4 text-positive shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <ShieldAlert className="h-4 w-4 text-warning shrink-0 mt-0.5" aria-hidden="true" />
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ---------------- INSURANCE COVERAGE (Domain #47) ---------------- */
interface InsurancePolicyOption {
  id: string;
  name: string;
  scope: string;
  coverageLabel: string;
  estMonthlyUsd: number;
  status: 'not_requested' | 'quote_requested' | 'active_preview';
}

const INSURANCE_STORAGE_KEY = 'ugcfyp_insurance_options_v1';

const DEFAULT_POLICIES: InsurancePolicyOption[] = [
  {
    id: 'ins_1',
    name: 'Camera & Audio Equipment Cover',
    scope: 'Protects lenses, mics, laptops, and mobile production rigs on set and in transit.',
    coverageLabel: 'Up to $15,000',
    estMonthlyUsd: 24,
    status: 'active_preview',
  },
  {
    id: 'ins_2',
    name: 'Live Event & Venue Liability',
    scope: 'Third-party coverage for concerts, listening sessions, workshops, and exhibitions.',
    coverageLabel: 'Up to $250,000',
    estMonthlyUsd: 45,
    status: 'not_requested',
  },
  {
    id: 'ins_3',
    name: 'Professional Indemnity (Errors & IP)',
    scope: 'Commercial protection for delivered campaigns, consulting briefs, and licensed assets.',
    coverageLabel: 'Up to $100,000',
    estMonthlyUsd: 32,
    status: 'quote_requested',
  },
  {
    id: 'ins_4',
    name: 'International Production Travel Cover',
    scope: 'Cross-border trip cancellation, medical emergency, and gear delay protection.',
    coverageLabel: 'Up to $50,000',
    estMonthlyUsd: 29,
    status: 'not_requested',
  },
];

export function InsuranceCoveragePanel() {
  const [policies, setPolicies] = React.useState<InsurancePolicyOption[]>(() => {
    if (typeof window === 'undefined') return DEFAULT_POLICIES;
    try {
      const raw = window.localStorage.getItem(INSURANCE_STORAGE_KEY);
      if (!raw) return DEFAULT_POLICIES;
      const parsed = JSON.parse(raw) as InsurancePolicyOption[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_POLICIES;
    } catch {
      return DEFAULT_POLICIES;
    }
  });

  const updateStatus = (id: string, nextStatus: InsurancePolicyOption['status'], label: string) => {
    setPolicies((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, status: nextStatus } : p));
      try {
        window.localStorage.setItem(INSURANCE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
    toast.success(`Updated "${label}" status in preview.`);
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        Eligible professional, event, equipment, and international project insurance options (partner
        integrations wired post-launch).
      </p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {policies.map((p) => (
          <Card key={p.id} className="p-5 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-base font-bold text-foreground">{p.name}</h3>
                <span
                  className={cn(
                    'text-[11px] font-semibold capitalize shrink-0',
                    p.status === 'active_preview'
                      ? 'text-positive'
                      : p.status === 'quote_requested'
                        ? 'text-warning'
                        : 'text-muted-foreground',
                  )}
                >
                  {p.status.replace('_', ' ')}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{p.scope}</p>
              <p className="text-xs font-mono text-foreground">
                {p.coverageLabel} · est. {formatMoney(p.estMonthlyUsd)}/mo
              </p>
            </div>
            <div className="flex justify-end border-t border-border pt-3">
              {p.status === 'not_requested' && (
                <Button type="button" size="sm" onClick={() => updateStatus(p.id, 'quote_requested', p.name)}>
                  Request Quote
                </Button>
              )}
              {p.status === 'quote_requested' && (
                <Button type="button" size="sm" variant="outline" onClick={() => updateStatus(p.id, 'active_preview', p.name)}>
                  Activate (Preview)
                </Button>
              )}
              {p.status === 'active_preview' && (
                <Button type="button" size="sm" variant="ghost" onClick={() => updateStatus(p.id, 'not_requested', p.name)}>
                  Remove Preview
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ---------------- EXTERNAL INTEGRATIONS (Domain #41) ---------------- */
interface IntegrationItem {
  id: string;
  provider: string;
  category: 'Social' | 'Music' | 'Payments' | 'Cloud & AI' | 'Verification';
  description: string;
  connected: boolean;
  managedServerSide?: boolean;
}

const DEFAULT_INTEGRATIONS: IntegrationItem[] = [
  { id: 'int_yt', provider: 'YouTube Data & Analytics', category: 'Social', description: 'Sync public subscriber counts and video campaign metrics.', connected: true },
  { id: 'int_sp', provider: 'Spotify for Artists', category: 'Music', description: 'Link releases, ISRC metadata, and listener audience snapshots.', connected: true },
  { id: 'int_ig', provider: 'Instagram / TikTok Metrics', category: 'Social', description: 'Import verified reach and engagement insights for brand matching.', connected: false },
  { id: 'int_pay', provider: 'Global & Mobile Money Rails', category: 'Payments', description: 'USD/EUR/GBP cards plus UGX, KES, NGN, ZAR payouts via ledger.', connected: true, managedServerSide: true },
  { id: 'int_ai', provider: 'Server-Side AI Business Services', category: 'Cloud & AI', description: 'Managed server-side assistance for media kits, pricing, and proposals.', connected: true, managedServerSide: true },
  { id: 'int_kyc', provider: 'KYC / KYB Compliance Provider', category: 'Verification', description: 'Identity & business verification pipeline feeding Trust eligibility.', connected: false, managedServerSide: true },
];

export function ExternalIntegrationsPanel() {
  const [items, setItems] = React.useState<IntegrationItem[]>(DEFAULT_INTEGRATIONS);

  const toggle = (id: string, provider: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, connected: !item.connected } : item)),
    );
    toast.info(`Updated ${provider} connection status (preview).`);
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        External platform, music, payment, verification, and server-managed service connectors. All
        secrets remain strictly server-side in production.
      </p>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {items.map((item) => (
          <Card key={item.id} className="p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-foreground">
                  <Plug className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  {item.provider}
                </span>
                <span className="rounded border border-border bg-secondary/40 px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                  {item.category}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{item.description}</p>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs">
              <span className={cn('inline-flex items-center gap-1 font-semibold', item.connected ? 'text-positive' : 'text-muted-foreground')}>
                {item.connected && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                {item.connected ? 'Connected' : 'Not connected'}
                {item.managedServerSide ? ' · Server-managed' : ''}
              </span>
              {!item.managedServerSide && (
                <Button type="button" size="sm" variant="outline" onClick={() => toggle(item.id, item.provider)}>
                  {item.connected ? 'Disconnect' : 'Connect'}
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
