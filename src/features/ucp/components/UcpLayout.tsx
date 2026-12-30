import * as React from 'react';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Briefcase,
  CalendarCheck,
  ChevronDown,
  ChevronRight,
  Coins,
  CreditCard,
  ExternalLink,
  FileSignature,
  FileVideo,
  FolderKanban,
  GitCompareArrows,
  Globe2,
  Handshake,
  HelpCircle,
  Layers,
  LayoutDashboard,
  Lightbulb,
  Link2,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  Moon,
  Settings,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Store,
  Sun,
  UserCircle2,
  Wallet,
  Wand2,
  X,
} from 'lucide-react';
import type { PublicRouteKey, UcpSection } from '@/src/types/discovery';
import type { MockAccountSession } from '@/src/features/auth/lib/authSession';
import { formatMoney } from '@/src/features/platform/lib/platformDomains';
import { BrandMark } from '@/src/components/shared/BrandMark';
import { Avatar } from '@/src/components/ui/controls';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { cn } from '@/src/lib/utils';

export interface UcpNavItem {
  id: UcpSection;
  label: string;
  description: string;
  group: 'account' | 'finance' | 'domains';
  icon: React.ComponentType<{ className?: string }>;
}

export const UCP_NAV_ITEMS: UcpNavItem[] = [
  { id: 'overview', label: 'Overview', description: 'Account summary and shortcuts', group: 'account', icon: LayoutDashboard },
  { id: 'profile', label: 'Public Profile', description: 'Public identity, photo, and links', group: 'account', icon: UserCircle2 },
  { id: 'settings', label: 'Account Settings', description: 'Identity summary, region, and status', group: 'account', icon: Settings },
  { id: 'modes', label: 'Account Modes', description: 'Capabilities and upgrade applications', group: 'account', icon: Layers },
  { id: 'security', label: 'Login & Security', description: 'Verification, password, 2FA, sessions', group: 'account', icon: Shield },
  { id: 'notifications', label: 'Notifications', description: 'Channels and notification history', group: 'account', icon: Bell },
  { id: 'privacy', label: 'Privacy', description: 'Visibility, discovery, data requests', group: 'account', icon: Lock },
  { id: 'preferences', label: 'Preferences', description: 'Theme, language, time, regional formats', group: 'account', icon: SlidersHorizontal },
  { id: 'help', label: 'Help & Support', description: 'Guides, FAQs, tickets, legal', group: 'account', icon: HelpCircle },
  { id: 'wallet', label: 'Wallet & Ledger', description: 'Unified wallet and ledger entries', group: 'finance', icon: Wallet },
  { id: 'monetization', label: 'Fan Monetization', description: '16 fan-earning & tipping streams', group: 'finance', icon: Coins },
  { id: 'affiliates', label: 'Affiliate & Referrals', description: 'Links, attribution & commissions', group: 'finance', icon: Link2 },
  { id: 'matching', label: 'Matching', description: 'Compatibility & recommendations', group: 'domains', icon: GitCompareArrows },
  { id: 'partnerships', label: 'Brand Partnerships', description: 'Analytics, matching & ROI tracking', group: 'domains', icon: Handshake },
  { id: 'contracts', label: 'Contracts', description: 'Agreements, IP clauses & e-signatures', group: 'domains', icon: FileSignature },
  { id: 'workspaces', label: 'Workspaces', description: 'Teams, roles & shared projects', group: 'domains', icon: FolderKanban },
  { id: 'innovation', label: 'Innovation Lab', description: 'Ideas, prototypes & future industries', group: 'domains', icon: Lightbulb },
  { id: 'global_talent', label: 'Global Talent', description: 'International briefs for African creatives', group: 'domains', icon: Globe2 },
  { id: 'ai_tools', label: 'AI Business Tools', description: 'Media kits, pricing, proposals & ops', group: 'domains', icon: Wand2 },
  { id: 'skills', label: 'Skills', description: 'Talents, professions & specializations', group: 'domains', icon: Sparkles },
  { id: 'opportunities', label: 'Opportunities', description: 'Jobs, gigs, competitions & grants', group: 'domains', icon: Briefcase },
  { id: 'campaigns', label: 'Campaigns', description: 'Authoring, escrow, and applications', group: 'domains', icon: Megaphone },
  { id: 'studio', label: 'Content & Music', description: 'Content drafts and music releases', group: 'domains', icon: FileVideo },
  { id: 'bookings', label: 'Bookings', description: 'Sessions, consultations, scheduling', group: 'domains', icon: CalendarCheck },
  { id: 'marketplace', label: 'Marketplace', description: 'Services, licensing, commerce, events', group: 'domains', icon: Store },
  { id: 'membership', label: 'Membership', description: 'Free vs Membership and limits', group: 'domains', icon: CreditCard },
  { id: 'trust', label: 'Trust & KYC', description: 'Verification and payout eligibility', group: 'domains', icon: ShieldCheck },
  { id: 'academy', label: 'Academy', description: 'Guides and learning progress', group: 'domains', icon: BookOpen },
];

