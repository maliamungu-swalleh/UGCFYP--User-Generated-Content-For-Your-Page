import { ArrowRight, Lock, UserPlus } from 'lucide-react';
import type { PublicRouteKey } from '@/src/types/discovery';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Button } from '@/src/components/ui/button';

export type EntryMode = 'signin' | 'join';

interface EntryNoticeModalProps {
  open: boolean;
  mode: EntryMode;
  onClose: () => void;
  onNavigate: (route: PublicRouteKey) => void;
}

/**
 * Fallback entry-point modal linking directly to Sign In (/login) and Registration (/register).
 */
export function EntryNoticeModal({ open, mode, onClose, onNavigate }: EntryNoticeModalProps) {
  return (
    <AdaptiveModal
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title={mode === 'join' ? 'Create Your Account' : 'Sign In to UGCFYP'}
      description="Continue in frontend preview mode — no external backend is connected."
      maxWidthClass="max-w-md"
    >
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-xl border border-border bg-secondary/50 p-4">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <div className="space-y-1.5 text-sm leading-relaxed text-muted-foreground">
            <p className="font-semibold text-foreground">
              Explore freely or enter the preview authentication flow.
            </p>
            <p>
              Sign in with email and password, test email verification and two-factor challenges, or
              register a new account preview.
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="outline"
            onClick={() => {
              onClose();
              onNavigate('login');
            }}
          >
            Sign In
          </Button>
          <Button
            onClick={() => {
              onClose();
              onNavigate('register');
            }}
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>Create Account</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </AdaptiveModal>
  );
}
