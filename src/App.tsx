import * as React from 'react';
import { Toaster } from 'sonner';
import type {
  ExploreFilters,
  ProfileFamily,
  ProfileSubtype,
  PublicRouteKey,
  UcpSection,
} from '@/src/types/discovery';
import { PUBLIC_PROFILES } from '@/src/features/discovery/data/profiles';
import { DEFAULT_EXPLORE_FILTERS } from '@/src/features/discovery/lib/discovery';
import { navigateToRoute, readCurrentRoute } from '@/src/lib/router';
import { applyRouteSeo } from '@/src/lib/seo';
import { PublicLayout } from '@/src/components/layout/PublicLayout';
import { EntryNoticeModal, type EntryMode } from '@/src/components/shared/EntryNoticeModal';
import { ThemePresetModal, type ThemePreset } from '@/src/components/shared/ThemePresetModal';
import { HomePage } from '@/src/features/discovery/pages/HomePage';
import { ExplorePage } from '@/src/features/discovery/pages/ExplorePage';
import { YellowPagesPage } from '@/src/features/discovery/pages/YellowPagesPage';
import { ProfileDetailPage } from '@/src/features/discovery/pages/ProfileDetailPage';
import { useSavedProfiles } from '@/src/features/discovery/lib/bookmarks';
import { AboutPage } from '@/src/features/discovery/pages/AboutPage';
import { HowItWorksPage } from '@/src/features/discovery/pages/HowItWorksPage';
import { FeaturesPage } from '@/src/features/discovery/pages/FeaturesPage';
import { ForCreativesPage } from '@/src/features/discovery/pages/ForCreativesPage';
import { ForBusinessesPage } from '@/src/features/discovery/pages/ForBusinessesPage';
import { PricingPage } from '@/src/features/discovery/pages/PricingPage';
import { HelpCenterPage } from '@/src/features/discovery/pages/HelpCenterPage';
import { ContactPage } from '@/src/features/discovery/pages/ContactPage';
import { TermsPage } from '@/src/features/discovery/pages/TermsPage';
import { PrivacyPage } from '@/src/features/discovery/pages/PrivacyPage';
import { toast } from 'sonner';
import {
  createInitialSession,
  findAccountByEmail,
  loadStoredSession,
  saveStoredSession,
  type MockAccountSession,
  type ThemePreference,
} from '@/src/features/auth/lib/authSession';
import type { GoogleAccountSelection } from '@/src/features/auth/components/GoogleAccountPickerModal';
import type { ResetLinkState, VerificationResultKind } from '@/src/features/auth/lib/stage3Auth';
import { RegistrationPage } from '@/src/features/auth/pages/RegistrationPage';
import { LoginPage } from '@/src/features/auth/pages/LoginPage';
import { VerifyEmailPage } from '@/src/features/auth/pages/VerifyEmailPage';
import { EmailVerificationResultPage } from '@/src/features/auth/pages/EmailVerificationResultPage';
import { ForgotPasswordPage } from '@/src/features/auth/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/src/features/auth/pages/ResetPasswordPage';
import { TwoFactorPage } from '@/src/features/auth/pages/TwoFactorPage';
import { OnboardingPage } from '@/src/features/onboarding/pages/OnboardingPage';
import { UcpPage } from '@/src/features/ucp/pages/UcpPage';
import { UcpUnauthenticatedState } from '@/src/features/ucp/components/UcpLayout';
import { NotFoundPage } from '@/src/features/discovery/pages/NotFoundPage';

const THEME_MODE_KEY = 'ugcfyp_theme_mode';
const THEME_PRESET_KEY = 'ugcfyp_theme_preset';

const THEME_COLOR_MAP: Record<ThemePreset, { light: string; dark: string }> = {
  oled: { light: '#f8fafc', dark: '#000000' },
  consumer: { light: '#fafaf9', dark: '#0f172a' },
  minimal: { light: '#f8fafc', dark: '#09090b' },
};

function readInitialThemePreference(): ThemePreference {
  if (typeof window === 'undefined') return 'dark';
  const stored = window.localStorage.getItem(THEME_MODE_KEY);
  if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
  return 'dark';
}

