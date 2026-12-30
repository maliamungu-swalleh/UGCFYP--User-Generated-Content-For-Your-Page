import type {
  AudienceInsights,
  BusinessSubtype,
  CreativeSubtype,
  ExternalPublicLink,
  MonetizationEntry,
  ProfileAppearance,
  ProfileContact,
  ProfileFamily,
  PortfolioItem,
  PublicProfile,
  SocialConnection,
  StorefrontItem,
} from '@/src/types/discovery';
import { STAGE1_ASSETS } from '@/src/features/discovery/data/profiles';
import {
  createDefaultCapabilityState,
  type AccountCapabilityState,
} from '@/src/features/account-modes/lib/accountModes';

export interface MusicReleaseEntry {
  id: string;
  title: string;
  year: string;
  type: 'Single' | 'EP' | 'Album' | 'Stem Pack';
  url: string;
}

export interface AgencyCaseStudy {
  id: string;
  title: string;
  client: string;
  summary: string;
  url: string;
}

export interface LabelArtistHighlight {
  id: string;
  name: string;
  genre: string;
  releaseUrl: string;
}

export interface IndustryPublicProfile {
  /** Shared Creative (Creator & Musician) */
  creative?: {
    availability: 'open' | 'limited' | 'booked';
    rateRange: string;
    showRate: boolean;
    mediaKitUrl: string;
    collaborators: string;
    /** Creator subtype */
    creatorFormats: string[];
    studioNotes: string;
    /** Musician subtype */
    musicianRoles: string[];
    proAffiliation: string;
    stemClearanceOpen: boolean;
    releases: MusicReleaseEntry[];
  };
  /** Brand */
  brand?: {
    foundedYear: string;
    companySize: string;
    campaignFocus: string[];
    offerings: string[];
    pressKitUrl: string;
    collaborationCadence: string;
    publicContactEmail: string;
    inquiryUrl: string;
  };
  /** Agency */
  agency?: {
    foundedYear: string;
    teamSize: string;
    specialties: string[];
    regionsServed: string;
    clientRoster: string;
    caseStudies: AgencyCaseStudy[];
    publicContactEmail: string;
    inquiryUrl: string;
  };
  /** Record Label */
  record_label?: {
    foundedYear: string;
    rosterSize: string;
    catalogFocus: string[];
    demoPolicyUrl: string;
    distributionPartners: string;
    featuredArtists: LabelArtistHighlight[];
    syncContactEmail: string;
    inquiryUrl: string;
  };
  /** Shared public portfolio / showcase items */
  portfolioItems?: PortfolioItem[];
  /** Unified 12-group PublicProfile presentation config (public-safe only) */
  appearance?: ProfileAppearance;
  skills?: string[];
  socialConnections?: SocialConnection[];
  audienceInsights?: AudienceInsights;
  contact?: ProfileContact;
  storefront?: StorefrontItem[];
  monetization?: MonetizationEntry[];
}

export type AuthProvider = 'password' | 'google' | 'passkey';

export interface PasskeyItem {
  id: string;
  label: string;
  createdAt: string;
  lastUsed: string;
}

export interface SessionItem {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  current: boolean;
}

export type AccountStatus = 'active' | 'deactivation_requested';
export type ThemePreference = 'system' | 'light' | 'dark';
export type DateFormatOption = 'YYYY-MM-DD' | 'DD/MM/YYYY' | 'MM/DD/YYYY';
export type TimeFormatOption = '12h' | '24h';

export interface NotificationChannelPrefs {
  accountSecurity: { inApp: boolean; email: boolean };
  platformUpdates: { inApp: boolean; email: boolean };
  productAnnouncements: { inApp: boolean; email: boolean };
  serviceNotices: { inApp: boolean; email: boolean };
}

export interface NotificationItem {
  id: string;
  category: 'security' | 'platform' | 'product' | 'service';
  title: string;
  summary: string;
  timestamp: string;
  read: boolean;
}

export interface UserPreferences {
  themeMode: ThemePreference;
  locale: string;
  timeZone: string;
  dateFormat: DateFormatOption;
  timeFormat: TimeFormatOption;
  region: string;
}

export interface AccountActivityItem {
  id: string;
  label: string;
  detail: string;
  timestamp: string;
}

export interface SignInActivityItem {
  id: string;
  device: string;
  location: string;
  timestamp: string;
  method: 'Password' | 'Passkey' | 'Google preview';
  outcome: 'Succeeded' | '2FA verified';
  current?: boolean;
}

