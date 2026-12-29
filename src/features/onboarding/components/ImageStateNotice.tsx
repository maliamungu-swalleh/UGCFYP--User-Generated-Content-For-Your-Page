import * as React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ImageOff,
  Info,
  Loader2,
} from 'lucide-react';
import {
  getImageStateCopy,
  type ImageUploadState,
} from '@/src/features/onboarding/lib/profileImages';
import { cn } from '@/src/lib/utils';

interface ImageStateNoticeProps {
  state: ImageUploadState;
  kind: 'avatar' | 'banner';
  detail?: string | null;
  className?: string;
}

export function ImageStateNotice({
  state,
  kind,
  detail,
  className,
}: ImageStateNoticeProps) {
  const copy = getImageStateCopy(state, kind);
  const busy = state === 'uploading' || state === 'processing';

  const toneClass =
    copy.tone === 'positive'
      ? 'border-positive/30 bg-positive/10 text-positive'
      : copy.tone === 'destructive'
        ? 'border-destructive/35 bg-destructive/10 text-destructive'
        : copy.tone === 'warning'
          ? 'border-warning/35 bg-warning/10 text-warning'
          : copy.tone === 'primary'
            ? 'border-primary/35 bg-primary/10 text-primary'
            : 'border-border bg-secondary/50 text-muted-foreground';

  const Icon = busy
    ? Loader2
    : copy.tone === 'positive'
      ? CheckCircle2
      : copy.tone === 'destructive'
        ? AlertCircle
        : state === 'removed' || state === 'empty'
          ? ImageOff
          : Info;

  return (
    <div
      role={copy.tone === 'destructive' ? 'alert' : 'status'}
      aria-live={copy.tone === 'destructive' ? 'assertive' : 'polite'}
      className={cn(
        'flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs transition-colors',
        toneClass,
        className,
      )}
    >
      <Icon
        className={cn('mt-0.5 h-4 w-4 shrink-0', busy && 'animate-spin')}
        aria-hidden="true"
      />
      <div className="min-w-0 space-y-0.5">
        <p className="font-semibold leading-snug">{copy.label}</p>
        <p className="text-[11px] leading-relaxed text-foreground/80">
          {detail || copy.description}
        </p>
      </div>
    </div>
  );
}
