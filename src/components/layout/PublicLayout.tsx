import * as React from 'react';
import type { ProfileFamily, ProfileSubtype, PublicRouteKey } from '@/src/types/discovery';
import { PublicHeader } from '@/src/components/navigation/PublicHeader';
import { PublicFooter } from '@/src/components/navigation/PublicFooter';
import { MobileBottomTabBar } from '@/src/components/navigation/MobileBottomTabBar';
import { OfflineBanner } from '@/src/components/shared/PWAControls';
import type { EntryMode } from '@/src/components/shared/EntryNoticeModal';

interface PublicLayoutProps {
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
  children: React.ReactNode;
}

export function PublicLayout({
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
  children,
}: PublicLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to main content
      </a>
      <OfflineBanner />
      <PublicHeader
        activeRoute={activeRoute}
        theme={theme}
        sessionUserName={sessionUserName}
        sessionAvatarUrl={sessionAvatarUrl}
        onSignOut={onSignOut}
        onToggleTheme={onToggleTheme}
        onOpenAppearance={onOpenAppearance}
        onNavigate={onNavigate}
        onExplorePreset={onExplorePreset}
        onOpenEntry={onOpenEntry}
      />
      <main id="main-content" className="flex-1 pb-20 md:pb-0">
        {children}
      </main>
      <div className="pb-16 md:pb-0">
        <PublicFooter onNavigate={onNavigate} isAuthenticated={Boolean(sessionUserName)} />
      </div>
      <MobileBottomTabBar
        activeRoute={activeRoute}
        isAuthenticated={Boolean(sessionUserName)}
        onNavigate={onNavigate}
      />
    </div>
  );
}
