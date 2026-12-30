import * as React from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Languages,
  Mail,
  MapPin,
  Share2,
} from 'lucide-react';
import { toast } from 'sonner';
import type { PublicProfile } from '@/src/types/discovery';
import { FAMILY_LABELS, PUBLIC_PROFILES, SUBTYPE_LABELS } from '@/src/features/discovery/data/profiles';
import { resolvePublicProfileDomain } from '@/src/features/discovery/lib/publicProfileDomain';
import { Card } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Avatar, SafeImage } from '@/src/components/ui/controls';
import { ProfileDetailSections } from '@/src/features/discovery/components/ProfileDetailSections';
import { ShareProfileModal } from '@/src/features/discovery/components/ShareProfileModal';
import { ProfileCard } from '@/src/features/discovery/components/ProfileCard';
import { copyTextWithFallback, formatDomain, formatShortDate } from '@/src/features/discovery/lib/discovery';
import { getShareableProfileUrl } from '@/src/lib/seo';

interface ProfileDetailPageProps {
  profile: PublicProfile;
  saved?: boolean;
  savedUsernames?: string[];
  onToggleSave?: (username: string) => void;
  onBackToExplore: () => void;
  onViewProfile: (username: string) => void;
}

export function ProfileDetailPage({
  profile,
  saved = false,
  savedUsernames = [],
  onToggleSave,
  onBackToExplore,
  onViewProfile,
}: ProfileDetailPageProps) {
  const [shareOpen, setShareOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const shareUrl = getShareableProfileUrl(profile.username);
  const domain = resolvePublicProfileDomain(profile);
  const related = PUBLIC_PROFILES.filter(
    (item) => item.id !== profile.id && item.family === profile.family,
  ).slice(0, 3);

  const handleQuickCopy = async () => {
    const ok = await copyTextWithFallback(shareUrl);
    if (ok) {
      setCopied(true);
      toast.success('Profile URL copied to clipboard.');
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      setShareOpen(true);
    }
  };

  return (
    <div className="pb-16">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBackToExplore}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Explore</span>
          </button>
          <p className="hidden sm:block text-xs text-muted-foreground font-mono">
            /@{profile.username}
          </p>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="aspect-[3/1] max-h-80 w-full bg-secondary overflow-hidden border-b border-border">
        <SafeImage
          src={profile.bannerUrl}
          alt={`${profile.displayName} banner`}
          fallbackTitle="No banner"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Main Profile Content */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="relative -mt-12 sm:-mt-16 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between pb-6 border-b border-border">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="inline-flex self-start rounded-full bg-background p-1.5 shadow-sm border border-border">
              <Avatar
                src={profile.avatarUrl}
                name={profile.displayName}
                size="lg"
                className="h-24 w-24 sm:h-28 sm:w-28 text-2xl"
              />
            </div>
            <div className="space-y-1 sm:pb-1">
              <p className="text-xs font-medium text-muted-foreground">
                <span>{FAMILY_LABELS[profile.family]}</span>
                <span aria-hidden="true" className="mx-1.5">/</span>
                <span className={profile.family === 'creative' ? 'text-primary font-semibold' : 'text-positive font-semibold'}>
                  {SUBTYPE_LABELS[profile.subtype]}
                </span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span>Demonstration profile</span>
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                  {profile.displayName}
                </h1>
                {domain.verification.status !== 'unverified' && (
                  <span
                    className="inline-flex items-center gap-1 rounded-md border border-positive/30 bg-positive/10 px-2 py-0.5 text-[11px] font-semibold text-positive"
                    title={
                      domain.verification.verifiedSince
                        ? `${domain.verification.label} since ${domain.verification.verifiedSince}`
                        : domain.verification.label
                    }
                  >
                    <BadgeCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{domain.verification.label}</span>
                  </span>
                )}
              </div>
              <p className="font-mono text-sm text-muted-foreground">
                {profile.handle}
                <span className="mx-2 opacity-50">·</span>
                <span className="capitalize font-sans text-xs">
                  {domain.appearance.layout} layout · {domain.appearance.theme} theme
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:pb-1">
            {onToggleSave && (
              <Button
                variant={saved ? 'secondary' : 'outline'}
                size="sm"
                aria-pressed={saved}
                onClick={() => onToggleSave(profile.username)}
                className={saved ? 'border-warning/40 text-warning' : undefined}
              >
                <Bookmark
                  className={saved ? 'h-4 w-4 fill-current' : 'h-4 w-4'}
                  aria-hidden="true"
                />
                <span>{saved ? 'Saved' : 'Save'}</span>
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => void handleQuickCopy()}>
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-positive" aria-hidden="true" />
                  <span>Copied Link</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy URL</span>
                </>
              )}
            </Button>
            <Button size="sm" onClick={() => setShareOpen(true)}>
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span>Share Profile</span>
            </Button>
          </div>
        </div>

        {/* Two-column Details + Subtype Sections */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Primary Column */}
          <div className="lg:col-span-8 space-y-8">
            <section aria-labelledby="profile-bio" className="space-y-3">
              <h2 id="profile-bio" className="font-display text-xl font-bold text-foreground">
                About {profile.displayName}
              </h2>
              <p className="text-base leading-relaxed text-muted-foreground">{profile.biography}</p>
            </section>

            <ProfileDetailSections profile={profile} />
          </div>

          {/* Public Sidebar Column */}
          <aside className="lg:col-span-4 space-y-5">
            <Card className="p-5 space-y-5">
              <h2 className="font-display text-base font-bold text-foreground">Public Details</h2>

              <dl className="space-y-3.5 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Categories</dt>
                  <dd className="mt-1 font-medium text-foreground">
                    {profile.categories.join(' · ')}
                  </dd>
                </div>

                {profile.niches.length > 0 && (
                  <div>
                    <dt className="text-xs text-muted-foreground">Niches</dt>
                    <dd className="mt-1 font-medium text-foreground">
                      {profile.niches.join(' · ')}
                    </dd>
                  </div>
                )}

                {profile.genres.length > 0 && (
                  <div>
                    <dt className="text-xs text-muted-foreground">Genres</dt>
                    <dd className="mt-1 font-medium text-foreground">
                      {profile.genres.join(' · ')}
                    </dd>
                  </div>
                )}

                {profile.locationVisible && profile.location && (
                  <div className="flex items-start gap-2 pt-1 border-t border-border">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-muted-foreground">Location</dt>
                      <dd className="font-medium text-foreground">{profile.location}</dd>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-2">
                  <Languages className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-muted-foreground">Languages</dt>
                    <dd className="font-medium text-foreground">{profile.languages.join(', ')}</dd>
                  </div>
                </div>

                {profile.website && (
                  <div className="flex items-start gap-2">
                    <Globe className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <div className="min-w-0">
                      <dt className="text-xs text-muted-foreground">Website</dt>
                      <dd>
                        <a
                          href={profile.website}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-primary hover:underline truncate block"
                        >
                          {formatDomain(profile.website)}
                        </a>
                      </dd>
                    </div>
                  </div>
                )}
              </dl>

              {profile.externalLinks.length > 0 && (
                <div className="border-t border-border pt-4 space-y-2">
                  <h3 className="text-xs font-semibold text-muted-foreground">Public Links</h3>
                  <ul className="space-y-2">
                    {profile.externalLinks.map((lnk) => (
                      <li key={lnk.id}>
                        <a
                          href={lnk.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
                        >
                          <span>{lnk.label}</span>
                          <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="border-t border-border pt-3 text-xs text-muted-foreground">
                Updated {formatShortDate(profile.updatedAt)} · Only intentionally public profile
                information is displayed.
              </p>
            </Card>

            {/* 10. Public Contact & Business Inquiries */}
            <Card className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-foreground">
                  Business Inquiries &amp; Contact
                </h2>
                <Mail className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
              </div>
              <p className="text-xs font-semibold text-positive">
                {domain.contact.openForInquiries
                  ? 'Open for public inquiries'
                  : 'Inquiries currently paused'}
              </p>
              {domain.contact.responseNote && (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {domain.contact.responseNote}
                </p>
              )}
              <dl className="space-y-2 border-t border-border pt-3 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Preferred method</dt>
                  <dd className="font-semibold capitalize text-foreground">
                    {domain.contact.preferredMethod.replace('_', ' ')}
                  </dd>
                </div>
                {domain.contact.publicBusinessEmail && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Public email</dt>
                    <dd className="truncate font-mono text-primary">
                      {domain.contact.publicBusinessEmail}
                    </dd>
                  </div>
                )}
              </dl>
              {domain.contact.openForInquiries && (
                <Button
                  type="button"
                  size="sm"
                  className="w-full"
                  onClick={() =>
                    toast.info(
                      `Public inquiry dialog opened for ${profile.displayName} (preview mode).`,
                    )
                  }
                >
                  Send business inquiry
                </Button>
              )}
            </Card>
          </aside>
        </div>

        {/* Related Profiles */}
        {related.length > 0 && (
          <section aria-labelledby="related-profiles" className="mt-16 space-y-5 border-t border-border pt-12">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="related-profiles" className="font-display text-2xl font-bold text-foreground">
                More {FAMILY_LABELS[profile.family]} Profiles
              </h2>
              <button
                type="button"
                onClick={onBackToExplore}
                className="text-sm font-semibold text-primary hover:underline cursor-pointer"
              >
                View all profiles
              </button>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {related.map((item) => (
                <ProfileCard
                  key={item.id}
                  profile={item}
                  compact
                  saved={savedUsernames.includes(item.username.toLowerCase())}
                  onToggleSave={onToggleSave}
                  onViewProfile={onViewProfile}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <ShareProfileModal open={shareOpen} onOpenChange={setShareOpen} profile={profile} />
    </div>
  );
}
