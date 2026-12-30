import type { PublicRouteKey, UcpSection } from '@/src/types/discovery';

export interface ParsedRoute {
  route: PublicRouteKey;
  username?: string;
  ucpSection?: UcpSection;
}

export const UCP_SECTION_PATHS: Record<UcpSection, string> = {
  overview: '/account',
  profile: '/account/profile',
  settings: '/account/settings',
  modes: '/account/modes',
  wallet: '/account/wallet',
  monetization: '/account/monetization',
  affiliates: '/account/affiliates',
  matching: '/account/matching',
  partnerships: '/account/partnerships',
  contracts: '/account/contracts',
  workspaces: '/account/workspaces',
  innovation: '/account/innovation',
  global_talent: '/account/global-talent',
  ai_tools: '/account/ai-tools',
  skills: '/account/skills',
  opportunities: '/account/opportunities',
  campaigns: '/account/campaigns',
  studio: '/account/studio',
  bookings: '/account/bookings',
  marketplace: '/account/marketplace',
  membership: '/account/membership',
  trust: '/account/trust',
  academy: '/account/academy',
  security: '/account/security',
  notifications: '/account/notifications',
  privacy: '/account/privacy',
  preferences: '/account/preferences',
  help: '/account/help',
};

const UCP_SLUG_TO_SECTION: Record<string, UcpSection> = {
  overview: 'overview',
  profile: 'profile',
  'public-profile': 'profile',
  settings: 'settings',
  'account-settings': 'settings',
  modes: 'modes',
  'account-modes': 'modes',
  capabilities: 'modes',
  wallet: 'wallet',
  finance: 'wallet',
  ledger: 'wallet',
  monetization: 'monetization',
  earnings: 'monetization',
  tips: 'monetization',
  crowdfunding: 'monetization',
  affiliates: 'affiliates',
  affiliate: 'affiliates',
  referrals: 'affiliates',
  matching: 'matching',
  matches: 'matching',
  recommendations: 'matching',
  skills: 'skills',
  talents: 'skills',
  specializations: 'skills',
  opportunities: 'opportunities',
  jobs: 'opportunities',
  gigs: 'opportunities',
  competitions: 'opportunities',
  grants: 'opportunities',
  campaigns: 'campaigns',
  studio: 'studio',
  content: 'studio',
  music: 'studio',
  bookings: 'bookings',
  booking: 'bookings',
  marketplace: 'marketplace',
  services: 'marketplace',
  quotes: 'marketplace',
  licensing: 'marketplace',
  commerce: 'marketplace',
  events: 'marketplace',
  adspace: 'marketplace',
  partnerships: 'partnerships',
  'brand-partnerships': 'partnerships',
  contracts: 'contracts',
  agreements: 'contracts',
  contract: 'contracts',
  workspaces: 'workspaces',
  workspace: 'workspaces',
  teams: 'workspaces',
  projects: 'workspaces',
  innovation: 'innovation',
  ideas: 'innovation',
  prototypes: 'innovation',
  inventions: 'innovation',
  research: 'innovation',
  'global-talent': 'global_talent',
  global: 'global_talent',
  international: 'global_talent',
  africa: 'global_talent',
  'global-opportunities': 'global_talent',
  'ai-tools': 'ai_tools',
  ai: 'ai_tools',
  assistant: 'ai_tools',
  'business-tools': 'ai_tools',
  membership: 'membership',
  plan: 'membership',
  subscription: 'membership',
  trust: 'trust',
  kyc: 'trust',
  verification: 'trust',
  academy: 'academy',
  learn: 'academy',
  security: 'security',
  'login-security': 'security',
  notifications: 'notifications',
  inbox: 'notifications',
  messages: 'notifications',
  inquiries: 'notifications',
  privacy: 'privacy',
  preferences: 'preferences',
  help: 'help',
  support: 'help',
};

const PATH_TO_ROUTE: Record<string, PublicRouteKey> = {
  '': 'home',
  home: 'home',
  explore: 'explore',
  profiles: 'explore',
  listings: 'yellow_pages',
  'ugcfyp-listings': 'yellow_pages',
  'yellow-pages': 'yellow_pages',
  yellowpages: 'yellow_pages',
  directory: 'yellow_pages',
  about: 'about',
  'how-it-works': 'how_it_works',
  features: 'features',
  'for-creatives': 'for_creatives',
  creatives: 'for_creatives',
  'for-businesses': 'for_businesses',
  businesses: 'for_businesses',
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
  yellow_pages: '/listings',
  about: '/about',
  how_it_works: '/how-it-works',
  features: '/features',
  for_creatives: '/for-creatives',
  for_businesses: '/for-businesses',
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

  // Nested /account/* and /settings/* routes for Stage 06 UCP
  if (lower === 'account' || lower === 'settings') {
    return { route: 'account', ucpSection: 'overview' };
  }
  if (lower.startsWith('account/') || lower.startsWith('settings/')) {
    const sub = lower.split('/')[1] ?? 'overview';
    const section = UCP_SLUG_TO_SECTION[sub];
    if (section) {
      return { route: 'account', ucpSection: section };
    }
    return { route: 'account', ucpSection: 'overview' };
  }

  const matched = PATH_TO_ROUTE[lower];
  if (matched) {
    return { route: matched };
  }

  return { route: 'not_found' };
}

export function readCurrentRoute(): ParsedRoute {
  if (typeof window === 'undefined') return { route: 'home' };
  if (window.location.pathname && window.location.pathname !== '/') {
    return parseLocationPath(window.location.pathname);
  }
  if (window.location.hash && window.location.hash !== '#') {
    return parseLocationPath(window.location.hash);
  }
  return { route: 'home' };
}

export function buildRoutePath(
  route: PublicRouteKey,
  username?: string,
  ucpSection?: UcpSection,
): string {
  if (route === 'profile' && username) {
    return `/@${encodeURIComponent(username.replace(/^@/, '').toLowerCase())}`;
  }
  if (route === 'account' && ucpSection) {
    return UCP_SECTION_PATHS[ucpSection];
  }
  if (route === 'not_found') return '/404';
  return ROUTE_TO_PATH[route === 'profile' ? 'home' : route];
}

export function navigateToRoute(
  route: PublicRouteKey,
  username?: string,
  replace = false,
  search = '',
  ucpSection?: UcpSection,
): string {
  const path = `${buildRoutePath(route, username, ucpSection)}${search}`;
  if (typeof window !== 'undefined') {
    if (replace) {
      window.history.replaceState({ route, username, ucpSection }, '', path);
    } else {
      window.history.pushState({ route, username, ucpSection }, '', path);
    }
  }
  return path;
}
