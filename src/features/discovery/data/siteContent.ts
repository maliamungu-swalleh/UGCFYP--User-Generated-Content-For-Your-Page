import type { FaqEntry, HelpArticle, ProfileSubtype } from '@/src/types/discovery';

export interface PricingTier {
  id: 'free' | 'monthly' | 'annual';
  name: string;
  price: string;
  cadence: string;
  summary: string;
  features: string[];
  highlighted?: boolean;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    cadence: 'forever',
    summary:
      'Start with a public professional profile and keep access to core earning opportunities with zero subscription fee.',
    features: [
      'Public professional profile under one handle',
      'Appear in public Creative or Business discovery',
      'Access to earning opportunities without a paywall',
      'Showcase specialties, music, or public brand information',
      'Shareable /@username profile link and metadata',
    ],
  },
  {
    id: 'monthly',
    name: 'Membership',
    price: '$15',
    cadence: 'monthly',
    summary:
      'Flexible monthly membership for professionals who want expanded presentation tools and productivity enhancements as the platform grows.',
    features: [
      'Everything included in the Free tier',
      'Expanded portfolio and public showcase capacity',
      'Enhanced discovery presentation preferences',
      'Priority support response options',
      'Cancel or switch billing cadence anytime',
    ],
    highlighted: true,
  },
  {
    id: 'annual',
    name: 'Membership',
    price: '$150',
    cadence: 'annually',
    summary:
      'Annual billing for the Membership tier — save $30 compared with twelve monthly payments.',
    features: [
      'Everything included in monthly Membership',
      'Single predictable annual billing cycle',
      'Equivalent to $12.50 per month ($30 annual savings)',
      'Uninterrupted expanded showcase capacity',
      'Earning opportunities remain open on Free as well',
    ],
  },
];

export interface RoleGuide {
  subtype: ProfileSubtype;
  family: 'Creative' | 'Business';
  title: string;
  summary: string;
  steps: { title: string; detail: string }[];
}

export const HOW_IT_WORKS_GUIDES: RoleGuide[] = [
  {
    subtype: 'creator',
    family: 'Creative',
    title: 'Creators',
    summary:
      'Present your visual craft, content niches, and completed work clearly so businesses can evaluate fit before reaching out.',
    steps: [
      {
        title: 'Choose one canonical handle',
        detail: 'Establish a memorable /@username URL that serves as your public reference across the platform.',
      },
      {
        title: 'Structure specialties and niches',
        detail: 'Organize categories, niches, languages, and public location visibility instead of relying on noisy social algorithms.',
      },
      {
        title: 'Publish your portfolio showcase',
        detail: 'Highlight video, photography, or storytelling pieces alongside clear format context and public links.',
      },
      {
        title: 'Get discovered publicly',
        detail: 'Brands and agencies can browse and filter your public profile without creating an account or messaging blind.',
      },
    ],
  },
  {
    subtype: 'musician',
    family: 'Creative',
    title: 'Musicians',
    summary:
      'Share genres, artist identity, release context, and audio showcases built for creative teams and labels.',
    steps: [
      {
        title: 'Build your artist projection',
        detail: 'Set your display name, biography, primary role, and languages under the Creative profile family.',
      },
      {
        title: 'Document genres and releases',
        detail: 'Tag your work by genre and summarize featured singles, EPs, and instrumentation context.',
      },
      {
        title: 'Link streaming and label references',
        detail: 'Add public links to streaming profiles or affiliated record labels for straightforward verification.',
      },
      {
        title: 'Share directly with collaborators',
        detail: 'Send your clean /@username link with built-in preview metadata whenever sharing your sound.',
      },
    ],
  },
  {
    subtype: 'brand',
    family: 'Business',
    title: 'Brands',
    summary:
      'Publish a credible company profile and find Creative professionals aligned with your industry, aesthetic, and regions.',
    steps: [
      {
        title: 'Establish your public brand profile',
        detail: 'Outline your industry, founding background, regions served, and public creative direction.',
      },
      {
        title: 'Search public Creative talent',
        detail: 'Filter by Creative subtype (Creator or Musician), category, niche, genre, location, and language.',
      },
      {
        title: 'Review completed showcases',
        detail: 'Inspect authentic work summaries and public links directly on each profile detail page.',
      },
      {
        title: 'Collaborate through escrowed workflows',
        detail: 'Move from public discovery into structured campaigns, licensing, and unified wallet payouts under one account.',
      },
    ],
  },
  {
    subtype: 'agency',
    family: 'Business',
    title: 'Agencies',
    summary:
      'Represent your creative services, specialization areas, and production capabilities clearly in one directory.',
    steps: [
      {
        title: 'Clarify agency services',
        detail: 'List disciplines such as direction, casting research, multilingual adaptation, or talent advisory.',
      },
      {
        title: 'Highlight cross-market reach',
        detail: 'Specify languages, locations, and service regions to signal international capability.',
      },
      {
        title: 'Discover diverse talent faster',
        detail: 'Browse completed Creator and Musician profiles sorted alphabetically or by recent updates.',
      },
      {
        title: 'Share curated profile references',
        detail: 'Copy shareable /@username links cleanly when circulating talent references internally.',
      },
    ],
  },
  {
    subtype: 'record_label',
    family: 'Business',
    title: 'Record Labels',
    summary:
      'Present your label identity, musical focus, and public catalog highlights in a structured commercial setting.',
    steps: [
      {
        title: 'Introduce your label identity',
        detail: 'Share your founding story, regions, musical genres, and editorial curation philosophy.',
      },
      {
        title: 'Feature public catalog highlights',
        detail: 'Document key releases, compilations, and catalog focus areas cleanly without clutter.',
      },
      {
        title: 'Connect with visual creators and musicians',
        detail: 'Explore Creative profiles that complement your artists’ visual and audio direction.',
      },
      {
        title: 'Maintain strict public privacy boundaries',
        detail: 'Keep internal business documents and private details separate from your public showcase.',
      },
    ],
  },
];

