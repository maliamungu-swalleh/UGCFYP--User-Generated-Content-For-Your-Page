import type {
  BusinessSubtype,
  CreativeSubtype,
  ExternalPublicLink,
  ProfileFamily,
  PublicProfile,
} from '@/src/types/discovery';
import { STAGE1_ASSETS } from '@/src/data/profiles';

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

/**
 * Private authenticated mock account state.
 * Strictly isolated from PUBLIC_PROFILES and Guest Discovery views.
 * Ready to map cleanly to Laravel 13 Fortify + Socialite shared Inertia props.
 */
export interface MockAccountSession {
  uuid: string;
  email: string;
  emailVerified: boolean;
  authProvider: AuthProvider;
  googleConnected: boolean;
  googleEmail?: string;
  twoFactorEnabled: boolean;
  recoveryCodes: string[];
  passkeys: PasskeyItem[];
  sessions: SessionItem[];
  onboardingComplete: boolean;
  /** Profile projection fields (configured in Onboarding & Account Profile tab) */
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
}

export const SESSION_STORAGE_KEY = 'ugcfyp_mock_auth_session';

export function generateRecoveryCodes(): string[] {
  return [
    '8K3F-9M2P',
    '4Q7T-2W5X',
    '9N1B-6H8D',
    '3C5R-7J4L',
    '6V2M-8Z1K',
    '5P9W-3F6Q',
  ];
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
    avatarUrl: opts.avatarUrl || STAGE1_ASSETS.avatarMaya,
    bannerUrl: STAGE1_ASSETS.creativeShowcase,
    family: 'creative',
    creativeSubtypes: ['creator'],
    businessSubtypes: [],
    categories: opts.onboardingComplete ? ['Video Production'] : [],
    niches: opts.onboardingComplete ? ['Consumer Tech'] : [],
    genres: [],
    languages: ['English'],
  };
}

export const ACCOUNT_DIRECTORY_KEY = 'ugcfyp_mock_account_records';

function stripSecrets(account: MockAccountSession): MockAccountSession {
  // Never store authentication secrets (such as recovery codes or passwords) in localStorage.
  return { ...account, recoveryCodes: [] };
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
    return map[email.trim().toLowerCase()] ?? null;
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
    const parsed = JSON.parse(raw) as MockAccountSession;
    return {
      ...parsed,
      recoveryCodes: parsed.recoveryCodes?.length ? parsed.recoveryCodes : generateRecoveryCodes(),
    };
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
    portfolio: [],
    isDemonstration: true,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
}
