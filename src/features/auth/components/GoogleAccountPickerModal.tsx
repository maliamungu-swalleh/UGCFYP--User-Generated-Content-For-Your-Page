import * as React from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Button } from '@/src/components/ui/button';
import { Input, Label } from '@/src/components/ui/input';
import { Avatar } from '@/src/components/ui/controls';
import { STAGE1_ASSETS } from '@/src/features/discovery/data/profiles';

export interface GoogleAccountSelection {
  email: string;
  name: string;
  avatarUrl?: string;
}

interface GoogleAccountPickerModalProps {
  open: boolean;
  mode: 'login' | 'signup';
  onOpenChange: (open: boolean) => void;
  onSelect: (account: GoogleAccountSelection) => void;
}

const DEMO_GOOGLE_ACCOUNTS: GoogleAccountSelection[] = [
  {
    email: 'maya.okafor@gmail.com',
    name: 'Maya Okafor',
    avatarUrl: STAGE1_ASSETS.avatarMaya,
  },
  {
    email: 'tomas.vega@gmail.com',
    name: 'Tomás Vega',
    avatarUrl: STAGE1_ASSETS.avatarTomas,
  },
];

/**
 * Frontend Google OAuth Account Chooser preview.
 * Models Laravel Socialite `/auth/google/redirect` -> callback cleanly
 * without calling external Google APIs in frontend-only mode.
 */
export function GoogleAccountPickerModal({
  open,
  mode,
  onOpenChange,
  onSelect,
}: GoogleAccountPickerModalProps) {
  const [customEmail, setCustomEmail] = React.useState('');
  const [customName, setCustomName] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [connecting, setConnecting] = React.useState(false);

  const choose = async (account: GoogleAccountSelection) => {
    setConnecting(true);
    setError(null);
    await new Promise((resolve) => window.setTimeout(resolve, 420));
    setConnecting(false);
    onOpenChange(false);
    onSelect(account);
  };

  const handleCustomSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const email = customEmail.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid Google email address.');
      return;
    }
    void choose({ email, name: customName.trim() || email.split('@')[0] });
  };

  return (
    <AdaptiveModal
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setError(null);
        }
        onOpenChange(next);
      }}
      title={mode === 'signup' ? 'Sign up with Google' : 'Sign in with Google'}
      description="Frontend preview for Laravel Socialite Google OAuth — no external request is sent."
      processing={connecting}
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <p className="text-xs font-medium text-muted-foreground">Choose a demonstration Google account</p>

        <div className="space-y-2">
          {DEMO_GOOGLE_ACCOUNTS.map((acct) => (
            <button
              key={acct.email}
              type="button"
              disabled={connecting}
              onClick={() => void choose(acct)}
              className="theme-card flex w-full items-center gap-3 border border-border bg-card p-3.5 text-left transition-all duration-150 hover:bg-secondary/60 active:scale-[0.98] disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <Avatar src={acct.avatarUrl} name={acct.name} size="md" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">{acct.name}</p>
                <p className="truncate font-mono text-xs text-muted-foreground">{acct.email}</p>
              </div>
              {connecting ? (
                <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" aria-hidden="true" />
              ) : (
                <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>

        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-card px-2 text-muted-foreground">Or use another email</span>
          </div>
        </div>

        <form onSubmit={handleCustomSubmit} noValidate className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="google-custom-name">Name (optional)</Label>
            <Input
              id="google-custom-name"
              value={customName}
              disabled={connecting}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Alex Rivera"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="google-custom-email">Google email</Label>
            <Input
              id="google-custom-email"
              type="email"
              value={customEmail}
              disabled={connecting}
              aria-invalid={Boolean(error)}
              onChange={(e) => {
                setCustomEmail(e.target.value);
                if (error) setError(null);
              }}
              placeholder="alex@gmail.com"
            />
            {error && (
              <p className="text-xs font-medium text-destructive" role="alert">
                {error}
              </p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={connecting}>
            {connecting ? 'Connecting...' : mode === 'signup' ? 'Continue with Google' : 'Sign in with Google'}
          </Button>
        </form>
      </div>
    </AdaptiveModal>
  );
}
