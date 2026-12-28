import { Check, Moon, Sun } from 'lucide-react';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { cn } from '@/src/lib/utils';

export type ThemePreset = 'oled' | 'consumer' | 'minimal';

export const THEME_PRESETS: Array<{
  id: ThemePreset;
  name: string;
  description: string;
  swatches: [string, string, string];
}> = [
  {
    id: 'oled',
    name: 'OLED Dark-Mode First',
    description: 'Pitch-black canvas (#000000), #111113 surfaces, inner top ring highlights, and electric cyan accents.',
    swatches: ['#000000', '#111113', '#06b6d4'],
  },
  {
    id: 'consumer',
    name: 'Vibrant Consumer',
    description: 'Warm stone or rich slate canvas, indigo + emerald accents, rounded-3xl cards, pill CTAs, and soft shadows.',
    swatches: ['#fafaf9', '#4f46e5', '#10b981'],
  },
  {
    id: 'minimal',
    name: 'Minimalist / Native iOS',
    description: 'Crisp hairline borders, frosted glass navigation bars, neutral charcoal/cloud palette, and tight corners.',
    swatches: ['#f8fafc', '#09090b', '#2563eb'],
  },
];

interface ThemePresetModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preset: ThemePreset;
  onPresetChange: (preset: ThemePreset) => void;
  theme: 'light' | 'dark';
  onThemeChange: (theme: 'light' | 'dark') => void;
}

export function ThemePresetModal({
  open,
  onOpenChange,
  preset,
  onPresetChange,
  theme,
  onThemeChange,
}: ThemePresetModalProps) {
  return (
    <AdaptiveModal
      open={open}
      onOpenChange={onOpenChange}
      title="Appearance & Theme Preset"
      description="Switch between the three configured aesthetic systems and light/dark polarity."
      maxWidthClass="max-w-md"
    >
      <div className="space-y-5">
        {/* Polarity Toggle */}
        <div
          role="group"
          aria-label="Color mode"
          className="grid grid-cols-2 gap-1.5 rounded-xl bg-secondary p-1"
        >
          <button
            type="button"
            aria-pressed={theme === 'dark'}
            onClick={() => onThemeChange('dark')}
            className={cn(
              'theme-control flex min-h-11 items-center justify-center gap-2 text-xs font-semibold transition-all duration-150 active:scale-95 cursor-pointer',
              theme === 'dark' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Moon className="h-4 w-4" aria-hidden="true" />
            <span>Dark</span>
          </button>
          <button
            type="button"
            aria-pressed={theme === 'light'}
            onClick={() => onThemeChange('light')}
            className={cn(
              'theme-control flex min-h-11 items-center justify-center gap-2 text-xs font-semibold transition-all duration-150 active:scale-95 cursor-pointer',
              theme === 'light' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Sun className="h-4 w-4" aria-hidden="true" />
            <span>Light</span>
          </button>
        </div>

        {/* Preset Options */}
        <div className="space-y-2.5" role="radiogroup" aria-label="Theme preset">
          {THEME_PRESETS.map((item) => {
            const active = preset === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  onPresetChange(item.id);
                  if (item.id === 'oled') onThemeChange('dark');
                }}
                className={cn(
                  'theme-card flex w-full items-start gap-3 border p-4 text-left transition-all duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
                  active
                    ? 'border-primary bg-accent/50'
                    : 'border-border bg-card hover:bg-secondary/50',
                )}
              >
                <div className="mt-0.5 flex shrink-0 -space-x-1.5" aria-hidden="true">
                  {item.swatches.map((hex) => (
                    <span
                      key={hex}
                      className="h-5 w-5 rounded-full border border-white/30 shadow-xs"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">{item.name}</span>
                    {active && <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">{item.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </AdaptiveModal>
  );
}
