import * as React from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
} from 'lucide-react';
import { toast } from 'sonner';
import type { PublicRouteKey } from '@/src/types/discovery';
import {
  STAGE3_DEMO_TRIGGERS,
  isValidEmail,
  mockForgotPassword,
  type ResetLinkState,
} from '@/src/features/auth/lib/stage3Auth';
import { AuthAlert, AuthCardLayout } from '@/src/features/auth/components/AuthCardLayout';
import { Button } from '@/src/components/ui/button';
import { Input, Label } from '@/src/components/ui/input';

interface ForgotPasswordPageProps {
  onNavigate: (route: PublicRouteKey) => void;
  onRequestReset: (email: string) => void;
  onOpenResetLink: (linkState: ResetLinkState) => void;
}

export function ForgotPasswordPage({
  onNavigate,
  onRequestReset,
  onOpenResetLink,
}: ForgotPasswordPageProps) {
  const [email, setEmail] = React.useState('');
  const [fieldError, setFieldError] = React.useState<string | null>(null);
  const [requestError, setRequestError] = React.useState<string | null>(null);
  const [confirmation, setConfirmation] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    const trimmed = email.trim();
    if (!trimmed) {
      setFieldError('Email address is required.');
      return;
    }
    if (!isValidEmail(trimmed)) {
      setFieldError('Enter a valid email address.');
      return;
    }

    setFieldError(null);
    setRequestError(null);
    setSubmitting(true);
    const outcome = await mockForgotPassword(trimmed);
    setSubmitting(false);

    if (outcome.status === 'error') {
      setRequestError(outcome.message);
      toast.error('Unable to submit password reset request.');
      return;
    }

    onRequestReset(trimmed);
    setConfirmation(outcome.message);
    toast.success('Reset request recorded in preview mode.');
  };

  return (
    <AuthCardLayout
      eyebrow="Password Recovery"
      title={confirmation ? 'Reset request received' : 'Forgot your password?'}
      icon={
        confirmation ? (
          <CheckCircle2 className="h-5 w-5 text-positive" aria-hidden="true" />
        ) : (
          <Mail className="h-5 w-5" aria-hidden="true" />
        )
      }
      description={
        confirmation
          ? 'Follow the neutral guidance below to continue testing password recovery.'
          : 'Enter your email address. If an account matches, Laravel Fortify would send a password reset link.'
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="inline-flex min-h-[36px] items-center gap-1.5 font-medium text-primary hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Return to sign in</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('help')}
            className="min-h-[36px] font-medium hover:text-foreground hover:underline cursor-pointer"
          >
            Help Center
          </button>
        </div>
      }
      note="Privacy notice: confirmation messages never reveal whether an email address is registered, and no real email is delivered in this frontend preview."
    >
      {confirmation ? (
        <div className="space-y-4">
          <AuthAlert
            tone="success"
            icon={<CheckCircle2 className="h-4 w-4 text-positive" aria-hidden="true" />}
            title="Check your email (neutral confirmation)"
          >
            {confirmation}
          </AuthAlert>

          <div className="flex flex-col gap-2.5">
            <Button size="lg" className="w-full" onClick={() => onOpenResetLink('valid')}>
              <span>Open preview reset link</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setConfirmation(null);
                setRequestError(null);
              }}
            >
              Use a different email address
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
          {requestError && (
            <AuthAlert
              tone="error"
              icon={<AlertCircle className="h-4 w-4 text-destructive" aria-hidden="true" />}
              title="Request failed"
            >
              {requestError}
            </AuthAlert>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="forgot-email">Email address</Label>
            <Input
              id="forgot-email"
              type="email"
              autoComplete="email"
              value={email}
              disabled={submitting}
              aria-invalid={Boolean(fieldError)}
              aria-describedby={fieldError ? 'forgot-email-error' : undefined}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldError) setFieldError(null);
                if (requestError) setRequestError(null);
              }}
              placeholder="name@example.com"
            />
            {fieldError && (
              <p id="forgot-email-error" className="text-xs font-medium text-destructive" role="alert">
                {fieldError}
              </p>
            )}
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Submitting request...</span>
              </>
            ) : (
              <span>Send reset link</span>
            )}
          </Button>
        </form>
      )}

      <details className="rounded-xl border border-border bg-secondary/25 px-4 py-3 text-xs text-muted-foreground">
        <summary className="cursor-pointer font-semibold text-foreground select-none">
          Preview recovery states (QA)
        </summary>
        <div className="mt-2.5 space-y-2.5">
          <p className="font-mono">{STAGE3_DEMO_TRIGGERS.errorEmail} → request error state</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenResetLink('valid')}>
              Valid reset link
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenResetLink('expired')}>
              Expired reset link
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenResetLink('invalid')}>
              Invalid reset link
            </Button>
          </div>
        </div>
      </details>
    </AuthCardLayout>
  );
}
