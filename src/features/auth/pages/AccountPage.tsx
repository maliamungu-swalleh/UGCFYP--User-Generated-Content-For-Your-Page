import * as React from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Layers,
  LogOut,
  MailCheck,
  MapPin,
  Monitor,
  Pencil,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import type {
  BusinessSubtype,
  CreativeSubtype,
  ExternalPublicLink,
  PublicRouteKey,
} from '@/src/types/discovery';
import {
  generateRecoveryCodes,
  toPublicPreview,
  type MockAccountSession,
} from '@/src/features/auth/lib/authSession';
import { evaluatePasswordStrength, maskEmail } from '@/src/features/auth/lib/registration';
import { isValidEmail } from '@/src/features/auth/lib/stage3Auth';
import { ProfileCard } from '@/src/features/discovery/components/ProfileCard';
import {
  AvatarBannerPicker,
  ExternalLinksEditor,
} from '@/src/features/onboarding/components/ProfileEditorParts';
import { PasswordStrengthMeter } from '@/src/features/auth/components/PasswordStrengthMeter';
import { GoogleAuthButton } from '@/src/features/auth/components/GoogleAuthButton';
import {
  GoogleAccountPickerModal,
  type GoogleAccountSelection,
} from '@/src/features/auth/components/GoogleAccountPickerModal';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Avatar, Progress, SafeImage, Switch } from '@/src/components/ui/controls';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

type AccountTab = 'profile' | 'security' | 'capabilities' | 'google';

interface AccountPageProps {
  session: MockAccountSession;
  onUpdateSession: (patch: Partial<MockAccountSession>) => void;
  onSignOut: () => void;
  onDeleteAccount: () => void;
  onNavigate: (route: PublicRouteKey) => void;
}

