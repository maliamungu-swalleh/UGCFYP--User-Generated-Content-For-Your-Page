import type { PublicProfile, PublicRouteKey } from '@/src/types/discovery';

export interface PageMeta {
  title: string;
  description: string;
  path: string;
  ogType?: 'website' | 'profile';
  ogImage?: string;
  jsonLd?: Record<string, unknown>;
}

const DEFAULT_DESCRIPTION =
  'Discover public profiles for Creators, Musicians, Brands, Agencies, and Record Labels on UGCFYP — the professional creator economy platform.';

const ROUTE_META: Record<Exclude<PublicRouteKey, 'profile'>, PageMeta> = {
  home: {
    title: 'UGCFYP — User Generated Content For You Platform',
    description: DEFAULT_DESCRIPTION,
    path: '/',
  },
  explore: {
    title: 'Explore Public Profiles — UGCFYP',
    description:
      'Search and filter public Creative and Business profiles across Creators, Musicians, Brands, Agencies, and Record Labels on UGCFYP.',
    path: '/explore',
  },
  yellow_pages: {
    title: 'Yellow Pages Directory — Creators & Businesses | UGCFYP',
    description:
      'Browse the categorized UGCFYP Yellow Pages directory by industry, A–Z index, location, and language across Creators, Musicians, Brands, Agencies, and Record Labels.',
    path: '/yellow-pages',
  },
  about: {
    title: 'About UGCFYP — Mission, Vision & Values',
    description:
      'Learn about UGCFYP, our mission to structure the global creator economy, and how we serve Creative and Business professionals.',
    path: '/about',
  },
  how_it_works: {
    title: 'How UGCFYP Works — Creators, Musicians & Businesses',
    description:
      'See how UGCFYP connects Creators, Musicians, Brands, Agencies, and Record Labels through transparent public profiles and clear collaboration structures.',
    path: '/how-it-works',
  },
  features: {
    title: 'Platform Features — UGCFYP',
    description:
      'Explore the core capabilities planned across UGCFYP for public discovery, creative showcases, music rights, business collaboration, and transparency.',
    path: '/features',
  },
  for_creatives: {
    title: 'For Creatives — Creators & Musicians | UGCFYP',
    description:
      'Discover how Creators and Musicians showcase work, specialties, and catalogs publicly on UGCFYP without paywalled earning access.',
    path: '/for-creatives',
  },
  for_businesses: {
    title: 'For Businesses — Brands, Agencies & Record Labels | UGCFYP',
    description:
      'Find out how Brands, Agencies, and Record Labels discover creative talent and establish clear public business identities on UGCFYP.',
    path: '/for-businesses',
  },
  pricing: {
    title: 'Pricing — Free & Membership Plans | UGCFYP',
    description:
      'Simple transparent pricing: Free ($0), Membership ($15/month), or Membership ($150/year). Earning opportunities are never gated behind paid membership.',
    path: '/pricing',
  },
  help: {
    title: 'Help Center — Guides & FAQs | UGCFYP',
    description:
      'Browse searchable demonstration guides, frequently asked questions, getting started resources, and public support details for UGCFYP.',
    path: '/help',
  },
  contact: {
    title: 'Contact Us — UGCFYP',
    description:
      'Send a public inquiry, partnership question, or general feedback to the UGCFYP team using our frontend contact form preview.',
    path: '/contact',
  },
  terms: {
    title: 'Terms of Service — UGCFYP',
    description:
      'Review the sample UGCFYP Terms of Service covering acceptable public profile use, intellectual property respect, and platform transparency.',
    path: '/terms',
  },
  privacy: {
    title: 'Privacy Policy — UGCFYP',
    description:
      'Learn how UGCFYP separates public profile information from private account data and protects visitor and member privacy.',
    path: '/privacy',
  },
  register: {
    title: 'Create Account — UGCFYP',
    description:
      'Register for UGCFYP with email/password or Google sign-up to preview canonical account provisioning.',
    path: '/register',
  },
  login: {
    title: 'Sign In — UGCFYP',
    description:
      'Sign in to UGCFYP using email and password, Google login, or a passkey preview.',
    path: '/login',
  },
  verify_email: {
    title: 'Verify Email — UGCFYP',
    description: 'Confirm your email address before signing in to your UGCFYP account.',
    path: '/verify-email',
  },
  email_verified: {
    title: 'Email Verified — UGCFYP',
    description: 'Your email verification result on UGCFYP.',
    path: '/email/verified',
  },
  email_verification_expired: {
    title: 'Verification Link Expired — UGCFYP',
    description: 'Your email verification link has expired. Request a new verification link.',
    path: '/email/verification-expired',
  },
  forgot_password: {
    title: 'Forgot Password — UGCFYP',
    description: 'Request a Laravel Fortify-compatible password recovery link preview.',
    path: '/forgot-password',
  },
  reset_password: {
    title: 'Reset Password — UGCFYP',
    description: 'Set a new password for your UGCFYP account preview.',
    path: '/reset-password',
  },
  two_factor: {
    title: 'Two-Factor Challenge — UGCFYP',
    description: 'Confirm your 6-digit authenticator or emergency recovery code.',
    path: '/two-factor-challenge',
  },
  onboarding: {
    title: 'Profile Onboarding — UGCFYP',
    description: 'Set up your public handle, display name, bio, and discovery categories.',
    path: '/onboarding',
  },
  account: {
    title: 'User Control Panel — UGCFYP',
    description: 'Private control panel for managing your public profile, account settings, security, notifications, privacy, and preferences.',
    path: '/account',
  },
  not_found: {
    title: 'Page Not Found — UGCFYP',
    description: 'The page or public profile you requested could not be found on UGCFYP.',
    path: '/404',
  },
};

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLd(data: Record<string, unknown>): void {
  if (typeof document === 'undefined') return;
  let script = document.getElementById('ugcfyp-jsonld') as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'ugcfyp-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function getOrigin(): string {
  if (typeof window === 'undefined') return '';
  return window.location.origin;
}

