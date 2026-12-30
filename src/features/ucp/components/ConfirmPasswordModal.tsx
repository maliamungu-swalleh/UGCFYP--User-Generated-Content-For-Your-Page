import * as React from 'react';
import { Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Button } from '@/src/components/ui/button';
import { Input, Label } from '@/src/components/ui/input';

interface ConfirmPasswordModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirmed: () => void;
}

/**
 * Fortify-style password confirmation gate (`password.confirm`).
 * Never persists or compares against stored plaintext passwords in local preview mode;
 * requires a non-empty entry (min 6 chars) before unlocking the sensitive action.
 */
export function ConfirmPasswordModal({
  open,
  onOpenChange,
  title = 'Confirm your password',
  description = 'For your security, confirm your current password before continuing.',
  confirmLabel = 'Confirm password',
  destructive = false,
  onConfirmed,
}: ConfirmPasswordModalProps) {
  const [password, setPassword] = React.useState('');
  const [show, setShow] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [checking, setChecking] = React.useState(false);

  React.useEffect(() => {
    if (!open) {
      setPassword('');
      setShow(false);
      setError(null);
      setChecking(false);
    }
  }, [open]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password.trim().length < 6) {
      setError('Enter your current password (at least 6 characters in preview mode).');
      return;
    }
    setError(null);
    setChecking(true);
    await new Promise((resolve) => window.setTimeout(resolve, 260));
    setChecking(false);
    setPassword('');
    onOpenChange(false);
    onConfirmed();
  };

  return (
    <AdaptiveModal
      open={open}
      onOpenChange={(next) => {
        if (!checking) onOpenChange(next);
      }}
      title={title}
      description={description}
    >
      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
        <div className="flex items-start gap-2.5 rounded-xl border border-border bg-secondary/40 p-3 text-xs text-muted-foreground">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span>
            Preview mode: your entry is validated locally and never saved or transmitted.
          </span>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="fortify-confirm-pw">Current password</Label>
          <div className="relative">
            <Input
              id="fortify-confirm-pw"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              disabled={checking}
              aria-invalid={Boolean(error)}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Enter current password"
              className="pr-11"
            />
            <button
              type="button"
              onClick={() => setShow((prev) => !prev)}
              aria-label={show ? 'Hide password' : 'Show password'}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {error && (
            <p className="text-xs font-medium text-destructive" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            disabled={checking}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="submit" variant={destructive ? 'destructive' : 'default'} disabled={checking}>
            {checking ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Verifying...</span>
              </>
            ) : (
              <span>{confirmLabel}</span>
            )}
          </Button>
        </div>
      </form>
    </AdaptiveModal>
  );
}