/**
 * Private authenticated mock account state.
 * Strictly isolated from PUBLIC_PROFILES and Guest Discovery views.
 * Ready to map cleanly to Laravel 13 Fortify + Inertia shared props.
 */
export interface MockAccountSession {
  uuid: string;
  email: string;
  emailVerified: boolean;
  emailVerificationSentAt?: string;
  privateFullName?: string;
  privatePhone?: string;
  passwordChangedAt?: string;
  authProvider: AuthProvider;
  googleConnected: boolean;
  googleEmail?: string;
  twoFactorEnabled: boolean;
  twoFactorConfirmedAt?: string;
  recoveryCodes: string[];
  passkeys: PasskeyItem[];
  sessions: SessionItem[];
  onboardingComplete: boolean;
  /** Profile projection fields (configured in Onboarding & UCP Public Profile) */
  username: string;
  displayName: string;
  bio: string;
  location: string;
  website: string;
  externalLinks: ExternalPublicLink[];
  avatarUrl: string;
  bannerUrl: string;
  family: ProfileFamily;
  creativeSubtypes: CreativeSubtype[];
  businessSubtypes: BusinessSubtype[];
  categories: string[];
  niches: string[];
  genres: string[];
  languages: string[];
  /** Stage 06 UCP shared fields */
  publicProfileVisible: boolean;
  searchDiscoverable: boolean;
  accountStatus: AccountStatus;
  deactivationReason?: string;
  deactivationRequestedAt?: string;
  dataExportRequestedAt?: string;
  notificationPrefs: NotificationChannelPrefs;
  notifications: NotificationItem[];
  preferences: UserPreferences;
  recentActivity: AccountActivityItem[];
  recentSignIns: SignInActivityItem[];
  /** Stage 07 capability authorization state (strictly separate from identity fields) */
  capabilityState: AccountCapabilityState;
  /** Industry-specific public profile fields unlocked by the active 1-to-1 upgraded mode */
  industryProfile?: IndustryPublicProfile;
}

export const SESSION_STORAGE_KEY = 'ugcfyp_mock_auth_session';

export function createDefaultNotificationPrefs(): NotificationChannelPrefs {
  return {
    accountSecurity: { inApp: true, email: true },
    platformUpdates: { inApp: true, email: true },
    productAnnouncements: { inApp: true, email: false },
    serviceNotices: { inApp: true, email: true },
  };
}

export function createDefaultNotifications(): NotificationItem[] {
  return [
    {
      id: 'notif_welcome',
      category: 'platform',
      title: 'Welcome to your UGCFYP control panel',
      summary: 'Review your public profile visibility, security options, and notification channels.',
      timestamp: 'Today · 09:15',
      read: false,
    },
    {
      id: 'notif_security',
      category: 'security',
      title: 'New browser session detected',
      summary: 'Your account was accessed from Current Browser Session (Local Preview).',
      timestamp: 'Today · 09:12',
      read: false,
    },
    {
      id: 'notif_service',
      category: 'service',
      title: 'Scheduled maintenance notice',
      summary: 'No downtime expected for public profile discovery views this week.',
      timestamp: 'Yesterday',
      read: true,
    },
    {
      id: 'notif_product',
      category: 'product',
      title: 'Updated avatar & 3:1 banner framing',
      summary: 'You can now preview profile photos at 32px, 48px, 80px, 128px, and 200px.',
      timestamp: '2 days ago',
      read: true,
    },
  ];
}

export function createDefaultPreferences(): UserPreferences {
  return {
    themeMode: 'dark',
    locale: 'en-US',
    timeZone: 'UTC',
    dateFormat: 'YYYY-MM-DD',
    timeFormat: '24h',
    region: 'United Kingdom',
  };
}

export function createDefaultActivity(): AccountActivityItem[] {
  return [
    {
      id: 'act_1',
      label: 'Session started',
      detail: 'Signed in on Current Browser Session (Local Preview).',
      timestamp: 'Just now',
    },
    {
      id: 'act_2',
      label: 'Public profile projection initialized',
      detail: 'Private account settings remain separated from guest discovery.',
      timestamp: 'Today',
    },
    {
      id: 'act_3',
      label: 'Notification defaults configured',
      detail: 'Security and important service notices are active.',
      timestamp: 'Today',
    },
  ];
}

