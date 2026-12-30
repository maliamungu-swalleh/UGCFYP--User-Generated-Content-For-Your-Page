import * as React from 'react';
import { Check, Plug, ShieldAlert, ShieldCheck, ShieldQuestion, Umbrella } from 'lucide-react';
import { toast } from 'sonner';
import type { PlatformDomainsState, TrustStatus } from '@/src/features/platform/lib/platformDomains';
import {
  ExternalIntegrationsPanel,
  InsuranceCoveragePanel,
  RiskMonitoringPanel,
} from '@/src/features/trust/components/TrustOperationsPanels';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { cn } from '@/src/lib/utils';

interface UcpTrustSectionProps {
  state: PlatformDomainsState;
  onUpdateState: (updater: (prev: PlatformDomainsState) => PlatformDomainsState) => void;
}

const TRUST_STATUS_LABELS: Record<TrustStatus, { label: string; desc: string; tone: string }> = {
  not_started: {
    label: 'Not started',
    desc: 'Universal deposits and purchases remain available. Payouts require Trust verification.',
    tone: 'text-muted-foreground',
  },
  pending: {
    label: 'Pending review',
    desc: 'Mock submission queued. Does not unlock payout eligibility yet.',
    tone: 'text-warning',
  },
  under_review: {
    label: 'Under review',
    desc: 'Verification case under Trust review (separate from Account Mode applications).',
    tone: 'text-primary',
  },
  additional_info_required: {
    label: 'Additional info required',
    desc: 'More verification evidence would be requested before clearance.',
    tone: 'text-warning',
  },
  verified: {
    label: 'Verified (preview)',
    desc: 'Provides payout eligibility clearance to Finance (Wallet withdrawals unlocked).',
    tone: 'text-positive',
  },
  rejected: {
    label: 'Rejected',
    desc: 'Verification declined in this preview cycle; payouts remain locked. Reason code: DOC_MISMATCH_PREVIEW.',
    tone: 'text-destructive',
  },
  expired: {
    label: 'Expired',
    desc: 'Previous verification expired; submit updated evidence before payouts can resume. Reason code: EXPIRED_PREVIEW.',
    tone: 'text-warning',
  },
  suspended: {
    label: 'Suspended',
    desc: 'Compliance hold active in preview; payouts are restricted pending review. Reason code: REVIEW_HOLD_PREVIEW.',
    tone: 'text-destructive',
  },
};

const ALL_STATUSES: TrustStatus[] = [
  'not_started',
  'pending',
  'under_review',
  'additional_info_required',
  'verified',
  'rejected',
  'expired',
  'suspended',
];

const KYC_ITEMS = [
  'Legal name & country of residence (confirmed by compliance rules prior to launch)',
  'Government-issued photo ID via future Trust provider pipeline',
  'Payout destination ownership confirmation',
];

const KYB_ITEMS = [
  'Registered legal entity or trading name',
  'Authorized representative identity verification (KYC)',
  'Jurisdiction-specific business registration evidence via Trust',
];

