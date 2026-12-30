import * as React from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  MapPin,
} from 'lucide-react';
import { toast } from 'sonner';
import type { ExternalPublicLink, UcpSection } from '@/src/types/discovery';
import {
  appendActivity,
  toPublicPreview,
  type IndustryPublicProfile,
  type MockAccountSession,
} from '@/src/features/auth/lib/authSession';
import {
  ACCOUNT_MODE_DEFINITIONS,
  getSubtypeLabel,
} from '@/src/features/account-modes/lib/accountModes';
import {
  buildPublicProfileUrl,
  checkHandleAvailability,
} from '@/src/features/onboarding/lib/handleAvailability';
import { ProfileCard } from '@/src/features/discovery/components/ProfileCard';
import {
  AvatarBannerPicker,
  ExternalLinksEditor,
} from '@/src/features/onboarding/components/ProfileEditorParts';
import { IndustryProfileEditors } from '@/src/features/ucp/components/IndustryProfileEditors';
import { PublicProfileDomainEditor } from '@/src/features/ucp/components/PublicProfileDomainEditor';
import { MediaKitPreviewModal } from '@/src/features/ucp/components/MediaKitPreviewModal';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Avatar, SafeImage, Switch } from '@/src/components/ui/controls';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label, Textarea } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface UcpPublicProfileSectionProps {
  session: MockAccountSession;
  onUpdateSession: (patch: Partial<MockAccountSession>) => void;
  onSelectSection?: (section: UcpSection) => void;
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
  onSelectSection,
}: UcpPublicProfileSectionProps) {
  const [username, setUsername] = React.useState(session.username);
  const [displayName, setDisplayName] = React.useState(session.displayName);
  const [bio, setBio] = React.useState(session.bio);
  const [location, setLocation] = React.useState(session.location);
  const [website, setWebsite] = React.useState(session.website);
  const [languagesInput, setLanguagesInput] = React.useState(session.languages.join(', '));
  const [categoriesInput, setCategoriesInput] = React.useState(session.categories.join(', '));
  const [nichesInput, setNichesInput] = React.useState(session.niches.join(', '));
  const [genresInput, setGenresInput] = React.useState(session.genres.join(', '));
  const [avatarUrl, setAvatarUrl] = React.useState(session.avatarUrl);
  const [bannerUrl, setBannerUrl] = React.useState(session.bannerUrl);
  const [externalLinks, setExternalLinks] = React.useState<ExternalPublicLink[]>(
    session.externalLinks ?? [],
  );
  const [industryDraft, setIndustryDraft] = React.useState<IndustryPublicProfile>(
    session.industryProfile ?? {},
  );
  const [publicVisible, setPublicVisible] = React.useState(session.publicProfileVisible);
  const [searchDiscoverable, setSearchDiscoverable] = React.useState(session.searchDiscoverable);
  const [copiedUrl, setCopiedUrl] = React.useState(false);
  const [errors, setErrors] = React.useState<{
    username?: string;
    displayName?: string;
    website?: string;
  }>({});
  const [saving, setSaving] = React.useState(false);
  const [fullPreviewOpen, setFullPreviewOpen] = React.useState(false);
  const [mediaKitOpen, setMediaKitOpen] = React.useState(false);

  const activeMode = session.capabilityState.activeProfessionalMode;
  const activeSubtype = session.capabilityState.activeSubtype;
  const activeModeLabel = activeMode
    ? `${ACCOUNT_MODE_DEFINITIONS[activeMode].name}${
        activeSubtype ? ` · ${getSubtypeLabel(activeSubtype)}` : ''
      }`
    : 'Personal (Default)';

  // Sync when account switches
  React.useEffect(() => {
    setUsername(session.username);
    setDisplayName(session.displayName);
    setBio(session.bio);
    setLocation(session.location);
    setWebsite(session.website);
    setLanguagesInput(session.languages.join(', '));
    setCategoriesInput(session.categories.join(', '));
    setNichesInput(session.niches.join(', '));
    setGenresInput(session.genres.join(', '));
    setAvatarUrl(session.avatarUrl);
    setBannerUrl(session.bannerUrl);
    setExternalLinks(session.externalLinks ?? []);
    setIndustryDraft(session.industryProfile ?? {});
    setPublicVisible(session.publicProfileVisible);
    setSearchDiscoverable(session.searchDiscoverable);
    setErrors({});
  }, [session.uuid]);

  // Keep synced image urls aligned with session when changed via header/elsewhere
  React.useEffect(() => {
    setAvatarUrl(session.avatarUrl);
    setBannerUrl(session.bannerUrl);
  }, [session.avatarUrl, session.bannerUrl]);

  const parsedLanguages = parseCsvList(languagesInput);
  const parsedCategories = parseCsvList(categoriesInput);
  const parsedNiches = parseCsvList(nichesInput);
  const parsedGenres = parseCsvList(genresInput);

  const isDirty =
    username !== session.username ||
    displayName !== session.displayName ||
    bio !== session.bio ||
    location !== session.location ||
    website !== session.website ||
    parsedLanguages.join(', ') !== session.languages.join(', ') ||
    parsedCategories.join(', ') !== session.categories.join(', ') ||
    parsedNiches.join(', ') !== session.niches.join(', ') ||
    parsedGenres.join(', ') !== session.genres.join(', ') ||
    JSON.stringify(externalLinks) !== JSON.stringify(session.externalLinks ?? []) ||
    JSON.stringify(industryDraft) !== JSON.stringify(session.industryProfile ?? {}) ||
    publicVisible !== session.publicProfileVisible ||
    searchDiscoverable !== session.searchDiscoverable;

  const draftPreviewSession: MockAccountSession = {
    ...session,
    username: username.replace(/^@/, '').toLowerCase(),
    displayName,
    bio,
    location,
    website,
    languages: parsedLanguages.length > 0 ? parsedLanguages : ['English'],
    categories: parsedCategories,
    niches: parsedNiches,
    genres: parsedGenres,
    avatarUrl,
    bannerUrl,
    externalLinks,
    industryProfile: industryDraft,
    publicProfileVisible: publicVisible,
    searchDiscoverable,
  };

  const fullPreviewProfile = toPublicPreview(draftPreviewSession);

  const handleReset = () => {
    setUsername(session.username);
    setDisplayName(session.displayName);
    setBio(session.bio);
    setLocation(session.location);
    setWebsite(session.website);
    setLanguagesInput(session.languages.join(', '));
    setCategoriesInput(session.categories.join(', '));
    setNichesInput(session.niches.join(', '));
    setGenresInput(session.genres.join(', '));
    setExternalLinks(session.externalLinks ?? []);
    setIndustryDraft(session.industryProfile ?? {});
    setPublicVisible(session.publicProfileVisible);
    setSearchDiscoverable(session.searchDiscoverable);
    setErrors({});
  };

  const handleCheck = checkHandleAvailability(username, session.username);
  const publicProfileUrl = buildPublicProfileUrl(handleCheck.normalized || session.username);

  const handleCopyProfileUrl = async () => {
    if (!publicProfileUrl) return;
    try {
      await navigator.clipboard.writeText(publicProfileUrl);
      setCopiedUrl(true);
      toast.success('Public profile URL copied.');
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      toast.error('Could not copy URL to clipboard.');
    }
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: { username?: string; displayName?: string; website?: string } = {};
    const check = checkHandleAvailability(username, session.username);
    const cleanUser = check.normalized;

    if (!check.available) {
      nextErrors.username = check.message;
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
    await new Promise((resolve) => window.setTimeout(resolve, 340));
    setSaving(false);

    onUpdateSession({
      username: cleanUser,
      displayName: displayName.trim(),
      bio: bio.trim(),
      location: location.trim(),
      website: website.trim(),
      languages: parsedLanguages.length > 0 ? parsedLanguages : ['English'],
      categories: parsedCategories,
      niches: parsedNiches,
      genres: parsedGenres,
      avatarUrl,
      bannerUrl,
      externalLinks,
      industryProfile: industryDraft,
      publicProfileVisible: publicVisible,
      searchDiscoverable,
      onboardingComplete: true,
      recentActivity: appendActivity(
        session,
        'Public profile updated',
        `Saved ${activeMode ? activeModeLabel : 'Personal'} public profile for @${cleanUser}.`,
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
            Manage what guests see on your public UGCFYP profile and UGCFYP Listings card.
          </p>
        </div>
        {isDirty && (
          <p className="text-xs font-semibold text-warning" role="status">
            Unsaved changes
          </p>
        )}
      </div>

      {/* Active Account Type Permission Bar (1-to-1 upgrade from Personal) */}
      <Card className="p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">Active permission:</span>
            <span
              className={cn(
                'inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold',
                activeMode
                  ? 'border-primary/35 bg-primary/10 text-primary'
                  : 'border-border bg-secondary text-foreground',
              )}
            >
              {activeModeLabel}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {activeMode
              ? 'Industry-specific fields below match your single 1-to-1 upgraded account type.'
              : 'Everyone starts on Personal. Upgrade one-to-one via Account Settings to unlock Creative, Brand, Agency, or Record Label profile settings.'}
          </p>
        </div>
        {onSelectSection && (
          <div className="flex flex-wrap gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onSelectSection('settings')}
            >
              Account settings
            </Button>
            <Button type="button" size="sm" onClick={() => onSelectSection('modes')}>
              <span>{activeMode ? 'Manage upgrade' : 'Upgrade account type'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        )}
      </Card>

      <form onSubmit={(e) => void handleSave(e)} noValidate>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
          <div className="xl:col-span-7 space-y-6">
            <Card className="p-6 space-y-5">
              <div className="space-y-3 rounded-xl border border-border bg-secondary/35 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-foreground">Public profile visibility</p>
                    <p className="text-xs text-muted-foreground">
                      {publicVisible
                        ? 'Your /@handle page is accessible to guests when onboarding is complete.'
                        : 'Hidden from public viewing until you turn visibility back on.'}
                    </p>
                  </div>
                  <Switch
                    id="ucp-public-visible"
                    label="Toggle public profile visibility"
                    checked={publicVisible}
                    onCheckedChange={setPublicVisible}
                  />
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-border pt-3">
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-foreground">Public search discoverability</p>
                    <p className="text-xs text-muted-foreground">
                      {searchDiscoverable
                        ? 'Listed in Explore, UGCFYP Listings, and Matching search results.'
                        : 'Accessible by direct URL only — excluded from directory search.'}
                    </p>
                  </div>
                  <Switch
                    id="ucp-search-discoverable"
                    label="Toggle public search discoverability"
                    checked={searchDiscoverable}
                    disabled={!publicVisible}
                    onCheckedChange={setSearchDiscoverable}
                  />
                </div>

                {publicProfileUrl && (
                  <div className="flex flex-col gap-2 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Public profile URL
                      </p>
                      <p className="truncate font-mono text-xs text-foreground">{publicProfileUrl}</p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="shrink-0 self-start sm:self-auto"
                      onClick={() => void handleCopyProfileUrl()}
                    >
                      {copiedUrl ? (
                        <Check className="h-3.5 w-3.5 text-positive" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{copiedUrl ? 'Copied URL' : 'Copy URL'}</span>
                    </Button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ucp-username">Username / handle</Label>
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
                  {errors.username ? (
                    <p className="text-xs font-medium text-destructive" role="alert">
                      {errors.username}
                    </p>
                  ) : (
                    <p
                      className={cn(
                        'flex items-center gap-1.5 text-[11px] font-medium',
                        handleCheck.available ? 'text-positive' : 'text-destructive',
                      )}
                      role="status"
                    >
                      {handleCheck.available ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>{handleCheck.message}</span>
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

              <ExternalLinksEditor
                links={externalLinks}
                onChange={setExternalLinks}
                disabled={saving}
              />
            </Card>

            {/* Permission-gated Industry Public Profile Settings */}
            <IndustryProfileEditors
              activeMode={activeMode}
              activeSubtype={activeSubtype}
              draft={industryDraft}
              onChange={setIndustryDraft}
              categoriesInput={categoriesInput}
              onCategoriesChange={setCategoriesInput}
              nichesInput={nichesInput}
              onNichesChange={setNichesInput}
              genresInput={genresInput}
              onGenresChange={setGenresInput}
              disabled={saving}
              onOpenUpgrade={() => onSelectSection?.('modes')}
            />

            {/* Unified 12-group PublicProfile Presentation Editor */}
            <PublicProfileDomainEditor
              draft={industryDraft}
              onChange={setIndustryDraft}
              emailVerified={session.emailVerified}
              family={session.family}
              subtype={
                session.family === 'business'
                  ? session.businessSubtypes[0] ?? 'brand'
                  : session.creativeSubtypes[0] ?? 'creator'
              }
              disabled={saving}
            />

            {/* Sticky Save Actions */}
            <Card className="p-4 flex flex-wrap items-center gap-2.5">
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
            </Card>
          </div>

          <aside className="xl:col-span-5 xl:sticky xl:top-24 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-muted-foreground">Live Public Preview</p>
              <Button type="button" size="sm" variant="outline" onClick={() => setMediaKitOpen(true)}>
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Media Kit</span>
              </Button>
            </div>
            <ProfileCard
              profile={fullPreviewProfile}
              onViewProfile={() => setFullPreviewOpen(true)}
            />
            <p className="text-xs text-muted-foreground">
              Private authentication details, email address, legal name, phone, and security
              settings are never shown on your public profile.
            </p>
          </aside>
        </div>
      </form>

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
                  {fullPreviewProfile.handle} · {activeModeLabel}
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
              Languages:{' '}
              <span className="text-foreground font-medium">
                {fullPreviewProfile.languages.join(', ')}
              </span>
            </p>
            {fullPreviewProfile.portfolio.length > 0 && (
              <div className="space-y-2 border-t border-border pt-3">
                <p className="text-xs font-semibold text-foreground">Featured showcase</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {fullPreviewProfile.portfolio.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-border bg-secondary/35 p-3 text-xs"
                    >
                      <p className="font-semibold text-foreground">{item.title}</p>
                      <p className="text-muted-foreground capitalize">
                        {item.type.replace('_', ' ')} · {item.year}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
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

      <MediaKitPreviewModal
        open={mediaKitOpen}
        profile={fullPreviewProfile}
        modeLabel={activeModeLabel}
        onClose={() => setMediaKitOpen(false)}
      />
    </div>
  );
}
