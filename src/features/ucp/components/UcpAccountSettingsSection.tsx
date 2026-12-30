import * as React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Lock,
  MailCheck,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import type { UcpSection } from '@/src/types/discovery';
import {
  appendActivity,
  removeAccountRecord,
  type MockAccountSession,
} from '@/src/features/auth/lib/authSession';
import { isValidEmail } from '@/src/features/auth/lib/stage3Auth';
import { maskEmail } from '@/src/features/auth/lib/registration';
import {
  ACCOUNT_MODE_DEFINITIONS,
  getSubtypeLabel,
} from '@/src/features/account-modes/lib/accountModes';
import { checkHandleAvailability } from '@/src/features/onboarding/lib/handleAvailability';
import { ConfirmPasswordModal } from '@/src/features/ucp/components/ConfirmPasswordModal';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label, Textarea } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface UcpAccountSettingsSectionProps {
  session: MockAccountSession;
  onUpdateSession: (patch: Partial<MockAccountSession>) => void;
  onSelectSection: (section: UcpSection) => void;
  onSignOut?: () => void;
}

const LOCALE_OPTIONS = [
  { value: 'en-US', label: 'English (US)' },
  { value: 'en-GB', label: 'English (UK)' },
  { value: 'fr-FR', label: 'Français' },
  { value: 'es-ES', label: 'Español' },
  { value: 'de-DE', label: 'Deutsch' },
];

const REGION_OPTIONS = [
  'United Kingdom',
  'United States',
  'European Union',
  'Canada',
  'Australia',
  'Global',
];

/**
 * Private Profile & Account Settings (Laravel Fortify-aligned).
 * Covers Fortify UpdateUserProfileInformation (name, email + re-verification reset,
 * private contact info), canonical identity & region, soft deactivation, and
 * password-confirmed permanent account deletion (preview removes local records only).
 */
