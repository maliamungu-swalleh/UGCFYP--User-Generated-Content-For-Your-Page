import * as React from 'react';
import type { PublicRouteKey, UcpSection } from '@/src/types/discovery';
import type { MockAccountSession, ThemePreference } from '@/src/features/auth/lib/authSession';
import {
  loadPlatformState,
  savePlatformState,
  type PlatformDomainsState,
} from '@/src/features/platform/lib/platformDomains';
import { UcpLayout } from '@/src/features/ucp/components/UcpLayout';
import { UcpOverviewSection } from '@/src/features/ucp/components/UcpOverviewSection';
import { UcpPublicProfileSection } from '@/src/features/ucp/components/UcpPublicProfileSection';
import { UcpAccountSettingsSection } from '@/src/features/ucp/components/UcpAccountSettingsSection';
import { UcpSecuritySection } from '@/src/features/ucp/components/UcpSecuritySection';
import { UcpNotificationsSection } from '@/src/features/ucp/components/UcpNotificationsSection';
import { UcpPrivacySection } from '@/src/features/ucp/components/UcpPrivacySection';
import { UcpPreferencesSection } from '@/src/features/ucp/components/UcpPreferencesSection';
import { UcpHelpSupportSection } from '@/src/features/support/components/UcpHelpSupportSection';
import { UcpAccountModesSection } from '@/src/features/account-modes/components/UcpAccountModesSection';
import { UcpWalletSection } from '@/src/features/wallet/components/UcpWalletSection';
import { UcpMonetizationSection } from '@/src/features/monetization/components/UcpMonetizationSection';
import { UcpAffiliatesSection } from '@/src/features/affiliates/components/UcpAffiliatesSection';
import { UcpMatchingSection } from '@/src/features/matching/components/UcpMatchingSection';
import { UcpBrandPartnershipsSection } from '@/src/features/partnerships/components/UcpBrandPartnershipsSection';
import { UcpContractsSection } from '@/src/features/contracts/components/UcpContractsSection';
import { UcpWorkspacesSection } from '@/src/features/workspaces/components/UcpWorkspacesSection';
import { UcpInnovationSection } from '@/src/features/innovation/components/UcpInnovationSection';
import { UcpGlobalTalentSection } from '@/src/features/global-talent/components/UcpGlobalTalentSection';
import { UcpAiToolsSection } from '@/src/features/ai-tools/components/UcpAiToolsSection';
import { UcpSkillsSection } from '@/src/features/skills/components/UcpSkillsSection';
import { UcpOpportunitiesSection } from '@/src/features/opportunities/components/UcpOpportunitiesSection';
import { UcpCampaignsSection } from '@/src/features/campaigns/components/UcpCampaignsSection';
import { UcpStudioSection } from '@/src/features/studio/components/UcpStudioSection';
import { UcpBookingsSection } from '@/src/features/bookings/components/UcpBookingsSection';
import { UcpMarketplaceSection } from '@/src/features/marketplace/components/UcpMarketplaceSection';
import { UcpMembershipSection } from '@/src/features/membership/components/UcpMembershipSection';
import { UcpTrustSection } from '@/src/features/trust/components/UcpTrustSection';
import { UcpAcademySection } from '@/src/features/academy/components/UcpAcademySection';

interface UcpPageProps {
  session: MockAccountSession;
  activeSection: UcpSection;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onThemePreferenceChange: (pref: ThemePreference) => void;
  onSelectSection: (section: UcpSection) => void;
  onUpdateSession: (patch: Partial<MockAccountSession>) => void;
  onNavigatePublic: (route: PublicRouteKey, username?: string) => void;
  onSignOut: () => void;
}