function resolveThemeMode(pref: ThemePreference): 'light' | 'dark' {
  if (pref !== 'system') return pref;
  if (typeof window === 'undefined' || !window.matchMedia) return 'dark';
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function readInitialPreset(): ThemePreset {
  if (typeof window === 'undefined') return 'oled';
  const stored = window.localStorage.getItem(THEME_PRESET_KEY);
  if (stored === 'consumer' || stored === 'minimal' || stored === 'oled') return stored;
  return 'oled';
}

export function App() {
  const [locationState, setLocationState] = React.useState(() => readCurrentRoute());
  const [themePref, setThemePref] = React.useState<ThemePreference>(() => readInitialThemePreference());
  const [theme, setTheme] = React.useState<'light' | 'dark'>(() => resolveThemeMode(readInitialThemePreference()));
  const [preset, setPreset] = React.useState<ThemePreset>(() => readInitialPreset());
  const [appearanceOpen, setAppearanceOpen] = React.useState(false);
  const [filters, setFilters] = React.useState<ExploreFilters>(DEFAULT_EXPLORE_FILTERS);
  const [yellowCategory, setYellowCategory] = React.useState<string>('');
  const { savedUsernames, toggleSaved } = useSavedProfiles();
  const [entryModal, setEntryModal] = React.useState<{ open: boolean; mode: EntryMode }>({
    open: false,
    mode: 'join',
  });
  const [session, setSession] = React.useState<MockAccountSession | null>(() => loadStoredSession());
  const [pendingVerifyEmail, setPendingVerifyEmail] = React.useState<string>('');
  const [pendingResetEmail, setPendingResetEmail] = React.useState<string>('');
  const [pending2FAEmail, setPending2FAEmail] = React.useState<string>('');
  const [verificationResult, setVerificationResult] = React.useState<VerificationResultKind>(() => {
    if (typeof window === 'undefined') return 'verified';
    if (window.location.pathname.includes('verification-expired')) return 'expired';
    const status = new URLSearchParams(window.location.search).get('status');
    if (
      status === 'expired' ||
      status === 'invalid' ||
      status === 'already_verified' ||
      status === 'unavailable'
    ) {
      return status;
    }
    return 'verified';
  });
  const [resetLinkState, setResetLinkState] = React.useState<ResetLinkState>(() => {
    if (typeof window === 'undefined') return 'valid';
    const status = new URLSearchParams(window.location.search).get('status');
    if (status === 'expired' || status === 'invalid') return status;
    return 'valid';
  });

  const persistSession = React.useCallback((next: MockAccountSession | null) => {
    setSession(next);
    saveStoredSession(next);
  }, []);

  const updateSession = React.useCallback((patch: Partial<MockAccountSession>) => {
    setSession((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...patch };
      saveStoredSession(updated);
      return updated;
    });
  }, []);

  // Follow OS scheme changes when themePreference === 'system'
  React.useEffect(() => {
    setTheme(resolveThemeMode(themePref));
    window.localStorage.setItem(THEME_MODE_KEY, themePref);
    if (themePref !== 'system' || typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = () => setTheme(mq.matches ? 'light' : 'dark');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [themePref]);

  // Sync light/dark class, theme preset attribute, and browser theme-color meta tag
  React.useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme-preset', preset);
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem(THEME_PRESET_KEY, preset);

    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', THEME_COLOR_MAP[preset][theme]);
    }
  }, [theme, preset]);

  // Listen to browser back/forward navigation
  React.useEffect(() => {
    const onPopState = () => {
      const next = readCurrentRoute();
      setLocationState(next);
      const status = new URLSearchParams(window.location.search).get('status');
      if (next.route === 'email_verification_expired') {
        setVerificationResult('expired');
      } else if (next.route === 'email_verified') {
        setVerificationResult(
          status === 'invalid' || status === 'already_verified' || status === 'unavailable' || status === 'expired'
            ? status
            : 'verified',
        );
      } else if (next.route === 'reset_password') {
        setResetLinkState(status === 'expired' || status === 'invalid' ? status : 'valid');
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const syncedProfileOverlay = React.useCallback(
    (profile: (typeof PUBLIC_PROFILES)[number]) => {
      if (!session || !session.onboardingComplete || !session.username) return profile;
      const handle = session.username.replace(/^@/, '').toLowerCase();
      if (profile.username.toLowerCase() !== handle) return profile;
      return {
        ...profile,
        displayName: session.displayName || profile.displayName,
        shortBio: session.bio || profile.shortBio,
        biography: session.bio || profile.biography,
        location: session.location || profile.location,
        locationVisible: Boolean(session.location || profile.locationVisible),
        website: session.website || profile.website,
        languages: session.languages.length > 0 ? session.languages : profile.languages,
        externalLinks:
          session.externalLinks.length > 0 ? session.externalLinks : profile.externalLinks,
        avatarUrl: session.avatarUrl,
        bannerUrl: session.bannerUrl,
      };
    },
    [session],
  );

  const publicProfiles = React.useMemo(() => {
    if (!session || !session.onboardingComplete || !session.username) return PUBLIC_PROFILES;
    const handle = session.username.replace(/^@/, '').toLowerCase();
    return PUBLIC_PROFILES.flatMap((profile) => {
      if (profile.username.toLowerCase() !== handle) return [profile];
      if (!session.publicProfileVisible || !session.searchDiscoverable) return [];
      return [syncedProfileOverlay(profile)];
    });
  }, [session, syncedProfileOverlay]);

  const activeProfile = React.useMemo(() => {
    if (locationState.route !== 'profile' || !locationState.username) return undefined;
    const raw = PUBLIC_PROFILES.find(
      (profile) => profile.username.toLowerCase() === locationState.username!.toLowerCase(),
    );
    if (!raw) return undefined;
    if (
      session &&
      session.onboardingComplete &&
      session.username &&
      session.username.replace(/^@/, '').toLowerCase() === raw.username.toLowerCase() &&
      !session.publicProfileVisible
    ) {
      return undefined;
    }
    return syncedProfileOverlay(raw);
  }, [locationState.route, locationState.username, session, syncedProfileOverlay]);

  // Keep SEO metadata, canonical URL, OpenGraph, and JSON-LD in sync
  React.useEffect(() => {
    applyRouteSeo(
      locationState.route === 'profile' && !activeProfile ? 'not_found' : locationState.route,
      activeProfile,
    );
  }, [locationState.route, activeProfile]);

  const handleNavigate = React.useCallback(
    (route: PublicRouteKey, username?: string, search = '', ucpSection?: UcpSection) => {
      const nextSection = route === 'account' ? ucpSection ?? 'overview' : undefined;
      navigateToRoute(route, username, false, search, nextSection);
      setLocationState({ route, username, ucpSection: nextSection });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  const handleSelectUcpSection = React.useCallback(
    (section: UcpSection) => {
      handleNavigate('account', undefined, '', section);
    },
    [handleNavigate],
  );

  const handleViewProfile = React.useCallback(
    (username: string) => {
      handleNavigate('profile', username.replace(/^@/, ''));
    },
    [handleNavigate],
  );

  const handleExplorePreset = React.useCallback(
    (family: 'all' | ProfileFamily, subtype: 'all' | ProfileSubtype = 'all') => {
      setFilters({
        ...DEFAULT_EXPLORE_FILTERS,
        family,
        subtype,
      });
      handleNavigate('explore');
    },
    [handleNavigate],
  );

  const handleOpenYellowPages = React.useCallback(
    (category = '') => {
      setYellowCategory(category);
      handleNavigate('yellow_pages');
    },
    [handleNavigate],
  );

  const handleToggleSaveProfile = React.useCallback(
    (username: string) => {
      const added = toggleSaved(username);
      toast.success(
        added ? `Saved @${username} to your shortlist.` : `Removed @${username} from saved.`,
      );
    },
    [toggleSaved],
  );

  const handleFiltersChange = React.useCallback((patch: Partial<ExploreFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleClearFilters = React.useCallback(() => {
    setFilters(DEFAULT_EXPLORE_FILTERS);
  }, []);

  const handleOpenEntry = React.useCallback(
    (mode: EntryMode) => {
      if (mode === 'join') {
        handleNavigate('register');
        return;
      }
      if (mode === 'signin') {
        handleNavigate('login');
        return;
      }
      setEntryModal({ open: true, mode });
    },
    [handleNavigate],
  );

  const handleCheckAccountFlags = React.useCallback((email: string) => {
    const existing = findAccountByEmail(email) ?? loadStoredSession();
    if (existing && existing.email.toLowerCase() === email.trim().toLowerCase()) {
      return {
        requiresTwoFactor: Boolean(existing.twoFactorEnabled),
        isUnverified: !existing.emailVerified,
      };
    }
    return { requiresTwoFactor: false, isUnverified: false };
  }, []);

  const handleCompleteSignIn = React.useCallback(
    (opts: { email: string; remember: boolean }): 'onboarding' | 'account' => {
      const existing = findAccountByEmail(opts.email) ?? loadStoredSession();
      if (existing && existing.email.toLowerCase() === opts.email.trim().toLowerCase()) {
        persistSession(existing);
        return existing.onboardingComplete ? 'account' : 'onboarding';
      }
      const next = createInitialSession({
        email: opts.email,
        authProvider: 'password',
        emailVerified: true,
        onboardingComplete: true,
      });
      persistSession(next);
      return 'account';
    },
    [persistSession],
  );

  const handleOpenVerificationResult = React.useCallback(
    (result: VerificationResultKind) => {
      setVerificationResult(result);
      if (result === 'verified' || result === 'already_verified') {
        const targetEmail = pendingVerifyEmail || session?.email;
        if (session && (!targetEmail || session.email.toLowerCase() === targetEmail.toLowerCase())) {
          updateSession({ emailVerified: true });
        } else if (targetEmail) {
          const existing = findAccountByEmail(targetEmail);
          if (existing) {
            persistSession({ ...existing, emailVerified: true });
          }
        }
      }
      if (result === 'expired') {
        handleNavigate('email_verification_expired');
        return;
      }
      const search = result === 'verified' ? '' : `?status=${result}`;
      handleNavigate('email_verified', undefined, search);
    },
    [handleNavigate, pendingVerifyEmail, session, updateSession, persistSession],
  );

  const handleOpenResetLink = React.useCallback(
    (state: ResetLinkState) => {
      setResetLinkState(state);
      handleNavigate('reset_password', undefined, state === 'valid' ? '' : `?status=${state}`);
    },
    [handleNavigate],
  );

  const handleGoogleAuth = React.useCallback(
    (account: GoogleAccountSelection, mode: 'login' | 'signup') => {
      const existing = findAccountByEmail(account.email);
      if (mode === 'login' && existing) {
        const linked: MockAccountSession = {
          ...existing,
          googleConnected: true,
          googleEmail: account.email,
          emailVerified: true,
          authProvider: 'google',
        };
        persistSession(linked);
        return;
      }
      const next = createInitialSession({
        email: account.email,
        displayName: account.name,
        avatarUrl: account.avatarUrl,
        authProvider: 'google',
        emailVerified: true,
        googleConnected: true,
        onboardingComplete: mode === 'login',
      });
      persistSession(next);
    },
    [persistSession],
  );

  const handleSignOut = React.useCallback(() => {
    persistSession(null);
    toast.info('Signed out of preview session.');
    handleNavigate('home');
  }, [persistSession, handleNavigate]);

  const renderPage = () => {
    switch (locationState.route) {
      case 'home':
        return (
          <HomePage
            onNavigate={(r) => handleNavigate(r)}
            onExplorePreset={handleExplorePreset}
            onOpenYellowPages={handleOpenYellowPages}
            onViewProfile={handleViewProfile}
            onOpenEntry={handleOpenEntry}
            savedUsernames={savedUsernames}
            onToggleSave={handleToggleSaveProfile}
          />
        );
      case 'explore':
        return (
          <ExplorePage
            profiles={publicProfiles}
            filters={filters}
            savedUsernames={savedUsernames}
            onToggleSave={handleToggleSaveProfile}
            onFiltersChange={handleFiltersChange}
            onClearFilters={handleClearFilters}
            onViewProfile={handleViewProfile}
            onOpenYellowPages={handleOpenYellowPages}
            onRegister={() => handleNavigate('register')}
          />
        );
      case 'yellow_pages':
        return (
          <YellowPagesPage
            profiles={publicProfiles}
            initialCategory={yellowCategory}
            isAuthenticated={Boolean(session)}
            savedUsernames={savedUsernames}
            onToggleSave={handleToggleSaveProfile}
            onViewProfile={handleViewProfile}
            onNavigate={(r) => handleNavigate(r)}
          />
        );
      case 'profile':
        if (!activeProfile) {
          return (
            <NotFoundPage
              missingPath={`/@${locationState.username ?? ''}`}
              onNavigate={(r) => handleNavigate(r)}
            />
          );
        }
        return (
          <ProfileDetailPage
            profile={activeProfile}
            saved={savedUsernames.includes(activeProfile.username.toLowerCase())}
            savedUsernames={savedUsernames}
            onToggleSave={handleToggleSaveProfile}
            onBackToExplore={() => handleNavigate('explore')}
            onViewProfile={handleViewProfile}
          />
        );
      case 'about':
        return <AboutPage onNavigate={(r) => handleNavigate(r)} />;
      case 'how_it_works':
        return (
          <HowItWorksPage
            onNavigate={(r) => handleNavigate(r)}
            onExplorePreset={handleExplorePreset}
          />
        );
      case 'features':
        return <FeaturesPage onNavigate={(r) => handleNavigate(r)} />;
      case 'for_creatives':
        return (
          <ForCreativesPage
            onNavigate={(r) => handleNavigate(r)}
            onExplorePreset={handleExplorePreset}
            onViewProfile={handleViewProfile}
            savedUsernames={savedUsernames}
            onToggleSave={handleToggleSaveProfile}
          />
        );
      case 'for_businesses':
        return (
          <ForBusinessesPage
            onNavigate={(r) => handleNavigate(r)}
            onExplorePreset={handleExplorePreset}
            onViewProfile={handleViewProfile}
            savedUsernames={savedUsernames}
            onToggleSave={handleToggleSaveProfile}
          />
        );
      case 'pricing':
        return (
          <PricingPage
            onNavigate={(r) => handleNavigate(r)}
            onOpenEntry={handleOpenEntry}
          />
        );
      case 'help':
        return <HelpCenterPage onNavigate={(r) => handleNavigate(r)} />;
      case 'contact':
        return <ContactPage onNavigate={(r) => handleNavigate(r)} />;
      case 'terms':
        return <TermsPage />;
      case 'privacy':
        return <PrivacyPage />;
      case 'register':
        return (
          <RegistrationPage
            onNavigate={(r) => handleNavigate(r)}
            onOpenEntry={handleOpenEntry}
            onEmailRegistered={(email) => {
              setPendingVerifyEmail(email);
              persistSession(
                createInitialSession({
                  email,
                  authProvider: 'password',
                  emailVerified: false,
                  onboardingComplete: false,
                }),
              );
            }}
            onGoogleSignup={(account) => handleGoogleAuth(account, 'signup')}
          />
        );
      case 'login':
        return (
          <LoginPage
            onNavigate={(r) => handleNavigate(r)}
            onCheckAccountFlags={handleCheckAccountFlags}
            onCompleteSignIn={handleCompleteSignIn}
            onRequireTwoFactor={(email) => setPending2FAEmail(email)}
            onRequireVerification={(email) => setPendingVerifyEmail(email)}
            onGoogleLogin={(account) => handleGoogleAuth(account, 'login')}
          />
        );
      case 'verify_email':
        return (
          <VerifyEmailPage
            pendingEmail={pendingVerifyEmail || session?.email || 'member@ugcfyp.example'}
            alreadyVerified={Boolean(session?.emailVerified)}
            onChangeEmail={(newEmail) => {
              setPendingVerifyEmail(newEmail);
              if (session) {
                updateSession({ email: newEmail, emailVerified: false });
              }
            }}
            onOpenVerificationResult={handleOpenVerificationResult}
            onNavigate={(r) => handleNavigate(r)}
          />
        );
      case 'email_verified':
        return (
          <EmailVerificationResultPage
            result={verificationResult}
            onSelectResult={handleOpenVerificationResult}
            onNavigate={(r) => handleNavigate(r)}
          />
        );
      case 'email_verification_expired':
        return (
          <EmailVerificationResultPage
            result="expired"
            onSelectResult={handleOpenVerificationResult}
            onNavigate={(r) => handleNavigate(r)}
          />
        );
      case 'forgot_password':
        return (
          <ForgotPasswordPage
            onNavigate={(r) => handleNavigate(r)}
            onRequestReset={(email) => setPendingResetEmail(email)}
            onOpenResetLink={handleOpenResetLink}
          />
        );
      case 'reset_password':
        return (
          <ResetPasswordPage
            resetEmail={pendingResetEmail || session?.email || 'member@ugcfyp.example'}
            initialLinkState={resetLinkState}
            onLinkStateChange={handleOpenResetLink}
            onNavigate={(r) => handleNavigate(r)}
          />
        );
      case 'two_factor': {
        const stored =
          (pending2FAEmail ? findAccountByEmail(pending2FAEmail) : null) ??
          session ??
          loadStoredSession();
        return (
          <TwoFactorPage
            email={pending2FAEmail || stored?.email || 'member@ugcfyp.example'}
            validRecoveryCodes={stored?.recoveryCodes ?? []}
            onVerified={() => {
              if (stored) {
                persistSession(stored);
              } else {
                persistSession(
                  createInitialSession({
                    email: pending2FAEmail || 'member@ugcfyp.example',
                    authProvider: 'password',
                    emailVerified: true,
                    onboardingComplete: true,
                  }),
                );
              }
            }}
            onNavigate={(r) => handleNavigate(r)}
          />
        );
      }
      case 'onboarding':
        if (!session) {
          return (
            <LoginPage
              onNavigate={(r) => handleNavigate(r)}
              onCheckAccountFlags={handleCheckAccountFlags}
              onCompleteSignIn={handleCompleteSignIn}
              onRequireTwoFactor={(email) => setPending2FAEmail(email)}
              onRequireVerification={(email) => setPendingVerifyEmail(email)}
              onGoogleLogin={(account) => handleGoogleAuth(account, 'login')}
            />
          );
        }
        return (
          <OnboardingPage
            session={session}
            onComplete={(patch) => updateSession(patch)}
            onNavigate={(r) => handleNavigate(r)}
          />
        );
      case 'account':
        return <UcpUnauthenticatedState onNavigate={(r) => handleNavigate(r)} />;
      case 'not_found':
      default:
        return (
          <NotFoundPage
            missingPath={typeof window !== 'undefined' ? window.location.pathname : undefined}
            onNavigate={(r) => handleNavigate(r)}
          />
        );
    }
  };

  const toggleThemeMode = () => {
    setThemePref((prev) => {
      const resolved = resolveThemeMode(prev);
      return resolved === 'dark' ? 'light' : 'dark';
    });
  };

  const isAuthenticatedUcp = locationState.route === 'account' && Boolean(session);

  return (
    <>
      {isAuthenticatedUcp && session ? (
        <UcpPage
          session={session}
          activeSection={locationState.ucpSection ?? 'overview'}
          theme={theme}
          onToggleTheme={toggleThemeMode}
          onThemePreferenceChange={setThemePref}
          onSelectSection={handleSelectUcpSection}
          onUpdateSession={updateSession}
          onNavigatePublic={(r, u) => handleNavigate(r, u)}
          onSignOut={handleSignOut}
        />
      ) : (
        <PublicLayout
          activeRoute={locationState.route}
          theme={theme}
          sessionUserName={session ? session.displayName || 'Account' : null}
          sessionAvatarUrl={session?.avatarUrl}
          onSignOut={handleSignOut}
          onToggleTheme={toggleThemeMode}
          onOpenAppearance={() => setAppearanceOpen(true)}
          onNavigate={(r) => handleNavigate(r)}
          onExplorePreset={handleExplorePreset}
          onOpenEntry={handleOpenEntry}
        >
          {renderPage()}
        </PublicLayout>
      )}

      <ThemePresetModal
        open={appearanceOpen}
        onOpenChange={setAppearanceOpen}
        preset={preset}
        onPresetChange={setPreset}
        theme={theme}
        onThemeChange={(next) => setThemePref(next)}
      />

      <EntryNoticeModal
        open={entryModal.open}
        mode={entryModal.mode}
        onClose={() => setEntryModal((prev) => ({ ...prev, open: false }))}
        onNavigate={(r) => handleNavigate(r)}
      />

      <Toaster
        position="bottom-right"
        className="mb-16 md:mb-0"
        theme={theme}
        richColors
        closeButton
        toastOptions={{
          classNames: {
            toast: 'font-sans text-sm',
          },
        }}
      />
    </>
  );
}

export default App;
