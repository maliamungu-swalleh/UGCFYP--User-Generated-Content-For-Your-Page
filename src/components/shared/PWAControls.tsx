import * as React from 'react';
import { Download, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '@/src/hooks/usePWAInstall';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Button } from '@/src/components/ui/button';
import { cn } from '@/src/lib/utils';

interface PWAInstallButtonProps {
  className?: string;
  compact?: boolean;
}

/**
 * In-app PWA install prompt (mandatory for home-screen installability):
 * - Automatically hides when already running in standalone mode.
 * - Triggers native `beforeinstallprompt` on Chromium/Android/Desktop.
 * - Shows guided Safari instructions inside an AdaptiveModal on iOS.
 */
export function PWAInstallButton({ className, compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [iosGuideOpen, setIosGuideOpen] = React.useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        title="Install UGCFYP App"
        className={cn(
          'inline-flex min-h-[38px] items-center gap-2 rounded-md border border-border bg-card px-2.5 py-2 text-xs font-medium text-foreground hover:bg-secondary transition-colors cursor-pointer whitespace-nowrap active:scale-95',
          compact && 'w-full justify-center px-2',
          className,
        )}
      >
        <Download className="h-4 w-4 shrink-0 text-primary" />
        {!compact && <span>Install App</span>}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setIosGuideOpen(true)}
          title="Install UGCFYP on iOS"
          className={cn(
            'inline-flex min-h-[38px] items-center gap-2 rounded-md border border-border bg-card px-2.5 py-2 text-xs font-medium text-foreground hover:bg-secondary transition-colors cursor-pointer whitespace-nowrap active:scale-95',
            compact && 'w-full justify-center px-2',
            className,
          )}
        >
          <Download className="h-4 w-4 shrink-0 text-primary" />
          {!compact && <span>Install on iOS</span>}
        </button>

        <AdaptiveModal
          open={iosGuideOpen}
          onOpenChange={setIosGuideOpen}
          title="Install UGCFYP on iPhone or iPad"
          description="Launch UGCFYP full-screen from your Home Screen."
          maxWidthClass="max-w-md"
        >
          <div className="space-y-4">
            <ol className="list-decimal space-y-2 pl-5 text-sm text-foreground">
              <li>
                Tap the <strong>Share</strong> icon in the Safari toolbar.
              </li>
              <li>
                Scroll down and select <strong>Add to Home Screen</strong>.
              </li>
              <li>
                Tap <strong>Add</strong> in the top-right corner to install.
              </li>
            </ol>
            <div className="flex justify-end pt-2">
              <Button type="button" onClick={() => setIosGuideOpen(false)}>
                Got it
              </Button>
            </div>
          </div>
        </AdaptiveModal>
      </>
    );
  }

  return null;
}

export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-4 lg:bottom-4 z-[55] flex items-center justify-center gap-2 rounded-lg border border-warning/40 bg-card px-3.5 py-2 text-xs font-medium text-foreground shadow-md"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
      <span>Offline mode — showing cached assets</span>
    </div>
  );
}
