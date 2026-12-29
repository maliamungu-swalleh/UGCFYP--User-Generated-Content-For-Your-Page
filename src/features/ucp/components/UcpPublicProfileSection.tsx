import * as React from 'react';
import { ExternalLink, Globe, Loader2, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import type { ExternalPublicLink } from '@/src/types/discovery';
import {
  appendActivity,
  toPublicPreview,
  type MockAccountSession,
} from '@/src/features/auth/lib/authSession';
import { ProfileCard } from '@/src/features/discovery/components/ProfileCard';
import {
  AvatarBannerPicker,
  ExternalLinksEditor,
} from '@/src/features/onboarding/components/ProfileEditorParts';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Avatar, SafeImage, Switch } from '@/src/components/ui/controls';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label, Textarea } from '@/src/components/ui/input';

interface UcpPublicProfileSectionProps {
  session: MockAccountSession;
  onUpdateSession: (patch: Partial<MockAccountSession>) => void;
}

function parseCsvList(raw: string): string[] {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function UcpPublicProfileSection({
  session,
  onUpdateSession,
}: UcpPublicProfileSectionProps) {
  const [username, setUsername] = React.useState(session.username);
  const [displayName, setDisplayName] = React.useState(session.displayName);
  const [bio, setBio] = React.useState(session.bio);
  const [location, setLocation] = React.useState(session.location);
  const [website, setWebsite] = React.useState(session.website);
  const [languagesInput, setLanguagesInput] = React.useState(session.languages.join(', '));
  const [avatarUrl, setAvatarUrl] = React.useState(session.avatarUrl);
  const [bannerUrl, setBannerUrl] = React.useState(session.bannerUrl);
  const [externalLinks, setExternalLinks] = React.useState<ExternalPublicLink[]>(
    session.externalLinks ?? [],
  );
  const [publicVisible, setPublicVisible] = React.useState(session.publicProfileVisible);
  const [errors, setErrors] = React.useState<{ username?: string; displayName?: string; website?: string }>({});
  const [saving, setSaving] = React.useState(false);
  const [fullPreviewOpen, setFullPreviewOpen] = React.useState(false);

  // Sync when account switches or external updates occur
  React.useEffect(() => {
    setUsername(session.username);
    setDisplayName(session.displayName);
    setBio(session.bio);
    setLocation(session.location);
    setWebsite(session.website);
    setLanguagesInput(session.languages.join(', '));
    setAvatarUrl(session.avatarUrl);
    setBannerUrl(session.bannerUrl);
    setExternalLinks(session.externalLinks ?? []);
    setPublicVisible(session.publicProfileVisible);
    setErrors({});
  }, [session.uuid]);

  // Keep synced image urls aligned with session when changed via header/elsewhere
  React.useEffect(() => {
    setAvatarUrl(session.avatarUrl);
    setBannerUrl(session.bannerUrl);
  }, [session.avatarUrl, session.bannerUrl]);

  const parsedLanguages = parseCsvList(languagesInput);
  const isDirty =
    username !== session.username ||
    displayName !== session.displayName ||
    bio !== session.bio ||
    location !== session.location ||
    website !== session.website ||
    parsedLanguages.join(', ') !== session.languages.join(', ') ||
    JSON.stringify(externalLinks) !== JSON.stringify(session.externalLinks ?? []) ||
    publicVisible !== session.publicProfileVisible;

  const draftPreviewSession: MockAccountSession = {
    ...session,
    username: username.replace(/^@/, '').toLowerCase(),
    displayName,
    bio,
    location,
    website,
    languages: parsedLanguages.length > 0 ? parsedLanguages : ['English'],
    avatarUrl,
    bannerUrl,
    externalLinks,
    publicProfileVisible: publicVisible,
  };

  const fullPreviewProfile = toPublicPreview(draftPreviewSession);

  const handleReset = () => {
    setUsername(session.username);
    setDisplayName(session.displayName);
    setBio(session.bio);
    setLocation(session.location);
    setWebsite(session.website);
    setLanguagesInput(session.languages.join(', '));
    setExternalLinks(session.externalLinks ?? []);
    setPublicVisible(session.publicProfileVisible);
    setErrors({});
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: { username?: string; displayName?: string; website?: string } = {};
    const cleanUser = username.trim().replace(/^@/, '').toLowerCase();

    if (!cleanUser || !/^[a-z0-9][a-z0-9._-]{2,29}$/.test(cleanUser)) {
      nextErrors.username = 'Use 3–30 lowercase letters, numbers, dots, underscores, or hyphens.';
    }
    if (!displayName.trim()) {
      nextErrors.displayName = 'Display name is required.';
    }
    if (website.trim() && !/^https?:\/\/.+/i.test(website.trim())) {
      nextErrors.website = 'Enter a valid URL starting with http:// or https://.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    await new Promise((resolve) => window.setTimeout(resolve, 360));
    setSaving(false);

    onUpdateSession({
      username: cleanUser,
      displayName: displayName.trim(),
      bio: bio.trim(),
      location: location.trim(),
      website: website.trim(),
      languages: parsedLanguages.length > 0 ? parsedLanguages : ['English'],
      avatarUrl,
      bannerUrl,
      externalLinks,
      publicProfileVisible: publicVisible,
      onboardingComplete: true,
      recentActivity: appendActivity(
        session,
        'Public profile updated',
        `Saved projection details for @${cleanUser}.`,
      ),
    });
    toast.success('Public profile changes saved and synced.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Public Profile
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage what guests see on your public UGCFYP profile, discovery cards, and previews.
          </p>
        </div>
        {isDirty && (
          <p className="text-xs font-semibold text-warning" role="status">
            Unsaved changes
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
        <Card className="xl:col-span-7 p-6 space-y-6">
          <form onSubmit={(e) => void handleSave(e)} noValidate className="space-y-5">
            <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-secondary/35 p-4">
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-foreground">Public profile visibility</p>
                <p className="text-xs text-muted-foreground">
                  {publicVisible
                    ? 'Visible in public discovery when onboarding is complete.'
                    : 'Hidden from public discovery cards until you turn visibility back on.'}
                </p>
              </div>
              <Switch
                id="ucp-public-visible"
                label="Toggle public profile visibility"
                checked={publicVisible}
                onCheckedChange={setPublicVisible}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ucp-username">Username</Label>
                <Input
                  id="ucp-username"
                  value={username}
                  disabled={saving}
                  aria-invalid={Boolean(errors.username)}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (errors.username) setErrors((prev) => ({ ...prev, username: undefined }));
                  }}
                  placeholder="yourhandle"
                />
                {errors.username && (
                  <p className="text-xs font-medium text-destructive" role="alert">
                    {errors.username}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ucp-display-name">Display name</Label>
                <Input
                  id="ucp-display-name"
                  value={displayName}
                  disabled={saving}
                  aria-invalid={Boolean(errors.displayName)}
                  onChange={(e) => {
                    setDisplayName(e.target.value);
                    if (errors.displayName) setErrors((prev) => ({ ...prev, displayName: undefined }));
                  }}
                  placeholder="Your Name"
                />
                {errors.displayName && (
                  <p className="text-xs font-medium text-destructive" role="alert">
                    {errors.displayName}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ucp-bio">Public bio</Label>
              <Textarea
                id="ucp-bio"
                rows={3}
                value={bio}
                disabled={saving}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Introduce your creative work, music, or organization."
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ucp-location">Location</Label>
                <Input
                  id="ucp-location"
                  value={location}
                  disabled={saving}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="London, UK"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ucp-website">Website</Label>
                <Input
                  id="ucp-website"
                  type="url"
                  value={website}
                  disabled={saving}
                  aria-invalid={Boolean(errors.website)}
                  onChange={(e) => {
                    setWebsite(e.target.value);
                    if (errors.website) setErrors((prev) => ({ ...prev, website: undefined }));
                  }}
                  placeholder="https://example.com"
                />
                {errors.website && (
                  <p className="text-xs font-medium text-destructive" role="alert">
                    {errors.website}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ucp-languages">Public languages</Label>
              <Input
                id="ucp-languages"
                value={languagesInput}
                disabled={saving}
                onChange={(e) => setLanguagesInput(e.target.value)}
                placeholder="English, French, Spanish"
              />
              <p className="text-xs text-muted-foreground">Comma-separated list displayed publicly.</p>
            </div>

            {/* Reuse Stage 05 Avatar & 3:1 Banner Editors */}
            <AvatarBannerPicker
              avatarUrl={avatarUrl}
              bannerUrl={bannerUrl}
              displayName={displayName || session.displayName || 'Member'}
              onAvatarChange={(next) => {
                setAvatarUrl(next);
                onUpdateSession({
                  avatarUrl: next,
                  recentActivity: appendActivity(
                    session,
                    next ? 'Profile photo updated' : 'Profile photo removed',
                    next
                      ? 'Synced across header, previews, and matching discovery cards.'
                      : 'Reverted to neutral initials avatar.',
                  ),
                });
              }}
              onBannerChange={(next) => {
                setBannerUrl(next);
                onUpdateSession({
                  bannerUrl: next,
                  recentActivity: appendActivity(
                    session,
                    next ? 'Banner image updated' : 'Banner image removed',
                    next
                      ? 'Synced 3:1 banner across previews and matching discovery cards.'
                      : 'Removed custom cover banner.',
                  ),
                });
              }}
              disabled={saving}
            />

            {/* Reuse Stage 04 External Public Links Editor */}
            <ExternalLinksEditor
              links={externalLinks}
              onChange={setExternalLinks}
              disabled={saving}
            />

            <div className="flex flex-wrap items-center gap-2.5 border-t border-border pt-4">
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
                onClick={handleReset}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setFullPreviewOpen(true)}
              >
                Full profile preview
              </Button>
            </div>
          </form>
        </Card>

        <aside className="xl:col-span-5 xl:sticky xl:top-24 space-y-3">
          <p className="text-xs font-semibold text-muted-foreground">Live Public Preview</p>
          <ProfileCard
            profile={fullPreviewProfile}
            onViewProfile={() => setFullPreviewOpen(true)}
          />
          <p className="text-xs text-muted-foreground">
            Private authentication details, email address, and security settings are never shown on
            your public profile.
          </p>
        </aside>
      </div>

      {/* Full Public Profile Preview Modal */}
      <AdaptiveModal
        open={fullPreviewOpen}
        onOpenChange={setFullPreviewOpen}
        title="Full public profile preview"
        description="Public-only projection synced with your current edits."
        maxWidthClass="max-w-2xl"
      >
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
            <p className="text-xs text-muted-foreground border-t border-border pt-3">
              Languages: <span className="text-foreground font-medium">{fullPreviewProfile.languages.join(', ')}</span>
            </p>
            {fullPreviewProfile.externalLinks.length > 0 && (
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
            )}
          </div>
        </div>
      </AdaptiveModal>
    </div>
  );
}