interface UcpLayoutProps {
  session: MockAccountSession;
  activeSection: UcpSection;
  unreadCount: number;
  walletBalanceUsd?: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSelectSection: (section: UcpSection) => void;
  onNavigatePublic: (route: PublicRouteKey, username?: string) => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

export function UcpLayout({
  session,
  activeSection,
  unreadCount,
  walletBalanceUsd,
  theme,
  onToggleTheme,
  onSelectSection,
  onNavigatePublic,
  onSignOut,
  children,
}: UcpLayoutProps) {
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  const activeMeta =
    UCP_NAV_ITEMS.find((item) => item.id === activeSection) ?? UCP_NAV_ITEMS[0];
  const displayName = session.displayName || 'Member';
  const cleanHandle = (session.username || '').replace(/^@/, '');

  React.useEffect(() => {
    const onDocClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setDrawerOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  React.useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  const handleSelect = (section: UcpSection) => {
    setDrawerOpen(false);
    setMenuOpen(false);
    onSelectSection(section);
  };

  const renderNavGroup = (items: UcpNavItem[]) =>
    items.map((item) => {
      const Icon = item.icon;
      const active = item.id === activeSection;
      return (
        <button
          key={item.id}
          type="button"
          aria-current={active ? 'page' : undefined}
          onClick={() => handleSelect(item.id)}
          className={cn(
            'flex w-full min-h-[42px] items-center justify-between gap-3 rounded-xl px-3 py-1.5 text-left text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
            active
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
          )}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.label}</span>
          </span>
          {item.id === 'notifications' && unreadCount > 0 && (
            <span
              className={cn(
                'inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums',
                active
                  ? 'bg-primary-foreground/20 text-primary-foreground'
                  : 'bg-primary/15 text-primary',
              )}
            >
              {unreadCount}
            </span>
          )}
        </button>
      );
    });

  const renderSidebarNav = () => {
    const accountItems = UCP_NAV_ITEMS.filter((i) => i.group === 'account');
    const financeItems = UCP_NAV_ITEMS.filter((i) => i.group === 'finance');
    const domainItems = UCP_NAV_ITEMS.filter((i) => i.group === 'domains');
    return (
      <nav aria-label="User Control Panel navigation" className="space-y-5">
        <div className="space-y-1">{renderNavGroup(accountItems)}</div>
        <div className="space-y-1 border-t border-border pt-4">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Wallet &amp; Finance
          </p>
          {renderNavGroup(financeItems)}
        </div>
        <div className="space-y-1 border-t border-border pt-4">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Platform Domains
          </p>
          {renderNavGroup(domainItems)}
        </div>
      </nav>
    );
  };

  return (
    <div className="min-h-dvh bg-background text-foreground flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-border bg-card sticky top-0 h-dvh">
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <button
            type="button"
            onClick={() => onNavigatePublic('home')}
            className="inline-flex items-center cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            aria-label="UGCFYP Home"
          >
            <BrandMark />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          <div className="px-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Control Panel
            </p>
          </div>
          {renderSidebarNav()}
        </div>

        <div className="border-t border-border p-3 space-y-2">
          <button
            type="button"
            onClick={() => onNavigatePublic('explore')}
            className="flex w-full min-h-[40px] items-center gap-2 rounded-xl px-3 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Back to Guest Discovery</span>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full min-h-[40px] items-center gap-2 rounded-xl px-3 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="theme-frosted sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border px-4 sm:px-6 lg:px-8 pt-[env(safe-area-inset-top)]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open control panel navigation"
              className="theme-control inline-flex lg:hidden h-10 w-10 items-center justify-center border border-border bg-card text-foreground hover:bg-secondary cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
              <button
                type="button"
                onClick={() => handleSelect('overview')}
                className="hidden sm:inline text-muted-foreground hover:text-foreground transition-colors cursor-pointer whitespace-nowrap"
              >
                Control Panel
              </button>
              <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
              <span className="truncate font-semibold text-foreground">{activeMeta.label}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {typeof walletBalanceUsd === 'number' && (
              <button
                type="button"
                onClick={() => handleSelect('wallet')}
                aria-current={activeSection === 'wallet' ? 'page' : undefined}
                aria-label={`Open Wallet & Ledger (${formatMoney(walletBalanceUsd)} available)`}
                className={cn(
                  'theme-control inline-flex h-10 sm:h-9 items-center gap-1.5 border px-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap',
                  activeSection === 'wallet'
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-foreground hover:border-primary/40 hover:bg-secondary',
                )}
              >
                <Wallet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="font-mono tabular-nums">{formatMoney(walletBalanceUsd)}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="theme-control inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            </button>

            {/* User Menu Dropdown */}
            <div ref={menuRef} className="relative">
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="theme-control inline-flex min-h-[40px] items-center gap-2 border border-border bg-card pl-1.5 pr-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors cursor-pointer"
              >
                <Avatar src={session.avatarUrl} name={displayName} size={32} />
                <span className="hidden sm:inline max-w-[130px] truncate font-semibold">
                  {displayName}
                </span>
                <ChevronDown
                  className={cn('h-3.5 w-3.5 text-muted-foreground transition-transform', menuOpen && 'rotate-180')}
                  aria-hidden="true"
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  aria-label="User menu"
                  className="absolute right-0 top-full mt-2 w-60 rounded-xl border border-border bg-popover p-2 shadow-xl"
                >
                  <div className="border-b border-border px-3 py-2.5 mb-1">
                    <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
                    <p className="truncate font-mono text-xs text-muted-foreground">
                      {cleanHandle ? `@${cleanHandle}` : session.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleSelect('overview')}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary cursor-pointer"
                  >
                    <LayoutDashboard className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    <span>Overview</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleSelect('profile')}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary cursor-pointer"
                  >
                    <UserCircle2 className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    <span>Edit Public Profile</span>
                  </button>
                  {cleanHandle && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onNavigatePublic('profile', cleanHandle);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary cursor-pointer"
                    >
                      <span>View Public Link</span>
                      <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                    </button>
                  )}
                  <div className="my-1 border-t border-border" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onSignOut();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Section Content */}
        <main id="main-content" className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
          <div className="mx-auto max-w-5xl space-y-6">
            {session.accountStatus === 'deactivation_requested' && (
              <div
                role="status"
                className="flex flex-col gap-2 rounded-xl border border-warning/40 bg-warning/10 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-0.5">
                  <p className="font-semibold text-warning">Deactivation request pending (mock preview)</p>
                  <p className="text-xs text-foreground/85">
                    Your account data has not been permanently deleted. You can manage or withdraw
                    this request in Account Settings.
                  </p>
                </div>
                {activeSection !== 'settings' && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleSelect('settings')}
                    className="shrink-0"
                  >
                    Review request
                  </Button>
                )}
              </div>
            )}
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Slide-Out Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Control panel navigation">
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="absolute left-0 top-0 flex h-full w-[86vw] max-w-xs flex-col border-r border-border bg-card shadow-2xl pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
            <div className="flex h-16 items-center justify-between border-b border-border px-5">
              <BrandMark />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close control panel menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border text-foreground hover:bg-secondary cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-5 space-y-5">
              <div className="flex items-center gap-3 rounded-xl border border-border bg-secondary/40 px-3 py-2.5">
                <Avatar src={session.avatarUrl} name={displayName} size={32} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
                  <p className="truncate font-mono text-xs text-muted-foreground">
                    {cleanHandle ? `@${cleanHandle}` : session.email}
                  </p>
                </div>
              </div>
              {renderSidebarNav()}
            </div>
            <div className="border-t border-border p-3 space-y-2">
              <Button
                type="button"
                variant="outline"
                className="w-full h-11 justify-start"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigatePublic('explore');
                }}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Guest Discovery</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full h-11 justify-start text-destructive hover:text-destructive"
                onClick={() => {
                  setDrawerOpen(false);
                  onSignOut();
                }}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign Out</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface UcpUnauthenticatedStateProps {
  onNavigate: (route: PublicRouteKey) => void;
}

export function UcpUnauthenticatedState({ onNavigate }: UcpUnauthenticatedStateProps) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6 sm:py-24">
      <Card className="p-8 sm:p-10 text-center space-y-5">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
          <Lock className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Private Area
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Sign in to access your User Control Panel
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Your public profile editor, notification preferences, privacy controls, and private
            security settings are available only to authenticated UGCFYP accounts.
          </p>
        </div>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center pt-1">
          <Button size="lg" onClick={() => onNavigate('login')}>
            Sign In
          </Button>
          <Button variant="outline" size="lg" onClick={() => onNavigate('register')}>
            Create Account
          </Button>
        </div>
      </Card>
    </div>
  );
}
