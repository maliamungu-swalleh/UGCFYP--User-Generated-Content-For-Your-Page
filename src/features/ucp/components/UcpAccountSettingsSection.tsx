import * as React from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { UcpSection } from '@/src/types/discovery';
import {
  appendActivity,
  type MockAccountSession,
} from '@/src/features/auth/lib/authSession';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label, Textarea } from '@/src/components/ui/input';

interface UcpAccountSettingsSectionProps {
  session: MockAccountSession;
  onUpdateSession: (patch: Partial<MockAccountSession>) => void;
  onSelectSection: (section: UcpSection) => void;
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
 * Stage 06 Account Settings.
 * Focuses on identity summary, username/display name, language/regional settings,
 * account status, and mock deactivation request UI.
 * Does NOT duplicate the full Public Profile editor or hold authentication credentials.
 */
export function UcpAccountSettingsSection({
  session,
  onUpdateSession,
  onSelectSection,
}: UcpAccountSettingsSectionProps) {
  const [username, setUsername] = React.useState(session.username);
  const [displayName, setDisplayName] = React.useState(session.displayName);
  const [locale, setLocale] = React.useState(session.preferences.locale);
  const [region, setRegion] = React.useState(session.preferences.region);
  const [errors, setErrors] = React.useState<{ username?: string; displayName?: string }>({});
  const [saving, setSaving] = React.useState(false);

  // Deactivation confirmation modal state
  const [deactivateOpen, setDeactivateOpen] = React.useState(false);
  const [deactivateReason, setDeactivateReason] = React.useState('');
  const [submittingDeactivate, setSubmittingDeactivate] = React.useState(false);

  React.useEffect(() => {
    setUsername(session.username);
    setDisplayName(session.displayName);
    setLocale(session.preferences.locale);
    setRegion(session.preferences.region);
  }, [session.uuid, session.username, session.displayName, session.preferences.locale, session.preferences.region]);

  const isDirty =
    username !== session.username ||
    displayName !== session.displayName ||
    locale !== session.preferences.locale ||
    region !== session.preferences.region;

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: { username?: string; displayName?: string } = {};
    const cleanUser = username.trim().replace(/^@/, '').toLowerCase();

    if (!cleanUser || !/^[a-z0-9][a-z0-9._-]{2,29}$/.test(cleanUser)) {
      nextErrors.username = 'Use 3–30 lowercase letters, numbers, dots, underscores, or hyphens.';
    }
    if (!displayName.trim()) {
      nextErrors.displayName = 'Display name is required.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    await new Promise((resolve) => window.setTimeout(resolve, 340));
    setSaving(false);

    onUpdateSession({
      username: cleanUser,
      displayName: displayName.trim(),
      preferences: {
        ...session.preferences,
        locale,
        region,
      },
      recentActivity: appendActivity(
        session,
        'Account settings saved',
        `Updated identity (@${cleanUser}) and regional defaults (${region}).`,
      ),
    });
    toast.success('Account settings saved.');
  };

  const handleConfirmDeactivation = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmittingDeactivate(true);
    await new Promise((resolve) => window.setTimeout(resolve, 420));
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
    toast.info('Deactivation request recorded in preview mode. No data was deleted.');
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Account Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage core identity details, language and regional defaults, account status, and
            deactivation requests.
          </p>
        </div>
        {isDirty && (
          <p className="text-xs font-semibold text-warning" role="status">
            Unsaved changes
          </p>
        )}
      </div>

      {/* Public Identity & Regional Settings */}
      <Card className="p-6">
        <form onSubmit={(e) => void handleSave(e)} noValidate className="space-y-5">
          <div className="flex flex-col gap-2 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-foreground">Identity &amp; region</h2>
              <p className="text-xs text-muted-foreground">
                Username and display name stay synchronized with your Public Profile.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectSection('profile')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer self-start sm:self-auto"
            >
              <span>Edit photos, bio &amp; links</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="acctset-username">Username</Label>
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

            <div className="space-y-1.5">
              <Label htmlFor="acctset-display-name">Display name</Label>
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
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              <dt className="text-muted-foreground">Account family</dt>
              <dd className="mt-1 font-semibold text-foreground capitalize">{session.family}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Profile status</dt>
              <dd className="mt-1 font-semibold text-foreground">
                {session.onboardingComplete ? 'Onboarding complete' : 'Setup in progress'}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Authentication credentials</dt>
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

      {/* Account Status & Deactivation Request */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-foreground">Account status</h2>
            <p className="text-xs text-muted-foreground">
              Frontend mock deactivation requests never permanently delete your data.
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
                Request submitted on {session.deactivationRequestedAt || 'today'} (mock preview)
              </p>
              {session.deactivationReason && (
                <p className="text-muted-foreground">
                  Reason: <span className="text-foreground">{session.deactivationReason}</span>
                </p>
              )}
              <p className="text-muted-foreground">
                Your data remains preserved in this browser preview. In production Laravel 13,
                deactivation enters a reversible grace period before any further action.
              </p>
            </div>
            <Button type="button" variant="outline" onClick={handleWithdrawDeactivation}>
              Withdraw deactivation request
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground max-w-xl">
              Need a break from UGCFYP? Submit a deactivation request to pause public visibility
              without permanently removing your account records.
            </p>
            <Button
              type="button"
              variant="destructive"
              className="self-start sm:self-auto shrink-0"
              onClick={() => setDeactivateOpen(true)}
            >
              Request deactivation
            </Button>
          </div>
        )}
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
        description="Confirm below to submit a mock deactivation request. No data is permanently deleted."
      >
        <form onSubmit={(e) => void handleConfirmDeactivation(e)} className="space-y-4">
          <div className="rounded-xl border border-warning/35 bg-warning/10 p-3.5 text-xs space-y-1.5 text-foreground/90">
            <p className="font-semibold">What happens when you request deactivation:</p>
            <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
              <li>Your public profile visibility is paused in discovery previews.</li>
              <li>Your account data is preserved and never permanently deleted in frontend mock mode.</li>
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
                <span>Confirm deactivation request</span>
              )}
            </Button>
          </div>
        </form>
      </AdaptiveModal>
    </div>
  );
}
