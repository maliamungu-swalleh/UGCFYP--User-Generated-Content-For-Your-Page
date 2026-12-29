import * as React from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Clock,
  KeyRound,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import type { PublicRouteKey } from '@/src/types/discovery';
import { maskEmail } from '@/src/features/auth/lib/registration';
import {
  STAGE3_DEMO_TRIGGERS,
  mockVerifyTwoFactor,
} from '@/src/features/auth/lib/stage3Auth';
import { AuthAlert, AuthCardLayout } from '@/src/features/auth/components/AuthCardLayout';
import { Button } from '@/src/components/ui/button';
import { Input, Label } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface TwoFactorPageProps {
  email: string;
  validRecoveryCodes: string[];
  onVerified: () => void;
  onNavigate: (route: PublicRouteKey) => void;
}

const CODE_LENGTH = 6;

export function TwoFactorPage({
  email,
  validRecoveryCodes,
  onVerified,
  onNavigate,
}: TwoFactorPageProps) {
  const [useRecovery, setUseRecovery] = React.useState(false);
  const [digits, setDigits] = React.useState<string[]>(() => Array(CODE_LENGTH).fill(''));
  const [recoveryCode, setRecoveryCode] = React.useState('');
  const [errorState, setErrorState] = React.useState<{ kind: 'invalid' | 'expired'; message: string } | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const inputRefs = React.useRef<(HTMLInputElement | null)[]>([]);

  const codeValue = digits.join('');
  const masked = maskEmail(email || 'member@ugcfyp.example');

  const focusBox = (index: number) => {
    const target = inputRefs.current[Math.max(0, Math.min(CODE_LENGTH - 1, index))];
    target?.focus();
    target?.select();
  };

  const handleDigitChange = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    if (errorState) setErrorState(null);

    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    // Handle multi-digit typing / mobile autofill seamlessly
    if (cleaned.length > 1) {
      const nextDigits = Array(CODE_LENGTH).fill('');
      const merged = cleaned.slice(0, CODE_LENGTH).split('');
      merged.forEach((ch, idx) => {
        nextDigits[idx] = ch;
      });
      setDigits(nextDigits);
      focusBox(Math.min(merged.length, CODE_LENGTH - 1));
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      return next;
    });
    if (index < CODE_LENGTH - 1) {
      focusBox(index + 1);
    }
  };

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      event.preventDefault();
      setDigits((prev) => {
        const next = [...prev];
        next[index - 1] = '';
        return next;
      });
      focusBox(index - 1);
    } else if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      focusBox(index - 1);
    } else if (event.key === 'ArrowRight' && index < CODE_LENGTH - 1) {
      event.preventDefault();
      focusBox(index + 1);
    }
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, CODE_LENGTH);
    if (!pasted) return;
    const nextDigits = Array(CODE_LENGTH).fill('');
    pasted.split('').forEach((ch, idx) => {
      nextDigits[idx] = ch;
    });
    setDigits(nextDigits);
    if (errorState) setErrorState(null);
    focusBox(Math.min(pasted.length, CODE_LENGTH - 1));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    const payload = useRecovery ? recoveryCode.trim() : codeValue;
    if (!payload || (!useRecovery && payload.length < CODE_LENGTH)) {
      setErrorState({
        kind: 'invalid',
        message: useRecovery
          ? 'Enter an emergency recovery code.'
          : 'Enter all 6 digits of your authentication code.',
      });
      return;
    }

    setErrorState(null);
    setSubmitting(true);
    const outcome = await mockVerifyTwoFactor({
      mode: useRecovery ? 'recovery' : 'totp',
      code: payload,
      validRecoveryCodes,
    });
    setSubmitting(false);

    if (outcome.status === 'expired_code') {
      setErrorState({ kind: 'expired', message: outcome.message });
      return;
    }

    if (outcome.status === 'invalid_code' || outcome.status === 'invalid_recovery') {
      setErrorState({ kind: 'invalid', message: outcome.message });
      return;
    }

    onVerified();
    toast.success('Two-factor authentication verified.');
    onNavigate('account');
  };

  return (
    <AuthCardLayout
      eyebrow="Two-Factor Challenge"
      title="Confirm it's you"
      icon={
        useRecovery ? (
          <KeyRound className="h-5 w-5" aria-hidden="true" />
        ) : (
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        )
      }
      description={
        useRecovery ? (
          <>
            Enter one of your emergency recovery codes for{' '}
            <span className="font-mono font-semibold text-foreground">{masked}</span>.
          </>
        ) : (
          <>
            Enter the 6-digit authentication code from your authenticator app for{' '}
            <span className="font-mono font-semibold text-foreground">{masked}</span>.
          </>
        )
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setUseRecovery((prev) => !prev);
              setErrorState(null);
              setRecoveryCode('');
              setDigits(Array(CODE_LENGTH).fill(''));
            }}
            className="min-h-[36px] font-semibold text-primary hover:underline cursor-pointer"
          >
            {useRecovery ? 'Use 6-digit authentication code' : 'Use a recovery code instead'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="inline-flex min-h-[36px] items-center gap-1 font-medium text-muted-foreground hover:text-foreground hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Return to sign in</span>
          </button>
        </div>
      }
      note="Challenge interface preview only. Full MFA enrollment and management are kept separate from this screen, with no third-party MFA service connected."
    >
      {errorState?.kind === 'invalid' && (
        <AuthAlert
          tone="error"
          icon={<AlertCircle className="h-4 w-4 text-destructive" aria-hidden="true" />}
          title="Verification failed"
        >
          {errorState.message}
        </AuthAlert>
      )}

      {errorState?.kind === 'expired' && (
        <AuthAlert
          tone="warning"
          icon={<Clock className="h-4 w-4 text-warning" aria-hidden="true" />}
          title="Code expired"
        >
          {errorState.message}
        </AuthAlert>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-5">
        {useRecovery ? (
          <div className="space-y-1.5">
            <Label htmlFor="two-factor-recovery">Emergency recovery code</Label>
            <Input
              id="two-factor-recovery"
              value={recoveryCode}
              disabled={submitting}
              autoComplete="one-time-code"
              aria-invalid={Boolean(errorState)}
              onChange={(e) => {
                setRecoveryCode(e.target.value);
                if (errorState) setErrorState(null);
              }}
              placeholder={STAGE3_DEMO_TRIGGERS.validRecoveryCode}
              className="font-mono tracking-wider uppercase"
            />
          </div>
        ) : (
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-medium text-foreground">
              Six-digit authentication code
            </legend>
            <div className="grid grid-cols-6 gap-2 sm:gap-3">
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    inputRefs.current[index] = el;
                  }}
                  id={`otp-digit-${index}`}
                  type="text"
                  inputMode="numeric"
                  autoComplete={index === 0 ? 'one-time-code' : 'off'}
                  maxLength={6}
                  disabled={submitting}
                  aria-label={`Digit ${index + 1} of ${CODE_LENGTH}`}
                  aria-invalid={Boolean(errorState)}
                  value={digit}
                  onChange={(e) => handleDigitChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={handlePaste}
                  className={cn(
                    'h-12 sm:h-14 w-full rounded-xl border bg-background text-center font-mono text-lg sm:text-xl font-bold text-foreground transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:border-primary',
                    'disabled:opacity-50',
                    errorState ? 'border-destructive' : 'border-input',
                  )}
                />
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              You can paste a full 6-digit code into any box.
            </p>
          </fieldset>
        )}

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={submitting || (useRecovery ? !recoveryCode.trim() : codeValue.length < CODE_LENGTH)}
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Verifying code...</span>
            </>
          ) : (
            <>
              <span>Verify &amp; Continue</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      <details className="rounded-xl border border-border bg-secondary/25 px-4 py-3 text-xs text-muted-foreground">
        <summary className="cursor-pointer font-semibold text-foreground select-none">
          Preview challenge codes (QA)
        </summary>
        <ul className="mt-2 space-y-1 font-mono">
          <li>{STAGE3_DEMO_TRIGGERS.validTotpCode} → valid code</li>
          <li>{STAGE3_DEMO_TRIGGERS.expiredTotpCode} → expired code state</li>
          <li>999999 → invalid code state</li>
          <li>{STAGE3_DEMO_TRIGGERS.validRecoveryCode} → valid recovery code</li>
        </ul>
      </details>
    </AuthCardLayout>
  );
}
