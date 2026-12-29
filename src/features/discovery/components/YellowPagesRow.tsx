import * as React from 'react';
import { ArrowUpRight, Bookmark, Check, Copy, Globe, Languages, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import type { PublicProfile } from '@/src/types/discovery';
import { FAMILY_LABELS, SUBTYPE_LABELS } from '@/src/features/discovery/data/profiles';
import { Button } from '@/src/components/ui/button';
import { Avatar } from '@/src/components/ui/controls';
import { copyTextWithFallback, formatDomain } from '@/src/features/discovery/lib/discovery';
import { getShareableProfileUrl } from '@/src/lib/seo';
import { cn } from '@/src/lib/utils';

interface YellowPagesRowProps {
  profile: PublicProfile;
  saved?: boolean;
  onToggleSave?: (username: string) => void;
  onViewProfile: (username: string) => void;
  onSelectCategory?: (category: string) => void;
}

/**
 * Compact, scannable Yellow Pages directory listing row.
 * Exposes only intentionally public fields with zero static pill clutter.
 */
export function YellowPagesRow({
  profile,
  saved = false,
  onToggleSave,
  onViewProfile,
  onSelectCategory,
}: YellowPagesRowProps) {
  const [copied, setCopied] = React.useState(false);

  const familyLabel = FAMILY_LABELS[profile.family];
  const subtypeLabel = SUBTYPE_LABELS[profile.subtype];

  const primaryFocus =
    profile.subtype === 'musician' && profile.musicInfo
      ? `${profile.musicInfo.primaryRole} · ${profile.musicInfo.releaseCount} releases`
      : profile.subtype === 'agency' && profile.services?.[0]
        ? profile.services[0]
        : profile.subtype === 'record_label' && profile.catalogFocus?.[0]
          ? profile.catalogFocus[0]
          : profile.businessInfo
            ? `${profile.businessInfo.industry} (est. ${profile.businessInfo.foundedYear})`
            : profile.specialties?.[0] ?? profile.categories.slice(0, 2).join(' · ');

  const inquiryHint =
    profile.businessInfo?.publicInquiryNote ??
    profile.shortBio;

  const handleCopy = async () => {
    const ok = await copyTextWithFallback(getShareableProfileUrl(profile.username));
    if (ok) {
      setCopied(true);
      toast.success(`Copied ${profile.handle} link.`);
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      toast.info(`Profile link: /@${profile.username}`);
    }
  };

  return (
    <article className="flex flex-col gap-4 p-5 sm:p-6 transition-colors hover:bg-secondary/35 lg:flex-row lg:items-start lg:justify-between">
      {/* Left: Identity + Listing details */}
      <div className="flex items-start gap-4 min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onViewProfile(profile.username)}
          className="shrink-0 cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`Open ${profile.displayName}`}
        >
          <Avatar src={profile.avatarUrl} name={profile.displayName} size={48} />
        </button>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <button
              type="button"
              onClick={() => onViewProfile(profile.username)}
              className="font-display text-lg font-bold tracking-tight text-foreground hover:text-primary transition-colors text-left cursor-pointer"
            >
              {profile.displayName}
            </button>
            <span className="font-mono text-xs text-muted-foreground">{profile.handle}</span>
          </div>

          <p className="text-xs font-medium text-muted-foreground">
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
            <span aria-hidden="true" className="mx-1.5">·</span>
            {onSelectCategory ? (
              <button
                type="button"
                onClick={() => onSelectCategory(profile.primaryCategory)}
                className="font-semibold text-foreground hover:text-primary hover:underline cursor-pointer"
              >
                {profile.primaryCategory}
              </button>
            ) : (
              <span className="font-semibold text-foreground">{profile.primaryCategory}</span>
            )}
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span className="font-mono tabular-nums">
              {profile.portfolio.length} {profile.portfolio.length === 1 ? 'showcase' : 'showcases'}
            </span>
          </p>

          <p className="text-sm leading-relaxed text-muted-foreground line-clamp-2 max-w-3xl">
            {inquiryHint}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-muted-foreground">
            {profile.locationVisible && profile.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{profile.location}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Languages className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{profile.languages.join(', ')}</span>
            </span>
            {profile.website && (
              <a
                href={profile.website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{formatDomain(profile.website)}</span>
              </a>
            )}
            <span className="hidden sm:inline text-foreground/80">
              {primaryFocus}
            </span>
          </div>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex flex-wrap items-center gap-2 shrink-0 lg:self-center">
        {onToggleSave && (
          <Button
            type="button"
            variant={saved ? 'secondary' : 'outline'}
            size="sm"
            aria-pressed={saved}
            aria-label={saved ? `Remove ${profile.displayName} from saved` : `Save ${profile.displayName}`}
            onClick={() => onToggleSave(profile.username)}
            className={cn(saved && 'text-warning border-warning/40')}
          >
            <Bookmark className={cn('h-4 w-4', saved && 'fill-current')} aria-hidden="true" />
            <span>{saved ? 'Saved' : 'Save'}</span>
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void handleCopy()}
          aria-label={`Copy link for ${profile.displayName}`}
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-positive" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>Link</span>
            </>
          )}
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={() => onViewProfile(profile.username)}
        >
          <span>View</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </article>
  );
}
