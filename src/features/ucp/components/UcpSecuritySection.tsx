import * as React from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  MailCheck,
  Monitor,
  Plus,
  RefreshCw,
  Shield,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import type { PublicRouteKey } from '@/src/types/discovery';
import {
  appendActivity,
  generateRecoveryCodes,
  generateTotpSetupKey,
  type MockAccountSession,
} from '@/src/features/auth/lib/authSession';
import { evaluatePasswordStrength, maskEmail } from '@/src/features/auth/lib/registration';
import { isValidEmail } from '@/src/features/auth/lib/stage3Auth';
import {
  ACCOUNT_MODE_DEFINITIONS,
  getSubtypeLabel,
} from '@/src/features/account-modes/lib/accountModes';
import { PasswordStrengthMeter } from '@/src/features/auth/components/PasswordStrengthMeter';
import { ConfirmPasswordModal } from '@/src/features/ucp/components/ConfirmPasswordModal';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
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

type PendingAction =
  | 'enable_2fa'
  | 'disable_2fa'
  | 'view_recovery_codes'
  | 'regenerate_recovery_codes'
  | 'logout_other_sessions';

/** Deterministic decorative QR matrix preview derived strictly from an in-memory mock key. */
function MockQrPreview({ seed }: { seed: string }) {
  const size = 21;
  const isFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

  const finderCell = (lr: number, lc: number) =>
    lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);

  const cells: Array<{ x: number; y: number }> = [];
  let hash = 7;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (isFinder(r, c)) {
        const lr = r >= size - 7 ? r - (size - 7) : r;
        const lc = c >= size - 7 ? c - (size - 7) : c;
        if (finderCell(lr, lc)) cells.push({ x: c, y: r });
      } else {
        const v = ((hash ^ (r * 73 + c * 151)) >>> ((r + c) % 5)) & 1;
        if (v === 1) cells.push({ x: c, y: r });
      }
    }
  }

  return (
    <div className="inline-flex rounded-xl border border-border bg-white p-3 shrink-0" aria-hidden="true">
      <svg viewBox={`0 0 ${size} ${size}`} className="h-32 w-32" shapeRendering="crispEdges">
        {cells.map((cell, idx) => (
          <rect key={idx} x={cell.x} y={cell.y} width={1} height={1} fill="#0f172a" />
        ))}
      </svg>
    </div>
  );
}

/**
 * Login & Security — full Laravel Fortify private account security experience
 * (mock frontend state only; passwords, TOTP setup keys, and recovery codes are
 * kept strictly in memory and never persisted to localStorage).
 */
