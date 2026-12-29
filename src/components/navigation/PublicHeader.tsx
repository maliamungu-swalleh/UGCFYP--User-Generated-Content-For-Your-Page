import * as React from 'react';
import { ChevronDown, Menu, Moon, Palette, Sun, X } from 'lucide-react';
import type { ProfileFamily, ProfileSubtype, PublicRouteKey } from '@/src/types/discovery';
import { BrandMark } from '@/src/components/shared/BrandMark';
import { Avatar } from '@/src/components/ui/controls';
import { Button } from '@/src/components/ui/button';
import { cn } from '@/src/lib/utils';
import type { EntryMode } from '@/src/components/shared/EntryNoticeModal';

interface PublicHeaderProps {
  activeRoute: PublicRouteKey;
  theme: 'light' | 'dark';
  sessionUserName?: string | null;
  sessionAvatarUrl?: string;
  onSignOut?: () => void;
  onToggleTheme: () => void;
  onOpenAppearance: () => void;
  onNavigate: (route: PublicRouteKey) => void;
  onExplorePreset: (family: 'all' | ProfileFamily, subtype?: 'all' | ProfileSubtype) => void;
  onOpenEntry: (mode: EntryMode) => void;
}

interface DropdownItem {
  label: string;
  description: string;
  action: () => void;
}

