import { ArrowUpRight, Globe, MapPin } from 'lucide-react';
import type { PublicProfile } from '@/src/types/discovery';
import { FAMILY_LABELS, SUBTYPE_LABELS } from '@/src/data/profiles';
import { Card } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Avatar, SafeImage } from '@/src/components/ui/controls';
import { formatDomain } from '@/src/lib/discovery';
import { cn } from '@/src/lib/utils';

interface ProfileCardProps {
  profile: PublicProfile;
  onViewProfile: (username: string) => void;
  compact?: boolean;
  className?: string;
}

/**
 * Reusable public profile card with subtype-aware metadata.
 * Renders clean unboxed text separators (no static pill badge clutter).
 * Never exposes private fields.
 */
export function ProfileCard({
  profile,
  onViewProfile,
  compact = false,
  className,
}: ProfileCardProps) {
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
            ? profile.businessInfo.industry
            : profile.specialties?.[0] ?? null;

  return (
    <Card
      className={cn(
        'group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-shadow duration-200 hover:shadow-md',
        className,
      )}
    >
      {/* Banner */}
      <button
        type="button"
        onClick={() => onViewProfile(profile.username)}
        className={cn(
          'relative w-full overflow-hidden bg-secondary text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
          compact ? 'h-24' : 'h-28',
        )}
        aria-label={`View ${profile.displayName}'s profile`}
      >
        <SafeImage
          src={profile.bannerUrl}
          alt={`${profile.displayName} profile banner`}
          fallbackTitle={profile.displayName}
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
            <span className={profile.family === 'creative' ? 'text-primary font-semibold' : 'text-positive font-semibold'}>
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

        <p className={cn('text-sm leading-relaxed text-muted-foreground', compact ? 'line-clamp-2' : 'line-clamp-3')}>
          {profile.shortBio}
        </p>

        {/* Clean unboxed taxonomy & subtype metadata */}
        <dl className="space-y-2 border-t border-border pt-3 text-xs">
          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-muted-foreground shrink-0">Category</dt>
            <dd className="font-medium text-foreground text-right truncate">{profile.primaryCategory}</dd>
          </div>
          {tagValues.length > 0 && (
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-muted-foreground shrink-0">
                {profile.subtype === 'musician' || profile.subtype === 'record_label' ? 'Genres' : 'Niches'}
              </dt>
              <dd className="font-medium text-foreground text-right truncate">
                {tagValues.slice(0, 3).join(' · ')}
              </dd>
            </div>
          )}
          {!compact && subtypeDetail && (
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-muted-foreground shrink-0">Focus</dt>
              <dd className="text-foreground/85 text-right truncate">{subtypeDetail}</dd>
            </div>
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

        {/* Action */}
        <div className="mt-auto pt-2">
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-between"
            onClick={() => onViewProfile(profile.username)}
          >
            <span>View Profile</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