export function UcpAccountSettingsSection({
  session,
  onUpdateSession,
  onSelectSection,
  onSignOut,
}: UcpAccountSettingsSectionProps) {
  const [username, setUsername] = React.useState(session.username);
  const [displayName, setDisplayName] = React.useState(session.displayName);
  const [privateFullName, setPrivateFullName] = React.useState(session.privateFullName ?? session.displayName);
  const [email, setEmail] = React.useState(session.email);
  const [privatePhone, setPrivatePhone] = React.useState(session.privatePhone ?? '');
  const [locale, setLocale] = React.useState(session.preferences.locale);
  const [region, setRegion] = React.useState(session.preferences.region);
  const [errors, setErrors] = React.useState<{
    username?: string;
    displayName?: string;
    email?: string;
    privatePhone?: string;
  }>({});
  const [saving, setSaving] = React.useState(false);
  const [copiedUuid, setCopiedUuid] = React.useState(false);
  const [resendingVerification, setResendingVerification] = React.useState(false);

  // Deactivation confirmation modal state
  const [deactivateOpen, setDeactivateOpen] = React.useState(false);
  const [deactivateReason, setDeactivateReason] = React.useState('');
  const [submittingDeactivate, setSubmittingDeactivate] = React.useState(false);

  // Fortify DeleteUser flow: password confirmation gate -> typed confirmation modal
  const [confirmPwForDeleteOpen, setConfirmPwForDeleteOpen] = React.useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = React.useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = React.useState('');
  const [deletingAccount, setDeletingAccount] = React.useState(false);

  React.useEffect(() => {
    setUsername(session.username);
    setDisplayName(session.displayName);
    setPrivateFullName(session.privateFullName ?? session.displayName);
    setEmail(session.email);
    setPrivatePhone(session.privatePhone ?? '');
    setLocale(session.preferences.locale);
    setRegion(session.preferences.region);
  }, [
    session.uuid,
    session.username,
    session.displayName,
    session.privateFullName,
    session.email,
    session.privatePhone,
    session.preferences.locale,
    session.preferences.region,
  ]);

  const isDirty =
    username !== session.username ||
    displayName !== session.displayName ||
    privateFullName !== (session.privateFullName ?? session.displayName) ||
    email !== session.email ||
    privatePhone !== (session.privatePhone ?? '') ||
    locale !== session.preferences.locale ||
    region !== session.preferences.region;

  const emailChangedPending = email.trim().toLowerCase() !== session.email.toLowerCase();

  const handleCopyUuid = async () => {
    try {
      await navigator.clipboard.writeText(session.uuid);
      setCopiedUuid(true);
      toast.success('Canonical UUID copied.');
      window.setTimeout(() => setCopiedUuid(false), 1800);
    } catch {
      toast.error('Could not copy UUID to clipboard.');
    }
  };

  const handleResendVerification = async () => {
    setResendingVerification(true);
    await new Promise((resolve) => window.setTimeout(resolve, 300));
    setResendingVerification(false);
    const sentAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    onUpdateSession({
      emailVerificationSentAt: sentAt,
      recentActivity: appendActivity(
        session,
        'Verification email resent (preview)',
        `Dispatched fresh verification link preview to ${maskEmail(session.email)}.`,
      ),
    });
    toast.success(`Verification link preview sent to ${maskEmail(session.email)}.`);
  };

  const handleMarkVerifiedPreview = () => {
    onUpdateSession({
      emailVerified: true,
      emailVerificationSentAt: undefined,
      recentActivity: appendActivity(
        session,
        'Email address verified (preview)',
        `Confirmed ownership of ${maskEmail(session.email)}.`,
      ),
    });
    toast.success('Email marked as verified in preview mode.');
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: typeof errors = {};
    const handleCheck = checkHandleAvailability(username, session.username);
    const cleanUser = handleCheck.normalized;
    const cleanEmail = email.trim();
    const cleanPhone = privatePhone.trim();

    if (!handleCheck.available) {
      nextErrors.username = handleCheck.message;
    }
    if (!displayName.trim()) {
      nextErrors.displayName = 'Display name is required.';
    }
    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (cleanPhone && !/^[+\d\s().-]{7,20}$/.test(cleanPhone)) {
      nextErrors.privatePhone = 'Enter a valid phone number or leave this field blank.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const didChangeEmail = cleanEmail.toLowerCase() !== session.email.toLowerCase();

    setSaving(true);
    await new Promise((resolve) => window.setTimeout(resolve, 320));
    setSaving(false);

    onUpdateSession({
      username: cleanUser,
      displayName: displayName.trim(),
      privateFullName: privateFullName.trim() || displayName.trim(),
      email: cleanEmail,
      emailVerified: didChangeEmail ? false : session.emailVerified,
      emailVerificationSentAt: didChangeEmail
        ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : session.emailVerificationSentAt,
      privatePhone: cleanPhone || undefined,
      preferences: {
        ...session.preferences,
        locale,
        region,
      },
      recentActivity: appendActivity(
        session,
        didChangeEmail ? 'Private profile & email updated' : 'Private profile updated',
        didChangeEmail
          ? `Changed email to ${maskEmail(cleanEmail)} — re-verification required.`
          : `Updated private profile details and identity (@${cleanUser}).`,
      ),
    });

    if (didChangeEmail) {
      toast.info(`Email updated to ${maskEmail(cleanEmail)}. Please re-verify your new address.`);
    } else {
      toast.success('Private profile settings saved.');
    }
  };

  const handleConfirmDeactivation = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmittingDeactivate(true);
    await new Promise((resolve) => window.setTimeout(resolve, 380));
    setSubmittingDeactivate(false);

    const requestedAt = new Date().toISOString().slice(0, 10);
    onUpdateSession({
      accountStatus: 'deactivation_requested',
      deactivationReason: deactivateReason.trim() || undefined,
      deactivationRequestedAt: requestedAt,
      publicProfileVisible: false,
      recentActivity: appendActivity(
        session,
        'Deactivation requested (preview)',
        'No account data was deleted. Public visibility paused in preview mode.',
      ),
    });
    setDeactivateOpen(false);
    setDeactivateReason('');
    toast.info('Deactivation request recorded. No data was deleted.');
  };

  const handleWithdrawDeactivation = () => {
    onUpdateSession({
      accountStatus: 'active',
      deactivationReason: undefined,
      deactivationRequestedAt: undefined,
      publicProfileVisible: true,
      recentActivity: appendActivity(
        session,
        'Deactivation request withdrawn',
        'Account returned to active status.',
      ),
    });
    toast.success('Account restored to active status.');
  };

  const deletePhraseMatches = deleteConfirmText.trim().toUpperCase() === 'DELETE';

  const handlePermanentDelete = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!deletePhraseMatches) return;
    setDeletingAccount(true);
    await new Promise((resolve) => window.setTimeout(resolve, 420));
    setDeletingAccount(false);

    removeAccountRecord(session.email);
    setDeleteModalOpen(false);
    setDeleteConfirmText('');
    toast.success('Local preview account removed and signed out.');
    onSignOut?.();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Account Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your private profile information, login email verification, regional defaults,
            and account lifecycle controls.
          </p>
        </div>
        {isDirty && (
          <p className="text-xs font-semibold text-warning" role="status">
            Unsaved changes
          </p>
        )}
      </div>

      {/* Private Profile Information (Fortify UpdateUserProfileInformation) */}
      <Card className="p-6">
        <form onSubmit={(e) => void handleSave(e)} noValidate className="space-y-6">
          <div className="flex flex-col gap-2 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-foreground">
                Profile information
              </h2>
              <p className="text-xs text-muted-foreground">
                Private legal name, contact email, and phone never appear on your public /@username page.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectSection('profile')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer self-start sm:self-auto"
            >
              <span>Edit public profile &amp; media</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="acctset-display-name">Display name (public &amp; account)</Label>
              <Input
                id="acctset-display-name"
                value={displayName}
                disabled={saving}
                aria-invalid={Boolean(errors.displayName)}
                onChange={(e) => {
                  setDisplayName(e.target.value);
                  if (errors.displayName) setErrors((prev) => ({ ...prev, displayName: undefined }));
                }}
              />
              {errors.displayName && (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {errors.displayName}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="acctset-username">Username / handle</Label>
              <Input
                id="acctset-username"
                value={username}
                disabled={saving}
                aria-invalid={Boolean(errors.username)}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (errors.username) setErrors((prev) => ({ ...prev, username: undefined }));
                }}
              />
              {errors.username && (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {errors.username}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-border pt-5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="acctset-private-name">Full legal name</Label>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Private
                </span>
              </div>
              <Input
                id="acctset-private-name"
                value={privateFullName}
                disabled={saving}
                onChange={(e) => setPrivateFullName(e.target.value)}
                placeholder="Your full legal name"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="acctset-phone">Phone number (optional)</Label>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Private
                </span>
              </div>
              <Input
                id="acctset-phone"
                type="tel"
                value={privatePhone}
                disabled={saving}
                aria-invalid={Boolean(errors.privatePhone)}
                onChange={(e) => {
                  setPrivatePhone(e.target.value);
                  if (errors.privatePhone) setErrors((prev) => ({ ...prev, privatePhone: undefined }));
                }}
                placeholder="+44 7700 900077"
              />
              {errors.privatePhone && (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {errors.privatePhone}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label htmlFor="acctset-email">Private email address</Label>
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 text-xs font-semibold',
                  session.emailVerified && !emailChangedPending ? 'text-positive' : 'text-warning',
                )}
              >
                <MailCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {emailChangedPending
                    ? 'Will require re-verification'
                    : session.emailVerified
                      ? 'Verified'
                      : 'Unverified'}
                </span>
              </span>
            </div>
            <Input
              id="acctset-email"
              type="email"
              value={email}
              disabled={saving}
              aria-invalid={Boolean(errors.email)}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
            />
            {errors.email && (
              <p className="text-xs font-medium text-destructive" role="alert">
                {errors.email}
              </p>
            )}

            {!session.emailVerified && !emailChangedPending && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warning/35 bg-warning/10 px-3.5 py-2.5 text-xs">
                <p className="text-foreground/90">
                  Your email address is unverified.
                  {session.emailVerificationSentAt
                    ? ` Last preview link sent at ${session.emailVerificationSentAt}.`
                    : ' Resend a verification link to confirm ownership.'}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={resendingVerification}
                    onClick={() => void handleResendVerification()}
                  >
                    {resendingVerification ? 'Sending...' : 'Resend link'}
                  </Button>
                  <Button type="button" size="sm" variant="ghost" onClick={handleMarkVerifiedPreview}>
                    Mark verified (preview)
                  </Button>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-border pt-5">
            <div className="space-y-1.5">
              <Label htmlFor="acctset-locale">Language</Label>
              <select
                id="acctset-locale"
                value={locale}
                disabled={saving}
                onChange={(e) => setLocale(e.target.value)}
                className="theme-control flex h-11 sm:h-10 w-full border border-input bg-card px-3 text-base sm:text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                {LOCALE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="acctset-region">Region</Label>
              <select
                id="acctset-region"
                value={region}
                disabled={saving}
                onChange={(e) => setRegion(e.target.value)}
                className="theme-control flex h-11 sm:h-10 w-full border border-input bg-card px-3 text-base sm:text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                {REGION_OPTIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-secondary/30 p-4 text-xs sm:grid-cols-3">
            <div>
              <dt className="text-muted-foreground">Canonical UUID</dt>
              <dd className="mt-1 flex items-center gap-1.5">
                <span className="truncate font-mono font-semibold text-foreground">
                  {session.uuid}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyUuid()}
                  aria-label="Copy canonical UUID"
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
                >
                  {copiedUuid ? (
                    <Check className="h-3.5 w-3.5 text-positive" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Account family</dt>
              <dd className="mt-1 font-semibold text-foreground capitalize">{session.family}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Security credentials</dt>
              <dd className="mt-1">
                <button
                  type="button"
                  onClick={() => onSelectSection('security')}
                  className="font-semibold text-primary hover:underline cursor-pointer"
                >
                  Managed in Login &amp; Security
                </button>
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button type="submit" disabled={saving || !isDirty}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>Save changes</span>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={saving || !isDirty}
              onClick={() => {
                setUsername(session.username);
                setDisplayName(session.displayName);
                setPrivateFullName(session.privateFullName ?? session.displayName);
                setEmail(session.email);
                setPrivatePhone(session.privatePhone ?? '');
                setLocale(session.preferences.locale);
                setRegion(session.preferences.region);
                setErrors({});
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>

      {/* Account Type & 1-to-1 Upgrade (Permission Gate for Public Profile Settings) */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b border-border pb-4">
          <div className="space-y-1 max-w-xl">
            <h2 className="font-display text-lg font-bold text-foreground">
              Account type &amp; permissions
            </h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Every account starts as <strong className="text-foreground">Personal</strong> by
              default. Upgrade one-to-one to a single professional type (Creative, Brand, Agency, or
              Record Label) to unlock its tailored Public Profile Settings.
            </p>
          </div>
          <span
            className={cn(
              'inline-flex shrink-0 items-center self-start rounded-md border px-2.5 py-1 text-xs font-semibold',
              session.capabilityState.activeProfessionalMode
                ? 'border-primary/35 bg-primary/10 text-primary'
                : 'border-border bg-secondary text-foreground',
            )}
          >
            {session.capabilityState.activeProfessionalMode
              ? `${ACCOUNT_MODE_DEFINITIONS[session.capabilityState.activeProfessionalMode].name}${
                  session.capabilityState.activeSubtype
                    ? ` · ${getSubtypeLabel(session.capabilityState.activeSubtype)}`
                    : ''
                }`
              : 'Personal (Default)'}
          </span>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground max-w-xl">
            {session.capabilityState.activeProfessionalMode
              ? 'Only one upgraded permission is active at a time on your single canonical account. Manage or switch your 1-to-1 upgrade in Account Modes.'
              : 'Pick one upgrade path (Creative for Creator/Musician, Brand, Agency, or Record Label) to unlock industry-specific public profile tools.'}
          </p>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onSelectSection('profile')}
            >
              Public profile settings
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => onSelectSection('modes')}
            >
              <span>
                {session.capabilityState.activeProfessionalMode
                  ? 'Manage account type'
                  : 'Upgrade account type'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Account Status & Soft Deactivation */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-foreground">Account status</h2>
            <p className="text-xs text-muted-foreground">
              Pause your public profile temporarily without removing your account records.
            </p>
          </div>
          {session.accountStatus === 'active' ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-positive">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Active</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-warning">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              <span>Deactivation requested</span>
            </span>
          )}
        </div>

        {session.accountStatus === 'deactivation_requested' ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-warning/35 bg-warning/10 p-4 text-xs space-y-1.5">
              <p className="font-semibold text-foreground">
                Request submitted on {session.deactivationRequestedAt || 'today'}
              </p>
              {session.deactivationReason && (
                <p className="text-muted-foreground">
                  Reason: <span className="text-foreground">{session.deactivationReason}</span>
                </p>
              )}
              <p className="text-muted-foreground">
                Your data remains preserved. You can withdraw this request anytime to restore public
                profile visibility.
              </p>
            </div>
            <Button type="button" variant="outline" onClick={handleWithdrawDeactivation}>
              Withdraw deactivation request
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground max-w-xl">
              Need a break from UGCFYP? Request deactivation to pause public visibility while keeping
              your account data intact.
            </p>
            <Button
              type="button"
              variant="outline"
              className="self-start sm:self-auto shrink-0"
              onClick={() => setDeactivateOpen(true)}
            >
              Request deactivation
            </Button>
          </div>
        )}
      </Card>

      {/* Permanent Account Deletion (Fortify DeleteUser flow) */}
      <Card className="p-6 space-y-4 border-destructive/30">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1 max-w-xl">
            <h2 className="font-display text-lg font-bold text-foreground">Delete account</h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Permanently remove your account and local preview records after confirming your
              password. This cannot be undone.
            </p>
          </div>
          <Button
            type="button"
            variant="destructive"
            className="self-start sm:self-auto shrink-0"
            onClick={() => setConfirmPwForDeleteOpen(true)}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Delete account</span>
          </Button>
        </div>
      </Card>

      {/* Deactivation Confirmation Modal */}
      <AdaptiveModal
        open={deactivateOpen}
        onOpenChange={(next) => {
          if (!next && !submittingDeactivate) {
            setDeactivateReason('');
            setDeactivateOpen(false);
          }
        }}
        title="Request account deactivation"
        description="Pause public profile visibility without permanently deleting your records."
      >
        <form onSubmit={(e) => void handleConfirmDeactivation(e)} className="space-y-4">
          <div className="rounded-xl border border-warning/35 bg-warning/10 p-3.5 text-xs space-y-1.5 text-foreground/90">
            <p className="font-semibold">What happens next:</p>
            <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
              <li>Your public profile visibility is paused in discovery.</li>
              <li>Your account data is preserved and never deleted.</li>
              <li>You can withdraw the request anytime from Account Settings.</li>
            </ul>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="deact-reason">Optional reason</Label>
            <Textarea
              id="deact-reason"
              rows={3}
              value={deactivateReason}
              disabled={submittingDeactivate}
              onChange={(e) => setDeactivateReason(e.target.value)}
              placeholder="Share why you are pausing your account (optional)"
            />
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              disabled={submittingDeactivate}
              onClick={() => {
                setDeactivateReason('');
                setDeactivateOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={submittingDeactivate}>
              {submittingDeactivate ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Confirm deactivation</span>
              )}
            </Button>
          </div>
        </form>
      </AdaptiveModal>

      {/* Step 1: Fortify Password Confirmation Gate for Delete Account */}
      <ConfirmPasswordModal
        open={confirmPwForDeleteOpen}
        onOpenChange={setConfirmPwForDeleteOpen}
        title="Confirm password to delete account"
        description="Verify your current password before proceeding to permanent account deletion."
        confirmLabel="Continue"
        destructive
        onConfirmed={() => {
          setDeleteConfirmText('');
          setDeleteModalOpen(true);
        }}
      />

      {/* Step 2: Final Typed Confirmation for Delete Account */}
      <AdaptiveModal
        open={deleteModalOpen}
        onOpenChange={(next) => {
          if (!next && !deletingAccount) {
            setDeleteConfirmText('');
            setDeleteModalOpen(false);
          }
        }}
        title="Permanently delete this account?"
        description="Type DELETE below to confirm. In this preview, only your local browser session and saved preview record are removed."
      >
        <form onSubmit={(e) => void handlePermanentDelete(e)} className="space-y-4">
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs space-y-1 text-foreground">
            <p className="font-semibold">Account to remove</p>
            <p className="font-mono text-muted-foreground">{session.email}</p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="delete-confirm-phrase">Type DELETE to confirm</Label>
            <Input
              id="delete-confirm-phrase"
              value={deleteConfirmText}
              disabled={deletingAccount}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="DELETE"
              autoComplete="off"
            />
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              disabled={deletingAccount}
              onClick={() => {
                setDeleteConfirmText('');
                setDeleteModalOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={deletingAccount || !deletePhraseMatches}
            >
              {deletingAccount ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Deleting...</span>
                </>
              ) : (
                <span>Delete account permanently</span>
              )}
            </Button>
          </div>
        </form>
      </AdaptiveModal>
    </div>
  );
}