export const FEATURE_CATEGORIES = [
  {
    id: 'discovery',
    index: '01',
    title: 'Structured Public Discovery',
    summary:
      'Search and filter completed profiles by handle, name, category, niche, genre, subtype, location, and language — without social-feed clutter.',
    availability: 'Available in Explore',
  },
  {
    id: 'yellow-pages',
    index: '02',
    title: 'Yellow Pages Directory',
    summary:
      'Browse a categorized, A–Z indexed directory of Creatives and Businesses with scannable listing rows, grid switching, and local bookmark saving.',
    availability: 'Available at /yellow-pages',
  },
  {
    id: 'families',
    index: '03',
    title: 'Unified Profile Families',
    summary:
      'Two clear top-level families: Creative (Creator, Musician) and Business (Brand, Agency, Record Label), keeping architecture simple and scalable.',
    availability: 'Core Architecture',
  },
  {
    id: 'shareable',
    index: '04',
    title: 'Shareable Profile URLs & SEO',
    summary:
      'Every public profile resolves to a clean /@username link with page-specific metadata, canonical URLs, and social sharing previews.',
    availability: 'Active across all profiles',
  },
  {
    id: 'media',
    index: '05',
    title: 'Avatar & 3:1 Banner Studio',
    summary:
      'Interactive circular avatar crop, drag-and-zoom framing, rotation, 3:1 banner preview, validation checks, and synchronized projection everywhere.',
    availability: 'Available in Onboarding & UCP',
  },
  {
    id: 'privacy',
    index: '06',
    title: 'Privacy-First Public Projections',
    summary:
      'Only public, completed profile fields appear to guests. Private emails, credentials, wallets, and internal settings are never exposed.',
    availability: 'Architecture Enforced',
  },
  {
    id: 'showcase',
    index: '07',
    title: 'Subtype-Specific Showcases',
    summary:
      'Dedicated detail layouts highlight creator portfolios, musician releases, brand identity, agency services, and record label catalogs.',
    availability: 'Active on /@username',
  },
  {
    id: 'ucp',
    index: '08',
    title: 'User Control Panel & Security',
    summary:
      'Private dashboard covering public identity, account settings, email verification, 2FA, passkeys, notifications, privacy toggles, and preferences.',
    availability: 'Available at /account',
  },
  {
    id: 'modes',
    index: '09',
    title: 'Account Modes & Upgrades',
    summary:
      'Single canonical identity with Personal baseline plus optional applications for one active professional capability and full seven-status tracking.',
    availability: 'Available at /account/modes',
  },
  {
    id: 'wallet',
    index: '10',
    title: 'Wallet & Double-Entry Ledger',
    summary:
      'One unified multi-currency wallet with immutable ledger entries, compensating reversals, fee legs, CSV export, and transaction minimums.',
    availability: 'Available at /account/wallet',
  },
  {
    id: 'campaigns',
    index: '11',
    title: 'Campaigns & Escrow',
    summary:
      'Eight consolidated campaign formats with creator tier pricing, escrow funding, deliverable review, applicant approval, and locked commissions.',
    availability: 'Available at /account/campaigns',
  },
  {
    id: 'marketplace',
    index: '12',
    title: 'Marketplace, Trust & Membership',
    summary:
      'Licensing, digital commerce, ticketed events, ad space, bookings, direct tips, partnerships, KYC/KYB verification checklists, academy lessons, and plan usage limits.',
    availability: 'Available across /account/*',
  },
];

