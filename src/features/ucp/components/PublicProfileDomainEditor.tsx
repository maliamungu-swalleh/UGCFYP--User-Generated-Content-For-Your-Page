import * as React from 'react';
import {
  BadgeCheck,
  BarChart3,
  Mail,
  Music2,
  Palette,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  Wallet,
} from 'lucide-react';
import type {
  MonetizationEntry,
  ProfileLayoutStyle,
  ProfileThemeStyle,
  SocialConnection,
  StorefrontItem,
} from '@/src/types/discovery';
import type { IndustryPublicProfile } from '@/src/features/auth/lib/authSession';
import { createDefaultMonetization } from '@/src/features/discovery/lib/publicProfileDomain';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Switch } from '@/src/components/ui/controls';
import { Input, Label } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface PublicProfileDomainEditorProps {
  draft: IndustryPublicProfile;
  onChange: (next: IndustryPublicProfile) => void;
  emailVerified: boolean;
  family: 'creative' | 'business';
  subtype: 'creator' | 'musician' | 'brand' | 'agency' | 'record_label';
  disabled?: boolean;
}

const SELECT_CLS =
  'h-10 w-full rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40';

const SOCIAL_PLATFORMS: SocialConnection['platform'][] = [
  'YouTube',
  'Instagram',
  'TikTok',
  'Spotify',
  'SoundCloud',
  'Apple Music',
  'LinkedIn',
  'X',
];

const MUSIC_PLATFORMS = new Set<SocialConnection['platform']>(['Spotify', 'SoundCloud', 'Apple Music']);

