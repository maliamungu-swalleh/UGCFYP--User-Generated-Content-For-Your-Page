import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  HelpCircle,
  RefreshCw,
  ServerCrash,
  ShieldAlert,
} from 'lucide-react';
import type { PublicRouteKey } from '@/src/types/discovery';
import type { VerificationResultKind } from '@/src/features/auth/lib/stage3Auth';
import { AuthAlert, AuthCardLayout } from '@/src/features/auth/components/AuthCardLayout';
import { Button } from '@/src/components/ui/button';

interface EmailVerificationResultPageProps {
  result: VerificationResultKind;
  onSelectResult: (result: VerificationResultKind) => void;
  onNavigate: (route: PublicRouteKey) => void;
}

const RESULT_CONTENT: Record<
  VerificationResultKind,
  {
    eyebrow: string;
    title: string;
    description: string;
    tone: 'success' | 'warning' | 'error' | 'info';
    alertTitle: string;
    alertBody: string;
  }
> = {
  verified: {
    eyebrow: 'Verification Complete',
    title: 'Email address verified',
    description:
      'Your email address has been confirmed in this frontend preview. Continue to sign in with your credentials.',
    tone: 'success',
    alertTitle: 'Ready to sign in',
    alertBody:
      'In production, Laravel Fortify records email_verified_at on your private authentication record before granting access.',
  },
  expired: {
    eyebrow: 'Link Expired',
    title: 'Verification link expired',
    description:
      'For your security, signed email verification links remain valid for a limited window. Request a fresh link to complete verification.',
    tone: 'warning',
    alertTitle: 'Action required',
    alertBody:
      'Return to the verification screen to request a new link. Existing expired links cannot be reused.',
  },
  invalid: {
    eyebrow: 'Invalid Link',
    title: 'Verification link is invalid',
    description:
      'We could not validate this verification signature. The link may be incomplete, modified, or no longer valid.',
    tone: 'error',
    alertTitle: 'Signature check failed',
    alertBody:
      'Try copying the full URL from your email message or request a brand-new verification link.',
  },
  already_verified: {
    eyebrow: 'Already Confirmed',
    title: 'Email is already verified',
    description:
      'This email address was already confirmed previously. No additional verification step is required.',
    tone: 'info',
    alertTitle: 'No action needed',
    alertBody: 'Continue directly to Sign In using your existing UGCFYP credentials.',
  },
  unavailable: {
    eyebrow: 'Temporarily Unavailable',
    title: 'Verification service unavailable',
    description:
      'We could not complete email verification right now. Please try again in a few moments or request support.',
    tone: 'error',
    alertTitle: 'Service interruption',
    alertBody:
      'Your verification link was not marked invalid. Retry shortly once the service responds again.',
  },
};

export function EmailVerificationResultPage({
  result,
  onSelectResult,
  onNavigate,
}: EmailVerificationResultPageProps) {
  const content = RESULT_CONTENT[result];

  const Icon =
    result === 'verified' || result === 'already_verified'
      ? CheckCircle2
      : result === 'expired'
        ? Clock
        : result === 'unavailable'
          ? ServerCrash
          : ShieldAlert;

  const iconColor =
    result === 'verified'
      ? 'text-positive'
      : result === 'expired'
        ? 'text-warning'
        : result === 'already_verified'
          ? 'text-primary'
          : 'text-destructive';

  return (
    <AuthCardLayout
      eyebrow={content.eyebrow}
      title={content.title}
      description={content.description}
      icon={<Icon className={`h-5 w-5 ${iconColor}`} aria-hidden="true" />}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
          <button
            type="button"
            onClick={() => onNavigate('help')}
            className="inline-flex min-h-[36px] items-center gap-1.5 font-medium text-primary hover:underline cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Help Center</span>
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
      note="Frontend preview mode — no backend verification signature was validated or email delivered."
    >
      <AuthAlert
        tone={content.tone}
        icon={
          result === 'expired' ? (
            <AlertTriangle className="h-4 w-4 text-warning" aria-hidden="true" />
          ) : (
            <Icon className={`h-4 w-4 ${iconColor}`} aria-hidden="true" />
          )
        }
        title={content.alertTitle}
      >
        {content.alertBody}
      </AuthAlert>

      {result === 'verified' || result === 'already_verified' ? (
        <Button size="lg" className="w-full" onClick={() => onNavigate('login')}>
          <span>Continue to sign in</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <Button size="lg" className="w-full" onClick={() => onNavigate('verify_email')}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>
              {result === 'expired'
                ? 'Request a new link'
                : result === 'unavailable'
                  ? 'Try again'
                  : 'Return to verification'}
            </span>
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="w-full"
            onClick={() => onNavigate('contact')}
          >
            <span>Contact support</span>
          </Button>
        </div>
      )}

      {/* Preview switcher for inspecting all 5 verification result states */}
      <details className="rounded-xl border border-border bg-secondary/25 px-4 py-3 text-xs">
        <summary className="cursor-pointer font-semibold text-foreground select-none">
          Preview other verification results (QA)
        </summary>
        <div className="mt-3 flex flex-wrap gap-2">
          {(
            [
              ['verified', 'Verified'],
              ['expired', 'Expired link'],
              ['invalid', 'Invalid link'],
              ['already_verified', 'Already verified'],
              ['unavailable', 'Unavailable'],
            ] as const
          ).map(([kind, label]) => (
            <Button
              key={kind}
              type="button"
              variant={result === kind ? 'default' : 'outline'}
              size="sm"
              onClick={() => onSelectResult(kind)}
            >
              {label}
            </Button>
          ))}
        </div>
      </details>
    </AuthCardLayout>
  );
}