export function UcpPage({
  session,
  activeSection,
  theme,
  onToggleTheme,
  onThemePreferenceChange,
  onSelectSection,
  onUpdateSession,
  onNavigatePublic,
  onSignOut,
}: UcpPageProps) {
  const [platformState, setPlatformState] = React.useState<PlatformDomainsState>(() =>
    loadPlatformState(),
  );

  const updatePlatformState = React.useCallback(
    (updater: (prev: PlatformDomainsState) => PlatformDomainsState) => {
      setPlatformState((prev) => {
        const next = updater(prev);
        savePlatformState(next);
        return next;
      });
    },
    [],
  );

  const unreadCount = React.useMemo(
    () => session.notifications.filter((item) => !item.read).length,
    [session.notifications],
  );

  const renderSection = () => {
    switch (activeSection) {
      case 'profile':
        return (
          <UcpPublicProfileSection
            session={session}
            onUpdateSession={onUpdateSession}
            onSelectSection={onSelectSection}
          />
        );
      case 'settings':
        return (
          <UcpAccountSettingsSection
            session={session}
            onUpdateSession={onUpdateSession}
            onSelectSection={onSelectSection}
            onSignOut={onSignOut}
          />
        );
      case 'modes':
        return (
          <UcpAccountModesSection
            session={session}
            onUpdateSession={onUpdateSession}
          />
        );
      case 'wallet':
        return (
          <UcpWalletSection
            state={platformState}
            onUpdateState={updatePlatformState}
            onSelectSection={onSelectSection}
          />
        );
      case 'monetization':
        return (
          <UcpMonetizationSection
            session={session}
            onUpdateSession={onUpdateSession}
            onSelectSection={onSelectSection}
            onNavigatePublic={onNavigatePublic}
          />
        );
      case 'affiliates':
        return <UcpAffiliatesSection onUpdatePlatformState={updatePlatformState} />;
      case 'matching':
        return (
          <UcpMatchingSection
            session={session}
            platformState={platformState}
            onSelectSection={onSelectSection}
            onNavigatePublic={onNavigatePublic}
          />
        );
      case 'partnerships':
        return (
          <UcpBrandPartnershipsSection
            session={session}
            platformState={platformState}
            onNavigatePublic={onNavigatePublic}
          />
        );
      case 'contracts':
        return <UcpContractsSection session={session} />;
      case 'workspaces':
        return <UcpWorkspacesSection session={session} />;
      case 'innovation':
        return <UcpInnovationSection onSelectSection={onSelectSection} />;
      case 'global_talent':
        return (
          <UcpGlobalTalentSection
            session={session}
            onSelectSection={onSelectSection}
          />
        );
      case 'ai_tools':
        return (
          <UcpAiToolsSection
            session={session}
            onSelectSection={onSelectSection}
          />
        );
      case 'skills':
        return (
          <UcpSkillsSection
            session={session}
            onUpdateSession={onUpdateSession}
            onSelectSection={onSelectSection}
          />
        );
      case 'opportunities':
        return <UcpOpportunitiesSection session={session} />;
      case 'campaigns':
        return (
          <UcpCampaignsSection
            session={session}
            state={platformState}
            onUpdateState={updatePlatformState}
          />
        );
      case 'studio':
        return (
          <UcpStudioSection
            state={platformState}
            onUpdateState={updatePlatformState}
          />
        );
      case 'bookings':
        return (
          <UcpBookingsSection
            state={platformState}
            onUpdateState={updatePlatformState}
          />
        );
      case 'marketplace':
        return (
          <UcpMarketplaceSection
            state={platformState}
            onUpdateState={updatePlatformState}
          />
        );
      case 'membership':
        return (
          <UcpMembershipSection
            state={platformState}
            onUpdateState={updatePlatformState}
          />
        );
      case 'trust':
        return (
          <UcpTrustSection
            state={platformState}
            onUpdateState={updatePlatformState}
          />
        );
      case 'academy':
        return (
          <UcpAcademySection
            state={platformState}
            onUpdateState={updatePlatformState}
            onSelectSection={onSelectSection}
          />
        );
      case 'security':
        return (
          <UcpSecuritySection
            session={session}
            onUpdateSession={onUpdateSession}
            onNavigatePublic={onNavigatePublic}
            onSignOut={onSignOut}
          />
        );
      case 'notifications':
        return (
          <UcpNotificationsSection
            session={session}
            onUpdateSession={onUpdateSession}
            onSelectSection={onSelectSection}
          />
        );
      case 'privacy':
        return (
          <UcpPrivacySection
            session={session}
            onUpdateSession={onUpdateSession}
            onNavigatePublic={onNavigatePublic}
          />
        );
      case 'preferences':
        return (
          <UcpPreferencesSection
            session={session}
            onUpdateSession={onUpdateSession}
            onThemePreferenceChange={onThemePreferenceChange}
          />
        );
      case 'help':
        return (
          <UcpHelpSupportSection
            onNavigatePublic={onNavigatePublic}
            platformState={platformState}
            onUpdatePlatformState={updatePlatformState}
          />
        );
      case 'overview':
      default:
        return (
          <UcpOverviewSection
            session={session}
            unreadCount={unreadCount}
            platformState={platformState}
            onSelectSection={onSelectSection}
            onNavigatePublic={onNavigatePublic}
          />
        );
    }
  };

  return (
    <UcpLayout
      session={session}
      activeSection={activeSection}
      unreadCount={unreadCount}
      walletBalanceUsd={platformState.wallet.availableUsd}
      theme={theme}
      onToggleTheme={onToggleTheme}
      onSelectSection={onSelectSection}
      onNavigatePublic={onNavigatePublic}
      onSignOut={onSignOut}
    >
      {renderSection()}
    </UcpLayout>
  );
}
