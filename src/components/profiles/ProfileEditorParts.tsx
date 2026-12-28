import * as React from 'react';
import { ExternalLink, Link2, Plus, Trash2 } from 'lucide-react';
import type { ExternalPublicLink } from '@/src/types/discovery';
import { STAGE1_ASSETS } from '@/src/data/profiles';
import { Avatar } from '@/src/components/ui/controls';
import { Button } from '@/src/components/ui/button';
import { Input, Label } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

export const AVATAR_OPTIONS = [
  { label: 'Maya Portrait', url: STAGE1_ASSETS.avatarMaya },
  { label: 'Tomás Portrait', url: STAGE1_ASSETS.avatarTomas },
  { label: 'Hana Portrait', url: STAGE1_ASSETS.avatarHana },
] as const;

export const BANNER_OPTIONS = [
  { label: 'Creative Studio', url: STAGE1_ASSETS.creativeShowcase },
  { label: 'Music Label', url: STAGE1_ASSETS.musicLabel },
  { label: 'Brand Studio', url: STAGE1_ASSETS.brandStudio },
  { label: 'Agency Office', url: STAGE1_ASSETS.agencyOffice },
] as const;

const PLATFORM_OPTIONS: Array<{ value: ExternalPublicLink['platform']; label: string }> = [
  { value: 'website', label: 'Website' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'spotify', label: 'Spotify' },
  { value: 'soundcloud', label: 'SoundCloud' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'press', label: 'Press' },
];

interface AvatarBannerPickerProps {
  avatarUrl: string;
  bannerUrl: string;
  onAvatarChange: (url: string) => void;
  onBannerChange: (url: string) => void;
  disabled?: boolean;
}

export function AvatarBannerPicker({
  avatarUrl,
  bannerUrl,
  onAvatarChange,
  onBannerChange,
  disabled = false,
}: AvatarBannerPickerProps) {
  return (
    <div className="space-y-4 border-t border-border pt-4">
      <div className="space-y-2.5">
        <p className="text-sm font-semibold text-foreground">Avatar</p>
        <div className="flex flex-wrap gap-2.5">
          {AVATAR_OPTIONS.map((item) => {
            const active = avatarUrl === item.url;
            return (
              <button
                key={item.url}
                type="button"
                disabled={disabled}
                aria-pressed={active}
                onClick={() => onAvatarChange(item.url)}
                className={cn(
                  'inline-flex min-h-[44px] items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer transition-colors disabled:opacity-50',
                  active
                    ? 'border-primary bg-accent/40 text-foreground ring-1 ring-primary/40'
                    : 'border-border bg-card text-muted-foreground hover:bg-secondary/50',
                )}
              >
                <Avatar src={item.url} name={item.label} size="sm" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="text-sm font-semibold text-foreground">Banner</p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {BANNER_OPTIONS.map((item) => {
            const active = bannerUrl === item.url;
            return (
              <button
                key={item.url}
                type="button"
                disabled={disabled}
                aria-pressed={active}
                onClick={() => onBannerChange(item.url)}
                className={cn(
                  'overflow-hidden rounded-xl border text-left cursor-pointer transition-all disabled:opacity-50',
                  active
                    ? 'border-primary ring-2 ring-primary/40'
                    : 'border-border hover:border-primary/40',
                )}
              >
                <img src={item.url} alt={item.label} className="h-12 w-full object-cover" />
                <span className="block px-2 py-1.5 text-[11px] font-medium text-foreground truncate">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface ExternalLinksEditorProps {
  links: ExternalPublicLink[];
  onChange: (next: ExternalPublicLink[]) => void;
  disabled?: boolean;
}

export function ExternalLinksEditor({
  links,
  onChange,
  disabled = false,
}: ExternalLinksEditorProps) {
  const [label, setLabel] = React.useState('');
  const [url, setUrl] = React.useState('');
  const [platform, setPlatform] = React.useState<ExternalPublicLink['platform']>('website');
  const [error, setError] = React.useState<string | null>(null);

  const handleAdd = () => {
    const cleanLabel = label.trim();
    const cleanUrl = url.trim();
    if (!cleanLabel) {
      setError('Enter a label for the link.');
      return;
    }
    if (!/^https?:\/\/.+/i.test(cleanUrl)) {
      setError('Enter a valid URL starting with http:// or https://.');
      return;
    }
    setError(null);
    onChange([
      ...links,
      {
        id: `lnk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        label: cleanLabel,
        url: cleanUrl,
        platform,
      },
    ]);
    setLabel('');
    setUrl('');
    setPlatform('website');
  };

  const handleRemove = (id: string) => {
    onChange(links.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-3 border-t border-border pt-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-foreground">External public links</p>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {links.length} link{links.length === 1 ? '' : 's'}
        </span>
      </div>

      {links.length > 0 && (
        <ul className="space-y-2">
          {links.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-secondary/40 px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Link2 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {item.label}
                    <span className="ml-2 text-xs font-normal text-muted-foreground capitalize">
                      {item.platform}
                    </span>
                  </p>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex max-w-full items-center gap-1 truncate font-mono text-xs text-primary hover:underline"
                  >
                    <span className="truncate">{item.url}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={disabled}
                onClick={() => handleRemove(item.id)}
                aria-label={`Remove link ${item.label}`}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-3 space-y-1">
          <Label htmlFor="ext-link-platform" className="text-xs">
            Platform
          </Label>
          <select
            id="ext-link-platform"
            value={platform}
            disabled={disabled}
            onChange={(e) => setPlatform(e.target.value as ExternalPublicLink['platform'])}
            className="theme-control flex h-11 sm:h-10 w-full border border-input bg-card px-3 text-base sm:text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            {PLATFORM_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-4 space-y-1">
          <Label htmlFor="ext-link-label" className="text-xs">
            Label
          </Label>
          <Input
            id="ext-link-label"
            value={label}
            disabled={disabled}
            onChange={(e) => {
              setLabel(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Showreel"
          />
        </div>
        <div className="sm:col-span-5 flex gap-2 items-end">
          <div className="flex-1 min-w-0 space-y-1">
            <Label htmlFor="ext-link-url" className="text-xs">
              URL
            </Label>
            <Input
              id="ext-link-url"
              type="url"
              value={url}
              disabled={disabled}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError(null);
              }}
              placeholder="https://youtube.com/@you"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            onClick={handleAdd}
            className="shrink-0 h-11 sm:h-10"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add</span>
          </Button>
        </div>
      </div>

      {error && (
        <p className="text-xs font-medium text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