export function createDefaultSignIns(provider: AuthProvider): SignInActivityItem[] {
  const method: SignInActivityItem['method'] =
    provider === 'passkey' ? 'Passkey' : provider === 'google' ? 'Google preview' : 'Password';
  return [
    {
      id: 'si_1',
      device: 'Current Browser Session',
      location: 'Local Preview',
      timestamp: 'Active now',
      method,
      outcome: 'Succeeded',
      current: true,
    },
    {
      id: 'si_2',
      device: 'Mobile Safari · iOS',
      location: 'London, UK',
      timestamp: '2 hours ago',
      method: 'Password',
      outcome: 'Succeeded',
    },
    {
      id: 'si_3',
      device: 'Desktop Chrome · macOS',
      location: 'Manchester, UK',
      timestamp: '3 days ago',
      method: 'Password',
      outcome: '2FA verified',
    },
  ];
}

export function generateRecoveryCodes(): string[] {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const block = () =>
    Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
  return Array.from({ length: 8 }, () => `${block()}-${block()}`);
}

/** Generates a mock Base32 authenticator setup key held strictly in memory (never persisted). */
export function generateTotpSetupKey(): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const group = () =>
    Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
  return `${group()} ${group()} ${group()} ${group()}`;
}

export function createInitialSession(opts: {
  email: string;
  displayName?: string;
  authProvider: AuthProvider;
  emailVerified?: boolean;
  googleConnected?: boolean;
  onboardingComplete?: boolean;
  avatarUrl?: string;
}): MockAccountSession {
  const emailLocal = opts.email.split('@')[0]?.replace(/[^a-z0-9._-]/gi, '').toLowerCase() || 'member';
  const fallbackName =
    opts.displayName?.trim() ||
    emailLocal
      .split(/[._-]+/)
      .filter(Boolean)
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join(' ') ||
    'New Member';

  return {
    uuid: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : '0195f3c8-8a7b-7000-8000-ugcfyp000001',
    email: opts.email.trim(),
    emailVerified: Boolean(opts.emailVerified ?? opts.googleConnected),
    authProvider: opts.authProvider,
    googleConnected: Boolean(opts.googleConnected),
    googleEmail: opts.googleConnected ? opts.email.trim() : undefined,
    twoFactorEnabled: false,
    recoveryCodes: generateRecoveryCodes(),
    passkeys: [
      {
        id: 'pk_1',
        label: 'This Device (Preview Passkey)',
        createdAt: 'Dec 2026',
        lastUsed: 'Just now',
      },
    ],
    sessions: [
      {
        id: 'sess_current',
        device: 'Current Browser Session',
        location: 'Local Preview',
        lastActive: 'Active now',
        current: true,
      },
      {
        id: 'sess_mobile',
        device: 'Mobile Safari · iOS',
        location: 'London, UK',
        lastActive: '2 hours ago',
        current: false,
      },
    ],
    onboardingComplete: Boolean(opts.onboardingComplete),
    username: opts.onboardingComplete ? 'mayaokafor' : '',
    displayName: fallbackName,
    bio: opts.onboardingComplete
      ? 'Commercial creator crafting daylight product films and clear visual stories.'
      : '',
    location: opts.onboardingComplete ? 'London, UK' : '',
    website: opts.onboardingComplete ? 'https://mayaokafor.example' : '',
    externalLinks: opts.onboardingComplete
      ? [
          {
            id: 'lnk_initial_1',
            label: 'Portfolio Reel',
            url: 'https://youtube.com/@mayaokafor',
            platform: 'youtube',
          },
        ]
      : [],
    avatarUrl: opts.avatarUrl ?? '',
    bannerUrl: opts.onboardingComplete ? STAGE1_ASSETS.creativeShowcase : '',
    family: 'creative',
    creativeSubtypes: ['creator'],
    businessSubtypes: [],
    categories: opts.onboardingComplete ? ['Video Production'] : [],
    niches: opts.onboardingComplete ? ['Consumer Tech'] : [],
    genres: [],
    languages: ['English'],
    publicProfileVisible: true,
    searchDiscoverable: true,
    accountStatus: 'active',
    notificationPrefs: createDefaultNotificationPrefs(),
    notifications: createDefaultNotifications(),
    preferences: createDefaultPreferences(),
    recentActivity: createDefaultActivity(),
    recentSignIns: createDefaultSignIns(opts.authProvider),
    capabilityState: createDefaultCapabilityState(),
  };
}

export const ACCOUNT_DIRECTORY_KEY = 'ugcfyp_mock_account_records';

