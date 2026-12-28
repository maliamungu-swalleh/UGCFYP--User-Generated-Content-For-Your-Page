import * as React from 'react';
import { BrandMark } from '@/src/components/shared/BrandMark';
import { Card } from '@/src/components/ui/card';
import { cn } from '@/src/lib/utils';

interface AuthCardLayoutProps {
  eyebrow?: string;
  title: string;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  footer?: React.ReactNode;
  note?: React.ReactNode;
  maxWidthClass?: string;
  children: React.ReactNode;
}

/**
 * Shared minimal, accessible card shell for Stage 03 authentication screens.
 * Keeps UGCFYP branding, spacing, borders, and Fortify ownership messaging consistent.
 */
export function AuthCardLayout({
  eyebrow,
  title,
  description,
  icon,
  footer,
  note,
  maxWidthClass = 'max-w-lg',
  children,
}: AuthCardLayoutProps) {
  return (
    <div className={cn('mx-auto w-full px-4 py-10 sm:px-6 sm:py-16', maxWidthClass)}>
      <Card className="p-6 sm:p-8 space-y-6">
        <div className="space-y-4 border-b border-border pb-5">
          <div className="flex items-center justify-between gap-3">
            <BrandMark />
            {eyebrow && (
              <span className="text-xs font-semibold text-primary whitespace-nowrap">{eyebrow}</span>
            )}
          </div>

          <div className="flex items-start gap-3.5">
            {icon && (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
                {icon}
              </div>
            )}
            <div className="min-w-0 space-y-1.5">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                {title}
              </h1>
              {description && (
                <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-5">{children}</div>

        {footer && <div className="border-t border-border pt-4">{footer}</div>}
      </Card>

      {note && (
        <div className="mt-4 px-1 text-center text-xs leading-relaxed text-muted-foreground">
          {note}
        </div>
      )}
    </div>
  );
}

interface AuthAlertProps {
  tone: 'info' | 'success' | 'warning' | 'error';
  icon?: React.ReactNode;
  title?: string;
  children: React.ReactNode;
  role?: 'alert' | 'status';
  className?: string;
}

/**
 * Reusable accessible status feedback banner for authentication screens.
 */
export function AuthAlert({
  tone,
  icon,
  title,
  children,
  role,
  className,
}: AuthAlertProps) {
  const toneClasses: Record<AuthAlertProps['tone'], string> = {
    info: 'border-border bg-secondary/50 text-foreground',
    success: 'border-positive/40 bg-positive/10 text-foreground',
    warning: 'border-warning/40 bg-warning/10 text-foreground',
    error: 'border-destructive/40 bg-destructive/10 text-destructive',
  };

  const titleClasses: Record<AuthAlertProps['tone'], string> = {
    info: 'text-foreground',
    success: 'text-positive',
    warning: 'text-warning',
    error: 'text-destructive',
  };

  return (
    <div
      role={role ?? (tone === 'error' ? 'alert' : 'status')}
      className={cn(
        'flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs sm:text-sm leading-relaxed',
        toneClasses[tone],
        className,
      )}
    >
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <div className="min-w-0 space-y-0.5">
        {title && <p className={cn('font-semibold', titleClasses[tone])}>{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}