export function PublicHeader({
  activeRoute,
  theme,
  sessionUserName,
  sessionAvatarUrl,
  onSignOut,
  onToggleTheme,
  onOpenAppearance,
  onNavigate,
  onExplorePreset,
  onOpenEntry,
}: PublicHeaderProps) {
  const [openMenu, setOpenMenu] = React.useState<'creatives' | 'businesses' | null>(null);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const navRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const onDocClick = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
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
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  const navigate = (route: PublicRouteKey) => {
    setOpenMenu(null);
    setMobileOpen(false);
    onNavigate(route);
  };

  const creativeDropdown: DropdownItem[] = [
    {
      label: 'For Creatives Overview',
      description: 'Opportunities for Creators and Musicians',
      action: () => navigate('for_creatives'),
    },
    {
      label: 'Explore Creators',
      description: 'Video, photography, and storytelling profiles',
      action: () => {
        setOpenMenu(null);
        setMobileOpen(false);
        onExplorePreset('creative', 'creator');
      },
    },
    {
      label: 'Explore Musicians',
      description: 'Composers, vocalists, and sonic artists',
      action: () => {
        setOpenMenu(null);
        setMobileOpen(false);
        onExplorePreset('creative', 'musician');
      },
    },
    {
      label: 'How It Works',
      description: 'Step-by-step guide by profile subtype',
      action: () => navigate('how_it_works'),
    },
  ];

  const businessDropdown: DropdownItem[] = [
    {
      label: 'For Businesses Overview',
      description: 'Built for Brands, Agencies, and Record Labels',
      action: () => navigate('for_businesses'),
    },
    {
      label: 'Explore Brands',
      description: 'Consumer and design-led company profiles',
      action: () => {
        setOpenMenu(null);
        setMobileOpen(false);
        onExplorePreset('business', 'brand');
      },
    },
    {
      label: 'Explore Agencies',
      description: 'Creative strategy, production, and representation',
      action: () => {
        setOpenMenu(null);
        setMobileOpen(false);
        onExplorePreset('business', 'agency');
      },
    },
    {
      label: 'Explore Record Labels',
      description: 'Independent catalogs and music curation',
      action: () => {
        setOpenMenu(null);
        setMobileOpen(false);
        onExplorePreset('business', 'record_label');
      },
    },
  ];

  const linkClass = (active: boolean) =>
    cn(
      'inline-flex items-center gap-1 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs',
      active
        ? 'border-primary text-foreground'
        : 'border-transparent text-muted-foreground hover:text-foreground',
    );

  return (
    <>
      <header className="theme-frosted sticky top-0 z-40 border-b border-border pt-[env(safe-area-inset-top)]">
        <div
          ref={navRef}
          className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
        >
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="inline-flex items-center whitespace-nowrap shrink-0 cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="UGCFYP Home"
          >
            <BrandMark />
          </button>

          {/* Zone 2: Primary Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden xl:flex items-center gap-4">
            <button type="button" onClick={() => navigate('home')} className={linkClass(activeRoute === 'home')} aria-current={activeRoute === 'home' ? 'page' : undefined}>
              Home
            </button>
            <button type="button" onClick={() => navigate('explore')} className={linkClass(activeRoute === 'explore' || activeRoute === 'profile')} aria-current={activeRoute === 'explore' ? 'page' : undefined}>
              Explore
            </button>
            <button type="button" onClick={() => navigate('yellow_pages')} className={linkClass(activeRoute === 'yellow_pages')} aria-current={activeRoute === 'yellow_pages' ? 'page' : undefined}>
              Yellow Pages
            </button>

            {/* For Creatives Dropdown */}
            <div className="relative">
              <button
                type="button"
                className={linkClass(activeRoute === 'for_creatives')}
                aria-expanded={openMenu === 'creatives'}
                aria-haspopup="menu"
                onClick={() => setOpenMenu((cur) => (cur === 'creatives' ? null : 'creatives'))}
              >
                <span>For Creatives</span>
                <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-150', openMenu === 'creatives' && 'rotate-180')} aria-hidden="true" />
              </button>
              {openMenu === 'creatives' && (
                <div
                  role="menu"
                  aria-label="For Creatives menu"
                  className="absolute left-0 top-full mt-2 w-72 rounded-xl border border-border bg-popover p-2 shadow-lg"
                >
                  {creativeDropdown.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      role="menuitem"
                      onClick={item.action}
                      className="flex w-full flex-col items-start rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="text-sm font-semibold text-foreground">{item.label}</span>
                      <span className="text-xs text-muted-foreground">{item.description}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* For Businesses Dropdown */}
            <div className="relative">
              <button
                type="button"
                className={linkClass(activeRoute === 'for_businesses')}
                aria-expanded={openMenu === 'businesses'}
                aria-haspopup="menu"
                onClick={() => setOpenMenu((cur) => (cur === 'businesses' ? null : 'businesses'))}
              >
                <span>For Businesses</span>
                <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-150', openMenu === 'businesses' && 'rotate-180')} aria-hidden="true" />
              </button>
              {openMenu === 'businesses' && (
                <div
                  role="menu"
                  aria-label="For Businesses menu"
                  className="absolute left-0 top-full mt-2 w-72 rounded-xl border border-border bg-popover p-2 shadow-lg"
                >
                  {businessDropdown.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      role="menuitem"
                      onClick={item.action}
                      className="flex w-full flex-col items-start rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="text-sm font-semibold text-foreground">{item.label}</span>
                      <span className="text-xs text-muted-foreground">{item.description}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button type="button" onClick={() => navigate('features')} className={linkClass(activeRoute === 'features')} aria-current={activeRoute === 'features' ? 'page' : undefined}>
              Features
            </button>
            <button type="button" onClick={() => navigate('about')} className={linkClass(activeRoute === 'about')} aria-current={activeRoute === 'about' ? 'page' : undefined}>
              About
            </button>
            <button type="button" onClick={() => navigate('pricing')} className={linkClass(activeRoute === 'pricing')} aria-current={activeRoute === 'pricing' ? 'page' : undefined}>
              Pricing
            </button>
            <button type="button" onClick={() => navigate('help')} className={linkClass(activeRoute === 'help')} aria-current={activeRoute === 'help' ? 'page' : undefined}>
              Help
            </button>
          </nav>

          {/* Compact Laptop quick links (tablets < lg use the drawer button) */}
          <nav aria-label="Compact navigation" className="hidden lg:flex xl:hidden items-center gap-4">
            <button type="button" onClick={() => navigate('explore')} className={linkClass(activeRoute === 'explore' || activeRoute === 'profile')}>
              Explore
            </button>
            <button type="button" onClick={() => navigate('yellow_pages')} className={linkClass(activeRoute === 'yellow_pages')}>
              Yellow Pages
            </button>
            <button type="button" onClick={() => navigate('for_creatives')} className={linkClass(activeRoute === 'for_creatives')}>
              Creatives
            </button>
            <button type="button" onClick={() => navigate('for_businesses')} className={linkClass(activeRoute === 'for_businesses')}>
              Businesses
            </button>
            <button type="button" onClick={() => navigate('pricing')} className={linkClass(activeRoute === 'pricing')}>
              Pricing
            </button>
          </nav>

          {/* Zone 3: Entry actions + Appearance/Theme toggles + Mobile menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenAppearance}
              aria-label="Choose theme preset"
              title="Theme preset"
              className="theme-control inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-150 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <Palette className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="theme-control inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-150 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {sessionUserName ? (
              <button
                type="button"
                onClick={() => navigate('account')}
                className="theme-control hidden sm:inline-flex min-h-[40px] items-center gap-2 border border-border bg-card pl-1.5 pr-3 text-sm font-semibold text-foreground hover:bg-secondary transition-all duration-150 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                aria-label={`Open account for ${sessionUserName}`}
              >
                <Avatar src={sessionAvatarUrl} name={sessionUserName} size={32} />
                <span className="max-w-[120px] truncate">{sessionUserName}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenEntry('signin')}
                  className="hidden sm:inline-flex h-9 items-center px-3 text-sm font-medium text-foreground hover:text-primary transition-all duration-150 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  Sign In
                </button>
                <Button
                  size="sm"
                  onClick={() => onOpenEntry('join')}
                  className="hidden sm:inline-flex whitespace-nowrap shrink-0"
                >
                  Join UGCFYP
                </Button>
              </>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="theme-control inline-flex xl:hidden h-11 w-11 items-center justify-center border border-border bg-card text-foreground hover:bg-secondary transition-all duration-150 active:scale-95 cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Responsive Mobile/Tablet Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 xl:hidden" role="dialog" aria-modal="true" aria-label="Site navigation">
          <div
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute right-0 top-0 flex h-full w-[86vw] max-w-sm flex-col bg-card border-l border-border shadow-2xl pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
            <div className="flex h-16 items-center justify-between border-b border-border px-5">
              <BrandMark />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border text-foreground hover:bg-secondary cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
              <nav aria-label="Mobile links" className="space-y-1">
                {(
                  [
                    ['home', 'Home'],
                    ['explore', 'Explore'],
                    ['yellow_pages', 'Yellow Pages'],
                    ['for_creatives', 'For Creatives'],
                    ['for_businesses', 'For Businesses'],
                    ['how_it_works', 'How It Works'],
                    ['features', 'Features'],
                    ['about', 'About'],
                    ['pricing', 'Pricing'],
                    ['help', 'Help Center'],
                    ['contact', 'Contact'],
                  ] as const
                ).map(([route, label]) => (
                  <button
                    key={route}
                    type="button"
                    onClick={() => navigate(route)}
                    className={cn(
                      'flex w-full min-h-11 items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer',
                      activeRoute === route
                        ? 'bg-accent text-accent-foreground font-semibold'
                        : 'text-foreground hover:bg-secondary',
                    )}
                  >
                    {label}
                  </button>
                ))}
              </nav>

              <div className="border-t border-border pt-4 space-y-2">
                <p className="px-3 text-xs font-medium text-muted-foreground">Quick Explore</p>
                <div className="grid grid-cols-2 gap-2 px-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onExplorePreset('creative', 'creator');
                    }}
                    className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-secondary text-left cursor-pointer"
                  >
                    Creators
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onExplorePreset('creative', 'musician');
                    }}
                    className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-secondary text-left cursor-pointer"
                  >
                    Musicians
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onExplorePreset('business', 'brand');
                    }}
                    className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-secondary text-left cursor-pointer"
                  >
                    Brands
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onExplorePreset('business', 'agency');
                    }}
                    className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-secondary text-left cursor-pointer"
                  >
                    Agencies
                  </button>
                </div>
              </div>
            </div>

            <div className="border-t border-border p-4 flex flex-col gap-2">
              {sessionUserName ? (
                <>
                  <button
                    type="button"
                    onClick={() => navigate('account')}
                    className="flex w-full min-h-[52px] items-center gap-3 rounded-xl border border-border bg-secondary/40 px-3 py-2 text-left hover:bg-secondary transition-colors cursor-pointer"
                  >
                    <Avatar src={sessionAvatarUrl} name={sessionUserName} size={32} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{sessionUserName}</p>
                      <p className="text-xs text-muted-foreground">Account settings</p>
                    </div>
                  </button>
                  <Button
                    variant="outline"
                    className="w-full h-11"
                    onClick={() => {
                      setMobileOpen(false);
                      onSignOut?.();
                    }}
                  >
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    className="w-full h-11"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenEntry('signin');
                    }}
                  >
                    Sign In
                  </Button>
                  <Button
                    className="w-full h-11"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenEntry('join');
                    }}
                  >
                    Join UGCFYP
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