export function UcpTrustSection({ state, onUpdateState }: UcpTrustSectionProps) {
  const [trustTab, setTrustTab] = React.useState<'kyc' | 'risk' | 'insurance' | 'integrations'>('kyc');
  const meta = TRUST_STATUS_LABELS[state.trust.status];
  const isVerified = state.trust.status === 'verified';
  const checklist = state.trust.subjectType === 'business' ? KYB_ITEMS : KYC_ITEMS;

  const setStatus = (status: TrustStatus) => {
    onUpdateState((prev) => ({
      ...prev,
      trust: {
        ...prev.trust,
        status,
        submittedAt: status === 'not_started' ? undefined : prev.trust.submittedAt ?? new Date().toISOString().slice(0, 10),
      },
    }));
    toast.info(`Trust status preview set to ${TRUST_STATUS_LABELS[status].label}.`);
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Trust &amp; Verification
        </h1>
        <p className="text-sm text-muted-foreground">
          KYC/KYB verification is owned by the Trust domain — separate from your canonical User
          record and separate from Account Mode professional applications.
        </p>
      </header>

      <div className="flex flex-wrap gap-1.5 border-b border-border pb-3">
        {[
          { id: 'kyc' as const, label: 'KYC / KYB', icon: ShieldCheck },
          { id: 'risk' as const, label: 'Risk Monitoring', icon: ShieldAlert },
          { id: 'insurance' as const, label: 'Insurance', icon: Umbrella },
          { id: 'integrations' as const, label: 'Integrations', icon: Plug },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={trustTab === id}
            onClick={() => setTrustTab(id)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap',
              trustTab === id
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-muted-foreground hover:text-foreground',
            )}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {trustTab === 'risk' && <RiskMonitoringPanel state={state} />}
      {trustTab === 'insurance' && <InsuranceCoveragePanel />}
      {trustTab === 'integrations' && <ExternalIntegrationsPanel />}

      {trustTab === 'kyc' && (
        <>
      <Card className={cn('p-6 space-y-4', isVerified ? 'border-positive/40 bg-positive/5' : 'border-border')}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            {isVerified ? (
              <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-positive" aria-hidden="true" />
            ) : state.trust.status === 'rejected' || state.trust.status === 'suspended' ? (
              <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-destructive" aria-hidden="true" />
            ) : (
              <ShieldQuestion className="mt-0.5 h-6 w-6 shrink-0 text-warning" aria-hidden="true" />
            )}
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Verification status
              </p>
              <h2 className={cn('font-display text-xl font-bold', meta.tone)}>{meta.label}</h2>
              <p className="text-xs text-muted-foreground max-w-xl">{meta.desc}</p>
            </div>
          </div>

          {state.trust.status === 'not_started' && (
            <Button type="button" onClick={() => setStatus('pending')}>
              Start Mock Verification
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 border-t border-border pt-4 text-xs">
          <div className="rounded-xl border border-border bg-card p-3.5 space-y-2">
            <p className="font-semibold text-foreground">Verification path</p>
            <div className="flex gap-2">
              {(['individual', 'business'] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  aria-pressed={state.trust.subjectType === kind}
                  onClick={() => onUpdateState((prev) => ({ ...prev, trust: { ...prev.trust, subjectType: kind } }))}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-xs font-semibold capitalize cursor-pointer',
                    state.trust.subjectType === kind
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border text-muted-foreground hover:text-foreground',
                  )}
                >
                  {kind === 'individual' ? 'Individual (KYC)' : 'Business (KYB)'}
                </button>
              ))}
            </div>
            <ul className="space-y-1.5 pt-1 text-muted-foreground">
              {checklist.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className={cn('mt-0.5 h-3.5 w-3.5 shrink-0', isVerified ? 'text-positive' : 'text-muted-foreground')} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-border bg-card p-3.5 space-y-1.5">
            <p className="font-semibold text-foreground">Document pipeline boundary</p>
            <p className="text-muted-foreground leading-relaxed">
              Private identity/business documents never use the public avatar/banner uploader. Exact
              country-specific requirements, screening, retention periods, and provider selection
              remain subject to compliance/legal validation prior to launch. Do not upload real
              documents in this frontend preview.
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-5 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Preview Trust decision (mock QA only)
        </p>
        <p className="text-xs text-muted-foreground">
          Switch status to test how Finance reads payout eligibility in Wallet &amp; Ledger.
        </p>
        <div className="flex flex-wrap gap-1.5">
          {ALL_STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              aria-pressed={state.trust.status === st}
              onClick={() => setStatus(st)}
              className={cn(
                'rounded-md border px-2.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors',
                state.trust.status === st
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-muted-foreground hover:text-foreground',
              )}
            >
              {TRUST_STATUS_LABELS[st].label}
            </button>
          ))}
        </div>
      </Card>
        </>
      )}
    </div>
  );
}
