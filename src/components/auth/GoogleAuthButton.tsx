import { Loader2 } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { cn } from '@/src/lib/utils';

interface GoogleAuthButtonProps {
  label: string;
  loading?: boolean;
  disabled?: boolean;
  onClick: () => void;
  className?: string;
}

/**
 * Clean Google Identity button styled to match UGCFYP theme tokens
 * (works crisply on OLED dark, Consumer light/dark, and Minimal iOS).
 */
export function GoogleAuthButton({
  label,
  loading = false,
  disabled = false,
  onClick,
  className,
}: GoogleAuthButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      disabled={disabled || loading}
      onClick={onClick}
      className={cn('w-full font-semibold', className)}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            fill="#4285F4"
            d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.1A12 12 0 0 0 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.27 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.37-2.29v-3.1H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.39l4.01-3.1Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.26 6.61l4.01 3.1c.95-2.85 3.6-4.96 6.73-4.96Z"
          />
        </svg>
      )}
      <span>{loading ? 'Connecting to Google...' : label}</span>
    </Button>
  );
}
