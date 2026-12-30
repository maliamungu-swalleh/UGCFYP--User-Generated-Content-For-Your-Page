import * as React from 'react';
import {
  ArrowRight,
  Bell,
  Briefcase,
  CheckCircle2,
  Coins,
  ExternalLink,
  GitCompareArrows,
  Globe2,
  Handshake,
  Layers,
  Lock,
  MailWarning,
  Shield,
  SlidersHorizontal,
  Sparkles,
  UserCircle2,
  Wand2,
} from 'lucide-react';
import type { PublicRouteKey, UcpSection } from '@/src/types/discovery';
import {
  ACCOUNT_MODE_DEFINITIONS,
  getSubtypeLabel,
} from '@/src/features/account-modes/lib/accountModes';
import { formatMoney, type PlatformDomainsState } from '@/src/features/platform/lib/platformDomains';
import { ECOSYSTEM_TAGLINE } from '@/src/features/platform/lib/unifiedEcosystem';
import {
  computeProfileCompletion,
  type MockAccountSession,
} from '@/src/features/auth/lib/authSession';
import { Avatar, Progress } from '@/src/components/ui/controls';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';

interface UcpOverviewSectionProps {
  session: MockAccountSession;
  unreadCount: number;
  platformState?: PlatformDomainsState;
  onSelectSection: (section: UcpSection) => void;
  onNavigatePublic: (route: PublicRouteKey, username?: string) => void;
}

/**
 * Stage 06 UCP Overview.
 * Strictly omits passwords, recovery codes, authentication secrets, private documents,
 * and financial details.
 */
