/**
 * UGCFYP — Stage 03: Email Verification & Sign-In Security
 *
 * Isolated frontend-only mock service structured to map directly to
 * Laravel 13 + Laravel Fortify endpoints without redesigning UI components.
 *
 * Security rules:
 * - Never store passwords, TOTP codes, reset tokens, or recovery secrets in localStorage.
 * - Never reveal whether a particular email address is registered in error/confirmation messages.
 * - Never claim an email was actually delivered while operating in frontend mock mode.
 */

export type ResendVerificationState =
  | 'ready'
  | 'sending'
  | 'requested'
  | 'failed'
  | 'cooldown'
  | 'rate_limited';

export type VerificationResultKind =
  | 'verified'
  | 'expired'
  | 'invalid'
  | 'already_verified'
  | 'unavailable';

export type SignInOutcome =
  | { status: 'authenticated'; remember: boolean; email: string }
  | { status: 'two_factor_required'; email: string }
  | { status: 'invalid_credentials'; message: string }
  | { status: 'unverified_email'; message: string; email: string }
  | { status: 'rate_limited'; message: string; retryAfterSeconds: number }
  | { status: 'unexpected_error'; message: string };

export type TwoFactorOutcome =
  | { status: 'verified' }
  | { status: 'invalid_code'; message: string }
  | { status: 'expired_code'; message: string }
  | { status: 'invalid_recovery'; message: string };

export type ForgotPasswordOutcome =
  | { status: 'requested'; message: string }
  | { status: 'error'; message: string };

export type ResetLinkState = 'valid' | 'expired' | 'invalid';

export type ResetPasswordOutcome =
  | { status: 'reset_complete'; message: string }
  | { status: 'expired_link'; message: string }
  | { status: 'invalid_link'; message: string }
  | { status: 'error'; message: string };

export const RESEND_COOLDOWN_SECONDS = 30;

/**
 * Neutral non-enumerating messages used across Stage 03 forms.
 */
export const NEUTRAL_AUTH_MESSAGES = {
  invalidCredentials: 'These credentials could not be verified. Check your email and password and try again.',
  unverifiedEmail: 'Please verify your email address before signing in. You can request a new verification link.',
  rateLimited: 'Too many attempts. For your security, please wait a moment before trying again.',
  unexpectedError: 'We could not complete your request right now. Please try again in a moment.',
  forgotPasswordConfirmed:
    'If an account matches that email address, a password reset link would be queued in production. No email was delivered in this frontend preview.',
  verificationRequested:
    'Verification request accepted in preview mode. In production, Laravel Fortify queues a signed link to your inbox — no email was delivered here.',
} as const;

/**
 * Non-persistent mock credential/email triggers for inspecting Stage 03 edge states.
 */
export const STAGE3_DEMO_TRIGGERS = {
  invalidLoginEmail: 'invalid@ugcfyp.example',
  unverifiedLoginEmail: 'unverified@ugcfyp.example',
  rateLimitEmail: 'ratelimit@ugcfyp.example',
  lockedLoginEmail: 'locked@ugcfyp.example',
  errorEmail: 'error@ugcfyp.example',
  twoFactorLoginEmail: '2fa@ugcfyp.example',
  validTotpCode: '123456',
  expiredTotpCode: '000000',
  validRecoveryCode: '8K3F-9M2P',
} as const;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}

/**
 * Simulates POST /email/verification-notification (Laravel Fortify).
 */
export async function mockRequestVerificationEmail(
  email: string,
  simulatedOutcome?: 'requested' | 'failed' | 'rate_limited',
): Promise<{ status: 'requested' | 'failed' | 'rate_limited'; message: string; retryAfterSeconds?: number }> {
  await wait(480);
  const normalized = email.trim().toLowerCase();

  if (simulatedOutcome === 'rate_limited' || normalized === STAGE3_DEMO_TRIGGERS.rateLimitEmail) {
    return {
      status: 'rate_limited',
      message: NEUTRAL_AUTH_MESSAGES.rateLimited,
      retryAfterSeconds: 60,
    };
  }

  if (simulatedOutcome === 'failed' || normalized === STAGE3_DEMO_TRIGGERS.errorEmail) {
    return {
      status: 'failed',
      message: 'The verification request could not be processed in this preview. Please try again.',
    };
  }

  return {
    status: 'requested',
    message: NEUTRAL_AUTH_MESSAGES.verificationRequested,
  };
}

/**
 * Simulates POST /login (Laravel Fortify).
 * Passwords are validated in memory only and never persisted to storage.
 */
