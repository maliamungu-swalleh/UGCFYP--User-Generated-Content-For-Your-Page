import * as React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  MailWarning,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';
import type { PublicRouteKey } from '@/src/types/discovery';
import {
  STAGE3_DEMO_TRIGGERS,
  isValidEmail,
  mockSignIn,
} from '@/src/features/auth/lib/stage3Auth';
import { AuthAlert, AuthCardLayout } from '@/src/features/auth/components/AuthCardLayout';
import { GoogleAuthButton } from '@/src/features/auth/components/GoogleAuthButton';
import {
  GoogleAccountPickerModal,
  type GoogleAccountSelection,
} from '@/src/features/auth/components/GoogleAccountPickerModal';
import { Button } from '@/src/components/ui/button';
import { Input, Label } from '@/src/components/ui/input';

interface LoginPageProps {
  onNavigate: (route: PublicRouteKey) => void;
  onCheckAccountFlags: (email: string) => { requiresTwoFactor: boolean; isUnverified: boolean };
  onCompleteSignIn: (opts: { email: string; remember: boolean }) => 'onboarding' | 'account';
  onRequireTwoFactor: (email: string) => void;
  onRequireVerification: (email: string) => void;
  onGoogleLogin: (account: GoogleAccountSelection) => void;
}

type BannerState =
  | { kind: 'invalid_credentials'; message: string }
  | { kind: 'unverified_email'; message: string; email: string }
  | { kind: 'rate_limited'; message: string }
  | { kind: 'unexpected_error'; message: string }
  | null;

