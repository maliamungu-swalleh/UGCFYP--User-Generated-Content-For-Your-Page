import * as React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  maxWidthClass = 'max-w-lg',
}: DialogProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="fixed inset-0 bg-foreground/35 dark:bg-black/60 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={cn(
          'relative z-10 w-full rounded-xl border border-border bg-card text-card-foreground shadow-xl max-h-[90vh] overflow-y-auto',
          maxWidthClass,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">{title}</h2>
            {description ? (
              <p className="text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  side?: 'left' | 'right' | 'bottom';
  children: React.ReactNode;
  widthClass?: string;
}

export function Sheet({
  open,
  onClose,
  title,
  description,
  side = 'right',
  children,
  widthClass = 'max-w-md',
}: SheetProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const isBottom = side === 'bottom';

  return (
    <div
      className={cn('fixed inset-0 z-50 flex', isBottom && 'items-end justify-center')}
      role="dialog"
      aria-modal="true"
      aria-label={title ?? 'Panel'}
    >
      <div
        className="fixed inset-0 bg-foreground/35 dark:bg-black/60 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={cn(
          'relative z-10 flex flex-col bg-card text-card-foreground border-border shadow-xl overflow-hidden',
          isBottom
            ? 'w-full max-w-xl max-h-[85vh] rounded-t-2xl border-t border-x sm:border'
            : cn('h-full w-full', widthClass, side === 'right' ? 'ml-auto border-l' : 'mr-auto border-r'),
        )}
      >
        {isBottom && (
          <div className="flex justify-center pt-2.5 pb-1 shrink-0" aria-hidden="true">
            <span className="h-1 w-10 rounded-full bg-border" />
          </div>
        )}
        {(title || description) && (
          <div
            className={cn(
              'flex items-start justify-between gap-4 border-b border-border px-5 shrink-0',
              isBottom ? 'py-3.5' : 'py-5 px-6',
            )}
          >
            <div className="space-y-1 min-w-0">
              {title && (
                <h2 className="text-base sm:text-lg font-semibold tracking-tight text-foreground truncate">
                  {title}
                </h2>
              )}
              {description && <p className="text-xs sm:text-sm text-muted-foreground">{description}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close panel"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
