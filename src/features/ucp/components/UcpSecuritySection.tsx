import * as React from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  MailCheck,
  Monitor,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import type { PublicRouteKey } from '@/src/types/discovery';
import {
  appendActivity,
  generateRecoveryCodes,
  type MockAccountSession,
} from '@/src/features/auth/lib/authSession';
import { evaluatePasswordStrength, maskEmail } from '@/src/features/auth/lib/registration';
import { isValidEmail } from '@/src/features/auth/lib/stage3Auth';
import { PasswordStrengthMeter } from '@/src/features/auth/components/PasswordStrengthMeter';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Switch } from '@/src/components/ui/controls';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface UcpSecuritySectionProps {
  session: MockAccountSession;
  onUpdateSession: (patch: Partial<MockAccountSession>) => void;
  onNavigatePublic: (route: PublicRouteKey) => void;
  onSignOut: () => void;
}

/**
 * Stage 06 Login & Security (Laravel Fortify-ready UI, mock frontend state only).
 * Does not introduce external OAuth/third-party auth providers.
 */
export function UcpSecuritySection({
  session,
  onUpdateSession,
  onNavigatePublic,
  onSignOut,
}: UcpSecuritySectionProps) {
  // Email change
  const [editingEmail, setEditingEmail] = React.useState(false);
  const [emailDraft, setEmailDraft] = React.useState(session.email);
  const [emailError, setEmailError] = React.useState<string | null>(null);

  // Password management
  const [currentPassword, setCurrentPassword] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [showCurrent, setShowCurrent] = React.useState(false);
  const [showNew, setShowNew] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [passwordError, setPasswordError] = React.useState<string | null>(null);

  // Passkeys & recovery codes
  const [passkeyLabel, setPasskeyLabel] = React.useState('');
  const [recoveryOpen, setRecoveryOpen] = React.useState(false);
  const [confirmRevokeOthers, setConfirmRevokeOthers] = React.useState(false);
  const [confirmDisable2FA, setConfirmDisable2FA] = React.useState(false);

  const handleSaveEmail = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = emailDraft.trim();
    if (!trimmed || !isValidEmail(trimmed)) {
      setEmailError('Enter a valid email address.');
      return;
    }
    setEmailError(null);
    onUpdateSession({
      email: trimmed,
      emailVerified: false,
      recentActivity: appendActivity(
        session,
        'Account email changed (preview)',
        `Verification reset for ${maskEmail(trimmed)}.`,
      ),
    });
    setEditingEmail(false);
    toast.info(`Updated email to ${maskEmail(trimmed)} in preview mode. Re-verification required.`);
  };

  const handlePasswordChange = (event: React.FormEvent) => {
    event.preventDefault();
    if (!currentPassword) {
      setPasswordError('Enter your current password.');
      return;
    }
    if (evaluatePasswordStrength(newPassword).score < 3) {
      setPasswordError('Choose a stronger new password (at least 3 of 4 strength checks).');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Password confirmation does not match.');
      return;
    }
    setPasswordError(null);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    onUpdateSession({
      recentActivity: appendActivity(
        session,
        'Password updated (preview)',
        'Passwords are never stored in browser storage.',
      ),
    });
    toast.success('Password update simulated cleanly.');
  };

  const handle2FAToggle = (checked: boolean) => {
    if (!checked && session.twoFactorEnabled) {
      setConfirmDisable2FA(true);
      return;
    }
    onUpdateSession({
      twoFactorEnabled: checked,
      recentActivity: appendActivity(
        session,
        checked ? 'Two-factor authentication enabled' : 'Two-factor authentication disabled',
        checked ? '6-digit code challenge active for mock password sign-ins.' : '2FA disabled in preview.',
      ),
    });
    toast.success(checked ? '2FA enabled for preview logins.' : '2FA disabled.');
  };

  const handleAddPasskey = () => {
    const label = passkeyLabel.trim() || `Device Passkey #${session.passkeys.length + 1}`;
    onUpdateSession({
      passkeys: [
        ...session.passkeys,
        { id: `pk_${Date.now()}`, label, createdAt: 'Dec 2026', lastUsed: 'Never' },
      ],
      recentActivity: appendActivity(session, 'Passkey added', `Registered "${label}" (preview).`),
    });
    setPasskeyLabel('');
    toast.success(`Added passkey "${label}".`);
  };

  const handleRemovePasskey = (id: string, label: string) => {
    onUpdateSession({
      passkeys: session.passkeys.filter((pk) => pk.id !== id),
      recentActivity: appendActivity(session, 'Passkey removed', `Removed "${label}" (preview).`),
    });
    toast.info('Passkey removed.');
  };

  const handleTerminateSession = (id: string, device: string) => {
    onUpdateSession({
      sessions: session.sessions.filter((s) => s.id !== id),
      recentActivity: appendActivity(session, 'Session terminated', `Signed out ${device}.`),
    });
    toast.info('Session terminated.');
  };

  const handleTerminateOthers = () => {
    onUpdateSession({
      sessions: session.sessions.filter((s) => s.current),
      recentActivity: appendActivity(
        session,
        'Other sessions signed out',
        'Kept only the current browser session active.',
      ),
    });
    setConfirmRevokeOthers(false);
    toast.success('Signed out other browser sessions.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Login &amp; Security
          </h1>
          <p className="text-sm text-muted-foreground">
            Private authentication controls prepared for Laravel Fortify integration. Preview state
            only — no passwords or recovery codes are persisted in browser storage.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onSignOut} className="self-start sm:self-auto shrink-0">
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign out</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Email Verification */}
        <Card className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <h2 className="font-display text-lg font-bold text-foreground">Email verification</h2>
              <p className="truncate font-mono text-xs text-muted-foreground">{session.email}</p>
            </div>
            <span
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold',
                session.emailVerified ? 'text-positive' : 'text-warning',
              )}
            >
              <MailCheck className="h-4 w-4" aria-hidden="true" />
              <span>{session.emailVerified ? 'Verified' : 'Unverified'}</span>
            </span>
          </div>

          {editingEmail ? (
            <form onSubmit={handleSaveEmail} noValidate className="space-y-3 border-t border-border pt-3">
              <div className="space-y-1.5">
                <Label htmlFor="ucp-sec-email">New email address</Label>
                <Input
                  id="ucp-sec-email"
                  type="email"
                  value={emailDraft}
                  aria-invalid={Boolean(emailError)}
                  onChange={(e) => {
                    setEmailDraft(e.target.value);
                    if (emailError) setEmailError(null);
                  }}
                />
                {emailError && (
                  <p className="text-xs font-medium text-destructive" role="alert">
                    {emailError}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" size="sm">Save email</Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditingEmail(false);
                    setEmailDraft(session.email);
                    setEmailError(null);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => onNavigatePublic('verify_email')}>
                {session.emailVerified ? 'Verification details' : 'Verify email address'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEmailDraft(session.email);
                  setEditingEmail(true);
                }}
              >
                Change email
              </Button>
            </div>
          )}
        </Card>

        {/* Two-Factor Authentication & Recovery */}
        <Card className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-foreground">
                Two-factor authentication
              </h2>
              <p className="text-xs text-muted-foreground">
                Require a 6-digit authenticator code or emergency recovery option on sign-in.
              </p>
            </div>
            <Switch
              id="ucp-2fa-toggle"
              label="Toggle two-factor authentication"
              checked={session.twoFactorEnabled}
              onCheckedChange={handle2FAToggle}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
            <Button variant="outline" size="sm" onClick={() => setRecoveryOpen(true)}>
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Recovery options</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onUpdateSession({
                  recoveryCodes: generateRecoveryCodes(),
                  recentActivity: appendActivity(
                    session,
                    'Recovery codes regenerated',
                    'Fresh emergency codes generated in memory only.',
                  ),
                });
                toast.success('Recovery codes regenerated in preview memory.');
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Regenerate codes</span>
            </Button>
          </div>
        </Card>

        {/* Password Management */}
        <Card className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-foreground">Password management</h2>
              <p className="text-xs text-muted-foreground">
                Handled by Laravel Fortify in production. Local preview validates rules only.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigatePublic('forgot_password')}
              className="text-xs font-semibold text-primary hover:underline cursor-pointer shrink-0"
            >
              Reset link
            </button>
          </div>

          <form onSubmit={handlePasswordChange} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="ucp-cur-pw">Current password</Label>
              <div className="relative">
                <Input
                  id="ucp-cur-pw"
                  type={showCurrent ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((p) => !p)}
                  aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
                >
                  {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ucp-new-pw">New password</Label>
              <div className="relative">
                <Input
                  id="ucp-new-pw"
                  type={showNew ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((p) => !p)}
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
                >
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <PasswordStrengthMeter password={newPassword} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ucp-confirm-pw">Confirm new password</Label>
              <div className="relative">
                <Input
                  id="ucp-confirm-pw"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((p) => !p)}
                  aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {passwordError && (
              <p className="text-xs font-medium text-destructive" role="alert">
                {passwordError}
              </p>
            )}

            <Button type="submit" size="sm">Update password</Button>
          </form>
        </Card>

        {/* Passkeys & Active Sessions */}
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-foreground">Passkeys</h2>
              <span className="font-mono text-xs text-muted-foreground">
                {session.passkeys.length} registered
              </span>
            </div>
            <ul className="space-y-2">
              {session.passkeys.map((pk) => (
                <li
                  key={pk.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-secondary/35 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{pk.label}</p>
                    <p className="text-xs text-muted-foreground">
                      Added {pk.createdAt} · Last used {pk.lastUsed}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemovePasskey(pk.id, pk.label)}
                    aria-label={`Remove ${pk.label}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
            <div className="flex gap-2">
              <Input
                value={passkeyLabel}
                onChange={(e) => setPasskeyLabel(e.target.value)}
                placeholder="MacBook Touch ID"
                aria-label="New passkey label"
              />
              <Button type="button" variant="outline" onClick={handleAddPasskey} className="shrink-0">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add</span>
              </Button>
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-foreground">Active sessions</h2>
              {session.sessions.length > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmRevokeOthers(true)}
                >
                  Sign out others
                </Button>
              )}
            </div>
            <ul className="space-y-2">
              {session.sessions.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-secondary/35 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Monitor className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {s.device}
                        {s.current && (
                          <span className="ml-2 text-xs font-medium text-positive">Current</span>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {s.location} · {s.lastActive}
                      </p>
                    </div>
                  </div>
                  {!s.current && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleTerminateSession(s.id, s.device)}
                    >
                      Terminate
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      {/* Recent Sign-In Activity */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h2 className="font-display text-lg font-bold text-foreground">Recent sign-in activity</h2>
            <p className="text-xs text-muted-foreground">
              Preview audit trail of recent authentication events.
            </p>
          </div>
          <Shield className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="py-2 pr-4 font-semibold">Device</th>
                <th className="py-2 pr-4 font-semibold">Location</th>
                <th className="py-2 pr-4 font-semibold">Method</th>
                <th className="py-2 pr-4 font-semibold">Status</th>
                <th className="py-2 font-semibold text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {session.recentSignIns.map((entry) => (
                <tr key={entry.id}>
                  <td className="py-3 pr-4 font-medium text-foreground whitespace-nowrap">
                    {entry.device}
                  </td>
                  <td className="py-3 pr-4 text-muted-foreground whitespace-nowrap">
                    {entry.location}
                  </td>
                  <td className="py-3 pr-4 text-muted-foreground whitespace-nowrap">
                    {entry.method}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 font-semibold text-positive">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{entry.outcome}</span>
                    </span>
                  </td>
                  <td className="py-3 text-right text-muted-foreground whitespace-nowrap">
                    {entry.timestamp}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Recovery Options Modal (in-memory only, never stored in localStorage) */}
      <AdaptiveModal
        open={recoveryOpen}
        onOpenChange={setRecoveryOpen}
        title="Emergency recovery options"
        description="Preview-only single-use codes held in memory (never saved to browser localStorage)."
      >
        <div className="grid grid-cols-2 gap-2.5">
          {session.recoveryCodes.map((code) => (
            <div
              key={code}
              className="rounded-lg border border-border bg-secondary/50 px-3 py-2 text-center font-mono text-sm font-semibold text-foreground"
            >
              {code}
            </div>
          ))}
        </div>
      </AdaptiveModal>

      {/* Confirm Disable 2FA */}
      <AdaptiveModal
        open={confirmDisable2FA}
        onOpenChange={setConfirmDisable2FA}
        title="Disable two-factor authentication?"
        description="Your account will rely only on password or passkey sign-in in preview mode."
      >
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => setConfirmDisable2FA(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              onUpdateSession({
                twoFactorEnabled: false,
                recentActivity: appendActivity(
                  session,
                  'Two-factor authentication disabled',
                  '2FA disabled in preview.',
                ),
              });
              setConfirmDisable2FA(false);
              toast.info('Two-factor authentication disabled.');
            }}
          >
            Disable 2FA
          </Button>
        </div>
      </AdaptiveModal>

      {/* Confirm Sign Out Other Sessions */}
      <AdaptiveModal
        open={confirmRevokeOthers}
        onOpenChange={setConfirmRevokeOthers}
        title="Sign out all other sessions?"
        description="This terminates every preview session except your current browser."
      >
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => setConfirmRevokeOthers(false)}>
            Cancel
          </Button>
          <Button type="button" variant="destructive" onClick={handleTerminateOthers}>
            Terminate other sessions
          </Button>
        </div>
      </AdaptiveModal>
    </div>
  );
}