export function getShareableProfileUrl(username: string): string {
  const clean = username.replace(/^@/, '');
  return `${getOrigin()}/@${encodeURIComponent(clean)}`;
}

export function applyRouteSeo(route: PublicRouteKey, profile?: PublicProfile): void {
  if (typeof document === 'undefined') return;

  if (route === 'profile' && profile) {
    const title = `${profile.displayName} (${profile.handle}) — UGCFYP`;
    const description = profile.shortBio.slice(0, 158);
    const canonical = getShareableProfileUrl(profile.username);
    const imageUrl = profile.avatarUrl.startsWith('http')
      ? profile.avatarUrl
      : `${getOrigin()}${profile.avatarUrl}`;

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:type', 'profile');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonical);
    upsertMeta('property', 'og:image', imageUrl);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', imageUrl);
    upsertCanonical(canonical);
    upsertJsonLd({
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      mainEntity: {
        '@type': profile.family === 'business' ? 'Organization' : 'Person',
        name: profile.displayName,
        alternateName: profile.handle,
        description: profile.shortBio,
        image: imageUrl,
        url: canonical,
      },
    });
    return;
  }

  const meta = ROUTE_META[route === 'profile' ? 'not_found' : route];
  const canonical = `${getOrigin()}${meta.path}`;
  document.title = meta.title;
  upsertMeta('name', 'description', meta.description);
  upsertMeta('property', 'og:type', meta.ogType ?? 'website');
  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);
  upsertMeta('property', 'og:url', canonical);
  upsertMeta('name', 'twitter:title', meta.title);
  upsertMeta('name', 'twitter:description', meta.description);
  upsertCanonical(canonical);
  upsertJsonLd({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'UGCFYP',
    alternateName: 'User Generated Content For You Platform',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'All',
    url: canonical,
    description: meta.description,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  });
}