export const HOME_FAQS: FaqEntry[] = [
  {
    id: 'faq1',
    category: 'Platform Overview',
    question: 'What is UGCFYP?',
    answer:
      'UGCFYP (User Generated Content For You Platform) is a professional creator economy and influencer marketing platform designed to connect Creative professionals (Creators and Musicians) with Businesses (Brands, Agencies, and Record Labels).',
  },
  {
    id: 'faq2',
    category: 'Platform Overview',
    question: 'Do I need an account to browse public profiles?',
    answer:
      'No. Guest Discovery is fully public. Visitors can read about the platform, search and filter demonstration profiles, and inspect /@username profile pages without signing in.',
  },
  {
    id: 'faq3',
    category: 'Plans & Pricing',
    question: 'Are earning opportunities restricted to paid Membership?',
    answer:
      'No. UGCFYP keeps core earning opportunities accessible on the Free ($0) tier. Membership ($15/month or $150/year) is optional and adds expanded presentation and workflow conveniences rather than paywalling access to earnings.',
  },
  {
    id: 'faq4',
    category: 'Public Profiles',
    question: 'How are profile types organized?',
    answer:
      'Profiles fall under two top-level families: Creative (with Creator and Musician subtypes) and Business (with Brand, Agency, and Record Label subtypes).',
  },
  {
    id: 'faq5',
    category: 'Trust & Privacy',
    question: 'Are the profiles shown in Explore real users?',
    answer:
      'No. Public discovery displays clearly labeled demonstration profiles created to illustrate search, filtering, sorting, pagination, and profile detail layouts prior to backend integration.',
  },
  {
    id: 'faq6',
    category: 'Trust & Privacy',
    question: 'What information is hidden from public visitors?',
    answer:
      'Private email addresses, passwords, authentication credentials, private contact details, wallet details, transaction histories, private documents, and unpublished profiles are strictly excluded from public discovery.',
  },
];

export const HELP_ARTICLES: HelpArticle[] = [
  {
    id: 'ha1',
    category: 'Getting Started',
    title: 'Understanding UGCFYP Guest Discovery',
    summary: 'Overview of what visitors can explore right now and how demonstration data is labeled.',
    body: [
      'UGCFYP delivers a complete public-facing experience including informational pages, transparent pricing, Help Center resources, Yellow Pages directory, and searchable public profile discovery.',
      'All profiles visible in the Explore directory are sample demonstration records representing Creators, Musicians, Brands, Agencies, and Record Labels. Live server-side persistence and external payment rails are connected when deployed to production services.',
    ],
    updatedLabel: 'Demonstration guide · December 2026',
    isDemonstration: true,
  },
  {
    id: 'ha2',
    category: 'Public Profiles',
    title: 'How Creative and Business Profile Families Work',
    summary: 'Why Creators and Musicians share the Creative family and how Business subtypes fit together.',
    body: [
      'UGCFYP groups profiles into two top-level families: Creative and Business.',
      'Within Creative, profiles identify as Creator or Musician. Within Business, profiles identify as Brand, Agency, or Record Label. This keeps search, filtering, and future capability extensions consistent and easy to understand.',
    ],
    updatedLabel: 'Demonstration guide · December 2026',
    isDemonstration: true,
  },
  {
    id: 'ha3',
    category: 'Public Profiles',
    title: 'Sharing a Public /@username Profile Link',
    summary: 'Using Copy Link, native sharing, and social preview metadata on any profile detail page.',
    body: [
      'Every public profile uses a clean, shareable URL structure formatted as /@username.',
      'Select Share Profile on any profile page to copy the canonical link to your clipboard or trigger your device’s native share sheet when supported. Each page also updates its title, description, and Open Graph metadata dynamically.',
    ],
    updatedLabel: 'Demonstration guide · December 2026',
    isDemonstration: true,
  },
  {
    id: 'ha4',
    category: 'Plans & Pricing',
    title: 'Free ($0) vs Membership ($15/month or $150/year)',
    summary: 'Clear explanation of our two-tier model and commitment to open earning opportunities.',
    body: [
      'UGCFYP maintains two straightforward plan tiers: Free at $0 and Membership at either $15 monthly or $150 annually.',
      'Earning opportunities are never restricted to paid subscribers. Choosing annual billing saves $30 per year compared with paying month to month.',
    ],
    updatedLabel: 'Demonstration guide · December 2026',
    isDemonstration: true,
  },
  {
    id: 'ha5',
    category: 'Trust & Privacy',
    title: 'What Information Is Never Shown on Public Profiles',
    summary: 'Our public-versus-private boundary and future server-side enforcement model.',
    body: [
      'Public visitors only see intentionally public fields such as display name, handle, biography, categories, niches, genres, optional location, website, external links, and public showcase items.',
      'Private emails, passwords, credentials, wallets, transactions, documents, workspace details, and unpublished profiles are excluded. In production, this privacy boundary is strictly enforced server-side via explicit allowlist serialization.',
    ],
    updatedLabel: 'Demonstration guide · December 2026',
    isDemonstration: true,
  },
  {
    id: 'ha6',
    category: 'Platform Overview',
    title: 'Searching and Filtering Profiles Effectively',
    summary: 'Combine keywords with family, subtype, location, language, and sort controls in Explore.',
    body: [
      'Use the search bar on Explore to match display names, handles, usernames, categories, niches, or music genres.',
      'Combine search with Creative or Business family tabs, subtype filters, location, and language dropdowns. Sort results by most recently updated or alphabetically, and reset all active criteria in one click with Clear Filters.',
    ],
    updatedLabel: 'Demonstration guide · December 2026',
    isDemonstration: true,
  },
];

export const HELP_CATEGORIES: Array<'All' | HelpArticle['category']> = [
  'All',
  'Getting Started',
  'Public Profiles',
  'Plans & Pricing',
  'Trust & Privacy',
  'Platform Overview',
];
