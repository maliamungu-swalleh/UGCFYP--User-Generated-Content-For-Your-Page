import * as React from 'react';
import { Check, Copy, Download, FileText, Globe, MapPin, ShieldCheck, X } from 'lucide-react';
import { toast } from 'sonner';
import type { PublicProfile } from '@/src/types/discovery';
import { buildPublicProfileUrl } from '@/src/features/onboarding/lib/handleAvailability';
import { Avatar } from '@/src/components/ui/controls';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';

interface MediaKitPreviewModalProps {
  open: boolean;
  profile: PublicProfile;
  modeLabel: string;
  onClose: () => void;
}

export function MediaKitPreviewModal({
  open,
  profile,
  modeLabel,
  onClose,
}: MediaKitPreviewModalProps) {
  const [copied, setCopied] = React.useState(false);

  if (!open) return null;

  const cleanHandle = (profile.username || 'member').replace(/^@/, '');
  const publicUrl = buildPublicProfileUrl(cleanHandle);
  const insights = profile.audienceInsights;
  const skills = profile.skills ?? [];
  const storefront = profile.storefront ?? [];
  const portfolio = profile.portfolio ?? [];
  const socials = (profile.socialConnections ?? []).filter((s) => s.connected);
  const visibleLocation = profile.locationVisible ? profile.location : '';

  const buildPlainTextKit = () => {
    return [
      `UGCFYP MEDIA KIT & COMMERCIAL RATE CARD`,
      `Name: ${profile.displayName || 'UGCFYP Talent'} (@${cleanHandle})`,
      `Capability Mode: ${modeLabel}`,
      `Public Profile: ${publicUrl}`,
      `Location: ${visibleLocation || 'Global / Remote'}`,
      `Languages: ${(profile.languages ?? []).join(', ') || 'English'}`,
      `Verification: ${profile.verification?.label ?? 'Standard Profile'}`,
      ``,
      `BIO`,
      profile.biography || 'Multi-disciplinary creative and talent operating across the unified UGCFYP ecosystem.',
      ``,
      `CATEGORIES & SKILLS`,
      `Categories: ${(profile.categories ?? []).join(', ') || '—'}`,
      `Skills: ${skills.join(', ') || '—'}`,
      ``,
      `AUDIENCE INSIGHTS`,
      insights?.showPublicAnalytics
        ? `Followers: ${insights.followersLabel} | Subscribers: ${insights.subscribersLabel} | Engagement: ${insights.engagementRateLabel ?? '—'} | Top Region: ${insights.topRegionLabel ?? 'Global'}`
        : 'Public analytics hidden or pending connection.',
      ``,
      `SERVICES & STOREFRONT OFFERS`,
      storefront.length > 0
        ? storefront.map((s) => `- ${s.title} (${s.kind}): ${s.priceLabel} — ${s.summary}`).join('\n')
        : '- Custom packages & quotes available via UGCFYP Marketplace.',
      ``,
      `PORTFOLIO HIGHLIGHTS`,
      portfolio.length > 0
        ? portfolio.slice(0, 5).map((p) => `- ${p.title} (${p.year}) — ${p.summary}`).join('\n')
        : '- Portfolio samples available on public profile.',
      ``,
      `CONNECTED CHANNELS`,
      socials.length > 0
        ? socials.map((c) => `- ${c.platform}: ${c.handle} (${c.url})`).join('\n')
        : '- Available upon inquiry.',
      ``,
      `INQUIRIES & BOOKING`,
      profile.contact?.publicBusinessEmail
        ? `Email: ${profile.contact.publicBusinessEmail}`
        : `Direct Inquiry: ${publicUrl}`,
      `Escrow-protected orders, services, and contracts available on UGCFYP.`,
    ].join('\n');
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(buildPlainTextKit()).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
    toast.success('Copied Media Kit text to clipboard.');
  };

  const handleDownload = () => {
    const blob = new Blob([buildPlainTextKit()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cleanHandle}-ugcfyp-media-kit.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Downloaded Media Kit.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Media Kit and Rate Card preview"
    >
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar src={profile.avatarUrl} name={profile.displayName || 'Member'} size={48} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-extrabold text-foreground truncate">
                  {profile.displayName || 'Member'}
                </h2>
                {profile.verification?.status && profile.verification.status !== 'unverified' && (
                  <span className="inline-flex items-center gap-1 rounded border border-positive/30 bg-positive/10 px-1.5 py-0.5 text-[10px] font-semibold text-positive">
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                    {profile.verification.label}
                  </span>
                )}
              </div>
              <p className="font-mono text-xs text-muted-foreground">
                @{cleanHandle} · {modeLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media kit preview"
            className="text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-foreground/90">
          {profile.biography || 'Multi-disciplinary creative and talent operating across the unified UGCFYP ecosystem.'}
        </p>

        <div className="flex flex-wrap gap-3 text-[11px] text-muted-foreground">
          {visibleLocation && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {visibleLocation}
            </span>
          )}
          <span className="inline-flex items-center gap-1 font-mono text-primary">
            <Globe className="h-3.5 w-3.5" aria-hidden="true" /> {publicUrl}
          </span>
        </div>

        {insights?.showPublicAnalytics && (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-lg border border-border bg-secondary/20 p-3">
              <p className="text-[10px] uppercase text-muted-foreground">Followers</p>
              <p className="font-mono text-sm font-bold text-foreground">{insights.followersLabel}</p>
            </div>
            <div className="rounded-lg border border-border bg-secondary/20 p-3">
              <p className="text-[10px] uppercase text-muted-foreground">Subscribers</p>
              <p className="font-mono text-sm font-bold text-foreground">{insights.subscribersLabel}</p>
            </div>
            <div className="rounded-lg border border-border bg-secondary/20 p-3">
              <p className="text-[10px] uppercase text-muted-foreground">Engagement</p>
              <p className="font-mono text-sm font-bold text-positive">{insights.engagementRateLabel ?? '—'}</p>
            </div>
            <div className="rounded-lg border border-border bg-secondary/20 p-3">
              <p className="text-[10px] uppercase text-muted-foreground">Top Region</p>
              <p className="font-mono text-sm font-bold text-foreground truncate">{insights.topRegionLabel ?? 'Global'}</p>
            </div>
          </div>
        )}

        {skills.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-foreground">Core Skills &amp; Specializations</p>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((sk) => (
                <span key={sk} className="rounded-md border border-border bg-secondary/30 px-2 py-0.5 text-[11px] font-medium text-foreground">
                  {sk}
                </span>
              ))}
            </div>
          </div>
        )}

        {storefront.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-foreground">Rate Card &amp; Storefront Offers</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {storefront.map((item) => (
                <div key={item.id} className="rounded-lg border border-border p-3 text-xs space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-foreground truncate">{item.title}</span>
                    <span className="font-mono font-bold text-primary shrink-0">{item.priceLabel}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">{item.summary}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Generated live from your unified PublicProfile
          </span>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" onClick={handleCopy}>
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Text'}</span>
            </Button>
            <Button type="button" size="sm" onClick={handleDownload}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download Media Kit</span>
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
