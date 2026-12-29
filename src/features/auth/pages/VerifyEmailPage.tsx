import * as React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  HelpCircle,
  Loader2,
  MailCheck,
  Pencil,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';
import type { PublicRouteKey } from '@/src/types/discovery';
import { maskEmail } from '@/src/features/auth/lib/registration';
import {
  RESEND_COOLDOWN_SECONDS,
  isValidEmail,
  mockRequestVerificationEmail,
  type ResendVerificationState,
  type VerificationResultKind,
} from '@/src/features/auth/lib/stage3Auth';
import { AuthAlert, AuthCardLayout } from '@/src/features/auth/components/AuthCardLayout';
import { Button } from '@/src/components/ui/button';
import { Input, Label } from '@/src/components/ui/input';

interface VerifyEmailPageProps {
  pendingEmail: string;
  alreadyVerified: boolean;
  onChangeEmail: (newEmail: string) => void;
  onOpenVerificationResult: (result: VerificationResultKind) => void;
  onNavigate: (route: PublicRouteKey) => void;
}

export function VerifyEmailPage({
  pendingEmail,
  alreadyVerified,
  onChangeEmail,
  onOpenVerificationResult,
  onNavigate,
}: VerifyEmailPageProps) {
  const [resendState, setResendState] = React.useState<ResendVerificationState>('ready');
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
  const [cooldown, setCooldown] = React.useState(0);

  const [editingEmail, setEditingEmail] = React.useState(false);
  const [draftEmail, setDraftEmail] = React.useState(pendingEmail);
  const [emailError, setEmailError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setDraftEmail(pendingEmail);
  }, [pendingEmail]);

  React.useEffect(() => {
    if (cooldown <= 0) {
      if (resendState === 'cooldown') {
        setResendState('ready');
      }
      return;
    }
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown, resendState]);

  const effectiveEmail = pendingEmail || 'member@ugcfyp.example';
  const masked = maskEmail(effectiveEmail);

  const handleResend = async (simulatedOutcome?: 'requested' | 'failed' | 'rate_limited') => {
    if (resendState === 'sending') return;
    if (!simulatedOutcome && cooldown > 0) return;

    setResendState('sending');
    setStatusMessage(null);

    const response = await mockRequestVerificationEmail(effectiveEmail, simulatedOutcome);

    if (response.status === 'rate_limited') {
      setResendState('rate_limited');
      setCooldown(response.retryAfterSeconds ?? 60);
      setStatusMessage(response.message);
      toast.error('Too many verification requests.');
      return;
    }

    if (response.status === 'failed') {
      setResendState('failed');
      setStatusMessage(response.message);
      toast.error('Verification request failed (preview).');
      return;
    }

    setResendState('requested');
    setCooldown(RESEND_COOLDOWN_SECONDS);
    setStatusMessage(response.message);
    toast.success('Verification request recorded in preview mode.');
  };

  const handleSaveEmail = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = draftEmail.trim();
    if (!trimmed || !isValidEmail(trimmed)) {
      setEmailError('Enter a valid email address.');
      return;
    }
    setEmailError(null);
    onChangeEmail(trimmed);
    setEditingEmail(false);
    setResendState('ready');
    setCooldown(0);
    setStatusMessage(
      `Pending email updated to ${maskEmail(trimmed)} in local preview state. No email was delivered.`,
    );
    toast.info('Pending email updated.');
  };

  const isResendDisabled =
    resendState === 'sending' ||
    (cooldown > 0 && resendState !== 'failed');

  const resendButtonLabel =
    resendState === 'sending'
      ? 'Requesting verification...'
      : resendState === 'rate_limited' && cooldown > 0
        ? `Rate limited (${cooldown}s)`
        : cooldown > 0
          ? `Resend available in ${cooldown}s`
          : resendState === 'failed'
            ? 'Retry verification request'
            : 'Resend verification email';

  return (
    <AuthCardLayout
      eyebrow="Email Verification"
      title="Verify your email address"
      icon={
        alreadyVerified ? (
          <CheckCircle2 className="h-5 w-5 text-positive" aria-hidden="true" />
        ) : (
          <MailCheck className="h-5 w-5" aria-hidden="true" />
        )
      }
      description={
        alreadyVerified ? (
          <>
            <span className="font-mono font-semibold text-foreground">{masked}</span> is already
            marked verified in this preview. You can continue to sign in.
          </>
        ) : (
          <>
            Before signing in, confirm ownership of{' '}
            <span className="font-mono font-semibold text-foreground">{masked}</span>. In
            production, Laravel Fortify sends a signed verification link to your inbox.
          </>
        )
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
          <button
            type="button"
            onClick={() => onNavigate('help')}
            className="inline-flex min-h-[36px] items-center gap-1.5 font-medium text-primary hover:underline cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Need help verifying?</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="inline-flex min-h-[36px] items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Return to sign in</span>
          </button>
        </div>
      }
      note="Frontend preview mode: no email is actually sent or delivered. Verification links are simulated locally for Laravel Fortify integration."
    >
      {/* Clear verification instructions */}
      <div className="rounded-xl border border-border bg-secondary/40 p-4 space-y-2 text-xs sm:text-sm text-muted-foreground">
        <p className="font-semibold text-foreground">What happens next</p>
        <ol className="list-decimal space-y-1.5 pl-4 leading-relaxed">
          <li>Open the verification email sent by UGCFYP (production flow).</li>
          <li>Select the signed verification link to confirm your address.</li>
          <li>Check your spam or junk folder if the message does not arrive shortly.</li>
        </ol>
      </div>

      {/* Resend state feedback banners */}
      {resendState === 'requested' && statusMessage && (
        <AuthAlert
          tone="success"
          icon={<CheckCircle2 className="h-4 w-4 text-positive" aria-hidden="true" />}
          title="Verification link requested"
        >
          {statusMessage}
          {cooldown > 0 && (
            <span className="mt-1 block text-xs text-muted-foreground">
              Cooldown active: you can request another link in {cooldown}s.
            </span>
          )}
        </AuthAlert>
      )}

      {resendState === 'failed' && statusMessage && (
        <AuthAlert
          tone="error"
          icon={<AlertCircle className="h-4 w-4 text-destructive" aria-hidden="true" />}
          title="Request failed"
        >
          {statusMessage}
        </AuthAlert>
      )}

      {resendState === 'rate_limited' && statusMessage && (
        <AuthAlert
          tone="warning"
          icon={<AlertTriangle className="h-4 w-4 text-warning" aria-hidden="true" />}
          title="Too many requests"
        >
          {statusMessage}
          {cooldown > 0 && (
            <span className="mt-1 block text-xs text-muted-foreground">
              Please wait {cooldown}s before trying again.
            </span>
          )}
        </AuthAlert>
      )}

      {resendState === 'cooldown' && cooldown > 0 && (
        <AuthAlert
          tone="info"
          icon={<Clock className="h-4 w-4 text-primary" aria-hidden="true" />}
          title="Cooldown active"
        >
          Please wait <span className="font-mono font-semibold">{cooldown}s</span> before requesting
          another verification link.
        </AuthAlert>
      )}

      {/* Primary actions */}
      {alreadyVerified ? (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <Button className="w-full" onClick={() => onNavigate('login')}>
            <span>Continue to sign in</span>
          </Button>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => onOpenVerificationResult('already_verified')}
          >
            <span>View verification status</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-2.5">
          <Button
            type="button"
            className="w-full"
            size="lg"
            disabled={isResendDisabled}
            onClick={() => void handleResend()}
          >
            {resendState === 'sending' ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{resendButtonLabel}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => setEditingEmail((prev) => !prev)}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            <span>{editingEmail ? 'Cancel email change' : 'Change email address'}</span>
          </Button>
        </div>
      )}

      {/* Change email inline form */}
      {editingEmail && (
        <form
          onSubmit={handleSaveEmail}
          noValidate
          className="rounded-xl border border-border bg-secondary/30 p-4 space-y-3"
        >
          <div className="space-y-1.5">
            <Label htmlFor="verify-change-email">New email address</Label>
            <Input
              id="verify-change-email"
              type="email"
              autoComplete="email"
              value={draftEmail}
              aria-invalid={Boolean(emailError)}
              onChange={(e) => {
                setDraftEmail(e.target.value);
                if (emailError) setEmailError(null);
              }}
              placeholder="name@example.com"
            />
            {emailError && (
              <p className="text-xs font-medium text-destructive" role="alert">
                {emailError}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" size="sm">
              Update pending email
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setEditingEmail(false);
                setEmailError(null);
                setDraftEmail(pendingEmail);
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {/* Mock preview controls to inspect all Stage 03 verification states & results */}
      <details className="rounded-xl border border-border bg-secondary/25 px-4 py-3 text-xs">
        <summary className="cursor-pointer font-semibold text-foreground select-none">
          Preview verification states &amp; results (QA)
        </summary>
        <div className="mt-3 space-y-3">
          <div className="space-y-1.5">
            <p className="text-muted-foreground font-medium">Simulate resend state:</p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={resendState === 'sending'}
                onClick={() => void handleResend('requested')}
              >
                Requested
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={resendState === 'sending'}
                onClick={() => void handleResend('failed')}
              >
                Failed
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setResendState('cooldown');
                  setCooldown(RESEND_COOLDOWN_SECONDS);
                  setStatusMessage(null);
                }}
              >
                Cooldown
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={resendState === 'sending'}
                onClick={() => void handleResend('rate_limited')}
              >
                Rate limited
              </Button>
            </div>
          </div>

          <div className="space-y-1.5 border-t border-border pt-3">
            <p className="text-muted-foreground font-medium">Open verification result page:</p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenVerificationResult('verified')}
              >
                Verified
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenVerificationResult('expired')}
              >
                Expired link
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenVerificationResult('invalid')}
              >
                Invalid link
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenVerificationResult('already_verified')}
              >
                Already verified
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenVerificationResult('unavailable')}
              >
                Unavailable
              </Button>
            </div>
          </div>
        </div>
      </details>
    </AuthCardLayout>
  );
}
