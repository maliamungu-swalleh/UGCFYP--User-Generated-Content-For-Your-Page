import { ArrowUpRight, Bookmark, Check, Copy, Globe, MapPin } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import type { PublicProfile } from '@/src/types/discovery';
import { FAMILY_LABELS, SUBTYPE_LABELS } from '@/src/features/discovery/data/profiles';
import { Card } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Avatar, SafeImage } from '@/src/components/ui/controls';
import { copyTextWithFallback, formatDomain, formatShortDate } from '@/src/features/discovery/lib/discovery';
import { getShareableProfileUrl } from '@/src/lib/seo';
import { cn } from '@/src/lib/utils';

interface ProfileCardProps {
  profile: PublicProfile;
  onViewProfile: (username: string) => void;
  compact?: boolean;
  saved?: boolean;
  onToggleSave?: (username: string) => void;
  className?: string;
}

/**
 * Reusable public profile card with complete subtype-aware metadata,
 * bookmark toggle, and quick copy URL action.
 * Renders clean unboxed text separators (no static pill badge clutter).
 * Never exposes private fields.
 */
export function ProfileCard({
  profile,
  onViewProfile,
  compact = false,
  saved = false,
  onToggleSave,
  className,
}: ProfileCardProps) {
  const [copied, setCopied] = React.useState(false);

  const familyLabel = FAMILY_LABELS[profile.family];
  const subtypeLabel = SUBTYPE_LABELS[profile.subtype];

  const tagValues =
    profile.subtype === 'musician' || profile.subtype === 'record_label'
      ? profile.genres.length > 0
        ? profile.genres
        : profile.niches
      : profile.niches;

  const subtypeDetail =
    profile.subtype === 'musician' && profile.musicInfo
      ? `${profile.musicInfo.primaryRole} · ${profile.musicInfo.releaseCount} releases`
      : profile.subtype === 'agency' && profile.services?.[0]
        ? profile.services[0]
        : profile.subtype === 'record_label' && profile.catalogFocus?.[0]
          ? profile.catalogFocus[0]
          : profile.subtype === 'brand' && profile.businessInfo
            ? `${profile.businessInfo.industry} (est. ${profile.businessInfo.foundedYear})`
            : profile.specialties?.[0] ?? null;

  const handleCopyLink = async () => {
    const ok = await copyTextWithFallback(getShareableProfileUrl(profile.username));
    if (ok) {
      setCopied(true);
      toast.success(`Copied ${profile.handle} profile link.`);
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      toast.info(`Profile link: /@${profile.username}`);
    }
  };

  return (
    <Card
      className={cn(
        'group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-shadow duration-200 hover:shadow-md',
        className,
      )}
    >
      {/* 3:1 Banner */}
      <button
        type="button"
        onClick={() => onViewProfile(profile.username)}
        className="relative aspect-[3/1] w-full overflow-hidden bg-secondary text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        aria-label={`View ${profile.displayName}'s profile`}
      >
        <SafeImage
          src={profile.bannerUrl}
          alt={`${profile.displayName} profile banner`}
          fallbackTitle="No banner"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-3.5 p-5">
        <div className="flex items-start justify-between gap-3 -mt-10 relative z-10">
          <div className="rounded-full bg-card p-1 shadow-xs border border-border">
            <Avatar src={profile.avatarUrl} name={profile.displayName} size="lg" />
          </div>
          <span className="mt-8 text-xs font-medium text-muted-foreground whitespace-nowrap">
            <span>{familyLabel}</span>
            <span aria-hidden="true" className="mx-1.5">/</span>
            <span
              className={
                profile.family === 'creative'
                  ? 'text-primary font-semibold'
                  : 'text-positive font-semibold'
              }
            >
              {subtypeLabel}
            </span>
          </span>
        </div>

        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onViewProfile(profile.username)}
            className="text-left font-display text-lg font-bold tracking-tight text-foreground hover:text-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
          >
            {profile.displayName}
          </button>
          <p className="font-mono text-xs text-muted-foreground">{profile.handle}</p>
        </div>

        <p
          className={cn(
            'text-sm leading-relaxed text-muted-foreground',
            compact ? 'line-clamp-2' : 'line-clamp-3',
          )}
        >
          {profile.shortBio}
        </p>

        {/* Complete unboxed taxonomy & subtype metadata */}
        <dl className="space-y-2 border-t border-border pt-3 text-xs">
          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-muted-foreground shrink-0">Category</dt>
            <dd className="font-medium text-foreground text-right truncate">
              {profile.primaryCategory}
            </dd>
          </div>
          {tagValues.length > 0 && (
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-muted-foreground shrink-0">
                {profile.subtype === 'musician' || profile.subtype === 'record_label'
                  ? 'Genres'
                  : 'Niches'}
              </dt>
              <dd className="font-medium text-foreground text-right truncate">
                {tagValues.slice(0, 3).join(' · ')}
              </dd>
            </div>
          )}
          {subtypeDetail && (
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-muted-foreground shrink-0">Focus</dt>
              <dd className="text-foreground/85 text-right truncate">{subtypeDetail}</dd>
            </div>
          )}
          {!compact && (
            <>
              <div className="flex items-baseline justify-between gap-2">
                <dt className="text-muted-foreground shrink-0">Languages</dt>
                <dd className="text-foreground/85 text-right truncate">
                  {profile.languages.join(', ')}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <dt className="text-muted-foreground shrink-0">Showcase</dt>
                <dd className="font-mono tabular-nums text-foreground/85 text-right">
                  {profile.portfolio.length}{' '}
                  {profile.portfolio.length === 1 ? 'entry' : 'entries'}
                  <span aria-hidden="true" className="mx-1.5 text-muted-foreground">·</span>
                  <span className="font-sans text-muted-foreground">
                    {formatShortDate(profile.updatedAt)}
                  </span>
                </dd>
              </div>
            </>
          )}
        </dl>

        {/* Public Location & Website */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          {profile.locationVisible && profile.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{profile.location}</span>
            </span>
          )}
          {profile.website && (
            <a
              href={profile.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-primary hover:underline truncate max-w-[180px]"
            >
              <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{formatDomain(profile.website)}</span>
            </a>
          )}
        </div>

        {/* Complete Card Actions */}
        <div className="mt-auto flex items-center gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 justify-between"
            onClick={() => onViewProfile(profile.username)}
          >
            <span>View Profile</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleCopyLink()}
            aria-label={`Copy link for ${profile.displayName}`}
            title="Copy profile URL"
            className="px-2.5 shrink-0"
          >
            {copied ? (
              <Check className="h-4 w-4 text-positive" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
          </Button>
          {onToggleSave && (
            <Button
              type="button"
              variant={saved ? 'secondary' : 'outline'}
              size="sm"
              aria-pressed={saved}
              aria-label={saved ? `Remove ${profile.displayName} from saved` : `Save ${profile.displayName}`}
              title={saved ? 'Saved listing' : 'Save listing'}
              onClick={() => onToggleSave(profile.username)}
              className={cn('px-2.5 shrink-0', saved && 'text-warning border-warning/40')}
            >
              <Bookmark className={cn('h-4 w-4', saved && 'fill-current')} aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
