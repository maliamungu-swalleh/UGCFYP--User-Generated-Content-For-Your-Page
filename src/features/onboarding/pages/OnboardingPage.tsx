import * as React from 'react';
import { AlertCircle, ArrowRight, Check, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type {
  BusinessSubtype,
  CreativeSubtype,
  ExternalPublicLink,
  ProfileFamily,
  PublicRouteKey,
} from '@/src/types/discovery';
import { toPublicPreview, type MockAccountSession } from '@/src/features/auth/lib/authSession';
import { checkHandleAvailability } from '@/src/features/onboarding/lib/handleAvailability';
import { ProfileCard } from '@/src/features/discovery/components/ProfileCard';
import {
  AvatarBannerPicker,
  ExternalLinksEditor,
} from '@/src/features/onboarding/components/ProfileEditorParts';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface OnboardingPageProps {
  session: MockAccountSession;
  onComplete: (patch: Partial<MockAccountSession>) => void;
  onNavigate: (route: PublicRouteKey) => void;
}

const CREATIVE_SUBTYPES: { value: CreativeSubtype; label: string; detail: string }[] = [
  { value: 'creator', label: 'Creator', detail: 'Video, photo, and storytelling work' },
  { value: 'musician', label: 'Musician', detail: 'Original audio, vocals, and composition' },
];

const BUSINESS_SUBTYPES: { value: BusinessSubtype; label: string; detail: string }[] = [
  { value: 'brand', label: 'Brand', detail: 'Consumer or software company' },
  { value: 'agency', label: 'Agency', detail: 'Creative strategy and production team' },
  { value: 'record_label', label: 'Record Label', detail: 'Catalog management and artist curation' },
];

function parseCsvList(raw: string): string[] {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function OnboardingPage({ session, onComplete, onNavigate }: OnboardingPageProps) {
  const [username, setUsername] = React.useState(session.username || '');
  const [displayName, setDisplayName] = React.useState(session.displayName || '');
  const [bio, setBio] = React.useState(session.bio || '');
  const [location, setLocation] = React.useState(session.location || '');
  const [website, setWebsite] = React.useState(session.website || '');
  const [family, setFamily] = React.useState<ProfileFamily>(session.family);
  const [creativeSubtypes, setCreativeSubtypes] = React.useState<CreativeSubtype[]>(
    session.creativeSubtypes.length > 0 ? session.creativeSubtypes : ['creator'],
  );
  const [businessSubtypes, setBusinessSubtypes] = React.useState<BusinessSubtype[]>(
    session.businessSubtypes.length > 0 ? session.businessSubtypes : ['brand'],
  );
  const [categoriesInput, setCategoriesInput] = React.useState(session.categories.join(', '));
  const [nichesInput, setNichesInput] = React.useState(session.niches.join(', '));
  const [genresInput, setGenresInput] = React.useState(session.genres.join(', '));
  const [avatarUrl, setAvatarUrl] = React.useState(session.avatarUrl || '');
  const [bannerUrl, setBannerUrl] = React.useState(session.bannerUrl || '');
  const [externalLinks, setExternalLinks] = React.useState<ExternalPublicLink[]>(
    session.externalLinks ?? [],
  );
  const [errors, setErrors] = React.useState<{ username?: string; displayName?: string; website?: string }>({});
  const [saving, setSaving] = React.useState(false);

  const previewSession: MockAccountSession = {
    ...session,
    username: username.replace(/^@/, '').toLowerCase(),
    displayName,
    bio,
    location,
    website,
    externalLinks,
    family,
    creativeSubtypes: family === 'creative' ? creativeSubtypes : [],
    businessSubtypes: family === 'business' ? businessSubtypes : [],
    categories: parseCsvList(categoriesInput),
    niches: parseCsvList(nichesInput),
    genres: parseCsvList(genresInput),
    avatarUrl,
    bannerUrl,
  };

  const toggleCreative = (value: CreativeSubtype) => {
    setCreativeSubtypes((prev) =>
      prev.includes(value) ? (prev.length > 1 ? prev.filter((item) => item !== value) : prev) : [...prev, value],
    );
  };

  const toggleBusiness = (value: BusinessSubtype) => {
    setBusinessSubtypes((prev) =>
      prev.includes(value) ? (prev.length > 1 ? prev.filter((item) => item !== value) : prev) : [...prev, value],
    );
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;

    const nextErrors: { username?: string; displayName?: string; website?: string } = {};
    const handleCheck = checkHandleAvailability(username, session.username);
    const cleanUser = handleCheck.normalized;

    if (!handleCheck.available) {
      nextErrors.username = handleCheck.message;
    }

    if (!displayName.trim()) {
      nextErrors.displayName = 'Display name is required.';
    }

    if (website.trim() && !/^https?:\/\/.+/i.test(website.trim())) {
      nextErrors.website = 'Include http:// or https:// in your website URL.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    await new Promise((resolve) => window.setTimeout(resolve, 420));
    setSaving(false);

    onComplete({
      username: cleanUser,
      displayName: displayName.trim(),
      bio: bio.trim(),
      location: location.trim(),
      website: website.trim(),
      externalLinks,
      family,
      creativeSubtypes: family === 'creative' ? creativeSubtypes : [],
      businessSubtypes: family === 'business' ? businessSubtypes : [],
      categories: parseCsvList(categoriesInput),
      niches: parseCsvList(nichesInput),
      genres: parseCsvList(genresInput),
      avatarUrl,
      bannerUrl,
      onboardingComplete: true,
    });
    toast.success('Profile onboarding saved in preview mode.');
    onNavigate('account');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <p className="text-sm font-semibold text-primary">Profile Onboarding</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Set up your public profile projection.
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          Configure your single handle, profile family, and presentation details. Your private email
          and authentication controls remain hidden from guests.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Form */}
        <Card className="lg:col-span-7 p-6 sm:p-8">
          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-6">
            {/* Family */}
            <fieldset className="space-y-2.5">
              <legend className="text-sm font-semibold text-foreground">Profile family</legend>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {(
                  [
                    { value: 'creative', title: 'Creative', desc: 'Creators & Musicians' },
                    { value: 'business', title: 'Business', desc: 'Brands, Agencies & Record Labels' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setFamily(item.value)}
                    className={cn(
                      'theme-card flex flex-col items-start border p-4 text-left transition-all cursor-pointer',
                      family === item.value
                        ? 'border-primary bg-accent/40 ring-1 ring-primary/40'
                        : 'border-border bg-card hover:bg-secondary/50',
                    )}
                  >
                    <span className="text-sm font-bold text-foreground">{item.title}</span>
                    <span className="text-xs text-muted-foreground">{item.desc}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            {/* Subtypes */}
            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-foreground">
                {family === 'creative' ? 'Creative subtypes' : 'Business subtypes'}
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {family === 'creative'
                  ? CREATIVE_SUBTYPES.map((item) => {
                      const active = creativeSubtypes.includes(item.value);
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => toggleCreative(item.value)}
                          className={cn(
                            'theme-control flex items-start justify-between gap-2 border p-3.5 text-left cursor-pointer transition-colors',
                            active ? 'border-primary bg-accent/40' : 'border-border bg-card hover:bg-secondary/50',
                          )}
                        >
                          <div>
                            <p className="text-sm font-semibold text-foreground">{item.label}</p>
                            <p className="text-xs text-muted-foreground">{item.detail}</p>
                          </div>
                          {active && <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
                        </button>
                      );
                    })
                  : BUSINESS_SUBTYPES.map((item) => {
                      const active = businessSubtypes.includes(item.value);
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => toggleBusiness(item.value)}
                          className={cn(
                            'theme-control flex items-start justify-between gap-2 border p-3.5 text-left cursor-pointer transition-colors',
                            active ? 'border-primary bg-accent/40' : 'border-border bg-card hover:bg-secondary/50',
                          )}
                        >
                          <div>
                            <p className="text-sm font-semibold text-foreground">{item.label}</p>
                            <p className="text-xs text-muted-foreground">{item.detail}</p>
                          </div>
                          {active && <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
                        </button>
                      );
                    })}
              </div>
            </div>

            {/* Identity */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="onb-username">Public handle</Label>
                <Input
                  id="onb-username"
                  value={username}
                  disabled={saving}
                  aria-invalid={Boolean(errors.username)}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (errors.username) setErrors((prev) => ({ ...prev, username: undefined }));
                  }}
                  placeholder="mayaokafor"
                />
                {errors.username ? (
                  <p className="text-xs font-medium text-destructive" role="alert">
                    {errors.username}
                  </p>
                ) : (() => {
                  const hc = checkHandleAvailability(username, session.username);
                  if (hc.status === 'empty') {
                    return (
                      <p className="text-[11px] text-muted-foreground">
                        Your public link will be <span className="font-mono">/@handle</span>.
                      </p>
                    );
                  }
                  return (
                    <p
                      className={cn(
                        'flex items-center gap-1.5 text-[11px] font-medium',
                        hc.available ? 'text-positive' : 'text-destructive',
                      )}
                      role="status"
                    >
                      {hc.available ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>
                        {hc.message}{' '}
                        {hc.available && (
                          <span className="font-mono text-muted-foreground">/@{hc.normalized}</span>
                        )}
                      </span>
                    </p>
                  );
                })()}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="onb-display-name">Display name</Label>
                <Input
                  id="onb-display-name"
                  value={displayName}
                  disabled={saving}
                  aria-invalid={Boolean(errors.displayName)}
                  onChange={(e) => {
                    setDisplayName(e.target.value);
                    if (errors.displayName) setErrors((prev) => ({ ...prev, displayName: undefined }));
                  }}
                  placeholder="Maya Okafor"
                />
                {errors.displayName && (
                  <p className="text-xs font-medium text-destructive" role="alert">
                    {errors.displayName}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="onb-bio">Short biography</Label>
              <textarea
                id="onb-bio"
                rows={3}
                value={bio}
                disabled={saving}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell visitors what you create, produce, or represent."
                className="flex w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="onb-location">Location</Label>
                <Input
                  id="onb-location"
                  value={location}
                  disabled={saving}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="London, UK"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="onb-website">Website</Label>
                <Input
                  id="onb-website"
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="onb-categories">Categories</Label>
                <Input
                  id="onb-categories"
                  value={categoriesInput}
                  disabled={saving}
                  onChange={(e) => setCategoriesInput(e.target.value)}
                  placeholder="Video Production"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="onb-niches">Niches</Label>
                <Input
                  id="onb-niches"
                  value={nichesInput}
                  disabled={saving}
                  onChange={(e) => setNichesInput(e.target.value)}
                  placeholder="Design, Tech"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="onb-genres">Genres</Label>
                <Input
                  id="onb-genres"
                  value={genresInput}
                  disabled={saving}
                  onChange={(e) => setGenresInput(e.target.value)}
                  placeholder="Indie, Ambient"
                />
              </div>
            </div>

            {/* Avatar, Banner & External Links */}
            <AvatarBannerPicker
              avatarUrl={avatarUrl}
              bannerUrl={bannerUrl}
              displayName={displayName || session.displayName || 'Member'}
              onAvatarChange={(next) => {
                setAvatarUrl(next);
                onComplete({ avatarUrl: next });
              }}
              onBannerChange={(next) => {
                setBannerUrl(next);
                onComplete({ bannerUrl: next });
              }}
              disabled={saving}
            />

            <ExternalLinksEditor
              links={externalLinks}
              onChange={setExternalLinks}
              disabled={saving}
            />

            <Button type="submit" size="lg" className="w-full" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Saving profile...</span>
                </>
              ) : (
                <>
                  <span>Complete Onboarding</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </Button>
          </form>
        </Card>

        {/* Live public projection preview */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
          <p className="text-xs font-semibold text-muted-foreground">Live Public Profile Preview</p>
          <ProfileCard
            profile={toPublicPreview(previewSession)}
            onViewProfile={() => toast.info('This is a live preview of your public profile card.')}
          />
          <p className="text-xs text-muted-foreground">
            Only these public projection fields are visible to guests. Private email, security
            settings, and Google OAuth links never appear here.
          </p>
        </aside>
      </div>
    </div>
  );
}
