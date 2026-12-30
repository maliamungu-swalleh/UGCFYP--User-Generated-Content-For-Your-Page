import * as React from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ExternalLink,
  Globe,
  MapPin,
  Send,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import {
  formatBudgetRange,
  type MatchParticipant,
  type MatchRecord,
} from '@/src/features/matching/lib/matchingEngine';
import { CompatibilityBreakdown } from '@/src/features/matching/components/CompatibilityBreakdown';
import { Avatar } from '@/src/components/ui/controls';
import { Button } from '@/src/components/ui/button';
import { cn } from '@/src/lib/utils';

interface MatchDetailModalProps {
  match: MatchRecord | null;
  shortlisted: boolean;
  introSent: boolean;
  onClose: () => void;
  onToggleShortlist: (id: string) => void;
  onSendIntro: (match: MatchRecord) => void;
  onDismiss: (id: string) => void;
  onViewProfile: (username: string) => void;
  onOpenCampaigns: () => void;
}

function ParticipantPanel({
  participant,
  onViewProfile,
}: {
  participant: MatchParticipant;
  onViewProfile: (username: string) => void;
}) {
  return (
    <div className="rounded-xl border border-border bg-secondary/25 p-4 space-y-3 min-w-0">
      <div className="flex items-start gap-3">
        <Avatar src={participant.avatarUrl} name={participant.title} size={48} />
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="truncate font-display text-base font-bold text-foreground">
            {participant.title}
          </p>
          <p className="truncate text-xs text-muted-foreground">{participant.subtitle}</p>
          {participant.metaLabel && (
            <p className="truncate font-mono text-[11px] text-primary">{participant.metaLabel}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-1.5 text-xs text-muted-foreground">
        <p className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{participant.location}</span>
        </p>
        <p className="flex items-center gap-1.5">
          <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{participant.languages.join(', ')}</span>
        </p>
        <p className="flex items-center gap-1.5">
          <Wallet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="font-mono text-foreground">
            {formatBudgetRange(participant.budgetMinUsd, participant.budgetMaxUsd)}
          </span>
        </p>
      </div>

      <div className="space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Deliverables / Capabilities
        </p>
        <p className="text-xs text-foreground/90 leading-relaxed">
          {participant.deliverables.slice(0, 4).join(' · ')}
        </p>
      </div>

      <div className="space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Audience Focus
        </p>
        <p className="text-xs text-foreground/90">
          {participant.audienceTags.slice(0, 3).join(' · ')} ({participant.audienceReachLabel})
        </p>
      </div>

      {participant.username && !participant.isFromUserAccount && (
        <button
          type="button"
          onClick={() => onViewProfile(participant.username!)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
        >
          <span>View public profile (/@{participant.username})</span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function MatchDetailModal({
  match,
  shortlisted,
  introSent,
  onClose,
  onToggleShortlist,
  onSendIntro,
  onDismiss,
  onViewProfile,
  onOpenCampaigns,
}: MatchDetailModalProps) {
  React.useEffect(() => {
    if (!match) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [match, onClose]);

  if (!match) return null;

  const strengthClass =
    match.overallScore >= 80
      ? 'text-positive'
      : match.overallScore >= 64
        ? 'text-primary'
        : 'text-warning';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-detail-title"
    >
      <div
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {match.laneLabel}
            </p>
            <h2
              id="match-detail-title"
              className="font-display text-xl font-extrabold tracking-tight text-foreground"
            >
              {match.title}
            </h2>
            <p className="text-xs text-muted-foreground">
              Overall compatibility:{' '}
              <span className={cn('font-mono font-bold tabular-nums', strengthClass)}>
                {match.overallScore}% ({match.strength})
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close match details"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {match.opportunityContext && (
            <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 text-sm text-foreground">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-1">
                Collaboration context
              </p>
              <p className="leading-relaxed">{match.opportunityContext}</p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <ParticipantPanel participant={match.left} onViewProfile={onViewProfile} />
            <ParticipantPanel participant={match.right} onViewProfile={onViewProfile} />
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-foreground">
              Compatibility breakdown
            </h3>
            <div className="rounded-xl border border-border bg-background/60 p-4">
              <CompatibilityBreakdown dimensions={match.dimensions} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border p-4 space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-positive">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Key match signals</span>
              </p>
              <ul className="space-y-1 text-xs text-muted-foreground">
                {match.highlights.map((h) => (
                  <li key={h}>• {h}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-border p-4 space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-warning">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Items to confirm</span>
              </p>
              {match.gaps.length > 0 ? (
                <ul className="space-y-1 text-xs text-muted-foreground">
                  {match.gaps.map((g) => (
                    <li key={g}>• {g}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Strong alignment across all five dimensions. Proceed to scope confirmation.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border bg-secondary/20 px-6 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onToggleShortlist(match.id)}
            >
              {shortlisted ? (
                <>
                  <BookmarkCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>Shortlisted</span>
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                  <span>Shortlist</span>
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-muted-foreground hover:text-destructive"
              onClick={() => {
                onDismiss(match.id);
                onClose();
              }}
            >
              <XCircle className="h-4 w-4" aria-hidden="true" />
              <span>Dismiss</span>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {match.targetRoute === 'campaigns' && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  onClose();
                  onOpenCampaigns();
                }}
              >
                Open Campaigns
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              disabled={introSent}
              onClick={() => onSendIntro(match)}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{introSent ? 'Intro Sent (Preview)' : match.recommendedActionLabel}</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
