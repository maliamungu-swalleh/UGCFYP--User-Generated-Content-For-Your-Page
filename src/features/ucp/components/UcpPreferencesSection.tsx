import * as React from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { toast } from 'sonner';
import {
  appendActivity,
  type DateFormatOption,
  type MockAccountSession,
  type ThemePreference,
  type TimeFormatOption,
  type UserPreferences,
} from '@/src/features/auth/lib/authSession';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Label } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface UcpPreferencesSectionProps {
  session: MockAccountSession;
  onUpdateSession: (patch: Partial<MockAccountSession>) => void;
  onThemePreferenceChange: (pref: ThemePreference) => void;
}

const THEME_OPTIONS: Array<{
  value: ThemePreference;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { value: 'system', label: 'System', desc: 'Follow OS appearance', icon: Monitor },
  { value: 'light', label: 'Light', desc: 'Bright daytime canvas', icon: Sun },
  { value: 'dark', label: 'Dark', desc: 'OLED dark-first canvas', icon: Moon },
];

const LANGUAGES = [
  { value: 'en-US', label: 'English (US)' },
  { value: 'en-GB', label: 'English (UK)' },
  { value: 'fr-FR', label: 'Français' },
  { value: 'es-ES', label: 'Español' },
  { value: 'de-DE', label: 'Deutsch' },
];

const TIME_ZONES = [
  'UTC',
  'Europe/London',
  'Europe/Paris',
  'America/New_York',
  'America/Los_Angeles',
  'Asia/Tokyo',
];

const DATE_FORMATS: DateFormatOption[] = ['YYYY-MM-DD', 'DD/MM/YYYY', 'MM/DD/YYYY'];
const TIME_FORMATS: Array<{ value: TimeFormatOption; label: string }> = [
  { value: '24h', label: '24-hour (14:30)' },
  { value: '12h', label: '12-hour (2:30 PM)' },
];

const REGIONS = [
  'United Kingdom',
  'United States',
  'European Union',
  'Canada',
  'Australia',
  'Global',
];

function formatSampleDate(prefs: UserPreferences): string {
  const sample = new Date('2026-12-28T14:35:00Z');
  const d = String(sample.getUTCDate()).padStart(2, '0');
  const m = String(sample.getUTCMonth() + 1).padStart(2, '0');
  const y = sample.getUTCFullYear();
  const datePart =
    prefs.dateFormat === 'DD/MM/YYYY'
      ? `${d}/${m}/${y}`
      : prefs.dateFormat === 'MM/DD/YYYY'
        ? `${m}/${d}/${y}`
        : `${y}-${m}-${d}`;

  const timePart = new Intl.DateTimeFormat(prefs.locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: prefs.timeFormat === '12h',
    timeZone: prefs.timeZone,
  }).format(sample);

  const numberPart = new Intl.NumberFormat(prefs.locale).format(12450.75);
  return `${datePart} · ${timePart} (${prefs.timeZone}) · ${numberPart}`;
}

export function UcpPreferencesSection({
  session,
  onUpdateSession,
  onThemePreferenceChange,
}: UcpPreferencesSectionProps) {
  const [draft, setDraft] = React.useState<UserPreferences>(session.preferences);

  React.useEffect(() => {
    setDraft(session.preferences);
  }, [session.preferences]);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(session.preferences);

  const handleSave = () => {
    onUpdateSession({
      preferences: draft,
      recentActivity: appendActivity(
        session,
        'Preferences saved',
        `Theme: ${draft.themeMode} · Time zone: ${draft.timeZone}.`,
      ),
    });
    onThemePreferenceChange(draft.themeMode);
    toast.success('Preferences saved.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Preferences
          </h1>
          <p className="text-sm text-muted-foreground">
            Customize appearance, language, time zone, and date/time regional formatting.
          </p>
        </div>
        {isDirty && (
          <p className="text-xs font-semibold text-warning" role="status">
            Unsaved changes
          </p>
        )}
      </div>

      {/* Theme Selection */}
      <Card className="p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-foreground">Theme</h2>
          <p className="text-xs text-muted-foreground">
            Applies live across the control panel and public pages.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {THEME_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = draft.themeMode === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setDraft((prev) => ({ ...prev, themeMode: opt.value }));
                  onThemePreferenceChange(opt.value);
                }}
                className={cn(
                  'flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all cursor-pointer',
                  active
                    ? 'border-primary bg-primary/10 ring-1 ring-primary/40'
                    : 'border-border bg-secondary/25 hover:bg-secondary/60',
                )}
              >
                <Icon className={cn('h-4 w-4', active ? 'text-primary' : 'text-muted-foreground')} aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-foreground">{opt.label}</p>
                  <p className="text-xs text-muted-foreground">{opt.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Regional & Formatting Controls */}
      <Card className="p-6 space-y-5">
        <div>
          <h2 className="font-display text-lg font-bold text-foreground">
            Language, time zone &amp; formatting
          </h2>
          <p className="text-xs text-muted-foreground">
            Mock persisted locally in your preview account state.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="pref-locale">Language</Label>
            <select
              id="pref-locale"
              value={draft.locale}
              onChange={(e) => setDraft((prev) => ({ ...prev, locale: e.target.value }))}
              className="theme-control flex h-11 sm:h-10 w-full border border-input bg-card px-3 text-base sm:text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.value} value={lang.value}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pref-region">Regional formatting</Label>
            <select
              id="pref-region"
              value={draft.region}
              onChange={(e) => setDraft((prev) => ({ ...prev, region: e.target.value }))}
              className="theme-control flex h-11 sm:h-10 w-full border border-input bg-card px-3 text-base sm:text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              {REGIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pref-tz">Time zone</Label>
            <select
              id="pref-tz"
              value={draft.timeZone}
              onChange={(e) => setDraft((prev) => ({ ...prev, timeZone: e.target.value }))}
              className="theme-control flex h-11 sm:h-10 w-full border border-input bg-card px-3 text-base sm:text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              {TIME_ZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pref-date">Date format</Label>
            <select
              id="pref-date"
              value={draft.dateFormat}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, dateFormat: e.target.value as DateFormatOption }))
              }
              className="theme-control flex h-11 sm:h-10 w-full border border-input bg-card px-3 text-base sm:text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              {DATE_FORMATS.map((fmt) => (
                <option key={fmt} value={fmt}>
                  {fmt}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="pref-time">Time format</Label>
            <select
              id="pref-time"
              value={draft.timeFormat}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, timeFormat: e.target.value as TimeFormatOption }))
              }
              className="theme-control flex h-11 sm:h-10 w-full sm:max-w-xs border border-input bg-card px-3 text-base sm:text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              {TIME_FORMATS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-secondary/35 p-4 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Live format preview
          </p>
          <p className="font-mono text-xs sm:text-sm font-semibold text-foreground">
            {formatSampleDate(draft)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" disabled={!isDirty} onClick={handleSave}>
            Save preferences
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!isDirty}
            onClick={() => {
              setDraft(session.preferences);
              onThemePreferenceChange(session.preferences.themeMode);
            }}
          >
            Cancel
          </Button>
        </div>
      </Card>
    </div>
  );
}
