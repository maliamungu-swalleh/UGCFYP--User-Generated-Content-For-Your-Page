import * as React from 'react';
import { ArrowRight, Clock, HelpCircle, MailCheck, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import type { PublicRouteKey } from '@/src/types/discovery';
import { maskEmail, PROVISIONING_STEPS } from '@/src/features/auth/lib/registration';
import { ProvisioningSequence } from '@/src/features/auth/components/ProvisioningSequence';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';

interface RegistrationSuccessProps {
  email: string;
  onNavigate: (route: PublicRouteKey) => void;
  onStartOver: () => void;
}

export function RegistrationSuccess({
  email,
  onNavigate,
  onStartOver,
}: RegistrationSuccessProps) {
  const [completedSteps, setCompletedSteps] = React.useState(0);
  const [resendNotice, setResendNotice] = React.useState(false);

  React.useEffect(() => {
    const timers: number[] = [];
    PROVISIONING_STEPS.forEach((_, idx) => {
      const id = window.setTimeout(() => {
        setCompletedSteps(idx + 1);
      }, 220 * (idx + 1));
      timers.push(id);
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  const masked = maskEmail(email);

  const handleResendPreview = () => {
    setResendNotice(true);
    toast.info('Verification request simulated — open Verify Email below to test all resend and result states.');
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-6">
      <Card className="p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
            <MailCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-warning">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Verification pending</span>
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Registration submission received
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
              Your preview submission for{' '}
              <span className="font-mono font-semibold text-foreground">{masked}</span> passed
              validation. This is a frontend-only demonstration — no real backend User was created
              and no verification email was sent.
            </p>
          </div>
        </div>

        {/* Intended Provisioning Sequence Simulation */}
        <div className="rounded-xl border border-border bg-secondary/40 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-foreground">
              Intended atomic provisioning (Laravel 13 preview)
            </h2>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {completedSteps}/{PROVISIONING_STEPS.length}
            </span>
          </div>
          <ProvisioningSequence completedCount={completedSteps} compact />
          <p className="border-t border-border pt-3 text-xs text-muted-foreground">
            Only Personal baseline capabilities are initialized. No separate wallet or Creative,
            Brand, Agency, or Record Label capability is activated during registration.
          </p>
        </div>

        {/* Next Step Instructions */}
        <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">
          <h2 className="font-semibold text-foreground">Next step: Email verification</h2>
          <p>
            In the full platform, Laravel Fortify sends a verification link to your inbox before
            profile onboarding begins. Continue below to preview email verification and profile
            onboarding.
          </p>
        </div>

        {resendNotice && (
          <p
            role="status"
            className="rounded-xl border border-border bg-accent/40 px-4 py-3 text-xs font-medium text-foreground"
          >
            Preview notice: Verification email resend simulated. No real email was dispatched.
          </p>
        )}

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center pt-1">
          <Button onClick={() => onNavigate('verify_email')}>
            <span>Continue to Verify Email</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button variant="outline" onClick={handleResendPreview}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Resend verification</span>
          </Button>
          <Button variant="outline" onClick={() => onNavigate('explore')}>
            <span>Explore Public Profiles</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted-foreground">
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Need help? Contact support</span>
          </button>
          <button
            type="button"
            onClick={onStartOver}
            className="font-medium text-muted-foreground hover:text-foreground hover:underline cursor-pointer"
          >
            Return to registration form
          </button>
        </div>
      </Card>
    </div>
  );
}