function parseCsvList(raw: string): string[] {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function AccountPage({
  session,
  onUpdateSession,
  onSignOut,
  onDeleteAccount,
  onNavigate,
}: AccountPageProps) {
  const [tab, setTab] = React.useState<AccountTab>('profile');

  // Profile form state
  const [username, setUsername] = React.useState(session.username);
  const [displayName, setDisplayName] = React.useState(session.displayName);
  const [bio, setBio] = React.useState(session.bio);
  const [location, setLocation] = React.useState(session.location);
  const [website, setWebsite] = React.useState(session.website);
  const [categoriesInput, setCategoriesInput] = React.useState(session.categories.join(', '));
  const [nichesInput, setNichesInput] = React.useState(session.niches.join(', '));
  const [genresInput, setGenresInput] = React.useState(session.genres.join(', '));
  const [avatarUrl, setAvatarUrl] = React.useState(session.avatarUrl);
  const [bannerUrl, setBannerUrl] = React.useState(session.bannerUrl);
  const [externalLinks, setExternalLinks] = React.useState<ExternalPublicLink[]>(
    session.externalLinks ?? [],
  );
  const [fullPreviewOpen, setFullPreviewOpen] = React.useState(false);

  // Sync profile draft fields when switching accounts
  React.useEffect(() => {
    setUsername(session.username);
    setDisplayName(session.displayName);
    setBio(session.bio);
    setLocation(session.location);
    setWebsite(session.website);
    setCategoriesInput(session.categories.join(', '));
    setNichesInput(session.niches.join(', '));
    setGenresInput(session.genres.join(', '));
    setAvatarUrl(session.avatarUrl);
    setBannerUrl(session.bannerUrl);
    setExternalLinks(session.externalLinks ?? []);
  }, [session.uuid]);

  // Security forms & modals
  const [editingEmail, setEditingEmail] = React.useState(false);
  const [emailDraft, setEmailDraft] = React.useState(session.email);
  const [emailDraftError, setEmailDraftError] = React.useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [showCurrentPw, setShowCurrentPw] = React.useState(false);
  const [showNewPw, setShowNewPw] = React.useState(false);
  const [showConfirmPw, setShowConfirmPw] = React.useState(false);
  const [passwordError, setPasswordError] = React.useState<string | null>(null);
  const [recoveryOpen, setRecoveryOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [deletePassword, setDeletePassword] = React.useState('');
  const [deleteError, setDeleteError] = React.useState<string | null>(null);
  const [passkeyLabel, setPasskeyLabel] = React.useState('');

  // Google connect modal
  const [googleOpen, setGoogleOpen] = React.useState(false);

  const completionScore = React.useMemo(() => {
    const checks = [
      Boolean(session.username),
      Boolean(session.displayName),
      Boolean(session.bio),
      Boolean(session.avatarUrl),
      Boolean(session.bannerUrl),
      Boolean(session.location),
      Boolean(session.website) || (session.externalLinks?.length ?? 0) > 0,
      session.categories.length > 0,
      session.niches.length > 0 || session.genres.length > 0,
      session.emailVerified,
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [session]);

  const draftPreviewSession: MockAccountSession = {
    ...session,
    username: username.replace(/^@/, '').toLowerCase(),
    displayName,
    bio,
    location,
    website,
    avatarUrl,
    bannerUrl,
    externalLinks,
    categories: parseCsvList(categoriesInput),
    niches: parseCsvList(nichesInput),
    genres: parseCsvList(genresInput),
  };

  const fullPreviewProfile = toPublicPreview(draftPreviewSession);

  const handleSaveProfile = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanUser = username.trim().replace(/^@/, '').toLowerCase();
    if (!cleanUser || !/^[a-z0-9][a-z0-9._-]{2,29}$/.test(cleanUser)) {
      toast.error('Enter a valid handle (3-30 lowercase chars).');
      return;
    }
    if (!displayName.trim()) {
      toast.error('Display name is required.');
      return;
    }
    if (website.trim() && !/^https?:\/\/.+/i.test(website.trim())) {
      toast.error('Website URL must start with http:// or https://.');
      return;
    }
    onUpdateSession({
      username: cleanUser,
      displayName: displayName.trim(),
      bio: bio.trim(),
      location: location.trim(),
      website: website.trim(),
      avatarUrl,
      bannerUrl,
      externalLinks,
      categories: parseCsvList(categoriesInput),
      niches: parseCsvList(nichesInput),
      genres: parseCsvList(genresInput),
      onboardingComplete: true,
    });
    toast.success('Public profile projection saved.');
  };

  const handleChangeEmailSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = emailDraft.trim();
    if (!trimmed || !isValidEmail(trimmed)) {
      setEmailDraftError('Enter a valid email address.');
      return;
    }
    setEmailDraftError(null);
    onUpdateSession({ email: trimmed, emailVerified: false });
    setEditingEmail(false);
    toast.info(
      `Account email updated to ${maskEmail(trimmed)} in preview mode. Please re-verify your email address.`,
    );
  };

  const handlePasswordChange = (event: React.FormEvent) => {
    event.preventDefault();
    const strength = evaluatePasswordStrength(newPassword);
    if (!currentPassword) {
      setPasswordError('Enter your current password.');
      return;
    }
    if (strength.score < 3) {
      setPasswordError('Choose a stronger new password (at least 3 of 4 rules met).');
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
    toast.success('Password updated in preview mode.');
  };

  const handleAddPasskey = () => {
    const label = passkeyLabel.trim() || `Device Passkey #${session.passkeys.length + 1}`;
    onUpdateSession({
      passkeys: [
        ...session.passkeys,
        {
          id: `pk_${Date.now()}`,
          label,
          createdAt: 'Dec 2026',
          lastUsed: 'Never',
        },
      ],
    });
    setPasskeyLabel('');
    toast.success(`Added passkey "${label}".`);
  };

  const handleRemovePasskey = (id: string) => {
    onUpdateSession({ passkeys: session.passkeys.filter((pk) => pk.id !== id) });
    toast.info('Passkey removed.');
  };

  const handleRevokeSession = (id: string) => {
    onUpdateSession({ sessions: session.sessions.filter((s) => s.id !== id) });
    toast.info('Session revoked.');
  };

  const handleRevokeOthers = () => {
    onUpdateSession({ sessions: session.sessions.filter((s) => s.current) });
    toast.success('Signed out other browser sessions.');
  };

  const toggleCreativeCap = (cap: CreativeSubtype) => {
    const exists = session.creativeSubtypes.includes(cap);
    const next = exists
      ? session.creativeSubtypes.filter((c) => c !== cap)
      : [...session.creativeSubtypes, cap];
    onUpdateSession({ creativeSubtypes: next, family: next.length > 0 ? 'creative' : session.family });
  };

  const toggleBusinessCap = (cap: BusinessSubtype) => {
    const exists = session.businessSubtypes.includes(cap);
    const next = exists
      ? session.businessSubtypes.filter((c) => c !== cap)
      : [...session.businessSubtypes, cap];
    onUpdateSession({ businessSubtypes: next });
  };

  const handleConnectGoogle = (account: GoogleAccountSelection) => {
    onUpdateSession({
      googleConnected: true,
      googleEmail: account.email,
    });
    toast.success(`Linked Google account ${account.email} (preview).`);
  };

  const handleConfirmDelete = (event: React.FormEvent) => {
    event.preventDefault();
    if (!deletePassword.trim()) {
      setDeleteError('Confirm with your password to delete this preview account.');
      return;
    }
    setDeleteError(null);
    setDeleteOpen(false);
    onDeleteAccount();
    toast.success('Preview account deleted and local session cleared.');
    onNavigate('home');
  };

  const tabs: { key: AccountTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'profile', label: 'Profile', icon: User },
    { key: 'security', label: 'Security', icon: Shield },
    { key: 'capabilities', label: 'Capabilities', icon: Layers },
    { key: 'google', label: 'Google Account', icon: KeyRound },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 space-y-6">
      {/* Top Summary Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-border pb-6">
        <div className="flex items-center gap-4 min-w-0">
          <Avatar
            src={session.avatarUrl}
            name={session.displayName || 'Your Account'}
            size={48}
          />
          <div className="space-y-1 min-w-0">
            <p className="text-sm font-semibold text-primary">Private Control Panel</p>
            <h1 className="truncate font-display text-3xl font-extrabold tracking-tight text-foreground">
              {session.displayName || 'Your Account'}
            </h1>
            <p className="truncate text-sm text-muted-foreground font-mono">
              {session.email}
              {session.emailVerified ? ' · Verified' : ' · Unverified'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-44 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Profile readiness</span>
              <span className="font-semibold text-foreground tabular-nums">{completionScore}%</span>
            </div>
            <Progress value={completionScore} />
          </div>
          <Button variant="outline" size="sm" onClick={onSignOut}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Account sections">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.key)}
              className={cn(
                'theme-control inline-flex min-h-[44px] items-center gap-2 border px-4 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors',
                active
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-foreground hover:bg-secondary',
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* PROFILE TAB */}
      {tab === 'profile' && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <Card className="lg:col-span-7 p-6 sm:p-8">
            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div className="space-y-1 border-b border-border pb-4">
                <h2 className="font-display text-lg font-bold text-foreground">
                  Public profile projection
                </h2>
                <p className="text-xs text-muted-foreground">
                  These fields appear on your public profile when published. Private email and
                  security settings stay hidden.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="acct-username">Handle</Label>
                  <Input
                    id="acct-username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="yourhandle"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="acct-display-name">Display name</Label>
                  <Input
                    id="acct-display-name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your Name"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="acct-bio">Biography</Label>
                <textarea
                  id="acct-bio"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="flex w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-base sm:text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="acct-location">Location</Label>
                  <Input
                    id="acct-location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="acct-website">Website</Label>
                  <Input
                    id="acct-website"
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="acct-categories">Categories</Label>
                  <Input
                    id="acct-categories"
                    value={categoriesInput}
                    onChange={(e) => setCategoriesInput(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="acct-niches">Niches</Label>
                  <Input
                    id="acct-niches"
                    value={nichesInput}
                    onChange={(e) => setNichesInput(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="acct-genres">Genres</Label>
                  <Input
                    id="acct-genres"
                    value={genresInput}
                    onChange={(e) => setGenresInput(e.target.value)}
                  />
                </div>
              </div>

              <AvatarBannerPicker
                avatarUrl={avatarUrl}
                bannerUrl={bannerUrl}
                displayName={displayName || session.displayName || 'Member'}
                onAvatarChange={(next) => {
                  setAvatarUrl(next);
                  onUpdateSession({ avatarUrl: next });
                }}
                onBannerChange={(next) => {
                  setBannerUrl(next);
                  onUpdateSession({ bannerUrl: next });
                }}
              />

              <ExternalLinksEditor
                links={externalLinks}
                onChange={setExternalLinks}
              />

              <div className="flex flex-wrap gap-2.5 pt-1">
                <Button type="submit" size="lg">
                  Save Public Profile
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => setFullPreviewOpen(true)}
                >
                  Open Full Preview
                </Button>
              </div>
            </form>
          </Card>

          <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
            <p className="text-xs font-semibold text-muted-foreground">Live Public Preview</p>
            <ProfileCard
              profile={fullPreviewProfile}
              onViewProfile={() => setFullPreviewOpen(true)}
            />
          </aside>
        </div>
      )}

      {/* SECURITY TAB */}
      {tab === 'security' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Email status & private email change */}
          <Card className="p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <h2 className="font-display text-lg font-bold text-foreground">Email &amp; verification</h2>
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
              <form onSubmit={handleChangeEmailSubmit} noValidate className="space-y-3 border-t border-border pt-3">
                <div className="space-y-1.5">
                  <Label htmlFor="sec-change-email">New account email</Label>
                  <Input
                    id="sec-change-email"
                    type="email"
                    value={emailDraft}
                    aria-invalid={Boolean(emailDraftError)}
                    onChange={(e) => {
                      setEmailDraft(e.target.value);
                      if (emailDraftError) setEmailDraftError(null);
                    }}
                    placeholder="you@example.com"
                  />
                  {emailDraftError && (
                    <p className="text-xs font-medium text-destructive" role="alert">
                      {emailDraftError}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Changing your email resets verification status (preview mode).
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="submit" size="sm">
                    Save Email
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingEmail(false);
                      setEmailDraft(session.email);
                      setEmailDraftError(null);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => onNavigate('verify_email')}>
                  {session.emailVerified ? 'View Verification Status' : 'Verify Email Address'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEmailDraft(session.email);
                    setEditingEmail(true);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Change Email</span>
                </Button>
              </div>
            )}
          </Card>

          {/* 2FA */}
          <Card className="p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-foreground">
                  Two-factor authentication
                </h2>
                <p className="text-xs text-muted-foreground">
                  Require a 6-digit code or emergency recovery code when signing in with password.
                </p>
              </div>
              <Switch
                id="acct-2fa-switch"
                label="Toggle two-factor authentication"
                checked={session.twoFactorEnabled}
                onCheckedChange={(checked) => {
                  onUpdateSession({ twoFactorEnabled: checked });
                  toast.success(checked ? '2FA enabled for preview logins.' : '2FA disabled.');
                }}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => setRecoveryOpen(true)}>
                View Recovery Codes
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onUpdateSession({ recoveryCodes: generateRecoveryCodes() });
                  toast.success('Recovery codes regenerated (preview).');
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Regenerate</span>
              </Button>
            </div>
          </Card>

          {/* Password update */}
          <Card className="p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-foreground">Change password</h2>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="sec-cur-pw">Current password</Label>
                <div className="relative">
                  <Input
                    id="sec-cur-pw"
                    type={showCurrentPw ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPw((prev) => !prev)}
                    aria-label={showCurrentPw ? 'Hide current password' : 'Show current password'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
                  >
                    {showCurrentPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sec-new-pw">New password</Label>
                <div className="relative">
                  <Input
                    id="sec-new-pw"
                    type={showNewPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw((prev) => !prev)}
                    aria-label={showNewPw ? 'Hide new password' : 'Show new password'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
                  >
                    {showNewPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <PasswordStrengthMeter password={newPassword} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sec-confirm-pw">Confirm new password</Label>
                <div className="relative">
                  <Input
                    id="sec-confirm-pw"
                    type={showConfirmPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPw((prev) => !prev)}
                    aria-label={showConfirmPw ? 'Hide confirmation password' : 'Show confirmation password'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
                  >
                    {showConfirmPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              {passwordError && (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {passwordError}
                </p>
              )}
              <Button type="submit" size="sm">
                Update Password
              </Button>
            </form>
          </Card>

          {/* Passkeys & Sessions */}
          <div className="space-y-6">
            <Card className="p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-foreground">Passkeys</h2>
              <ul className="space-y-2">
                {session.passkeys.map((pk) => (
                  <li
                    key={pk.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-secondary/40 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{pk.label}</p>
                      <p className="text-xs text-muted-foreground">
                        Added {pk.createdAt} · Last used {pk.lastUsed}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRemovePasskey(pk.id)}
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
                />
                <Button variant="outline" onClick={handleAddPasskey} className="shrink-0">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add</span>
                </Button>
              </div>
            </Card>

            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-foreground">Active sessions</h2>
                {session.sessions.length > 1 && (
                  <Button variant="outline" size="sm" onClick={handleRevokeOthers}>
                    Sign out others
                  </Button>
                )}
              </div>
              <ul className="space-y-2">
                {session.sessions.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-secondary/40 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Monitor className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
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
                      <Button variant="outline" size="sm" onClick={() => handleRevokeSession(s.id)}>
                        Revoke
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {/* Account deletion */}
          <Card className="lg:col-span-2 border-destructive/40 p-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-destructive">Delete account</h2>
              <p className="text-xs text-muted-foreground">
                Clears your local preview account and signs you out immediately.
              </p>
            </div>
            <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
              Delete Account
            </Button>
          </Card>
        </div>
      )}

      {/* CAPABILITIES TAB */}
      {tab === 'capabilities' && (
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="space-y-1 border-b border-border pb-4">
            <h2 className="font-display text-lg font-bold text-foreground">
              Canonical User Capabilities
            </h2>
            <p className="text-sm text-muted-foreground">
              One canonical User, one Personal Profile baseline, and zero separate wallets. Enable
              professional capabilities only when you need them.
            </p>
          </div>

          <div className="rounded-xl border border-positive/30 bg-positive/5 p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">Personal Baseline</p>
              <p className="text-xs text-muted-foreground">Always active on every UGCFYP account.</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-positive">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Active</span>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-foreground">Creative Capabilities</h3>
              {(
                [
                  { id: 'creator', label: 'Creator', desc: 'Video, photography, and storytelling' },
                  { id: 'musician', label: 'Musician', desc: 'Original tracks, vocals, and licensing' },
                ] as const
              ).map((item) => {
                const enabled = session.creativeSubtypes.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch
                      label={`Toggle ${item.label} capability`}
                      checked={enabled}
                      onCheckedChange={() => toggleCreativeCap(item.id)}
                    />
                  </div>
                );
              })}
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-foreground">Business Capabilities</h3>
              {(
                [
                  { id: 'brand', label: 'Brand', desc: 'Consumer goods & software companies' },
                  { id: 'agency', label: 'Agency', desc: 'Creative strategy & representation' },
                  { id: 'record_label', label: 'Record Label', desc: 'Music catalog & artist rosters' },
                ] as const
              ).map((item) => {
                const enabled = session.businessSubtypes.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch
                      label={`Toggle ${item.label} capability`}
                      checked={enabled}
                      onCheckedChange={() => toggleBusinessCap(item.id)}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      )}

      {/* GOOGLE ACCOUNT TAB */}
      {tab === 'google' && (
        <Card className="max-w-xl p-6 sm:p-8 space-y-5">
          <div className="space-y-1 border-b border-border pb-4">
            <h2 className="font-display text-lg font-bold text-foreground">
              Google OAuth Connection
            </h2>
            <p className="text-sm text-muted-foreground">
              Frontend preview for Laravel Socialite Google linking. Disconnecting Google does not
              affect your email/password login or public profile.
            </p>
          </div>

          {session.googleConnected ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-positive/30 bg-positive/5 p-4">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-positive">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Connected</span>
                </p>
                <p className="mt-1 font-mono text-sm font-semibold text-foreground">
                  {session.googleEmail || session.email}
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  onUpdateSession({ googleConnected: false, googleEmail: undefined });
                  toast.info('Google account unlinked from preview session.');
                }}
              >
                Disconnect Google Account
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                No Google account is currently linked. Connect one to enable one-tap Google sign-in
                preview.
              </p>
              <GoogleAuthButton label="Connect Google Account" onClick={() => setGoogleOpen(true)} />
            </div>
          )}
        </Card>
      )}

      {/* Recovery Codes Modal */}
      <AdaptiveModal
        open={recoveryOpen}
        onOpenChange={setRecoveryOpen}
        title="Emergency recovery codes"
        description="Store these single-use codes safely. Use one if you lose access to your authenticator app."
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

      {/* Delete Account Modal */}
      <AdaptiveModal
        open={deleteOpen}
        onOpenChange={(next) => {
          if (!next) {
            setDeletePassword('');
            setDeleteError(null);
          }
          setDeleteOpen(next);
        }}
        title="Confirm account deletion"
        description="This removes your local preview account and clears your browser session."
      >
        <form onSubmit={handleConfirmDelete} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="del-confirm-pw">Password</Label>
            <Input
              id="del-confirm-pw"
              type="password"
              value={deletePassword}
              onChange={(e) => {
                setDeletePassword(e.target.value);
                if (deleteError) setDeleteError(null);
              }}
              placeholder="Enter any password to confirm preview deletion"
            />
            {deleteError && (
              <p className="text-xs font-medium text-destructive" role="alert">
                {deleteError}
              </p>
            )}
          </div>
          <Button type="submit" variant="destructive" className="w-full">
            Permanently Delete Preview Account
          </Button>
        </form>
      </AdaptiveModal>

      {/* Full Public Profile Preview Modal */}
      <AdaptiveModal
        open={fullPreviewOpen}
        onOpenChange={setFullPreviewOpen}
        title="Full public profile preview"
        description="Public-only projection — private email, security settings, and session data never appear here."
        maxWidthClass="max-w-2xl"
      >
        <div className="space-y-5">
          <div className="overflow-hidden rounded-xl border border-border">
            <div className="aspect-[3/1] w-full bg-secondary">
              <SafeImage
                src={fullPreviewProfile.bannerUrl}
                alt={`${fullPreviewProfile.displayName} banner preview`}
                fallbackTitle="No banner uploaded"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-end gap-4 -mt-12 relative z-10">
                <div className="rounded-full border border-border bg-card p-1 shadow-xs">
                  <Avatar
                    src={fullPreviewProfile.avatarUrl}
                    name={fullPreviewProfile.displayName}
                    size={80}
                  />
                </div>
                <div className="pb-1 min-w-0">
                  <h3 className="truncate font-display text-xl font-bold text-foreground">
                    {fullPreviewProfile.displayName}
                  </h3>
                  <p className="font-mono text-xs text-muted-foreground">
                    {fullPreviewProfile.handle}
                  </p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-muted-foreground">
                {fullPreviewProfile.biography}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                {fullPreviewProfile.locationVisible && fullPreviewProfile.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{fullPreviewProfile.location}</span>
                  </span>
                )}
                {fullPreviewProfile.website && (
                  <a
                    href={fullPreviewProfile.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{fullPreviewProfile.website}</span>
                  </a>
                )}
              </div>

              <dl className="grid grid-cols-1 gap-2 border-t border-border pt-3 text-xs sm:grid-cols-3">
                <div>
                  <dt className="text-muted-foreground">Categories</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {fullPreviewProfile.categories.join(', ') || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Niches</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {fullPreviewProfile.niches.join(', ') || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Genres</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {fullPreviewProfile.genres.join(', ') || '—'}
                  </dd>
                </div>
              </dl>

              {fullPreviewProfile.externalLinks.length > 0 && (
                <div className="border-t border-border pt-3 space-y-2">
                  <p className="text-xs font-semibold text-foreground">External links</p>
                  <div className="flex flex-wrap gap-2">
                    {fullPreviewProfile.externalLinks.map((lnk) => (
                      <a
                        key={lnk.id}
                        href={lnk.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/40 px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary/40 hover:text-primary"
                      >
                        <span>{lnk.label}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </AdaptiveModal>

      {/* Google Picker for Linking */}
      <GoogleAccountPickerModal
        open={googleOpen}
        mode="login"
        onOpenChange={setGoogleOpen}
        onSelect={handleConnectGoogle}
      />
    </div>
  );
}
