/**
 * UGCFYP — Stage 02: Registration & Account Provisioning
 * Frontend-only Fortify-compatible validation, password strength, masking,
 * and atomic backend provisioning architecture definitions.
 */

export interface RegistrationFormValues {
  email: string;
  password: string;
  password_confirmation: string;
  termsAccepted: boolean;
  privacyAccepted: boolean;
}

export type RegistrationFieldErrors = Partial<Record<keyof RegistrationFormValues, string>>;

export interface PasswordRuleResult {
  id: 'length' | 'mixed_case' | 'number' | 'symbol';
  label: string;
  met: boolean;
}

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too weak' | 'Weak' | 'Fair' | 'Strong' | 'Very strong';
  rules: PasswordRuleResult[];
}

export interface ProvisioningStepDef {
  id: string;
  index: string;
  title: string;
  detail: string;
}

/**
 * Intended atomic Laravel 13 backend provisioning sequence upon real registration.
 * No separate User identity, wallet, or professional capabilities are created here.
 */
export const PROVISIONING_STEPS: ProvisioningStepDef[] = [
  {
    id: 'canonical_user',
    index: '01',
    title: 'Create one canonical User with a UUID',
    detail: 'Establishes a single account record in Laravel Fortify authentication.',
  },
  {
    id: 'personal_profile',
    index: '02',
    title: 'Initialize one Personal Profile',
    detail: 'Prepares the default Personal profile space without requesting onboarding details yet.',
  },
  {
    id: 'baseline_capabilities',
    index: '03',
    title: 'Establish Personal baseline capabilities',
    detail: 'Creative, Brand, Agency, and Record Label capabilities remain inactive until later.',
  },
  {
    id: 'public_projection',
    index: '04',
    title: 'Initialize the initial public profile projection',
    detail: 'Creates a private-safe placeholder kept unpublished until profile onboarding completes.',
  },
  {
    id: 'post_commit_events',
    index: '05',
    title: 'Queue required post-commit events',
    detail: 'Dispatches verification notification and audit jobs after database commit.',
  },
];

export const DEMO_DUPLICATE_EMAILS = new Set([
  'taken@ugcfyp.example',
  'demo@ugcfyp.com',
]);

export const DEMO_RATE_LIMIT_EMAILS = new Set([
  'ratelimit@ugcfyp.example',
]);

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const rules: PasswordRuleResult[] = [
    { id: 'length', label: 'At least 8 characters', met: password.length >= 8 },
    {
      id: 'mixed_case',
      label: 'Uppercase and lowercase letters',
      met: /[a-z]/.test(password) && /[A-Z]/.test(password),
    },
    { id: 'number', label: 'At least one number', met: /\d/.test(password) },
    {
      id: 'symbol',
      label: 'At least one symbol (!@#$...)',
      met: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const metCount = rules.filter((rule) => rule.met).length as 0 | 1 | 2 | 3 | 4;
  const label: PasswordStrengthResult['label'] =
    password.length === 0
      ? 'Too weak'
      : metCount <= 1
        ? 'Weak'
        : metCount === 2
          ? 'Fair'
          : metCount === 3
            ? 'Strong'
            : 'Very strong';

  return { score: metCount, label, rules };
}

export function validateRegistration(
  values: RegistrationFormValues,
): RegistrationFieldErrors {
  const errors: RegistrationFieldErrors = {};
  const email = values.email.trim();

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  const strength = evaluatePasswordStrength(values.password);
  if (!values.password) {
    errors.password = 'Password is required.';
  } else if (values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  } else if (strength.score < 3) {
    errors.password =
      'Use a stronger password including uppercase/lowercase letters, a number, or a symbol.';
  }

  if (!values.password_confirmation) {
    errors.password_confirmation = 'Please confirm your password.';
  } else if (values.password_confirmation !== values.password) {
    errors.password_confirmation = 'Password confirmation does not match.';
  }

  if (!values.termsAccepted) {
    errors.termsAccepted = 'You must acknowledge the Terms of Service.';
  }

  if (!values.privacyAccepted) {
    errors.privacyAccepted = 'You must acknowledge the Privacy Policy.';
  }

  return errors;
}

export function maskEmail(rawEmail: string): string {
  const trimmed = rawEmail.trim();
  const atIndex = trimmed.indexOf('@');
  if (atIndex <= 0) return trimmed;
  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex);
  if (local.length <= 2) {
    return `${local[0] ?? '*'}***${domain}`;
  }
  return `${local[0]}***${local[local.length - 1]}${domain}`;
}
