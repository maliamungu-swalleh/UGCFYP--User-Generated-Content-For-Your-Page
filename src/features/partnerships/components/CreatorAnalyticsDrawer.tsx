import {
  BadgeCheck,
  Clock,
  Globe,
  MapPin,
  Repeat,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  formatCompactNumber,
  type CreatorAnalyticsProfile,
} from '@/src/features/partnerships/lib/partnershipsStore';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Avatar } from '@/src/components/ui/controls';
import { Button } from '@/src/components/ui/button';
import { cn } from '@/src/lib/utils';

interface CreatorAnalyticsDrawerProps {
  creator: CreatorAnalyticsProfile | null;
  onClose: () => void;
  onStartPartnership: (creator: CreatorAnalyticsProfile) => void;
  onViewPublicProfile?: (username: string) => void;
}

export function CreatorAnalyticsDrawer({
  creator,
  onClose,
  onStartPartnership,
  onViewPublicProfile,
}: CreatorAnalyticsDrawerProps) {
  if (!creator) return null;

  return (
    <AdaptiveModal
      open={Boolean(creator)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={creator.displayName}
      description={`@${creator.username} · ${creator.subtypeLabel} · ${creator.primaryCategory}`}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-6">
        {/* Identity Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <Avatar src={creator.avatarUrl} name={creator.displayName} size="lg" />
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="font-display text-lg font-bold text-foreground truncate">
                  {creator.displayName}
                </h3>
                {creator.verified && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-positive/15 px-1.5 py-0.5 text-[11px] font-semibold text-positive">
                    <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Verified
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {creator.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  {creator.languages.join(', ')}
                </span>
              </div>
            </div>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Rate Range
            </p>
            <p className="font-mono text-base font-bold text-foreground tabular-nums">
              ${creator.rateMinUsd.toLocaleString()}–${creator.rateMaxUsd.toLocaleString()}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Est. CPM ${creator.estCpmUsd.toFixed(2)} · EMV {creator.emvMultiplier}x
            </p>
          </div>
        </div>

        {/* Core Audience Metrics Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Total Followers', value: formatCompactNumber(creator.totalFollowers), icon: Users },
            { label: 'Monthly Reach', value: formatCompactNumber(creator.monthlyReach), icon: Globe },
            { label: 'Engagement Rate', value: `${creator.engagementRate.toFixed(1)}%`, icon: TrendingUp, highlight: true },
            { label: 'Authenticity', value: `${creator.audienceAuthenticity}%`, icon: ShieldCheck },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-xl border border-border bg-secondary/25 p-3 space-y-1"
              >
                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{stat.label}</span>
                </div>
                <p
                  className={cn(
                    'font-mono text-lg font-extrabold tabular-nums',
                    stat.highlight ? 'text-positive' : 'text-foreground',
                  )}
                >
                  {stat.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Platform Breakdown */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Connected Channel Analytics (Preview)
          </h4>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-xs">
              <thead className="bg-secondary/40 text-muted-foreground">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">Platform</th>
                  <th className="px-3.5 py-2.5 font-semibold">Handle</th>
                  <th className="px-3.5 py-2.5 font-semibold text-right">Followers</th>
                  <th className="px-3.5 py-2.5 font-semibold text-right">Eng. Rate</th>
                  <th className="px-3.5 py-2.5 font-semibold text-right">Avg Views</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {creator.platforms.map((pl) => (
                  <tr key={pl.platform}>
                    <td className="px-3.5 py-2.5 font-semibold text-foreground">{pl.platform}</td>
                    <td className="px-3.5 py-2.5 font-mono text-muted-foreground">{pl.handle}</td>
                    <td className="px-3.5 py-2.5 font-mono text-right tabular-nums">
                      {formatCompactNumber(pl.followers)}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono text-right font-semibold text-positive tabular-nums">
                      {pl.engagementRate.toFixed(1)}%
                    </td>
                    <td className="px-3.5 py-2.5 font-mono text-right tabular-nums">
                      {formatCompactNumber(pl.avgViews)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Regions & Age Demographics */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Top Audience Markets
            </h4>
            <div className="space-y-2">
              {creator.topRegions.map((slice) => (
                <div key={slice.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-foreground">{slice.label}</span>
                    <span className="font-mono font-semibold tabular-nums text-muted-foreground">
                      {slice.percent}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${slice.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Age &amp; Gender Distribution
            </h4>
            <div className="space-y-2">
              {creator.ageBrackets.map((slice) => (
                <div key={slice.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-foreground">{slice.label} yrs</span>
                    <span className="font-mono font-semibold tabular-nums text-muted-foreground">
                      {slice.percent}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-info"
                      style={{ width: `${slice.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="pt-1 text-[11px] text-muted-foreground">
              Split: {creator.genderSplit.female}% Female · {creator.genderSplit.male}% Male ·{' '}
              {creator.genderSplit.other}% Other/Unspecified
            </p>
          </div>
        </div>

        {/* Categories, Deliverables & Reliability */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-xl border border-border bg-secondary/20 p-4">
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-foreground">Categories &amp; Segments</h4>
            <p className="text-xs text-muted-foreground">
              {creator.categories.join(' · ')}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Audience affinity: {creator.audienceSegments.join(', ')}
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-foreground">Track Record</h4>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                ~{creator.turnaroundDays}d turnaround
              </span>
              <span className="inline-flex items-center gap-1">
                <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                {creator.repeatHireRate}% repeat brands ({creator.pastBrandsCount})
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Formats: {creator.deliverables.join(', ')}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between pt-2 border-t border-border">
          {onViewPublicProfile ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onClose();
                onViewPublicProfile(creator.username);
              }}
            >
              View Public Profile
            </Button>
          ) : (
            <span />
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button type="button" variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button
              type="button"
              onClick={() => {
                onClose();
                onStartPartnership(creator);
              }}
            >
              Invite to Partnership
            </Button>
          </div>
        </div>
      </div>
    </AdaptiveModal>
  );
}
