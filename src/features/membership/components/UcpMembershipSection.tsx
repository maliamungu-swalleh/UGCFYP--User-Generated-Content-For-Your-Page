import { Check, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import {
  LIMIT_PRECEDENCE,
  PLAN_LIMITS,
  formatMoney,
  type BillingCycle,
  type PlanKey,
  type PlatformDomainsState,
} from '@/src/features/platform/lib/platformDomains';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Progress } from '@/src/components/ui/controls';
import { cn } from '@/src/lib/utils';

interface UcpMembershipSectionProps {
  state: PlatformDomainsState;
  onUpdateState: (updater: (prev: PlatformDomainsState) => PlatformDomainsState) => void;
}

export function UcpMembershipSection({ state, onUpdateState }: UcpMembershipSectionProps) {
  const selectPlan = (plan: PlanKey, cycle: BillingCycle = state.billingCycle) => {
    onUpdateState((prev) => ({
      ...prev,
      plan,
      billingCycle: cycle,
      renewalDate: cycle === 'annual' ? '2027-12-28' : '2027-01-28',
    }));
    toast.info(
      plan === 'membership'
        ? `Preview plan set to Membership (${cycle === 'annual' ? '$150/year' : '$15/month'}). No charge occurred.`
        : 'Preview plan set to Free ($0). All earning paths remain accessible.',
    );
  };

  const activeEvents = state.events.filter((e) => e.status === 'active').length;
  const campaignLimit = state.plan === 'membership' ? 100 : 10;
  const commerceLimit = state.plan === 'membership' ? null : 500;
  const eventsLimit = state.plan === 'membership' ? null : 5;
  const dailyDepositLimit = state.plan === 'membership' ? 100000 : 10000;
  const dailyWithdrawLimit = state.plan === 'membership' ? 100000 : 5000;

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Membership &amp; Limits
        </h1>
        <p className="text-sm text-muted-foreground">
          Exactly two platform plans: Free ($0) and Membership ($15/month or $150/year). Earning
          paths are never paywalled behind Membership.
        </p>
      </header>

      {/* Plan Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className={cn('p-6 flex flex-col gap-4', state.plan === 'free' && 'border-primary/50 ring-1 ring-primary/20')}>
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-foreground">Free</h2>
              {state.plan === 'free' && (
                <span className="text-xs font-semibold text-positive">Current (preview)</span>
              )}
            </div>
            <p className="font-display text-3xl font-extrabold tabular-nums text-foreground">$0</p>
            <p className="text-xs text-muted-foreground">
              Full earning paths, unified wallet, public discovery, and standard monthly quotas.
            </p>
          </div>
          <Button
            type="button"
            variant={state.plan === 'free' ? 'outline' : 'default'}
            className="mt-auto"
            onClick={() => selectPlan('free')}
          >
            {state.plan === 'free' ? 'Active baseline' : 'Switch preview to Free ($0)'}
          </Button>
        </Card>

        <Card className={cn('p-6 flex flex-col gap-4', state.plan === 'membership' && 'border-primary/50 ring-1 ring-primary/20')}>
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-foreground">Membership</h2>
              {state.plan === 'membership' && (
                <span className="text-xs font-semibold text-positive">
                  Current · {state.billingCycle} (preview)
                </span>
              )}
            </div>
            <p className="font-display text-3xl font-extrabold tabular-nums text-foreground">
              $15<span className="text-sm font-normal text-muted-foreground">/mo</span>
              <span className="mx-2 text-sm font-normal text-muted-foreground">or</span>
              $150<span className="text-sm font-normal text-muted-foreground">/yr</span>
            </p>
            <p className="text-xs text-muted-foreground">
              Expanded operational limits (save $30/year on annual). Preview renewal: {state.renewalDate}.
            </p>
          </div>
          <div className="mt-auto flex flex-wrap gap-2">
            <Button type="button" size="sm" onClick={() => selectPlan('membership', 'monthly')}>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Preview Monthly ($15)</span>
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => selectPlan('membership', 'annual')}>
              Preview Annual ($150)
            </Button>
            {state.plan === 'membership' && (
              <Button type="button" size="sm" variant="ghost" className="text-muted-foreground" onClick={() => selectPlan('free')}>
                Cancel preview
              </Button>
            )}
          </div>
        </Card>
      </div>

      {/* Live Utilization Bars */}
      <Card className="p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-foreground">
          Current preview usage vs effective limits
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Campaigns / month</span>
              <span className="font-mono tabular-nums text-foreground">{state.campaigns.length} / {campaignLimit}</span>
            </div>
            <Progress value={Math.min(100, (state.campaigns.length / campaignLimit) * 100)} />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Commerce orders / mo</span>
              <span className="font-mono tabular-nums text-foreground">
                {state.commerceOrdersThisMonth} / {commerceLimit ?? '∞'}
              </span>
            </div>
            <Progress value={commerceLimit ? Math.min(100, (state.commerceOrdersThisMonth / commerceLimit) * 100) : 5} />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Active events</span>
              <span className="font-mono tabular-nums text-foreground">
                {activeEvents} / {eventsLimit ?? '∞'}
              </span>
            </div>
            <Progress value={eventsLimit ? Math.min(100, (activeEvents / eventsLimit) * 100) : 5} />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Daily deposits</span>
              <span className="font-mono tabular-nums text-foreground">
                {formatMoney(state.wallet.depositedTodayUsd)} / {formatMoney(dailyDepositLimit)}
              </span>
            </div>
            <Progress value={Math.min(100, (state.wallet.depositedTodayUsd / dailyDepositLimit) * 100)} />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Daily withdrawals</span>
              <span className="font-mono tabular-nums text-foreground">
                {formatMoney(state.wallet.withdrawnTodayUsd)} / {formatMoney(dailyWithdrawLimit)}
              </span>
            </div>
            <Progress value={Math.min(100, (state.wallet.withdrawnTodayUsd / dailyWithdrawLimit) * 100)} />
          </div>
        </div>
      </Card>

      {/* Limits Matrix */}
      <Card className="overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-display text-lg font-bold text-foreground">Confirmed plan limit matrix</h2>
          <p className="text-xs text-muted-foreground">
            Resolution precedence: {LIMIT_PRECEDENCE.join(' → ')}.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-secondary/40 text-muted-foreground">
              <tr>
                <th className="px-5 py-2.5 font-semibold">Policy limit</th>
                <th className="px-5 py-2.5 font-semibold text-right">Free ($0)</th>
                <th className="px-5 py-2.5 font-semibold text-right">Membership ($15/$150)</th>
                <th className="px-5 py-2.5 font-semibold text-right">Active value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {PLAN_LIMITS.map((row) => (
                <tr key={row.key}>
                  <td className="px-5 py-3 font-medium text-foreground">{row.label}</td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums text-muted-foreground">{row.freeDisplay}</td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums text-muted-foreground">{row.membershipDisplay}</td>
                  <td className="px-5 py-3 text-right font-mono font-semibold tabular-nums text-primary">
                    {state.plan === 'membership' ? row.membershipDisplay : row.freeDisplay}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Fan Subscription Distinction */}
      <Card className="p-5 flex items-start gap-3">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-positive" aria-hidden="true" />
        <p className="text-xs leading-relaxed text-muted-foreground">
          <strong className="text-foreground">Separate from Fan Subscriptions (15% commission):</strong>{' '}
          UGCFYP Membership ($15/month or $150/year) only raises platform operational limits.
          User-to-creator Fan Subscriptions are a separate monetization product whose commission
          reference is 15% and requires its own specification.
        </p>
      </Card>
    </div>
  );
}
