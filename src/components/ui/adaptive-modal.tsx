import * as React from 'react';
import { X } from 'lucide-react';
import { useIsDesktop } from '@/src/hooks/useMediaQuery';
import { Dialog } from '@/src/components/ui/dialog';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/src/components/ui/drawer';

export interface AdaptiveModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** When true (e.g. Inertia useForm processing), prevents closing via backdrop or swipe. */
  processing?: boolean;
  /** Runs when closed via swipe, backdrop tap, Escape, or button (e.g. clear Inertia validation errors). */
  onCloseCleanup?: () => void;
  maxWidthClass?: string;
  children: React.ReactNode;
}

/**
 * Adaptive Modal (shadcn/ui Dialog + Vaul Drawer):
 * - Desktop (>= 768px): Centered Dialog
 * - Mobile (< 768px): Swipeable Vaul bottom Drawer
 *
 * Binds cleanly with Inertia's `useForm` hook via `processing` guard,
 * automatic error cleanup on dismiss, and consistent scrollable body spacing.
 */
export function AdaptiveModal({
  open,
  onOpenChange,
  title,
  description,
  processing = false,
  onCloseCleanup,
  maxWidthClass = 'max-w-lg',
  children,
}: AdaptiveModalProps) {
  const isDesktop = useIsDesktop();

  const handleClose = () => {
    if (processing) return;
    onCloseCleanup?.();
    onOpenChange(false);
  };

  if (isDesktop) {
    return (
      <Dialog
        open={open}
        onClose={handleClose}
        title={title}
        description={description}
        maxWidthClass={maxWidthClass}
      >
        {children}
      </Dialog>
    );
  }

  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        if (!next && processing) return;
        if (!next) onCloseCleanup?.();
        onOpenChange(next);
      }}
      dismissible={!processing}
    >
      <DrawerContent>
        <DrawerHeader className="flex flex-row items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <DrawerTitle>{title}</DrawerTitle>
            {description ? <DrawerDescription>{description}</DrawerDescription> : null}
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={processing}
            aria-label="Close drawer"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-40 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </DrawerHeader>
        <div className="flex-1 overflow-y-auto px-5 py-5 pb-8">{children}</div>
      </DrawerContent>
    </Drawer>
  );
}
