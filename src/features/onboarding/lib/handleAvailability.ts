/**
 * UGCFYP — Handle / Username Availability & Uniqueness Helpers
 *
 * Shared deterministic validation for Onboarding, Public Profile, and Account Settings.
 * Checks handle syntax, reserved platform route slugs, and uniqueness against PUBLIC_PROFILES.
 * Never exposes private emails or internal IDs.
 */

import { PUBLIC_PROFILES } from '@/src/features/discovery/data/profiles';

export const HANDLE_REGEX = /^[a-z0-9][a-z0-9._-]{2,29}$/;

export const RESERVED_HANDLES = new Set([
  'admin',
  'administrator',
  'api',
  'sanctum',
  'auth',
  'account',
  'accounts',
  'settings',
  'profile',
  'profiles',
  'explore',
  'listings',
  'ugcfyp',
  'ugcfyp-listings',
  'yellow-pages',
  'yellowpages',
  'directory',
  'login',
  'signin',
  'sign-in',
  'register',
  'signup',
  'sign-up',
  'join',
  'logout',
  'onboarding',
  'verify-email',
  'forgot-password',
  'reset-password',
  'two-factor',
  'help',
  'support',
  'contact',
  'about',
  'features',
  'how-it-works',
  'for-creatives',
  'for-businesses',
  'terms',
  'privacy',
  'wallet',
  'matching',
  'campaigns',
  'bookings',
  'marketplace',
  'membership',
  'trust',
  'academy',
  'official',
  'staff',
  'moderator',
  'system',
  'root',
]);

export type HandleAvailabilityStatus =
  | 'empty'
  | 'invalid'
  | 'reserved'
  | 'taken'
  | 'current'
  | 'available';

export interface HandleCheckResult {
  normalized: string;
  status: HandleAvailabilityStatus;
  available: boolean;
  message: string;
}

export function normalizeHandle(raw: string): string {
  return raw.trim().replace(/^@+/, '').toLowerCase();
}

export function checkHandleAvailability(
  rawHandle: string,
  currentHandle?: string,
): HandleCheckResult {
  const normalized = normalizeHandle(rawHandle);
  const current = normalizeHandle(currentHandle ?? '');

  if (!normalized) {
    return {
      normalized,
      status: 'empty',
      available: false,
      message: 'Choose a unique public handle (3–30 characters).',
    };
  }

  if (!HANDLE_REGEX.test(normalized)) {
    return {
      normalized,
      status: 'invalid',
      available: false,
      message: 'Use 3–30 lowercase letters, numbers, dots, underscores, or hyphens.',
    };
  }

  if (RESERVED_HANDLES.has(normalized)) {
    return {
      normalized,
      status: 'reserved',
      available: false,
      message: `@${normalized} is reserved for platform navigation and cannot be claimed.`,
    };
  }

  if (current && normalized === current) {
    return {
      normalized,
      status: 'current',
      available: true,
      message: `@${normalized} is your current public handle.`,
    };
  }

  const taken = PUBLIC_PROFILES.some(
    (profile) => profile.username.toLowerCase() === normalized,
  );
  if (taken) {
    return {
      normalized,
      status: 'taken',
      available: false,
      message: `@${normalized} is already taken. Try a variation like @${normalized}-studio.`,
    };
  }

  return {
    normalized,
    status: 'available',
    available: true,
    message: `@${normalized} is available.`,
  };
}

export function buildPublicProfileUrl(rawHandle: string): string {
  const clean = normalizeHandle(rawHandle);
  if (!clean) return '';
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}/@${clean}`;
  }
  return `https://ugcfyp.app/@${clean}`;
}
