import {
  BadgeCheck,
  BarChart3,
  Briefcase,
  CalendarCheck,
  Disc3,
  ExternalLink,
  HeartHandshake,
  Music2,
  Repeat,
  ShoppingBag,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import type { MonetizationEntry, PublicProfile } from '@/src/types/discovery';
import { resolvePublicProfileDomain } from '@/src/features/discovery/lib/publicProfileDomain';
import { Card } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { SafeImage } from '@/src/components/ui/controls';
import { cn } from '@/src/lib/utils';

interface ProfileDetailSectionsProps {
  profile: PublicProfile;
}

const MONETIZATION_ICONS: Record<MonetizationEntry['kind'], typeof Wallet> = {
  tip: Wallet,
  donation: HeartHandshake,
  booking: CalendarCheck,
  subscription: Repeat,
};

/**
 * Renders the unified 12-group PublicProfile sections on /@username pages:
 * - Audience insights (followers, subscribers, available analytics)
 * - Skills presentation (public talents & professions)
 * - Professional subtype info (Creator, Musician, Brand, Agency, Record Label)
 * - Portfolio (work samples, achievements, project showcases)
 * - Social connections (connected social & music platforms)
 * - Storefront presentation (public products & services)
 * - Monetization presentation (tip, donation, booking, subscription entry points)
 */
export function ProfileDetailSections({ profile }: ProfileDetailSectionsProps) {
  const domain = resolvePublicProfileDomain(profile);
  const enabledMonetization = domain.monetization.filter((m) => m.enabled);
  const isCompact = domain.appearance.layout === 'compact';

  const showcaseHeading =
    profile.subtype === 'musician'
      ? 'Public Music Showcase & Achievements'
      : profile.subtype === 'record_label'
        ? 'Public Catalog Highlights'
        : profile.subtype === 'agency'
          ? 'Selected Public Work & Case Studies'
          : profile.subtype === 'brand'
            ? 'Featured Public Releases'
            : 'Public Portfolio & Achievements';

  return (
    <div className={cn(isCompact ? 'space-y-6' : 'space-y-8')}>
      {/* 7. Audience Insights */}
      {domain.audienceInsights.showPublicAnalytics && (
        <section aria-labelledby="audience-insights" className="space-y-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 id="audience-insights" className="font-display text-xl font-bold text-foreground">
              Audience Insights
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Card className="p-4 space-y-1">
              <p className="text-[11px] font-semibold text-muted-foreground">Public Followers</p>
              <p className="font-mono text-xl font-extrabold tabular-nums text-foreground">
                {domain.audienceInsights.followersLabel}
              </p>
            </Card>
            <Card className="p-4 space-y-1">
              <p className="text-[11px] font-semibold text-muted-foreground">Subscribers</p>
              <p className="font-mono text-xl font-extrabold tabular-nums text-foreground">
                {domain.audienceInsights.subscribersLabel}
              </p>
            </Card>
            {domain.audienceInsights.engagementRateLabel && (
              <Card className="p-4 space-y-1">
                <p className="text-[11px] font-semibold text-muted-foreground">Avg Engagement</p>
                <p className="font-mono text-xl font-extrabold tabular-nums text-positive">
                  {domain.audienceInsights.engagementRateLabel}
                </p>
              </Card>
            )}
            {domain.audienceInsights.topRegionLabel && (
              <Card className="p-4 space-y-1">
                <p className="text-[11px] font-semibold text-muted-foreground">Top Audience Region</p>
                <p className="truncate text-sm font-bold text-foreground pt-1">
                  {domain.audienceInsights.topRegionLabel}
                </p>
              </Card>
            )}
          </div>
        </section>
      )}

      {/* 4. Skills Presentation */}
      {domain.skills.length > 0 && (
        <section aria-labelledby="public-skills" className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 id="public-skills" className="font-display text-xl font-bold text-foreground">
              Skills &amp; Talents
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {domain.skills.map((skill) => (
              <Card key={skill} className="px-4 py-3 text-xs font-semibold text-foreground">
                {skill}
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* 3. Subtype-specific Professional Information */}
      {profile.subtype === 'musician' && profile.musicInfo && (
        <section aria-labelledby="artist-info" className="space-y-3">
          <h2 id="artist-info" className="font-display text-xl font-bold text-foreground">
            Artist Information
          </h2>
          <Card className="p-5 sm:p-6">
            <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Primary Role</dt>
                <dd className="mt-1 font-semibold text-foreground">{profile.musicInfo.primaryRole}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Featured Release</dt>
                <dd className="mt-1 font-semibold text-foreground">
                  {profile.musicInfo.featuredReleaseTitle} ({profile.musicInfo.featuredReleaseYear})
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Documented Releases</dt>
                <dd className="mt-1 font-mono font-semibold tabular-nums text-foreground">
                  {profile.musicInfo.releaseCount}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Label Affiliation</dt>
                <dd className="mt-1 font-semibold text-foreground">
                  {profile.musicInfo.labelAffiliation ?? 'Independent'}
                </dd>
              </div>
            </dl>
          </Card>
        </section>
      )}

      {profile.subtype === 'agency' && profile.services && profile.services.length > 0 && (
        <section aria-labelledby="agency-services" className="space-y-3">
          <h2 id="agency-services" className="font-display text-xl font-bold text-foreground">
            Services &amp; Specialization
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {profile.services.map((service) => (
              <Card key={service} className="p-4 text-sm font-medium text-foreground">
                {service}
              </Card>
            ))}
          </div>
        </section>
      )}

      {profile.subtype === 'record_label' && profile.catalogFocus && profile.catalogFocus.length > 0 && (
        <section aria-labelledby="label-focus" className="space-y-3">
          <h2 id="label-focus" className="font-display text-xl font-bold text-foreground">
            Label Identity &amp; Music Focus
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {profile.catalogFocus.map((focus) => (
              <Card key={focus} className="flex items-start gap-3 p-4">
                <Disc3 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="text-sm font-medium text-foreground">{focus}</span>
              </Card>
            ))}
          </div>
        </section>
      )}

      {profile.family === 'business' && profile.businessInfo && (
        <section aria-labelledby="business-info" className="space-y-3">
          <h2 id="business-info" className="font-display text-xl font-bold text-foreground">
            Public Business Information
          </h2>
          <Card className="p-5 sm:p-6 space-y-4">
            <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Industry</dt>
                <dd className="mt-1 font-semibold text-foreground">{profile.businessInfo.industry}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Founded</dt>
                <dd className="mt-1 font-mono font-semibold tabular-nums text-foreground">
                  {profile.businessInfo.foundedYear}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Service Regions</dt>
                <dd className="mt-1 font-semibold text-foreground">
                  {profile.businessInfo.serviceRegions.join(', ')}
                </dd>
              </div>
              {profile.businessInfo.teamSizeRange && (
                <div>
                  <dt className="text-xs text-muted-foreground">Team Range</dt>
                  <dd className="mt-1 font-mono font-semibold tabular-nums text-foreground">
                    {profile.businessInfo.teamSizeRange}
                  </dd>
                </div>
              )}
            </dl>
            {profile.businessInfo.publicInquiryNote && (
              <p className="border-t border-border pt-4 text-sm text-muted-foreground">
                {profile.businessInfo.publicInquiryNote}
              </p>
            )}
          </Card>
        </section>
      )}

      {/* 5. Portfolio / Showcase Grid */}
      <section aria-labelledby="public-showcase" className="space-y-4">
        <h2 id="public-showcase" className="font-display text-xl font-bold text-foreground">
          {showcaseHeading}
        </h2>
        {profile.portfolio.length === 0 ? (
          <Card className="p-6 text-sm text-muted-foreground">
            No public showcase items have been published for this demonstration profile yet.
          </Card>
        ) : (
          <div
            className={cn(
              'grid grid-cols-1 gap-5',
              domain.appearance.layout === 'showcase' ? 'md:grid-cols-2' : 'md:grid-cols-2',
            )}
          >
            {profile.portfolio.map((item) => (
              <Card key={item.id} className="overflow-hidden rounded-xl flex flex-col">
                {item.imageUrl && (
                  <div className="aspect-[16/10] w-full overflow-hidden bg-secondary">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.title}
                      fallbackTitle={item.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col gap-2 p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span className="capitalize">{item.type.replace('_', ' ')}</span>
                    <span className="font-mono tabular-nums">{item.year}</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-foreground">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.summary}</p>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-2 text-xs text-muted-foreground">
                    <span>{item.metadata ?? 'Public demonstration entry'}</span>
                    {item.externalUrl && (
                      <a
                        href={item.externalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                      >
                        <span>Open</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* 6. Social & Music Connections */}
      {domain.socialConnections.length > 0 && (
        <section aria-labelledby="social-connections" className="space-y-3">
          <div className="flex items-center gap-2">
            <Music2 className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 id="social-connections" className="font-display text-xl font-bold text-foreground">
              Connected Social &amp; Music Platforms
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {domain.socialConnections.map((conn) => (
              <a
                key={conn.id}
                href={conn.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 hover:border-primary/40 transition-colors"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                    <span>{conn.platform}</span>
                    {conn.connected && (
                      <BadgeCheck className="h-3.5 w-3.5 text-positive shrink-0" aria-hidden="true" />
                    )}
                  </p>
                  <p className="truncate font-mono text-xs text-muted-foreground">{conn.handle}</p>
                </div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground shrink-0">
                  {conn.category}
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* 11. Storefront Presentation (Products & Services) */}
      {domain.storefront.length > 0 && (
        <section aria-labelledby="storefront-presentation" className="space-y-3">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 id="storefront-presentation" className="font-display text-xl font-bold text-foreground">
              Storefront — Products &amp; Services
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {domain.storefront.map((item) => (
              <Card key={item.id} className="p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
                      {item.kind === 'service' ? (
                        <Briefcase className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <ShoppingBag className="h-3 w-3" aria-hidden="true" />
                      )}
                      <span>{item.kind}</span>
                    </p>
                    <h3 className="font-display text-base font-bold text-foreground">
                      {item.title}
                    </h3>
                  </div>
                  <span className="font-mono text-sm font-bold text-foreground shrink-0">
                    {item.priceLabel}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{item.summary}</p>
                <div className="mt-auto pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      toast.info(`Preview storefront inquiry opened for "${item.title}".`)
                    }
                  >
                    {item.kind === 'service' ? 'Inquire about service' : 'View product details'}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* 12. Monetization Presentation (Tip, Donation, Booking, Subscription) */}
      {enabledMonetization.length > 0 && (
        <section aria-labelledby="monetization-presentation" className="space-y-3">
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 id="monetization-presentation" className="font-display text-xl font-bold text-foreground">
              Support, Bookings &amp; Subscriptions
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {enabledMonetization.map((entry) => {
              const Icon = MONETIZATION_ICONS[entry.kind];
              return (
                <Card key={entry.id} className="p-5 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <Icon className="mt-0.5 h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <h3 className="font-display text-sm font-bold text-foreground">
                          {entry.label}
                        </h3>
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          {entry.kind}
                        </p>
                      </div>
                    </div>
                    {entry.priceLabel && (
                      <span className="font-mono text-xs font-semibold text-foreground shrink-0">
                        {entry.priceLabel}
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {entry.description}
                  </p>
                  <div className="mt-auto pt-1">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        toast.info(
                          `${entry.label} entry point opened in preview mode (no real payment processed).`,
                        )
                      }
                    >
                      {entry.ctaLabel}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
