import { Disc3, ExternalLink } from 'lucide-react';
import type { PublicProfile } from '@/src/types/discovery';
import { Card } from '@/src/components/ui/card';
import { SafeImage } from '@/src/components/ui/controls';

interface ProfileDetailSectionsProps {
  profile: PublicProfile;
}

/**
 * Renders subtype-specific sections on public /@username profile pages:
 * - Creator: content specialties, niches, public portfolio
 * - Musician: music genres, artist info, public music showcase
 * - Brand: business description, industry, public brand information
 * - Agency: services, specialization, public case studies
 * - Record Label: label identity, music focus, public catalog highlights
 */
export function ProfileDetailSections({ profile }: ProfileDetailSectionsProps) {
  const showcaseHeading =
    profile.subtype === 'musician'
      ? 'Public Music Showcase'
      : profile.subtype === 'record_label'
        ? 'Public Catalog Highlights'
        : profile.subtype === 'agency'
          ? 'Selected Public Work'
          : profile.subtype === 'brand'
            ? 'Featured Public Releases'
            : 'Public Portfolio';

  return (
    <div className="space-y-8">
      {/* Subtype-specific Overview Block */}
      {profile.subtype === 'creator' && profile.specialties && profile.specialties.length > 0 && (
        <section aria-labelledby="creator-specialties" className="space-y-3">
          <h2 id="creator-specialties" className="font-display text-xl font-bold text-foreground">
            Content Specialties
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {profile.specialties.map((item) => (
              <Card key={item} className="p-4 text-sm font-medium text-foreground">
                {item}
              </Card>
            ))}
          </div>
        </section>
      )}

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
            Services & Specialization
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
            Label Identity & Music Focus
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

      {/* Public Business Info for Brand / Agency / Record Label */}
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

      {/* Portfolio / Showcase Grid */}
      <section aria-labelledby="public-showcase" className="space-y-4">
        <h2 id="public-showcase" className="font-display text-xl font-bold text-foreground">
          {showcaseHeading}
        </h2>
        {profile.portfolio.length === 0 ? (
          <Card className="p-6 text-sm text-muted-foreground">
            No public showcase items have been published for this demonstration profile yet.
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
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
    </div>
  );
}