export function PublicProfileDomainEditor({
  draft,
  onChange,
  emailVerified,
  family,
  subtype,
  disabled = false,
}: PublicProfileDomainEditorProps) {
  const appearance = draft.appearance ?? { theme: 'default' as ProfileThemeStyle, layout: 'standard' as ProfileLayoutStyle };
  const skillsText = (draft.skills ?? []).join(', ');
  const socials = draft.socialConnections ?? [];
  const audience = draft.audienceInsights ?? {
    showPublicAnalytics: true,
    followersLabel: '0',
    subscribersLabel: '0',
    engagementRateLabel: '',
    topRegionLabel: '',
  };
  const contact = draft.contact ?? {
    openForInquiries: true,
    publicBusinessEmail: '',
    inquiryUrl: '',
    preferredMethod: 'platform' as const,
    responseNote: '',
  };
  const storefront = draft.storefront ?? [];
  const monetization =
    draft.monetization && draft.monetization.length > 0
      ? draft.monetization
      : createDefaultMonetization(subtype);

  // Add social connection inputs
  const [newPlatform, setNewPlatform] = React.useState<SocialConnection['platform']>('YouTube');
  const [newSocialHandle, setNewSocialHandle] = React.useState('');
  const [newSocialUrl, setNewSocialUrl] = React.useState('');

  // Add storefront item inputs
  const [newItemTitle, setNewItemTitle] = React.useState('');
  const [newItemKind, setNewItemKind] = React.useState<StorefrontItem['kind']>('product');
  const [newItemPrice, setNewItemPrice] = React.useState('');
  const [newItemSummary, setNewItemSummary] = React.useState('');

  const handleAddSocial = () => {
    if (!newSocialHandle.trim()) return;
    const url = newSocialUrl.trim() || `https://${newPlatform.toLowerCase().replace(/\s+/g, '')}.com`;
    const item: SocialConnection = {
      id: `sc_${Date.now()}`,
      platform: newPlatform,
      handle: newSocialHandle.trim().startsWith('@')
        ? newSocialHandle.trim()
        : `@${newSocialHandle.trim()}`,
      url,
      category: MUSIC_PLATFORMS.has(newPlatform) ? 'music' : 'social',
      connected: true,
    };
    onChange({ ...draft, socialConnections: [...socials, item] });
    setNewSocialHandle('');
    setNewSocialUrl('');
  };

  const handleAddStorefront = () => {
    if (!newItemTitle.trim()) return;
    const item: StorefrontItem = {
      id: `sf_${Date.now()}`,
      title: newItemTitle.trim(),
      kind: newItemKind,
      priceLabel: newItemPrice.trim() || 'Custom quote',
      summary: newItemSummary.trim() || 'Public offering available through this profile.',
    };
    onChange({ ...draft, storefront: [...storefront, item] });
    setNewItemTitle('');
    setNewItemPrice('');
    setNewItemSummary('');
  };

  const handleToggleMonetization = (id: string, patch: Partial<MonetizationEntry>) => {
    const next = monetization.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry));
    onChange({ ...draft, monetization: next });
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="space-y-1 border-b border-border pb-4">
        <h2 className="font-display text-lg font-bold text-foreground">
          Unified Public Profile Settings
        </h2>
        <p className="text-xs text-muted-foreground">
          Manage appearance, skills, social connections, audience insights, verification status,
          contact preferences, storefront items, and monetization entry points under one
          PublicProfile.
        </p>
      </div>

      {/* Appearance (Theme & Layout) + Verification Display */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="pp-theme" className="inline-flex items-center gap-1.5">
            <Palette className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>Profile theme</span>
          </Label>
          <select
            id="pp-theme"
            value={appearance.theme}
            disabled={disabled}
            onChange={(e) =>
              onChange({
                ...draft,
                appearance: { ...appearance, theme: e.target.value as ProfileThemeStyle },
              })
            }
            className={SELECT_CLS}
          >
            <option value="default">Default</option>
            <option value="oled">OLED Dark</option>
            <option value="minimal">Minimal</option>
            <option value="editorial">Editorial</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="pp-layout">Profile layout</Label>
          <select
            id="pp-layout"
            value={appearance.layout}
            disabled={disabled}
            onChange={(e) =>
              onChange({
                ...draft,
                appearance: { ...appearance, layout: e.target.value as ProfileLayoutStyle },
              })
            }
            className={SELECT_CLS}
          >
            <option value="standard">Standard</option>
            <option value="compact">Compact</option>
            <option value="showcase">Showcase</option>
          </select>
        </div>

        <div className="rounded-xl border border-border bg-secondary/25 p-3 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Verification badge
          </p>
          <p
            className={cn(
              'flex items-center gap-1.5 text-xs font-bold',
              emailVerified ? 'text-positive' : 'text-warning',
            )}
          >
            <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {emailVerified
                ? family === 'business'
                  ? 'Verified Business'
                  : 'Verified Identity'
                : 'Pending verification'}
            </span>
          </p>
        </div>
      </div>

      {/* Skills Presentation */}
      <div className="space-y-1.5 border-t border-border pt-4">
        <Label htmlFor="pp-skills" className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <span>Public skills &amp; talents</span>
        </Label>
        <Input
          id="pp-skills"
          disabled={disabled}
          value={skillsText}
          onChange={(e) =>
            onChange({
              ...draft,
              skills: e.target.value
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            })
          }
          placeholder="Vertical Video, Lighting Direction, Sound Design, Scriptwriting"
        />
        <p className="text-[11px] text-muted-foreground">
          Comma-separated talents and professions displayed publicly on your profile.
        </p>
      </div>

      {/* Social & Music Connections */}
      <div className="space-y-3 border-t border-border pt-4">
        <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
          <Music2 className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Connected social &amp; music platforms</span>
        </p>
        {socials.length > 0 && (
          <ul className="space-y-2">
            {socials.map((sc) => (
              <li
                key={sc.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-secondary/20 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-semibold text-foreground">{sc.platform}</span>
                  <span className="mx-1.5 text-muted-foreground">·</span>
                  <span className="font-mono text-muted-foreground">{sc.handle}</span>
                  <span className="ml-2 uppercase text-[10px] text-primary">{sc.category}</span>
                </div>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() =>
                    onChange({
                      ...draft,
                      socialConnections: socials.filter((x) => x.id !== sc.id),
                    })
                  }
                  aria-label={`Remove ${sc.platform}`}
                  className="text-muted-foreground hover:text-destructive cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
          <select
            aria-label="Platform"
            value={newPlatform}
            disabled={disabled}
            onChange={(e) => setNewPlatform(e.target.value as SocialConnection['platform'])}
            className={cn(SELECT_CLS, 'sm:col-span-3')}
          >
            {SOCIAL_PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <Input
            aria-label="Platform handle"
            placeholder="@handle"
            disabled={disabled}
            value={newSocialHandle}
            onChange={(e) => setNewSocialHandle(e.target.value)}
            className="sm:col-span-3 h-10 text-xs"
          />
          <Input
            aria-label="Platform URL"
            placeholder="https://..."
            disabled={disabled}
            value={newSocialUrl}
            onChange={(e) => setNewSocialUrl(e.target.value)}
            className="sm:col-span-4 h-10 text-xs"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={handleAddSocial}
            className="sm:col-span-2 h-10"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add</span>
          </Button>
        </div>
      </div>

      {/* Audience Insights */}
      <div className="space-y-3 border-t border-border pt-4">
        <div className="flex items-center justify-between gap-3">
          <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <BarChart3 className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Audience insights</span>
          </p>
          <Switch
            id="pp-show-analytics"
            label="Show public audience analytics"
            checked={audience.showPublicAnalytics}
            disabled={disabled}
            onCheckedChange={(checked) =>
              onChange({
                ...draft,
                audienceInsights: { ...audience, showPublicAnalytics: checked },
              })
            }
          />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="space-y-1">
            <Label htmlFor="pp-followers">Followers</Label>
            <Input
              id="pp-followers"
              disabled={disabled}
              value={audience.followersLabel}
              onChange={(e) =>
                onChange({
                  ...draft,
                  audienceInsights: { ...audience, followersLabel: e.target.value },
                })
              }
              placeholder="48.2K"
              className="h-9 text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="pp-subs">Subscribers</Label>
            <Input
              id="pp-subs"
              disabled={disabled}
              value={audience.subscribersLabel}
              onChange={(e) =>
                onChange({
                  ...draft,
                  audienceInsights: { ...audience, subscribersLabel: e.target.value },
                })
              }
              placeholder="12.4K"
              className="h-9 text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="pp-engagement">Engagement</Label>
            <Input
              id="pp-engagement"
              disabled={disabled}
              value={audience.engagementRateLabel ?? ''}
              onChange={(e) =>
                onChange({
                  ...draft,
                  audienceInsights: { ...audience, engagementRateLabel: e.target.value },
                })
              }
              placeholder="4.6%"
              className="h-9 text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="pp-top-region">Top region</Label>
            <Input
              id="pp-top-region"
              disabled={disabled}
              value={audience.topRegionLabel ?? ''}
              onChange={(e) =>
                onChange({
                  ...draft,
                  audienceInsights: { ...audience, topRegionLabel: e.target.value },
                })
              }
              placeholder="UK & EU"
              className="h-9 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Contact Preferences */}
      <div className="space-y-3 border-t border-border pt-4">
        <div className="flex items-center justify-between gap-3">
          <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Public contact &amp; business inquiries</span>
          </p>
          <Switch
            id="pp-open-inquiries"
            label="Open for business inquiries"
            checked={contact.openForInquiries}
            disabled={disabled}
            onCheckedChange={(checked) =>
              onChange({
                ...draft,
                contact: { ...contact, openForInquiries: checked },
              })
            }
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="pp-contact-email">Public business email</Label>
            <Input
              id="pp-contact-email"
              type="email"
              disabled={disabled}
              value={contact.publicBusinessEmail ?? ''}
              onChange={(e) =>
                onChange({
                  ...draft,
                  contact: { ...contact, publicBusinessEmail: e.target.value },
                })
              }
              placeholder="inquiries@example.com"
              className="h-9 text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="pp-contact-method">Preferred method</Label>
            <select
              id="pp-contact-method"
              disabled={disabled}
              value={contact.preferredMethod}
              onChange={(e) =>
                onChange({
                  ...draft,
                  contact: {
                    ...contact,
                    preferredMethod: e.target.value as 'platform' | 'email' | 'booking_link',
                  },
                })
              }
              className={cn(SELECT_CLS, 'h-9')}
            >
              <option value="platform">Platform inquiry</option>
              <option value="email">Public business email</option>
              <option value="booking_link">Booking link</option>
            </select>
          </div>
        </div>
        <div className="space-y-1">
          <Label htmlFor="pp-contact-note">Inquiry note</Label>
          <Input
            id="pp-contact-note"
            disabled={disabled}
            value={contact.responseNote ?? ''}
            onChange={(e) =>
              onChange({
                ...draft,
                contact: { ...contact, responseNote: e.target.value },
              })
            }
            placeholder="Share scope, target region, and timeline for faster replies."
            className="h-9 text-xs"
          />
        </div>
      </div>

      {/* Storefront Presentation */}
      <div className="space-y-3 border-t border-border pt-4">
        <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
          <ShoppingBag className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Storefront — public products &amp; services</span>
        </p>
        {storefront.length > 0 && (
          <ul className="space-y-2">
            {storefront.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-border bg-secondary/20 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">
                    {item.title}{' '}
                    <span className="font-mono text-primary ml-1">{item.priceLabel}</span>
                  </p>
                  <p className="text-muted-foreground capitalize">
                    {item.kind} · {item.summary}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() =>
                    onChange({
                      ...draft,
                      storefront: storefront.filter((x) => x.id !== item.id),
                    })
                  }
                  aria-label={`Remove ${item.title}`}
                  className="text-muted-foreground hover:text-destructive cursor-pointer shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
          <Input
            aria-label="Storefront title"
            placeholder="Product or service title"
            disabled={disabled}
            value={newItemTitle}
            onChange={(e) => setNewItemTitle(e.target.value)}
            className="sm:col-span-4 h-9 text-xs"
          />
          <select
            aria-label="Storefront kind"
            value={newItemKind}
            disabled={disabled}
            onChange={(e) => setNewItemKind(e.target.value as StorefrontItem['kind'])}
            className={cn(SELECT_CLS, 'sm:col-span-3 h-9')}
          >
            <option value="product">Product</option>
            <option value="service">Service</option>
          </select>
          <Input
            aria-label="Storefront price"
            placeholder="$49 or From $300"
            disabled={disabled}
            value={newItemPrice}
            onChange={(e) => setNewItemPrice(e.target.value)}
            className="sm:col-span-3 h-9 text-xs"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={handleAddStorefront}
            className="sm:col-span-2 h-9"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add</span>
          </Button>
        </div>
      </div>

      {/* Monetization Presentation */}
      <div className="space-y-3 border-t border-border pt-4">
        <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
          <Wallet className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Monetization entry points</span>
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {monetization.map((entry) => (
            <div
              key={entry.id}
              className="rounded-xl border border-border bg-secondary/20 p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-foreground">{entry.label}</p>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    {entry.kind}
                  </p>
                </div>
                <Switch
                  id={`mon-${entry.id}`}
                  label={`Toggle ${entry.label}`}
                  checked={entry.enabled}
                  disabled={disabled}
                  onCheckedChange={(checked) =>
                    handleToggleMonetization(entry.id, { enabled: checked })
                  }
                />
              </div>
              <Input
                aria-label={`${entry.label} display price`}
                disabled={disabled || !entry.enabled}
                value={entry.priceLabel ?? ''}
                onChange={(e) =>
                  handleToggleMonetization(entry.id, { priceLabel: e.target.value })
                }
                placeholder="From $5"
                className="h-8 text-xs"
              />
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
