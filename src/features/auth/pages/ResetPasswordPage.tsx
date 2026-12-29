import * as React from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { toast } from 'sonner';
import type { PublicRouteKey } from '@/src/types/discovery';
import { evaluatePasswordStrength, maskEmail } from '@/src/features/auth/lib/registration';
import { mockResetPassword, type ResetLinkState } from '@/src/features/auth/lib/stage3Auth';
import { PasswordStrengthMeter } from '@/src/features/auth/components/PasswordStrengthMeter';
import { AuthAlert, AuthCardLayout } from '@/src/features/auth/components/AuthCardLayout';
import { Button } from '@/src/components/ui/button';
import { Input, Label } from '@/src/components/ui/input';

interface ResetPasswordPageProps {
  resetEmail: string;
  initialLinkState: ResetLinkState;
  onLinkStateChange: (state: ResetLinkState) => void;
  onNavigate: (route: PublicRouteKey) => void;
}

export function ResetPasswordPage({
  resetEmail,
  initialLinkState,
  onLinkStateChange,
  onNavigate,
}: ResetPasswordPageProps) {
  const [password, setPassword] = React.useState('');
  const [confirm, setConfirm] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [errors, setErrors] = React.useState<{ password?: string; confirm?: string }>({});
  const [bannerError, setBannerError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [doneMessage, setDoneMessage] = React.useState<string | null>(null);

  const linkState = initialLinkState;
  const masked = maskEmail(resetEmail || 'member@ugcfyp.example');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    setBannerError(null);
    const nextErrors: { password?: string; confirm?: string } = {};
    const strength = evaluatePasswordStrength(password);

    if (!password) {
      nextErrors.password = 'New password is required.';
    } else if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters long.';
    } else if (strength.score < 3) {
      nextErrors.password = 'Choose a stronger password with mixed case, numbers, or symbols.';
    }

    if (!confirm) {
      nextErrors.confirm = 'Please confirm your new password.';
    } else if (confirm !== password) {
      nextErrors.confirm = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    const outcome = await mockResetPassword(linkState);
    setSubmitting(false);

    if (outcome.status === 'expired_link' || outcome.status === 'invalid_link' || outcome.status === 'error') {
      setBannerError(outcome.message);
      return;
    }

    // Clear password fields immediately from component memory after mock completion.
    setPassword('');
    setConfirm('');
    setDoneMessage(outcome.message);
    toast.success('Password reset completed in preview mode.');
  };

  if (linkState === 'expired' || linkState === 'invalid') {
    const isExpired = linkState === 'expired';
    return (
      <AuthCardLayout
        eyebrow={isExpired ? 'Link Expired' : 'Invalid Link'}
        title={isExpired ? 'Reset link has expired' : 'Reset link is invalid'}
        icon={
          isExpired ? (
            <Clock className="h-5 w-5 text-warning" aria-hidden="true" />
          ) : (
            <ShieldAlert className="h-5 w-5 text-destructive" aria-hidden="true" />
          )
        }
        description={
          isExpired
            ? 'For account security, password reset links expire after a short period. Request a fresh link to continue.'
            : 'This password reset link is malformed, invalid, or has already been used.'
        }
        footer={
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Return to sign in</span>
          </button>
        }
        note="Frontend preview for Laravel Fortify password reset link validation. No reset tokens or passwords are stored in localStorage."
      >
        <AuthAlert
          tone={isExpired ? 'warning' : 'error'}
          icon={
            isExpired ? (
              <Clock className="h-4 w-4 text-warning" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 text-destructive" aria-hidden="true" />
            )
          }
          title={isExpired ? 'Expired token' : 'Invalid token'}
        >
          Request a new password recovery email to receive a fresh link.
        </AuthAlert>

        <Button size="lg" className="w-full" onClick={() => onNavigate('forgot_password')}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Request a new reset link</span>
        </Button>

        <details className="rounded-xl border border-border bg-secondary/25 px-4 py-3 text-xs">
          <summary className="cursor-pointer font-semibold text-foreground select-none">
            Preview reset-link states (QA)
          </summary>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {(['valid', 'expired', 'invalid'] as const).map((state) => (
              <Button
                key={state}
                type="button"
                variant={linkState === state ? 'default' : 'outline'}
                size="sm"
                onClick={() => onLinkStateChange(state)}
              >
                {state[0].toUpperCase() + state.slice(1)}
              </Button>
            ))}
          </div>
        </details>
      </AuthCardLayout>
    );
  }

  return (
    <AuthCardLayout
      eyebrow={doneMessage ? 'Password Updated' : 'Reset Password'}
      title={doneMessage ? 'Your password is updated' : 'Set a new password'}
      icon={
        doneMessage ? (
          <CheckCircle2 className="h-5 w-5 text-positive" aria-hidden="true" />
        ) : (
          <KeyRound className="h-5 w-5" aria-hidden="true" />
        )
      }
      description={
        doneMessage ? (
          'Continue to Sign In using your updated credentials.'
        ) : (
          <>
            Choose a strong new password for{' '}
            <span className="font-mono font-semibold text-foreground">{masked}</span>.
          </>
        )
      }
      footer={
        <button
          type="button"
          onClick={() => onNavigate('login')}
          className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:underline cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Return to sign in</span>
        </button>
      }
      note="Security notice: passwords are never stored in browser storage. This flow is prepared for Laravel Fortify password-reset endpoints."
    >
      {doneMessage ? (
        <div className="space-y-4">
          <AuthAlert
            tone="success"
            icon={<CheckCircle2 className="h-4 w-4 text-positive" aria-hidden="true" />}
            title="Reset confirmed"
          >
            {doneMessage}
          </AuthAlert>
          <Button size="lg" className="w-full" onClick={() => onNavigate('login')}>
            <span>Continue to sign in</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
          {bannerError && (
            <AuthAlert
              tone="error"
              icon={<AlertCircle className="h-4 w-4 text-destructive" aria-hidden="true" />}
              title="Could not reset password"
            >
              {bannerError}
            </AuthAlert>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="reset-password">New password</Label>
            <div className="relative">
              <Input
                id="reset-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                disabled={submitting}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'reset-password-error' : undefined}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                }}
                placeholder="Create a strong new password"
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                disabled={submitting}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p id="reset-password-error" className="text-xs font-medium text-destructive" role="alert">
                {errors.password}
              </p>
            )}
            <PasswordStrengthMeter password={password} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reset-confirm">Confirm new password</Label>
            <div className="relative">
              <Input
                id="reset-confirm"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirm}
                disabled={submitting}
                aria-invalid={Boolean(errors.confirm)}
                aria-describedby={errors.confirm ? 'reset-confirm-error' : undefined}
                onChange={(e) => {
                  setConfirm(e.target.value);
                  if (errors.confirm) setErrors((prev) => ({ ...prev, confirm: undefined }));
                }}
                placeholder="Repeat your new password"
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                aria-pressed={showConfirm}
                disabled={submitting}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.confirm && (
              <p id="reset-confirm-error" className="text-xs font-medium text-destructive" role="alert">
                {errors.confirm}
              </p>
            )}
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Updating password...</span>
              </>
            ) : (
              <span>Update Password</span>
            )}
          </Button>
        </form>
      )}

      {!doneMessage && (
        <details className="rounded-xl border border-border bg-secondary/25 px-4 py-3 text-xs">
          <summary className="cursor-pointer font-semibold text-foreground select-none">
            Preview reset-link states (QA)
          </summary>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {(['valid', 'expired', 'invalid'] as const).map((state) => (
              <Button
                key={state}
                type="button"
                variant={linkState === state ? 'default' : 'outline'}
                size="sm"
                onClick={() => onLinkStateChange(state)}
              >
                {state[0].toUpperCase() + state.slice(1)}
              </Button>
            ))}
          </div>
        </details>
      )}
    </AuthCardLayout>
  );
}
