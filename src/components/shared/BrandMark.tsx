import { cn } from '@/src/lib/utils';

interface BrandMarkProps {
  className?: string;
  inverted?: boolean;
}

/**
 * Geometric UGCFYP logo wordmark.
 */
export function BrandMark({ className, inverted = false }: BrandMarkProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 whitespace-nowrap shrink-0', className)}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect
          width="28"
          height="28"
          rx="7"
          className={inverted ? 'fill-white' : 'fill-primary'}
        />
        <path
          d="M8.5 8.5V15C8.5 18.0376 10.9624 20.5 14 20.5C17.0376 20.5 19.5 18.0376 19.5 15V8.5"
          stroke={inverted ? '#111827' : '#ffffff'}
          strokeWidth="2.4"
          strokeLinecap="square"
        />
        <rect
          x="12.2"
          y="7.8"
          width="3.6"
          height="3.6"
          fill={inverted ? '#2563EB' : '#16A36A'}
        />
      </svg>
      <span
        className={cn(
          'font-display text-lg font-extrabold tracking-[-0.03em]',
          inverted ? 'text-white' : 'text-foreground',
        )}
      >
        UGCFYP
      </span>
    </span>
  );
}
