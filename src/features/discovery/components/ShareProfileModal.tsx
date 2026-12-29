import * as React from 'react';
import { Check, Copy, Link2, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import type { PublicProfile } from '@/src/types/discovery';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Button } from '@/src/components/ui/button';
import { Input, Label } from '@/src/components/ui/input';
import { SafeImage } from '@/src/components/ui/controls';
import { getShareableProfileUrl } from '@/src/lib/seo';
import { copyTextWithFallback } from '@/src/features/discovery/lib/discovery';

interface ShareProfileModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: PublicProfile;
}

export function ShareProfileModal({ open, onOpenChange, profile }: ShareProfileModalProps) {
  const [copied, setCopied] = React.useState(false);
  const shareUrl = getShareableProfileUrl(profile.username);
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  React.useEffect(() => {
    if (!open) setCopied(false);
  }, [open]);

  const handleCopy = async () => {
    const ok = await copyTextWithFallback(shareUrl);
    if (ok) {
      setCopied(true);
      toast.success('Profile link copied to clipboard.');
      window.setTimeout(() => setCopied(false), 2400);
    } else {
      toast.error('Could not copy automatically. Please select and copy the URL below.');
    }
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) {
      await handleCopy();
      return;
    }
    try {
      await navigator.share({
        title: `${profile.displayName} (${profile.handle}) — UGCFYP`,
        text: profile.shortBio,
        url: shareUrl,
      });
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        await handleCopy();
      }
    }
  };

  return (
    <AdaptiveModal
      open={open}
      onOpenChange={onOpenChange}
      title="Share Public Profile"
      description="Share this public /@username URL or preview how it appears on social platforms."
      maxWidthClass="max-w-md"
    >
      <div className="space-y-5">
        {/* Social Card Preview */}
        <div className="overflow-hidden rounded-xl border border-border bg-secondary/40">
          <div className="h-32 w-full bg-secondary overflow-hidden">
            <SafeImage
              src={profile.bannerUrl}
              alt={`${profile.displayName} social share preview`}
              fallbackTitle={profile.displayName}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="p-3.5 space-y-1">
            <p className="font-mono text-xs text-muted-foreground">ugcfyp / @{profile.username}</p>
            <p className="text-sm font-semibold text-foreground">
              {profile.displayName} ({profile.handle}) — UGCFYP
            </p>
            <p className="text-xs text-muted-foreground line-clamp-2">{profile.shortBio}</p>
          </div>
        </div>

        {/* Shareable URL input + copy */}
        <div className="space-y-2">
          <Label htmlFor="share-profile-url">Shareable link</Label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Link2 className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <Input
                id="share-profile-url"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="pl-9 font-mono text-xs"
              />
            </div>
            <Button variant="outline" onClick={() => void handleCopy()} className="shrink-0">
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-positive" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          {canNativeShare && (
            <Button onClick={() => void handleNativeShare()} className="w-full sm:w-auto">
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span>Share via Device</span>
            </Button>
          )}
          <Button variant="secondary" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
            Done
          </Button>
        </div>
      </div>
    </AdaptiveModal>
  );
}
