import { BookOpen, Compass, HelpCircle, Home, LogIn, User } from 'lucide-react';
import type { PublicRouteKey } from '@/src/types/discovery';
import { cn } from '@/src/lib/utils';

interface MobileBottomTabBarProps {
  activeRoute: PublicRouteKey;
  isAuthenticated?: boolean;
  onNavigate: (route: PublicRouteKey) => void;
}

const BASE_TABS: Array<{ route: PublicRouteKey; label: string; icon: typeof Home }> = [
  { route: 'home', label: 'Home', icon: Home },
  { route: 'explore', label: 'Explore', icon: Compass },
  { route: 'yellow_pages', label: 'Listings', icon: BookOpen },
  { route: 'help', label: 'Help', icon: HelpCircle },
];

/**
 * Persistent frosted-glass mobile bottom tab bar.
 * Keeps aggregate mobile sticky height comfortably under 15% of viewport height
 * with >= 44px touch targets and tactile active scaling.
 */
export function MobileBottomTabBar({
  activeRoute,
  isAuthenticated = false,
  onNavigate,
}: MobileBottomTabBarProps) {
  const tabs: Array<{ route: PublicRouteKey; label: string; icon: typeof Home }> = [
    ...BASE_TABS,
    isAuthenticated
      ? { route: 'account', label: 'Account', icon: User }
      : { route: 'login', label: 'Sign In', icon: LogIn },
  ];

  const isAuthActive = (route: PublicRouteKey) => {
    if (route === 'account') {
      return activeRoute === 'account' || activeRoute === 'onboarding';
    }
    if (route === 'login') {
      return (
        activeRoute === 'login' ||
        activeRoute === 'register' ||
        activeRoute === 'verify_email' ||
        activeRoute === 'email_verified' ||
        activeRoute === 'email_verification_expired' ||
        activeRoute === 'forgot_password' ||
        activeRoute === 'reset_password' ||
        activeRoute === 'two_factor'
      );
    }
    return false;
  };

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="theme-frosted fixed inset-x-0 bottom-0 z-40 border-t border-border pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="grid grid-cols-5 px-1 py-1">
        {tabs.map((tab) => {
          const isActive =
            activeRoute === tab.route ||
            (tab.route === 'explore' && activeRoute === 'profile') ||
            isAuthActive(tab.route);
          const Icon = tab.icon;
          return (
            <button
              key={tab.route}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onNavigate(tab.route)}
              className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl transition-transform duration-150 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <span
                className={cn(
                  'flex h-7 w-10 items-center justify-center rounded-full transition-colors duration-150',
                  isActive ? 'bg-accent text-primary' : 'text-muted-foreground',
                )}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={isActive ? 2.4 : 1.9} aria-hidden="true" />
              </span>
              <span
                className={cn(
                  'text-[11px] leading-none',
                  isActive ? 'font-semibold text-foreground' : 'font-medium text-muted-foreground',
                )}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
