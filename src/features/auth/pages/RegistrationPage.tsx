import * as React from 'react';
import { AlertCircle, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import type { PublicRouteKey } from '@/src/types/discovery';
import {
  DEMO_DUPLICATE_EMAILS,
  DEMO_RATE_LIMIT_EMAILS,
  validateRegistration,
  type RegistrationFieldErrors,
  type RegistrationFormValues,
} from '@/src/features/auth/lib/registration';
import { PasswordStrengthMeter } from '@/src/features/auth/components/PasswordStrengthMeter';
import { ProvisioningSequence } from '@/src/features/auth/components/ProvisioningSequence';
import { RegistrationSuccess } from '@/src/features/auth/components/RegistrationSuccess';
import { GoogleAuthButton } from '@/src/features/auth/components/GoogleAuthButton';
import {
  GoogleAccountPickerModal,
  type GoogleAccountSelection,
} from '@/src/features/auth/components/GoogleAccountPickerModal';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import type { EntryMode } from '@/src/components/shared/EntryNoticeModal';

interface RegistrationPageProps {
  onNavigate: (route: PublicRouteKey) => void;
  onOpenEntry: (mode: EntryMode) => void;
  onEmailRegistered?: (email: string) => void;
  onGoogleSignup?: (account: GoogleAccountSelection) => void;
}

const INITIAL_VALUES: RegistrationFormValues = {
  email: '',
  password: '',
  password_confirmation: '',
  termsAccepted: false,
  privacyAccepted: false,
};

export function RegistrationPage({
  onNavigate,
  onOpenEntry,
  onEmailRegistered,
  onGoogleSignup,
}: RegistrationPageProps) {
  const [values, setValues] = React.useState<RegistrationFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = React.useState<RegistrationFieldErrors>({});
  const [bannerError, setBannerError] = React.useState<string | null>(null);
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [submittedEmail, setSubmittedEmail] = React.useState<string | null>(null);
  const [googleOpen, setGoogleOpen] = React.useState(false);

  const updateField = <K extends keyof RegistrationFormValues>(
    field: K,
    value: RegistrationFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (bannerError) setBannerError(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    setBannerError(null);
    const fieldErrors = validateRegistration(values);
    setErrors(fieldErrors);

    if (Object.keys(fieldErrors).length > 0) {
      setBannerError('Please correct the highlighted fields before continuing.');
      return;
    }

    setSubmitting(true);
    await new Promise((resolve) => window.setTimeout(resolve, 650));
    setSubmitting(false);

    const normalizedEmail = values.email.trim().toLowerCase();

    if (DEMO_RATE_LIMIT_EMAILS.has(normalizedEmail)) {
      setBannerError(
        'Too many registration attempts (429 demonstration error). Please wait before trying again.',
      );
      toast.error('Rate limit demonstration triggered.');
      return;
    }

    if (DEMO_DUPLICATE_EMAILS.has(normalizedEmail)) {
      setErrors({
        email: 'This email address is already registered (422 demonstration error).',
      });
      setBannerError('Unable to complete registration with that email address.');
      return;
    }

    const cleanEmail = values.email.trim();
    setSubmittedEmail(cleanEmail);
    onEmailRegistered?.(cleanEmail);
    toast.success('Registration validated in frontend preview mode.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (submittedEmail) {
    return (
      <RegistrationSuccess
        email={submittedEmail}
        onNavigate={onNavigate}
        onStartOver={() => {
          setSubmittedEmail(null);
          setValues(INITIAL_VALUES);
          setErrors({});
          setBannerError(null);
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left column: Canonical provisioning architecture (Desktop split) */}
        <section className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-semibold text-primary">Account Registration</p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Create your canonical UGCFYP account.
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
              Registration stays intentionally minimal: email, password, and legal acknowledgements
              only. Handles, display names, biographies, avatars, and professional capabilities belong
              to subsequent onboarding stages.
            </p>
          </div>

          <Card className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <ShieldCheck className="h-4 w-4 text-positive shrink-0" aria-hidden="true" />
              <span>Intended atomic provisioning (Laravel 13)</span>
            </div>
            <ProvisioningSequence />
          </Card>

          <p className="text-xs leading-relaxed text-muted-foreground">
            One canonical User, one Personal Profile baseline, and zero separate wallets. Creative,
            Brand, Agency, and Record Label capabilities are never activated during registration.
          </p>
        </section>

        {/* Right column: Registration form */}
        <section className="lg:col-span-7">
          <Card className="p-6 sm:p-8 space-y-6">
            <div className="space-y-1.5 border-b border-border pb-4">
              <h2 className="font-display text-xl font-bold text-foreground">
                Account registration
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Frontend preview compatible with Laravel Fortify conventions — no backend User is
                created in this preview.
              </p>
            </div>

            <div className="space-y-4">
              <GoogleAuthButton
                label="Sign up with Google"
                disabled={submitting}
                onClick={() => setGoogleOpen(true)}
              />
              <div className="relative py-0.5">
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-card px-3 text-muted-foreground">Or register with email</span>
                </div>
              </div>
            </div>

            {bannerError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{bannerError}</span>
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-5">
              {/* Email Address */}
              <div className="space-y-1.5">
                <Label htmlFor="reg-email">Email address</Label>
                <Input
                  id="reg-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  disabled={submitting}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'reg-email-error' : 'reg-email-hint'}
                  value={values.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="name@example.com"
                />
                {errors.email ? (
                  <p id="reg-email-error" className="text-xs font-medium text-destructive" role="alert">
                    {errors.email}
                  </p>
                ) : (
                  <p id="reg-email-hint" className="text-xs text-muted-foreground">
                    Demo triggers:{' '}
                    <span className="font-mono">taken@ugcfyp.example</span> (duplicate) ·{' '}
                    <span className="font-mono">ratelimit@ugcfyp.example</span> (rate limit)
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <Label htmlFor="reg-password">Password</Label>
                <div className="relative">
                  <Input
                    id="reg-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    disabled={submitting}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'reg-password-error' : undefined}
                    value={values.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    placeholder="Create a strong password"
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
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p id="reg-password-error" className="text-xs font-medium text-destructive" role="alert">
                    {errors.password}
                  </p>
                )}
                <PasswordStrengthMeter password={values.password} />
              </div>

              {/* Confirm Password */}
              <div className="space-y-1.5">
                <Label htmlFor="reg-password-confirm">Confirm password</Label>
                <div className="relative">
                  <Input
                    id="reg-password-confirm"
                    name="password_confirmation"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    disabled={submitting}
                    aria-invalid={Boolean(errors.password_confirmation)}
                    aria-describedby={
                      errors.password_confirmation ? 'reg-password-confirm-error' : undefined
                    }
                    value={values.password_confirmation}
                    onChange={(e) => updateField('password_confirmation', e.target.value)}
                    placeholder="Repeat your password"
                    className="pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                    aria-pressed={showConfirm}
                    disabled={submitting}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                  >
                    {showConfirm ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password_confirmation && (
                  <p
                    id="reg-password-confirm-error"
                    className="text-xs font-medium text-destructive"
                    role="alert"
                  >
                    {errors.password_confirmation}
                  </p>
                )}
              </div>

              {/* Terms & Privacy Acknowledgements */}
              <div className="space-y-3 border-t border-border pt-4">
                <div className="space-y-1">
                  <label className="flex min-h-[44px] items-start gap-3 cursor-pointer">
                    <input
                      id="reg-terms"
                      type="checkbox"
                      checked={values.termsAccepted}
                      disabled={submitting}
                      onChange={(e) => updateField('termsAccepted', e.target.checked)}
                      aria-invalid={Boolean(errors.termsAccepted)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-input accent-primary cursor-pointer"
                    />
                    <span className="text-sm leading-snug text-foreground/90">
                      I acknowledge the{' '}
                      <button
                        type="button"
                        onClick={() => onNavigate('terms')}
                        className="font-semibold text-primary hover:underline cursor-pointer"
                      >
                        Terms of Service
                      </button>
                      .
                    </span>
                  </label>
                  {errors.termsAccepted && (
                    <p className="pl-7 text-xs font-medium text-destructive" role="alert">
                      {errors.termsAccepted}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="flex min-h-[44px] items-start gap-3 cursor-pointer">
                    <input
                      id="reg-privacy"
                      type="checkbox"
                      checked={values.privacyAccepted}
                      disabled={submitting}
                      onChange={(e) => updateField('privacyAccepted', e.target.checked)}
                      aria-invalid={Boolean(errors.privacyAccepted)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-input accent-primary cursor-pointer"
                    />
                    <span className="text-sm leading-snug text-foreground/90">
                      I acknowledge the{' '}
                      <button
                        type="button"
                        onClick={() => onNavigate('privacy')}
                        className="font-semibold text-primary hover:underline cursor-pointer"
                      >
                        Privacy Policy
                      </button>
                      .
                    </span>
                  </label>
                  {errors.privacyAccepted && (
                    <p className="pl-7 text-xs font-medium text-destructive" role="alert">
                      {errors.privacyAccepted}
                    </p>
                  )}
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Submitting registration...</span>
                  </>
                ) : (
                  <span>Create Account</span>
                )}
              </Button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
              <span>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => onOpenEntry('signin')}
                  className="font-semibold text-primary hover:underline cursor-pointer"
                >
                  Sign In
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
          </Card>
        </section>
      </div>

      <GoogleAccountPickerModal
        open={googleOpen}
        mode="signup"
        onOpenChange={setGoogleOpen}
        onSelect={(account) => {
          onGoogleSignup?.(account);
          toast.success(`Signed up with Google (${account.email}) in preview mode.`);
          onNavigate('onboarding');
        }}
      />
    </div>
  );
}
