import * as React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  ImageOff,
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { getInitials } from '@/src/lib/format';

export function Separator({ className }: { className?: string }) {
  return <hr className={cn('border-0 border-t border-border', className)} />;
}

export function Progress({ value, className }: { value: number; className?: string }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn('h-2 w-full overflow-hidden rounded-full bg-secondary', className)}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full bg-primary transition-transform duration-300 origin-left"
        style={{ transform: `scaleX(${clamped / 100})` }}
      />
    </div>
  );
}

interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  id?: string;
  label?: string;
  disabled?: boolean;
}

export function Switch({ checked, onCheckedChange, id, label, disabled }: SwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-primary' : 'bg-input',
      )}
    >
      <span
        className={cn(
          'pointer-events-none block h-4 w-4 rounded-full bg-white shadow-sm transition-transform',
          checked ? 'translate-x-6' : 'translate-x-1',
        )}
      />
    </button>
  );
}

export type AvatarSize = 'sm' | 'md' | 'lg' | 32 | 48 | 80 | 128 | 200;

interface AvatarProps {
  src?: string;
  name: string;
  size?: AvatarSize;
  className?: string;
}

const AVATAR_SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
  32: 'h-8 w-8 text-[11px]',
  48: 'h-12 w-12 text-sm',
  80: 'h-20 w-20 text-xl',
  128: 'h-32 w-32 text-3xl',
  200: 'h-[200px] w-[200px] text-5xl',
};

export function Avatar({ src, name, size = 'md', className }: AvatarProps) {
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    setFailed(false);
  }, [src]);

  const sizeClass = AVATAR_SIZE_CLASSES[size];

  if (!src || failed) {
    return (
      <div
        className={cn(
          'inline-flex shrink-0 items-center justify-center rounded-full bg-secondary font-semibold text-foreground border border-border select-none',
          sizeClass,
          className,
        )}
        role="img"
        aria-label={name}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cn('shrink-0 rounded-full object-cover border border-border bg-secondary', sizeClass, className)}
    />
  );
}

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackTitle: string;
}

export function SafeImage({ fallbackTitle, className, alt, src, ...props }: SafeImageProps) {
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center gap-2 bg-secondary text-muted-foreground p-6 text-center',
          className,
        )}
        role="img"
        aria-label={alt ?? fallbackTitle}
      >
        <ImageOff className="h-5 w-5 opacity-55" aria-hidden="true" />
        <span className="text-xs font-medium">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt ?? fallbackTitle}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      {...props}
    />
  );
}

export type SemanticTone = 'positive' | 'warning' | 'destructive' | 'neutral' | 'primary';

const STATUS_MAP: Record<string, { label: string; tone: SemanticTone; icon: 'check' | 'clock' | 'alert' | 'file' }> = {
  completed: { label: 'Completed', tone: 'positive', icon: 'check' },
  active: { label: 'Active', tone: 'primary', icon: 'check' },
  approved: { label: 'Approved', tone: 'positive', icon: 'check' },
  cleared: { label: 'Cleared', tone: 'positive', icon: 'check' },
  confirmed: { label: 'Confirmed', tone: 'positive', icon: 'check' },
  published: { label: 'Published', tone: 'positive', icon: 'check' },
  open: { label: 'Open', tone: 'primary', icon: 'check' },
  available: { label: 'Available', tone: 'primary', icon: 'check' },
  pending: { label: 'Pending', tone: 'warning', icon: 'clock' },
  processing: { label: 'Processing', tone: 'warning', icon: 'clock' },
  in_review: { label: 'In review', tone: 'warning', icon: 'clock' },
  shortlisted: { label: 'Shortlisted', tone: 'primary', icon: 'check' },
  contract_sent: { label: 'Contract sent', tone: 'warning', icon: 'file' },
  submitted: { label: 'Submitted', tone: 'neutral', icon: 'file' },
  draft: { label: 'Draft', tone: 'neutral', icon: 'file' },
  paused: { label: 'Paused', tone: 'neutral', icon: 'clock' },
  invited: { label: 'Invited', tone: 'warning', icon: 'clock' },
  booked: { label: 'Booked', tone: 'primary', icon: 'check' },
  urgent: { label: 'Urgent', tone: 'destructive', icon: 'alert' },
  failed: { label: 'Failed', tone: 'destructive', icon: 'alert' },
  declined: { label: 'Declined', tone: 'destructive', icon: 'alert' },
};

/** Clean unboxed semantic status text (no pill capsule enclosure). */
export function StatusText({ status, className }: { status: string; className?: string }) {
  const key = status.toLowerCase().replace(/\s+/g, '_');
  const cfg = STATUS_MAP[key] ?? { label: status, tone: 'neutral' as SemanticTone, icon: 'file' as const };
  const colorClass =
    cfg.tone === 'positive'
      ? 'text-positive'
      : cfg.tone === 'warning'
        ? 'text-warning'
        : cfg.tone === 'destructive'
          ? 'text-destructive'
          : cfg.tone === 'primary'
            ? 'text-primary'
            : 'text-muted-foreground';

  const Icon =
    cfg.icon === 'check'
      ? CheckCircle2
      : cfg.icon === 'clock'
        ? Clock
        : cfg.icon === 'alert'
          ? AlertCircle
          : FileText;

  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap', colorClass, className)}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}