export function UcpSecuritySection({
  session,
  onUpdateSession,
  onNavigatePublic,
  onSignOut,
}: UcpSecuritySectionProps) {
  // Password confirmation window (in-memory only, 5 minutes)
  const [confirmedUntil, setConfirmedUntil] = React.useState<number>(0);
  const [pendingAction, setPendingAction] = React.useState<PendingAction | null>(null);
  const [pwGateOpen, setPwGateOpen] = React.useState(false);

  // Email change
  const [editingEmail, setEditingEmail] = React.useState(false);
  const [emailDraft, setEmailDraft] = React.useState(session.email);
  const [emailError, setEmailError] = React.useState<string | null>(null);

  // Password management
  const [currentPassword, setCurrentPassword] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [signOutOthersAfterPw, setSignOutOthersAfterPw] = React.useState(true);
  const [showCurrent, setShowCurrent] = React.useState(false);
  const [showNew, setShowNew] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [passwordError, setPasswordError] = React.useState<string | null>(null);

  // Fortify 2FA pending enrollment state (in-memory only)
  const [twoFactorPending, setTwoFactorPending] = React.useState(false);
  const [setupKey, setSetupKey] = React.useState('');
  const [copiedKey, setCopiedKey] = React.useState(false);
  const [totpCode, setTotpCode] = React.useState('');
  const [totpError, setTotpError] = React.useState<string | null>(null);

  // Recovery codes & confirmations
  const [recoveryOpen, setRecoveryOpen] = React.useState(false);
  const [copiedCodes, setCopiedCodes] = React.useState(false);
  const [passkeyLabel, setPasskeyLabel] = React.useState('');
  const [confirmRevokeOthers, setConfirmRevokeOthers] = React.useState(false);
  const [confirmDisable2FA, setConfirmDisable2FA] = React.useState(false);

  const isPasswordRecentlyConfirmed = () => Date.now() < confirmedUntil;

  const runAction = (action: PendingAction) => {
    switch (action) {
      case 'enable_2fa':
        setSetupKey(generateTotpSetupKey());
        setTotpCode('');
        setTotpError(null);
        setTwoFactorPending(true);
        toast.info('Scan the setup code and enter a 6-digit code to finish enabling 2FA.');
        break;
      case 'disable_2fa':
        setConfirmDisable2FA(true);
        break;
      case 'view_recovery_codes':
        setRecoveryOpen(true);
        break;
      case 'regenerate_recovery_codes':
        onUpdateSession({
          recoveryCodes: generateRecoveryCodes(),
          recentActivity: appendActivity(
            session,
            'Recovery codes regenerated',
            'Fresh 8 single-use emergency codes generated in memory only.',
          ),
        });
        toast.success('Fresh recovery codes generated in memory.');
        setRecoveryOpen(true);
        break;
      case 'logout_other_sessions':
        setConfirmRevokeOthers(true);
        break;
    }
  };

  const guardAction = (action: PendingAction) => {
    if (isPasswordRecentlyConfirmed()) {
      runAction(action);
      return;
    }
    setPendingAction(action);
    setPwGateOpen(true);
  };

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
      emailVerificationSentAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      recentActivity: appendActivity(
        session,
        'Account email changed (preview)',
        `Verification reset for ${maskEmail(trimmed)}.`,
      ),
    });
    setEditingEmail(false);
    toast.info(`Updated email to ${maskEmail(trimmed)}. Re-verification required.`);
  };

  const handlePasswordChange = (event: React.FormEvent) => {
    event.preventDefault();
    if (!currentPassword) {
      setPasswordError('Enter your current password.');
      return;
    }
    if (currentPassword === newPassword) {
      setPasswordError('Choose a new password different from your current password.');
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
    const today = new Date().toISOString().slice(0, 10);
    setConfirmedUntil(Date.now() + 5 * 60 * 1000);
    onUpdateSession({
      passwordChangedAt: today,
      sessions: signOutOthersAfterPw
        ? session.sessions.filter((s) => s.current)
        : session.sessions,
      recentActivity: appendActivity(
        session,
        'Password updated (preview)',
        signOutOthersAfterPw
          ? 'Updated password rules check and signed out other sessions.'
          : 'Passwords are never stored in browser storage.',
      ),
    });
    toast.success(
      signOutOthersAfterPw
        ? 'Password updated and other browser sessions signed out.'
        : 'Password updated cleanly in preview mode.',
    );
  };

  const handleConfirm2FAEnrollment = (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = totpCode.replace(/\s+/g, '');
    if (!/^\d{6}$/.test(cleaned)) {
      setTotpError('Enter a 6-digit authenticator code.');
      return;
    }
    setTotpError(null);
    setTwoFactorPending(false);
    setSetupKey('');
    setTotpCode('');
    const today = new Date().toISOString().slice(0, 10);
    onUpdateSession({
      twoFactorEnabled: true,
      twoFactorConfirmedAt: today,
      recoveryCodes: generateRecoveryCodes(),
      recentActivity: appendActivity(
        session,
        'Two-factor authentication confirmed',
        'TOTP authenticator confirmed and emergency recovery codes issued (preview).',
      ),
    });
    setRecoveryOpen(true);
    toast.success('Two-factor authentication is now enabled. Save your recovery codes.');
  };

  const handleCopySetupKey = async () => {
    try {
      await navigator.clipboard.writeText(setupKey.replace(/\s+/g, ''));
      setCopiedKey(true);
      toast.success('Setup key copied.');
      window.setTimeout(() => setCopiedKey(false), 1800);
    } catch {
      toast.error('Could not copy setup key.');
    }
  };

  const handleCopyRecoveryCodes = async () => {
    try {
      await navigator.clipboard.writeText(session.recoveryCodes.join('\n'));
      setCopiedCodes(true);
      toast.success('Recovery codes copied.');
      window.setTimeout(() => setCopiedCodes(false), 1800);
    } catch {
      toast.error('Could not copy recovery codes.');
    }
  };

  const handleDownloadRecoveryCodes = () => {
    const content = [
      'UGCFYP — Two-Factor Recovery Codes (Preview Only)',
      `Account: ${session.email}`,
      `Generated: ${new Date().toISOString().slice(0, 10)}`,
      '',
      ...session.recoveryCodes,
      '',
      'Each code can be used once if you lose access to your authenticator app.',
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ugcfyp-recovery-codes-preview.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success('Recovery codes downloaded.');
  };

  const handleToggleGooglePreview = () => {
    if (session.googleConnected) {
      onUpdateSession({
        googleConnected: false,
        googleEmail: undefined,
        recentActivity: appendActivity(
          session,
          'Google sign-in unlinked (preview)',
          'Email/password and passkeys remain available.',
        ),
      });
      toast.info('Google connection removed in preview.');
    } else {
      onUpdateSession({
        googleConnected: true,
        googleEmail: session.email,
        recentActivity: appendActivity(
          session,
          'Google sign-in linked (preview)',
          `Connected ${maskEmail(session.email)} in preview mode.`,
        ),
      });
      toast.success('Google sign-in linked in preview.');
    }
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

  const passwordConfirmedActive = Date.now() < confirmedUntil;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Login &amp; Security
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage email verification, password updates, two-factor authentication, passkeys, and
            active browser sessions. Passwords and codes are never stored in browser storage.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
          {passwordConfirmedActive && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-positive">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Password confirmed</span>
            </span>
          )}
          <Button type="button" variant="outline" size="sm" onClick={onSignOut}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign out</span>
          </Button>
        </div>
      </div>

      {/* Connected Sign-In Methods Overview */}
      <Card className="p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">Sign-in methods</h2>
            <p className="text-xs text-muted-foreground">
              Overview of authentication methods linked to your single UGCFYP identity.
            </p>
          </div>
          <span className="text-xs font-medium text-muted-foreground capitalize">
            Active method: <strong className="text-foreground">{session.authProvider}</strong>
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-secondary/30 p-3.5 space-y-1">
            <p className="text-xs font-semibold text-foreground">Email &amp; Password</p>
            <p className="truncate font-mono text-[11px] text-muted-foreground">{session.email}</p>
            <p className="text-[11px] font-medium text-positive">Configured</p>
          </div>
          <div className="rounded-xl border border-border bg-secondary/30 p-3.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-foreground">Google (preview)</p>
              <button
                type="button"
                onClick={handleToggleGooglePreview}
                className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
              >
                {session.googleConnected ? 'Unlink' : 'Link'}
              </button>
            </div>
            <p className="truncate text-[11px] text-muted-foreground">
              {session.googleConnected ? session.googleEmail || session.email : 'Not connected'}
            </p>
            <p
              className={cn(
                'text-[11px] font-medium',
                session.googleConnected ? 'text-positive' : 'text-muted-foreground',
              )}
            >
              {session.googleConnected ? 'Connected' : 'Optional'}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-secondary/30 p-3.5 space-y-1">
            <p className="text-xs font-semibold text-foreground">Passkeys</p>
            <p className="text-[11px] text-muted-foreground">
              Device biometric &amp; hardware keys
            </p>
            <p className="text-[11px] font-medium text-foreground tabular-nums">
              {session.passkeys.length} registered
            </p>
          </div>
        </div>
      </Card>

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

        {/* Full Fortify Two-Factor Authentication Flow */}
        <Card className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-foreground">
                Two-factor authentication
              </h2>
              <p className="text-xs text-muted-foreground">
                {session.twoFactorEnabled
                  ? `Confirmed and active${session.twoFactorConfirmedAt ? ` since ${session.twoFactorConfirmedAt}` : ''}.`
                  : twoFactorPending
                    ? 'Finish confirming your authenticator app below.'
                    : 'Protect your account with a 6-digit TOTP authenticator code.'}
              </p>
            </div>
            <span
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold',
                session.twoFactorEnabled
                  ? 'text-positive'
                  : twoFactorPending
                    ? 'text-warning'
                    : 'text-muted-foreground',
              )}
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              <span>
                {session.twoFactorEnabled
                  ? 'Enabled'
                  : twoFactorPending
                    ? 'Pending'
                    : 'Disabled'}
              </span>
            </span>
          </div>

          {twoFactorPending ? (
            <form
              onSubmit={handleConfirm2FAEnrollment}
              noValidate
              className="space-y-4 border-t border-border pt-4"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <MockQrPreview seed={setupKey} />
                <div className="flex-1 space-y-2.5 text-xs">
                  <p className="font-semibold text-foreground">
                    1. Scan QR preview or copy manual key
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    Add this preview account to your authenticator app, then enter any 6-digit code
                    below to finish activation.
                  </p>
                  <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary/50 px-3 py-2">
                    <span className="font-mono text-xs font-semibold text-foreground tracking-wider">
                      {setupKey}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopySetupKey()}
                      aria-label="Copy setup key"
                      className="ml-auto inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
                    >
                      {copiedKey ? (
                        <Check className="h-3.5 w-3.5 text-positive" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="fortify-totp-code">2. Enter 6-digit confirmation code</Label>
                <Input
                  id="fortify-totp-code"
                  inputMode="numeric"
                  maxLength={6}
                  value={totpCode}
                  aria-invalid={Boolean(totpError)}
                  onChange={(e) => {
                    setTotpCode(e.target.value.replace(/[^\d]/g, '').slice(0, 6));
                    if (totpError) setTotpError(null);
                  }}
                  placeholder="123456"
                  className="max-w-[180px] font-mono tracking-[0.25em]"
                />
                {totpError && (
                  <p className="text-xs font-medium text-destructive" role="alert">
                    {totpError}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button type="submit" size="sm">Confirm &amp; enable 2FA</Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setTwoFactorPending(false);
                    setSetupKey('');
                    setTotpCode('');
                    setTotpError(null);
                  }}
                >
                  Cancel setup
                </Button>
              </div>
            </form>
          ) : session.twoFactorEnabled ? (
            <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => guardAction('view_recovery_codes')}
              >
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Show recovery codes</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => guardAction('regenerate_recovery_codes')}
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Regenerate codes</span>
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => guardAction('disable_2fa')}
              >
                Disable 2FA
              </Button>
            </div>
          ) : (
            <div className="border-t border-border pt-3">
              <Button type="button" size="sm" onClick={() => guardAction('enable_2fa')}>
                Enable two-factor authentication
              </Button>
            </div>
          )}
        </Card>

        {/* Password Management */}
        <Card className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-foreground">Password management</h2>
              <p className="text-xs text-muted-foreground">
                {session.passwordChangedAt
                  ? `Last updated on ${session.passwordChangedAt}.`
                  : 'Local preview validates password strength rules only.'}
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

            <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={signOutOthersAfterPw}
                onChange={(e) => setSignOutOthersAfterPw(e.target.checked)}
                className="h-4 w-4 rounded border-input accent-primary"
              />
              <span>Sign out other browser sessions after updating password</span>
            </label>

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
                  onClick={() => guardAction('logout_other_sessions')}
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
                          <span className="ml-2 text-xs font-medium text-positive">This device</span>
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

      {/* Authorization Policies, Permission Checks & Step-Up Authentication */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <h2 className="font-display text-lg font-bold text-foreground">
              Authorization policies &amp; step-up security
            </h2>
            <p className="text-xs text-muted-foreground">
              Active ownership policies, 1-to-1 account-type permissions, and recent password
              confirmation window (`password.confirm`).
            </p>
          </div>
          <Lock className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-secondary/25 p-3.5 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Identity ownership
            </p>
            <p className="text-sm font-bold text-foreground">Canonical User</p>
            <p className="text-xs text-muted-foreground">
              Single UUID controls settings, wallet, and profile mutations.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-secondary/25 p-3.5 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Permission scope
            </p>
            <p className="text-sm font-bold text-foreground">
              {session.capabilityState.activeProfessionalMode
                ? `Personal + ${ACCOUNT_MODE_DEFINITIONS[session.capabilityState.activeProfessionalMode].name}`
                : 'Personal (Default)'}
            </p>
            <p className="text-xs text-muted-foreground">
              {session.capabilityState.activeSubtype
                ? `Active subtype: ${getSubtypeLabel(session.capabilityState.activeSubtype)} (1-to-1)`
                : 'Professional profile editors remain locked until upgraded.'}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-secondary/25 p-3.5 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Discovery boundary
            </p>
            <p className="text-sm font-bold text-foreground">
              {session.publicProfileVisible && session.searchDiscoverable
                ? 'Public & Discoverable'
                : session.publicProfileVisible
                  ? 'Direct URL Only'
                  : 'Private Only'}
            </p>
            <p className="text-xs text-muted-foreground">
              Private email, sessions, and security logs never enter public views.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-secondary/25 p-3.5 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Step-up auth window
            </p>
            <p
              className={cn(
                'text-sm font-bold',
                isPasswordRecentlyConfirmed() ? 'text-positive' : 'text-foreground',
              )}
            >
              {isPasswordRecentlyConfirmed() ? 'Confirmed (active)' : 'Re-confirmation required'}
            </p>
            {isPasswordRecentlyConfirmed() ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setConfirmedUntil(0);
                  toast.info('Step-up confirmation window locked.');
                }}
              >
                Lock window
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setPendingAction(null);
                  setPwGateOpen(true);
                }}
              >
                Confirm password
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Recent Sign-In Activity */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h2 className="font-display text-lg font-bold text-foreground">Recent sign-in activity</h2>
            <p className="text-xs text-muted-foreground">
              Audit trail of recent authentication events on this account.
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

      {/* Password Confirmation Gate (`password.confirm`) */}
      <ConfirmPasswordModal
        open={pwGateOpen}
        onOpenChange={(open) => {
          setPwGateOpen(open);
          if (!open) setPendingAction(null);
        }}
        title="Confirm your password"
        description="This sensitive security action requires recent password confirmation."
        confirmLabel="Confirm & continue"
        onConfirmed={() => {
          setConfirmedUntil(Date.now() + 5 * 60 * 1000);
          const action = pendingAction;
          setPendingAction(null);
          if (action) runAction(action);
        }}
      />

      {/* Recovery Codes Modal (Copy, Download, Regenerate — held in memory only) */}
      <AdaptiveModal
        open={recoveryOpen}
        onOpenChange={setRecoveryOpen}
        title="Two-factor recovery codes"
        description="Store these single-use preview codes safely. They are held strictly in memory and never saved to localStorage."
      >
        <div className="space-y-4">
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
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => void handleCopyRecoveryCodes()}>
                {copiedCodes ? (
                  <Check className="h-3.5 w-3.5 text-positive" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copiedCodes ? 'Copied' : 'Copy all'}</span>
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={handleDownloadRecoveryCodes}>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download .txt</span>
              </Button>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => runAction('regenerate_recovery_codes')}
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Regenerate</span>
            </Button>
          </div>
        </div>
      </AdaptiveModal>

      {/* Confirm Disable 2FA */}
      <AdaptiveModal
        open={confirmDisable2FA}
        onOpenChange={setConfirmDisable2FA}
        title="Disable two-factor authentication?"
        description="Your account will rely only on password or passkey sign-in."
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
                twoFactorConfirmedAt: undefined,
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