export function LoginPage({
  onNavigate,
  onCheckAccountFlags,
  onCompleteSignIn,
  onRequireTwoFactor,
  onRequireVerification,
  onGoogleLogin,
}: LoginPageProps) {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [remember, setRemember] = React.useState(true);
  const [showPassword, setShowPassword] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [googleOpen, setGoogleOpen] = React.useState(false);
  const [errors, setErrors] = React.useState<{ email?: string; password?: string }>({});
  const [banner, setBanner] = React.useState<BannerState>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    setBanner(null);
    const nextErrors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!isValidEmail(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const flags = onCheckAccountFlags(trimmedEmail);
    setSubmitting(true);
    const outcome = await mockSignIn({
      email: trimmedEmail,
      password,
      remember,
      accountRequiresTwoFactor: flags.requiresTwoFactor,
      accountIsUnverified: flags.isUnverified,
    });
    setSubmitting(false);

    switch (outcome.status) {
      case 'invalid_credentials':
        setBanner({ kind: 'invalid_credentials', message: outcome.message });
        return;
      case 'unverified_email':
        setBanner({ kind: 'unverified_email', message: outcome.message, email: outcome.email });
        onRequireVerification(outcome.email);
        return;
      case 'rate_limited':
        setBanner({ kind: 'rate_limited', message: outcome.message });
        toast.error('Temporary sign-in restriction active.');
        return;
      case 'unexpected_error':
        setBanner({ kind: 'unexpected_error', message: outcome.message });
        return;
      case 'two_factor_required':
        onRequireTwoFactor(outcome.email);
        toast.info('Two-factor verification required.');
        onNavigate('two_factor');
        return;
      case 'authenticated': {
        const nextRoute = onCompleteSignIn({
          email: outcome.email,
          remember: outcome.remember,
        });
        toast.success(
          nextRoute === 'onboarding'
            ? 'Signed in. Continue to your profile setup.'
            : 'Signed in to your UGCFYP preview account.',
        );
        onNavigate(nextRoute);
      }
    }
  };

  return (
    <AuthCardLayout
      eyebrow="Sign In"
      title="Sign in to UGCFYP"
      description="Enter your private account credentials. Public profile details are managed separately in Account Settings."
      icon={<Lock className="h-5 w-5" aria-hidden="true" />}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>
            New to UGCFYP?{' '}
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="font-semibold text-primary hover:underline cursor-pointer"
            >
              Create Account
            </button>
          </span>
          <button
            type="button"
            onClick={() => onNavigate('help')}
            className="font-medium hover:text-foreground hover:underline cursor-pointer"
          >
            Help Center
          </button>
        </div>
      }
      note="Frontend preview for Laravel Fortify authentication. Passwords are never saved to localStorage and error messages never reveal whether an email is registered."
    >
      {banner?.kind === 'invalid_credentials' && (
        <AuthAlert
          tone="error"
          icon={<AlertCircle className="h-4 w-4 text-destructive" aria-hidden="true" />}
          title="Sign-in failed"
        >
          {banner.message}
        </AuthAlert>
      )}

      {banner?.kind === 'unverified_email' && (
        <AuthAlert
          tone="warning"
          icon={<MailWarning className="h-4 w-4 text-warning" aria-hidden="true" />}
          title="Email verification required"
        >
          <p>{banner.message}</p>
          <button
            type="button"
            onClick={() => onNavigate('verify_email')}
            className="mt-1.5 inline-flex items-center gap-1 font-semibold text-primary hover:underline cursor-pointer"
          >
            <span>Go to email verification</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </AuthAlert>
      )}

      {banner?.kind === 'rate_limited' && (
        <AuthAlert
          tone="warning"
          icon={<AlertTriangle className="h-4 w-4 text-warning" aria-hidden="true" />}
          title="Temporarily restricted"
        >
          {banner.message}
        </AuthAlert>
      )}

      {banner?.kind === 'unexpected_error' && (
        <AuthAlert
          tone="error"
          icon={<RefreshCw className="h-4 w-4 text-destructive" aria-hidden="true" />}
          title="Something went wrong"
        >
          {banner.message}
        </AuthAlert>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="login-email">Email address</Label>
          <Input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            disabled={submitting}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              if (banner) setBanner(null);
            }}
            placeholder="name@example.com"
          />
          {errors.email && (
            <p id="login-email-error" className="text-xs font-medium text-destructive" role="alert">
              {errors.email}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="login-password">Password</Label>
            <button
              type="button"
              onClick={() => onNavigate('forgot_password')}
              className="text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <Input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              disabled={submitting}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'login-password-error' : undefined}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                if (banner) setBanner(null);
              }}
              placeholder="Enter your password"
              className="pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              disabled={submitting}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p id="login-password-error" className="text-xs font-medium text-destructive" role="alert">
              {errors.password}
            </p>
          )}
        </div>

        <label className="flex min-h-[44px] items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={remember}
            disabled={submitting}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 shrink-0 rounded border-input accent-primary cursor-pointer"
          />
          <span className="text-sm text-foreground/90">Remember me on this device</span>
        </label>

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      <div className="relative py-0.5">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-card px-3 text-muted-foreground">Local preview shortcut</span>
        </div>
      </div>

      <GoogleAuthButton
        label="Continue with Google (preview)"
        disabled={submitting}
        onClick={() => setGoogleOpen(true)}
      />

      <details className="rounded-xl border border-border bg-secondary/25 px-4 py-3 text-xs text-muted-foreground">
        <summary className="cursor-pointer font-semibold text-foreground select-none">
          Demo email triggers (QA)
        </summary>
        <ul className="mt-2 space-y-1 font-mono">
          <li>{STAGE3_DEMO_TRIGGERS.invalidLoginEmail} → invalid credentials</li>
          <li>{STAGE3_DEMO_TRIGGERS.unverifiedLoginEmail} → unverified email</li>
          <li>{STAGE3_DEMO_TRIGGERS.twoFactorLoginEmail} → two-factor challenge</li>
          <li>{STAGE3_DEMO_TRIGGERS.rateLimitEmail} → temporary restriction</li>
          <li>{STAGE3_DEMO_TRIGGERS.errorEmail} → unexpected error</li>
        </ul>
      </details>

      <GoogleAccountPickerModal
        open={googleOpen}
        mode="login"
        onOpenChange={setGoogleOpen}
        onSelect={(account) => {
          onGoogleLogin(account);
          toast.success(`Signed in with Google preview (${account.email}).`);
          onNavigate('account');
        }}
      />
    </AuthCardLayout>
  );
}