export async function mockSignIn(opts: {
  email: string;
  password: string;
  remember: boolean;
  accountRequiresTwoFactor: boolean;
  accountIsUnverified: boolean;
}): Promise<SignInOutcome> {
  await wait(500);
  const normalized = opts.email.trim().toLowerCase();

  if (normalized === STAGE3_DEMO_TRIGGERS.rateLimitEmail || normalized === STAGE3_DEMO_TRIGGERS.lockedLoginEmail) {
    return {
      status: 'rate_limited',
      message: NEUTRAL_AUTH_MESSAGES.rateLimited,
      retryAfterSeconds: 60,
    };
  }

  if (normalized === STAGE3_DEMO_TRIGGERS.errorEmail) {
    return {
      status: 'unexpected_error',
      message: NEUTRAL_AUTH_MESSAGES.unexpectedError,
    };
  }

  if (normalized === STAGE3_DEMO_TRIGGERS.invalidLoginEmail) {
    return {
      status: 'invalid_credentials',
      message: NEUTRAL_AUTH_MESSAGES.invalidCredentials,
    };
  }

  if (normalized === STAGE3_DEMO_TRIGGERS.unverifiedLoginEmail || opts.accountIsUnverified) {
    return {
      status: 'unverified_email',
      message: NEUTRAL_AUTH_MESSAGES.unverifiedEmail,
      email: opts.email.trim(),
    };
  }

  if (normalized === STAGE3_DEMO_TRIGGERS.twoFactorLoginEmail || opts.accountRequiresTwoFactor) {
    return {
      status: 'two_factor_required',
      email: opts.email.trim(),
    };
  }

  return {
    status: 'authenticated',
    remember: opts.remember,
    email: opts.email.trim(),
  };
}

/**
 * Simulates POST /two-factor-challenge (Laravel Fortify).
 * Accepts either a 6-digit TOTP code or an emergency recovery code.
 */
export async function mockVerifyTwoFactor(opts: {
  mode: 'totp' | 'recovery';
  code: string;
  validRecoveryCodes?: string[];
}): Promise<TwoFactorOutcome> {
  await wait(440);
  const trimmed = opts.code.trim();

  if (opts.mode === 'recovery') {
    const normalized = trimmed.toUpperCase();
    const allowlist = new Set([
      STAGE3_DEMO_TRIGGERS.validRecoveryCode,
      ...(opts.validRecoveryCodes ?? []).map((c) => c.toUpperCase()),
    ]);
    if (!allowlist.has(normalized)) {
      return {
        status: 'invalid_recovery',
        message: 'That recovery code was not recognized. Check the format and try again.',
      };
    }
    return { status: 'verified' };
  }

  if (!/^\d{6}$/.test(trimmed)) {
    return {
      status: 'invalid_code',
      message: 'Enter the full 6-digit authentication code.',
    };
  }

  if (trimmed === STAGE3_DEMO_TRIGGERS.expiredTotpCode) {
    return {
      status: 'expired_code',
      message: 'That authentication code has expired. Enter the latest 6-digit code from your authenticator app.',
    };
  }

  if (trimmed !== STAGE3_DEMO_TRIGGERS.validTotpCode) {
    return {
      status: 'invalid_code',
      message: 'The authentication code is invalid. Please double-check and try again.',
    };
  }

  return { status: 'verified' };
}

/**
 * Simulates POST /forgot-password (Laravel Fortify).
 * Always returns a neutral confirmation on valid submission.
 */
export async function mockForgotPassword(email: string): Promise<ForgotPasswordOutcome> {
  await wait(480);
  const normalized = email.trim().toLowerCase();

  if (normalized === STAGE3_DEMO_TRIGGERS.errorEmail) {
    return {
      status: 'error',
      message: NEUTRAL_AUTH_MESSAGES.unexpectedError,
    };
  }

  return {
    status: 'requested',
    message: NEUTRAL_AUTH_MESSAGES.forgotPasswordConfirmed,
  };
}

/**
 * Simulates POST /reset-password (Laravel Fortify).
 * Never persists the new password or reset token.
 */
export async function mockResetPassword(linkState: ResetLinkState): Promise<ResetPasswordOutcome> {
  await wait(500);

  if (linkState === 'expired') {
    return {
      status: 'expired_link',
      message: 'This password reset link has expired. Request a new link to continue.',
    };
  }

  if (linkState === 'invalid') {
    return {
      status: 'invalid_link',
      message: 'This password reset link is invalid or has already been used.',
    };
  }

  return {
    status: 'reset_complete',
    message: 'Your password has been updated in preview mode. No password was stored in browser storage.',
  };
}
