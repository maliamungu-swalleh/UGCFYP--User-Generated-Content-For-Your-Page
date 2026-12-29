import { CheckCircle2 } from 'lucide-react';
import { PROVISIONING_STEPS } from '@/src/features/auth/lib/registration';
import { cn } from '@/src/lib/utils';

interface ProvisioningSequenceProps {
  /** Number of steps highlighted as simulated complete (0 = architecture overview). */
  completedCount?: number;
  compact?: boolean;
}

/**
 * Visualizes the intended atomic Laravel 13 backend provisioning architecture.
 * No separate User identity, wallet, or professional capability is activated here.
 */
export function ProvisioningSequence({
  completedCount = 0,
  compact = false,
}: ProvisioningSequenceProps) {
  return (
    <ol className={cn('space-y-3', compact && 'space-y-2.5')} aria-label="Planned atomic provisioning sequence">
      {PROVISIONING_STEPS.map((step, index) => {
        const isDone = completedCount > index;
        return (
          <li
            key={step.id}
            className={cn(
              'flex items-start gap-3 transition-colors duration-200',
              compact ? 'py-1' : 'border-t border-border pt-3 first:border-t-0 first:pt-0',
            )}
          >
            {completedCount > 0 ? (
              <span
                className={cn(
                  'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors duration-200',
                  isDone ? 'text-positive' : 'text-muted-foreground/40',
                )}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              </span>
            ) : (
              <span className="mt-0.5 font-mono text-xs font-semibold text-primary tabular-nums shrink-0">
                {step.index}
              </span>
            )}
            <div className="space-y-0.5 min-w-0">
              <p
                className={cn(
                  'text-sm font-semibold leading-snug',
                  completedCount > 0 && !isDone ? 'text-muted-foreground' : 'text-foreground',
                )}
              >
                {step.title}
              </p>
              {!compact && (
                <p className="text-xs leading-relaxed text-muted-foreground">{step.detail}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
