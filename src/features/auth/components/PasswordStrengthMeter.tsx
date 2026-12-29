import { Check, Circle } from 'lucide-react';
import { evaluatePasswordStrength } from '@/src/features/auth/lib/registration';
import { cn } from '@/src/lib/utils';

interface PasswordStrengthMeterProps {
  password: string;
}

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const { score, label, rules } = evaluatePasswordStrength(password);

  const barColor =
    score <= 1
      ? 'bg-destructive'
      : score === 2
        ? 'bg-warning'
        : score === 3
          ? 'bg-primary'
          : 'bg-positive';

  const textColor =
    password.length === 0
      ? 'text-muted-foreground'
      : score <= 1
        ? 'text-destructive'
        : score === 2
          ? 'text-warning'
          : score === 3
            ? 'text-primary'
            : 'text-positive';

  return (
    <div className="space-y-2.5 pt-1" aria-live="polite">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">Password strength</span>
        <span className={cn('font-semibold', textColor)}>
          {password.length === 0 ? 'Enter password' : label}
        </span>
      </div>

      {/* 4-segment visual meter */}
      <div className="grid grid-cols-4 gap-1.5" role="progressbar" aria-valuenow={score} aria-valuemin={0} aria-valuemax={4} aria-label="Password strength">
        {[1, 2, 3, 4].map((segment) => (
          <div
            key={segment}
            className={cn(
              'h-1.5 rounded-full transition-colors duration-150',
              password.length > 0 && score >= segment ? barColor : 'bg-secondary',
            )}
          />
        ))}
      </div>

      {/* Fortify-compatible rule checklist */}
      <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 text-xs">
        {rules.map((rule) => (
          <li
            key={rule.id}
            className={cn(
              'flex items-center gap-1.5 transition-colors',
              rule.met ? 'text-foreground' : 'text-muted-foreground',
            )}
          >
            {rule.met ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-positive" aria-hidden="true" />
            ) : (
              <Circle className="h-3 w-3 shrink-0 text-muted-foreground/50" aria-hidden="true" />
            )}
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
