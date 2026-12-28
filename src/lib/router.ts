import type { PublicRouteKey } from '@/src/types/discovery';

export interface ParsedRoute {
  route: PublicRouteKey;
  username?: string;
}

const PATH_TO_ROUTE: Record<string, PublicRouteKey> = {
  '': 'home',
  home: 'home',
  explore: 'explore',
  profiles: 'explore',
  about: 'about',
  'how-it-works': 'how_it_works',
  features: 'features',
  'for-creatives': 'for_creatives',
  creatives: 'for_creatives',
  'for-businesses': 'for_businesses',
  businesses: 'for_businesses',
  pricing: 'pricing',
  help: 'help',
  'help-center': 'help',
  contact: 'contact',
  terms: 'terms',
  'terms-of-service': 'terms',
  privacy: 'privacy',
  'privacy-policy': 'privacy',
  register: 'register',
  signup: 'register',
  join: 'register',
  login: 'login',
  signin: 'login',
  'sign-in': 'login',
  'verify-email': 'verify_email',
  'email/verified': 'email_verified',
  'email/verification-expired': 'email_verification_expired',
  'forgot-password': 'forgot_password',
  'reset-password': 'reset_password',
  'two-factor': 'two_factor',
  'two-factor-challenge': 'two_factor',
  onboarding: 'onboarding',
  account: 'account',
  settings: 'account',
};

const ROUTE_TO_PATH: Record<Exclude<PublicRouteKey, 'profile' | 'not_found'>, string> = {
  home: '/',
  explore: '/explore',
  about: '/about',
  how_it_works: '/how-it-works',
  features: '/features',
  for_creatives: '/for-creatives',
  for_businesses: '/for-businesses',
  pricing: '/pricing',
  help: '/help',
  contact: '/contact',
  terms: '/terms',
  privacy: '/privacy',
  register: '/register',
  login: '/login',
  verify_email: '/verify-email',
  email_verified: '/email/verified',
  email_verification_expired: '/email/verification-expired',
  forgot_password: '/forgot-password',
  reset_password: '/reset-password',
  two_factor: '/two-factor-challenge',
  onboarding: '/onboarding',
  account: '/account',
};

export function parseLocationPath(raw: string): ParsedRoute {
  const withoutHash = raw.replace(/^#/, '').split('?')[0] ?? '';
  const trimmed = withoutHash.replace(/^\/+|\/+$/g, '');

  if (!trimmed) {
    return { route: 'home' };
  }

  // Shareable /@username route
  if (trimmed.startsWith('@')) {
    const rawUser = decodeURIComponent(trimmed.slice(1).split('/')[0] ?? '').toLowerCase();
    if (!rawUser || !/^[a-z0-9._-]+$/i.test(rawUser)) {
      return { route: 'not_found' };
    }
    return { route: 'profile', username: rawUser };
  }

  const lower = trimmed.toLowerCase();
  const matched = PATH_TO_ROUTE[lower];
  if (matched) {
    return { route: matched };
  }

  return { route: 'not_found' };
}

export function readCurrentRoute(): ParsedRoute {
  if (typeof window === 'undefined') return { route: 'home' };
  // Prefer pathname (supports real shareable /@username URLs and Laravel Inertia migration)
  if (window.location.pathname && window.location.pathname !== '/') {
    return parseLocationPath(window.location.pathname);
  }
  if (window.location.hash && window.location.hash !== '#') {
    return parseLocationPath(window.location.hash);
  }
  return { route: 'home' };
}

export function buildRoutePath(route: PublicRouteKey, username?: string): string {
  if (route === 'profile' && username) {
    return `/@${encodeURIComponent(username.replace(/^@/, '').toLowerCase())}`;
  }
  if (route === 'not_found') return '/404';
  return ROUTE_TO_PATH[route === 'profile' ? 'home' : route];
}

export function navigateToRoute(
  route: PublicRouteKey,
  username?: string,
  replace = false,
  search = '',
): string {
  const path = `${buildRoutePath(route, username)}${search}`;
  if (typeof window !== 'undefined') {
    if (replace) {
      window.history.replaceState({ route, username }, '', path);
    } else {
      window.history.pushState({ route, username }, '', path);
    }
  }
  return path;
}