function stripSecrets(account: MockAccountSession): MockAccountSession {
  // Never store authentication secrets (such as recovery codes or passwords) in localStorage.
  return { ...account, recoveryCodes: [] };
}

function hydrateSession(raw: Partial<MockAccountSession>): MockAccountSession {
  const provider: AuthProvider = raw.authProvider ?? 'password';
  const defaultPrefs = createDefaultPreferences();
  const defaultNotifPrefs = createDefaultNotificationPrefs();
  return {
    uuid: raw.uuid ?? '0195f3c8-8a7b-7000-8000-ugcfyp000001',
    email: raw.email ?? '',
    emailVerified: Boolean(raw.emailVerified),
    emailVerificationSentAt: raw.emailVerificationSentAt,
    privateFullName: raw.privateFullName ?? raw.displayName ?? '',
    privatePhone: raw.privatePhone ?? '',
    passwordChangedAt: raw.passwordChangedAt,
    authProvider: provider,
    googleConnected: Boolean(raw.googleConnected),
    googleEmail: raw.googleEmail,
    twoFactorEnabled: Boolean(raw.twoFactorEnabled),
    twoFactorConfirmedAt: raw.twoFactorConfirmedAt,
    recoveryCodes: raw.recoveryCodes?.length ? raw.recoveryCodes : generateRecoveryCodes(),
    passkeys: Array.isArray(raw.passkeys) ? raw.passkeys : [],
    sessions: Array.isArray(raw.sessions) ? raw.sessions : [],
    onboardingComplete: Boolean(raw.onboardingComplete),
    username: raw.username ?? '',
    displayName: raw.displayName ?? 'Member',
    bio: raw.bio ?? '',
    location: raw.location ?? '',
    website: raw.website ?? '',
    externalLinks: Array.isArray(raw.externalLinks) ? raw.externalLinks : [],
    avatarUrl: raw.avatarUrl ?? '',
    bannerUrl: raw.bannerUrl ?? '',
    family: raw.family ?? 'creative',
    creativeSubtypes: Array.isArray(raw.creativeSubtypes) ? raw.creativeSubtypes : ['creator'],
    businessSubtypes: Array.isArray(raw.businessSubtypes) ? raw.businessSubtypes : [],
    categories: Array.isArray(raw.categories) ? raw.categories : [],
    niches: Array.isArray(raw.niches) ? raw.niches : [],
    genres: Array.isArray(raw.genres) ? raw.genres : [],
    languages: Array.isArray(raw.languages) && raw.languages.length > 0 ? raw.languages : ['English'],
    publicProfileVisible: raw.publicProfileVisible ?? true,
    searchDiscoverable: raw.searchDiscoverable ?? true,
    accountStatus: raw.accountStatus ?? 'active',
    deactivationReason: raw.deactivationReason,
    deactivationRequestedAt: raw.deactivationRequestedAt,
    dataExportRequestedAt: raw.dataExportRequestedAt,
    notificationPrefs: {
      accountSecurity: raw.notificationPrefs?.accountSecurity ?? defaultNotifPrefs.accountSecurity,
      platformUpdates: raw.notificationPrefs?.platformUpdates ?? defaultNotifPrefs.platformUpdates,
      productAnnouncements:
        raw.notificationPrefs?.productAnnouncements ?? defaultNotifPrefs.productAnnouncements,
      serviceNotices: raw.notificationPrefs?.serviceNotices ?? defaultNotifPrefs.serviceNotices,
    },
    notifications: Array.isArray(raw.notifications) ? raw.notifications : createDefaultNotifications(),
    preferences: {
      themeMode: raw.preferences?.themeMode ?? defaultPrefs.themeMode,
      locale: raw.preferences?.locale ?? defaultPrefs.locale,
      timeZone: raw.preferences?.timeZone ?? defaultPrefs.timeZone,
      dateFormat: raw.preferences?.dateFormat ?? defaultPrefs.dateFormat,
      timeFormat: raw.preferences?.timeFormat ?? defaultPrefs.timeFormat,
      region: raw.preferences?.region ?? defaultPrefs.region,
    },
    recentActivity: Array.isArray(raw.recentActivity) ? raw.recentActivity : createDefaultActivity(),
    recentSignIns: Array.isArray(raw.recentSignIns) ? raw.recentSignIns : createDefaultSignIns(provider),
    capabilityState:
      raw.capabilityState && Array.isArray(raw.capabilityState.applications)
        ? {
            activeProfessionalMode: raw.capabilityState.activeProfessionalMode ?? null,
            activeSubtype: raw.capabilityState.activeSubtype ?? null,
            activatedAt: raw.capabilityState.activatedAt,
            applications: raw.capabilityState.applications,
          }
        : createDefaultCapabilityState(),
    industryProfile: raw.industryProfile,
  };
}