export function UcpOverviewSection({
  session,
  unreadCount,
  platformState,
  onSelectSection,
  onNavigatePublic,
}: UcpOverviewSectionProps) {
  const completion = computeProfileCompletion(session);
  const displayName = session.displayName || 'Your Account';
  const cleanHandle = (session.username || '').replace(/^@/, '');
  const otherSessionsCount = session.sessions.filter((s) => !s.current).length;

  const shortcuts: Array<{
    id: UcpSection;
    title: string;
    detail: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'profile',
      title: 'Public Profile',
      detail: 'Update photo, banner, bio, and links',
      icon: UserCircle2,
    },
    {
      id: 'modes',
      title: 'Account Modes',
      detail: session.capabilityState.activeProfessionalMode
        ? `Personal + ${ACCOUNT_MODE_DEFINITIONS[session.capabilityState.activeProfessionalMode].name}${
            session.capabilityState.activeSubtype
              ? ` (${getSubtypeLabel(session.capabilityState.activeSubtype)})`
              : ''
          }`
        : 'Personal baseline active',
      icon: Layers,
    },
    {
      id: 'security',
      title: 'Login & Security',
      detail: session.twoFactorEnabled ? '2FA active · Manage sessions' : 'Review 2FA and passkeys',
      icon: Shield,
    },
    {
      id: 'notifications',
      title: 'Notifications',
      detail: unreadCount > 0 ? `${unreadCount} unread notice${unreadCount === 1 ? '' : 's'}` : 'All caught up',
      icon: Bell,
    },
    {
      id: 'privacy',
      title: 'Privacy',
      detail: session.publicProfileVisible ? 'Public profile visible' : 'Public profile hidden',
      icon: Lock,
    },
    {
      id: 'matching',
      title: 'Matching',
      detail: '6 matching lanes & 5 compatibility scores',
      icon: GitCompareArrows,
    },
    {
      id: 'partnerships',
      title: 'Brand Partnerships',
      detail: 'Audience analytics, matching & ROI tracking',
      icon: Handshake,
    },
    {
      id: 'global_talent',
      title: 'Global Talent',
      detail: 'International access for African creatives',
      icon: Globe2,
    },
    {
      id: 'monetization',
      title: 'Fan Monetization',
      detail: '16 earning streams: tips, subs, merch & more',
      icon: Coins,
    },
    {
      id: 'ai_tools',
      title: 'AI Business Tools',
      detail: 'Media kits, pricing, proposals & 15 domains',
      icon: Wand2,
    },
    {
      id: 'skills',
      title: 'Skills',
      detail: 'Talents, professions & specializations',
      icon: Sparkles,
    },
    {
      id: 'opportunities',
      title: 'Opportunities',
      detail: 'Jobs, gigs, competitions, grants & roles',
      icon: Briefcase,
    },
    {
      id: 'preferences',
      title: 'Preferences',
      detail: `${session.preferences.themeMode} theme · ${session.preferences.timeZone}`,
      icon: SlidersHorizontal,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Overview
          </h1>
          <p className="text-sm text-muted-foreground">
            {ECOSYSTEM_TAGLINE}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelectSection('marketplace')}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer shrink-0"
        >
          <span>Open Services Marketplace</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Hero Identity Summary */}
      <Card className="p-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4 min-w-0">
          <Avatar src={session.avatarUrl} name={displayName} size={80} />
          <div className="min-w-0 space-y-1">
            <h2 className="truncate font-display text-xl sm:text-2xl font-bold text-foreground">
              {displayName}
            </h2>
            <p className="truncate font-mono text-xs sm:text-sm text-muted-foreground">
              {cleanHandle ? `@${cleanHandle}` : 'No handle set yet'}
            </p>
            {cleanHandle ? (
              <button
                type="button"
                onClick={() => onNavigatePublic('profile', cleanHandle)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                <span>View public profile (/@{cleanHandle})</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSelectSection('profile')}
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                Set your public username
              </button>
            )}
          </div>
        </div>

        <div className="w-full sm:w-56 space-y-2 shrink-0">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Profile completion</span>
            <span className="font-mono font-semibold text-foreground tabular-nums">
              {completion}%
            </span>
          </div>
          <Progress value={completion} />
          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onSelectSection('profile')}
            >
              <span>Complete profile</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Summary Metric Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-muted-foreground">Email verification</p>
            {session.emailVerified ? (
              <CheckCircle2 className="h-4 w-4 text-positive" aria-hidden="true" />
            ) : (
              <MailWarning className="h-4 w-4 text-warning" aria-hidden="true" />
            )}
          </div>
          <p className="font-display text-lg font-bold text-foreground">
            {session.emailVerified ? 'Verified' : 'Pending verification'}
          </p>
          <p className="text-xs text-muted-foreground">
            {session.emailVerified
              ? 'Your account email is confirmed for security notices.'
              : 'Confirm your email address in Login & Security.'}
          </p>
          <button
            type="button"
            onClick={() => onSelectSection('security')}
            className="text-xs font-semibold text-primary hover:underline cursor-pointer"
          >
            {session.emailVerified ? 'Review security' : 'Verify email'}
          </button>
        </Card>

        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-muted-foreground">Security summary</p>
            <Shield className="h-4 w-4 text-primary" aria-hidden="true" />
          </div>
          <p className="font-display text-lg font-bold text-foreground">
            {session.twoFactorEnabled ? '2FA Enabled' : '2FA Disabled'}
          </p>
          <p className="text-xs text-muted-foreground">
            {session.passkeys.length} passkey{session.passkeys.length === 1 ? '' : 's'} ·{' '}
            {session.sessions.length} active session{session.sessions.length === 1 ? '' : 's'}
            {otherSessionsCount > 0 ? ` (${otherSessionsCount} other)` : ''}
          </p>
          <button
            type="button"
            onClick={() => onSelectSection('security')}
            className="text-xs font-semibold text-primary hover:underline cursor-pointer"
          >
            Manage Login &amp; Security
          </button>
        </Card>

        <Card className="p-5 space-y-3 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-muted-foreground">Notifications</p>
            <Bell className="h-4 w-4 text-primary" aria-hidden="true" />
          </div>
          <p className="font-display text-lg font-bold text-foreground tabular-nums">
            {unreadCount} unread
          </p>
          <p className="text-xs text-muted-foreground">
            {session.notifications.length} total notification
            {session.notifications.length === 1 ? '' : 's'} in your preview inbox.
          </p>
          <button
            type="button"
            onClick={() => onSelectSection('notifications')}
            className="text-xs font-semibold text-primary hover:underline cursor-pointer"
          >
            Open Notifications
          </button>
        </Card>
      </div>

      {/* Extracted Platform Domains Snapshot */}
      {platformState && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => onSelectSection('wallet')}
              className="rounded-xl border border-border bg-card p-4 text-left hover:border-primary/40 transition-colors cursor-pointer space-y-1"
            >
              <p className="text-[11px] font-semibold text-muted-foreground">Wallet (Available)</p>
              <p className="font-mono text-lg font-extrabold tabular-nums text-foreground">
                {formatMoney(platformState.wallet.availableUsd)}
              </p>
              <p className="text-[11px] text-primary">Open Wallet &amp; Ledger</p>
            </button>
            <button
              type="button"
              onClick={() => onSelectSection('campaigns')}
              className="rounded-xl border border-border bg-card p-4 text-left hover:border-primary/40 transition-colors cursor-pointer space-y-1"
            >
              <p className="text-[11px] font-semibold text-muted-foreground">Campaigns</p>
              <p className="font-mono text-lg font-extrabold tabular-nums text-foreground">
                {platformState.campaigns.length}
              </p>
              <p className="text-[11px] text-primary">Author &amp; discover</p>
            </button>
            <button
              type="button"
              onClick={() => onSelectSection('membership')}
              className="rounded-xl border border-border bg-card p-4 text-left hover:border-primary/40 transition-colors cursor-pointer space-y-1"
            >
              <p className="text-[11px] font-semibold text-muted-foreground">Platform plan</p>
              <p className="font-display text-lg font-bold capitalize text-foreground">
                {platformState.plan}
              </p>
              <p className="text-[11px] text-primary">View limits</p>
            </button>
            <button
              type="button"
              onClick={() => onSelectSection('trust')}
              className="rounded-xl border border-border bg-card p-4 text-left hover:border-primary/40 transition-colors cursor-pointer space-y-1"
            >
              <p className="text-[11px] font-semibold text-muted-foreground">Trust (KYC/KYB)</p>
              <p className="font-display text-lg font-bold capitalize text-foreground">
                {platformState.trust.status.replace(/_/g, ' ')}
              </p>
              <p className="text-[11px] text-primary">Payout eligibility</p>
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => onSelectSection('studio')}
              className="rounded-xl border border-border bg-card px-4 py-3 text-left hover:border-primary/40 transition-colors cursor-pointer flex items-center justify-between gap-2 text-xs"
            >
              <span className="font-semibold text-foreground">Content &amp; Music Studio</span>
              <span className="font-mono text-primary">
                {platformState.contentDrafts.length + platformState.musicReleases.length} items →
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSelectSection('bookings')}
              className="rounded-xl border border-border bg-card px-4 py-3 text-left hover:border-primary/40 transition-colors cursor-pointer flex items-center justify-between gap-2 text-xs"
            >
              <span className="font-semibold text-foreground">Bookings</span>
              <span className="font-mono text-primary">
                {platformState.bookings.length} booked →
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSelectSection('marketplace')}
              className="rounded-xl border border-border bg-card px-4 py-3 text-left hover:border-primary/40 transition-colors cursor-pointer flex items-center justify-between gap-2 text-xs"
            >
              <span className="font-semibold text-foreground">Marketplace</span>
              <span className="font-mono text-primary">
                {platformState.licenses.length + platformState.commerceListings.length + platformState.events.length + platformState.adSpaces.length} active →
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSelectSection('academy')}
              className="rounded-xl border border-border bg-card px-4 py-3 text-left hover:border-primary/40 transition-colors cursor-pointer flex items-center justify-between gap-2 text-xs"
            >
              <span className="font-semibold text-foreground">Academy</span>
              <span className="font-mono text-primary">
                {platformState.completedAcademyIds.length}/6 done →
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Shortcuts & Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7 p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-foreground">Quick settings</h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {shortcuts.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className="flex items-start gap-3 rounded-xl border border-border bg-secondary/25 p-3.5 text-left hover:bg-secondary/60 hover:border-primary/40 transition-colors cursor-pointer"
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{item.detail}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-5 p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-foreground">Recent account activity</h2>
          <ul className="space-y-3">
            {session.recentActivity.slice(0, 5).map((item) => (
              <li key={item.id} className="border-b border-border last:border-b-0 pb-3 last:pb-0">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">{item.label}</p>
                  <span className="text-[11px] text-muted-foreground shrink-0">
                    {item.timestamp}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{item.detail}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