export function saveAccountRecord(account: MockAccountSession): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(ACCOUNT_DIRECTORY_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, MockAccountSession>) : {};
    map[account.email.toLowerCase()] = stripSecrets(account);
    window.localStorage.setItem(ACCOUNT_DIRECTORY_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function findAccountByEmail(email: string): MockAccountSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(ACCOUNT_DIRECTORY_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, MockAccountSession>;
    const found = map[email.trim().toLowerCase()];
    return found ? hydrateSession(found) : null;
  } catch {
    return null;
  }
}

export function removeAccountRecord(email: string): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(ACCOUNT_DIRECTORY_KEY);
    if (!raw) return;
    const map = JSON.parse(raw) as Record<string, MockAccountSession>;
    delete map[email.trim().toLowerCase()];
    window.localStorage.setItem(ACCOUNT_DIRECTORY_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadStoredSession(): MockAccountSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<MockAccountSession>;
    return hydrateSession(parsed);
  } catch {
    return null;
  }
}

export function saveStoredSession(session: MockAccountSession | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!session) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      const sanitized = stripSecrets(session);
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sanitized));
      saveAccountRecord(sanitized);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function appendActivity(
  session: MockAccountSession,
  label: string,
  detail: string,
): AccountActivityItem[] {
  const entry: AccountActivityItem = {
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    label,
    detail,
    timestamp: 'Just now',
  };
  return [entry, ...session.recentActivity].slice(0, 10);
}

/** Calculates safe profile completion score using public projection & verification fields. */
export function computeProfileCompletion(session: MockAccountSession): number {
  const checks = [
    Boolean(session.username),
    Boolean(session.displayName),
    Boolean(session.bio),
    Boolean(session.avatarUrl),
    Boolean(session.bannerUrl),
    Boolean(session.location),
    Boolean(session.website) || (session.externalLinks?.length ?? 0) > 0,
    session.languages.length > 0,
    session.categories.length > 0,
    session.emailVerified,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

/** Projects only public-safe fields for live profile previews in Account / Onboarding. */
export function toPublicPreview(session: MockAccountSession): PublicProfile {
  const cleanUser = (session.username || 'newmember').replace(/^@/, '').toLowerCase();
  const subtype =
    session.family === 'business'
      ? session.businessSubtypes[0] ?? 'brand'
      : session.creativeSubtypes[0] ?? 'creator';

  return {
    id: `preview_${session.uuid}`,
    username: cleanUser,
    handle: `@${cleanUser}`,
    displayName: session.displayName || 'Your Display Name',
    family: session.family,
    subtype,
    avatarUrl: session.avatarUrl,
    bannerUrl: session.bannerUrl,
    shortBio: session.bio || 'Add a short public biography to introduce your craft or organization.',
    biography: session.bio || 'Add a short public biography to introduce your craft or organization.',
    primaryCategory: session.categories[0] || 'General',
    categories: session.categories.length > 0 ? session.categories : ['General'],
    niches: session.niches,
    genres: session.genres,
    location: session.location || 'Remote',
    locationVisible: Boolean(session.location),
    languages: session.languages.length > 0 ? session.languages : ['English'],
    website: session.website,
    externalLinks: session.externalLinks ?? [],
    portfolio: session.industryProfile?.portfolioItems ?? [],
    appearance: session.industryProfile?.appearance,
    skills: session.industryProfile?.skills,
    socialConnections: session.industryProfile?.socialConnections,
    audienceInsights: session.industryProfile?.audienceInsights,
    verification: {
      status: session.emailVerified
        ? session.family === 'business'
          ? 'business_verified'
          : 'identity_verified'
        : 'unverified',
      label: session.emailVerified
        ? session.family === 'business'
          ? 'Verified Business'
          : 'Verified Identity'
        : 'Pending verification',
      verifiedSince: session.emailVerified ? '2026' : undefined,
    },
    contact: session.industryProfile?.contact,
    storefront: session.industryProfile?.storefront,
    monetization: session.industryProfile?.monetization,
    isDemonstration: true,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
}
