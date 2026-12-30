/**
 * UGCFYP — Global Talent Opportunities Store
 *
 * Dedicated pathway helping African creatives (filmmakers, UGC creators,
 * musicians, producers, photographers, composers, directors) access:
 * 1. International bookings
 * 2. Cross-border licensing
 * 3. Global collaborations
 * 4. International clients
 * 5. Global campaigns
 *
 * Includes multi-currency payout estimation (USD, EUR, GBP, UGX, KES, NGN, ZAR)
 * and a cross-border readiness checklist persisted locally.
 */

export type GlobalOpportunityKind =
  | 'booking'
  | 'licensing'
  | 'collaboration'
  | 'client'
  | 'campaign';

export type PayoutCurrency = 'USD' | 'EUR' | 'GBP' | 'UGX' | 'KES' | 'NGN' | 'ZAR';

export interface GlobalOpportunity {
  id: string;
  reference: string;
  kind: GlobalOpportunityKind;
  title: string;
  organization: string;
  originRegion: string; // e.g., "UK · London", "Germany · Berlin"
  targetAfricanRegions: string[]; // e.g., ["East Africa", "West Africa", "Pan-African"]
  mode: 'Remote' | 'Travel Sponsored' | 'Hybrid';
  compensationUsd: number;
  compensationLabel: string;
  commissionRate: number; // UGCFYP reference schedule
  deadline: string;
  rightsSummary: string;
  languages: string[];
  disciplines: string[];
  summary: string;
  deliverables: string[];
  verifiedBuyer: boolean;
}

export interface GlobalApplication {
  id: string;
  opportunityId: string;
  submittedAt: string;
  baseCity: string;
  payoutCurrency: PayoutCurrency;
  pitchNote: string;
  portfolioUrl?: string;
  status: 'submitted' | 'shortlisted' | 'booked';
}

export interface ReadinessItem {
  id: string;
  title: string;
  detail: string;
  completed: boolean;
}

export interface GlobalTalentState {
  opportunities: GlobalOpportunity[];
  savedIds: string[];
  applications: GlobalApplication[];
  readinessChecklist: ReadinessItem[];
}

export const GLOBAL_TALENT_STORAGE_KEY = 'ugcfyp_global_talent_v1';

export const GLOBAL_KIND_META: Record<
  GlobalOpportunityKind,
  { label: string; pluralLabel: string; commissionRate: number; description: string }
> = {
  booking: {
    label: 'Booking',
    pluralLabel: 'International Bookings',
    commissionRate: 15,
    description: 'Remote sessions, live appearances, directing, and global consultations.',
  },
  licensing: {
    label: 'Licensing',
    pluralLabel: 'Licensing',
    commissionRate: 20,
    description: 'Commercial sync, master usage, editorial stock, and soundtrack rights.',
  },
  collaboration: {
    label: 'Collaboration',
    pluralLabel: 'Collaborations',
    commissionRate: 15,
    description: 'Cross-border co-productions, lookbooks, artist features, and studio swaps.',
  },
  client: {
    label: 'Client',
    pluralLabel: 'International Clients',
    commissionRate: 15,
    description: 'Ongoing direct retainers and verified global buyer briefs.',
  },
  campaign: {
    label: 'Campaign',
    pluralLabel: 'Global Campaigns',
    commissionRate: 15,
    description: 'Paid brand UGC, launch films, and music-led campaigns open to African talent.',
  },
};

export const AFRICAN_REGION_FILTERS = [
  'Pan-African',
  'East Africa',
  'West Africa',
  'Southern Africa',
  'North Africa',
] as const;

export const CURRENCY_RATES_FROM_USD: Record<PayoutCurrency, { rate: number; symbol: string; label: string }> = {
  USD: { rate: 1, symbol: '$', label: 'US Dollar (USD)' },
  EUR: { rate: 0.92, symbol: '€', label: 'Euro (EUR)' },
  GBP: { rate: 0.79, symbol: '£', label: 'British Pound (GBP)' },
  UGX: { rate: 3700, symbol: 'UGX ', label: 'Ugandan Shilling (UGX)' },
  KES: { rate: 129, symbol: 'KES ', label: 'Kenyan Shilling (KES)' },
  NGN: { rate: 1540, symbol: 'NGN ', label: 'Nigerian Naira (NGN)' },
  ZAR: { rate: 18.2, symbol: 'R ', label: 'South African Rand (ZAR)' },
};

export function formatConvertedCurrency(amountUsd: number, currency: PayoutCurrency): string {
  const meta = CURRENCY_RATES_FROM_USD[currency];
  const converted = amountUsd * meta.rate;
  const isWhole = currency === 'UGX' || currency === 'KES' || currency === 'NGN';
  return `${meta.symbol}${converted.toLocaleString('en-US', {
    maximumFractionDigits: isWhole ? 0 : 2,
    minimumFractionDigits: isWhole ? 0 : 0,
  })}`;
}

export function createDefaultGlobalTalentState(): GlobalTalentState {
  return {
    opportunities: [
      {
        id: 'gt_1',
        reference: 'GLB-4012',
        kind: 'campaign',
        title: 'Diaspora Design & Everyday Carry Launch Film',
        organization: 'Northline Goods',
        originRegion: 'USA · Seattle',
        targetAfricanRegions: ['Pan-African', 'West Africa', 'East Africa'],
        mode: 'Remote',
        compensationUsd: 2400,
        compensationLabel: '$2,400 USD flat + product shipping',
        commissionRate: 15,
        deadline: '2027-02-18',
        rightsSummary: '12-month digital & paid social usage (US/EU/Global)',
        languages: ['English', 'French'],
        disciplines: ['Video Production', 'UGC Storytelling', 'Product Photography'],
        summary:
          'Seeking African filmmakers and visual storytellers in Lagos, Nairobi, Kampala, or Accra to film weatherproof travel packs in authentic city commute light.',
        deliverables: ['2× 9:16 Launch Cuts (30s)', '15× Daylight Product Stills', 'Clean Raw Selects'],
        verifiedBuyer: true,
      },
      {
        id: 'gt_2',
        reference: 'GLB-4048',
        kind: 'licensing',
        title: 'Contemporary Afro-Ambient & Percussion Sync Brief',
        organization: 'Blue Harbor Records',
        originRegion: 'Netherlands · Amsterdam',
        targetAfricanRegions: ['Pan-African', 'East Africa', 'West Africa', 'Southern Africa'],
        mode: 'Remote',
        compensationUsd: 1800,
        compensationLabel: '$1,800 USD license fee per track',
        commissionRate: 20,
        deadline: '2027-02-10',
        rightsSummary: 'Non-exclusive 24-month worldwide sync & editorial license',
        languages: ['English'],
        disciplines: ['Music Production', 'Original Composition', 'Sound Design'],
        summary:
          'Licensing 4 original instrumental tracks with warm organic percussion and analog textures for European architecture documentaries and exhibition films.',
        deliverables: ['24-bit Master WAV', 'Instrumental & Percussion Stems', 'Cue Sheet Metadata'],
        verifiedBuyer: true,
      },
      {
        id: 'gt_3',
        reference: 'GLB-4075',
        kind: 'booking',
        title: 'Live Acoustic Session & Vocal Recording Residency',
        organization: 'Meridian Sound Group',
        originRegion: 'UK · London',
        targetAfricanRegions: ['West Africa', 'East Africa', 'Southern Africa'],
        mode: 'Travel Sponsored',
        compensationUsd: 3500,
        compensationLabel: '$3,500 USD + flights & accommodation',
        commissionRate: 15,
        deadline: '2027-03-04',
        rightsSummary: 'Master & filmed live room performance rights (revenue share)',
        languages: ['English'],
        disciplines: ['Vocal Performance', 'Songwriting', 'Live Sessions'],
        summary:
          'Four-day London studio residency recording an intimate neo-soul and acoustic session series for international streaming and editorial press.',
        deliverables: ['3× Live One-Take Performances', 'Studio Stems', 'Short Press Interview'],
        verifiedBuyer: true,
      },
      {
        id: 'gt_4',
        reference: 'GLB-4103',
        kind: 'client',
        title: 'Quarterly Brand Art Direction & Stills Retainer',
        organization: 'Solace Botanicals',
        originRegion: 'Denmark · Copenhagen',
        targetAfricanRegions: ['Pan-African', 'Southern Africa', 'North Africa'],
        mode: 'Remote',
        compensationUsd: 2900,
        compensationLabel: '$2,900 USD / quarter retainer',
        commissionRate: 15,
        deadline: '2027-02-26',
        rightsSummary: 'Organic web, newsletter & retail print rights (18 months)',
        languages: ['English', 'French'],
        disciplines: ['Art Direction', 'Editorial Photography', 'Skincare & Wellness'],
        summary:
          'Ongoing direct client retainer for a photographer or creative director to produce sunlit botanical lifestyle imagery and ingredient education sequences.',
        deliverables: ['24× High-Res Editorial Stills / quarter', '2× Behind-the-Scenes Reels'],
        verifiedBuyer: true,
      },
      {
        id: 'gt_5',
        reference: 'GLB-4129',
        kind: 'collaboration',
        title: 'Cross-Border Urban Mobility Lookbook Co-Production',
        organization: 'Vélo Atelier × Meridian Collective',
        originRegion: 'UK · Europe',
        targetAfricanRegions: ['East Africa', 'West Africa', 'Southern Africa'],
        mode: 'Hybrid',
        compensationUsd: 2100,
        compensationLabel: '$2,100 USD co-production grant + full credit',
        commissionRate: 15,
        deadline: '2027-03-12',
        rightsSummary: 'Shared portfolio rights + brand digital showcase license',
        languages: ['English', 'Swahili', 'French'],
        disciplines: ['Cinematography', 'Creative Direction', 'Fashion & Apparel'],
        summary:
          'Collaborative city-to-city lookbook pairing African street photographers and composers with European outerwear designers for a joint international release.',
        deliverables: ['90s Co-Directed Film', '20× Street Portrait Stills', 'Original Soundtrack Cue'],
        verifiedBuyer: true,
      },
      {
        id: 'gt_6',
        reference: 'GLB-4156',
        kind: 'booking',
        title: 'Remote Sonic Branding & Podcast Theme Sprint',
        organization: 'Kinetik Talent House',
        originRegion: 'USA · New York',
        targetAfricanRegions: ['Pan-African', 'East Africa', 'West Africa'],
        mode: 'Remote',
        compensationUsd: 1350,
        compensationLabel: '$1,350 USD fixed sprint',
        commissionRate: 15,
        deadline: '2027-02-14',
        rightsSummary: 'Worldwide digital broadcast & podcast buyout',
        languages: ['English'],
        disciplines: ['Sonic Branding', 'Audio Engineering', 'Podcast Production'],
        summary:
          'International technology podcast network booking African audio designers to craft a signature intro motif, transitions, and outro suite.',
        deliverables: ['Main Theme (45s & 15s)', '6× Transition Stingers', 'Broadcast-Mastered WAVs'],
        verifiedBuyer: true,
      },
    ],
    savedIds: ['gt_1', 'gt_2'],
    applications: [],
    readinessChecklist: [
      {
        id: 'rd_1',
        title: 'Unified multi-currency wallet configured',
        detail: 'Confirm payout eligibility in USD, UGX, KES, NGN, EUR, or GBP before accepting international escrow.',
        completed: true,
      },
      {
        id: 'rd_2',
        title: 'Public portfolio & showreel URL live',
        detail: 'Keep 3–6 strongest works visible on your /@handle PublicProfile with clear usage credits.',
        completed: true,
      },
      {
        id: 'rd_3',
        title: 'Licensing & stem ownership metadata ready',
        detail: 'Document master holders, split sheets, and territory availability for fast sync clearance.',
        completed: false,
      },
      {
        id: 'rd_4',
        title: 'International rate card & deliverables pack',
        detail: 'List USD/EUR/GBP rate ranges, turnaround time, and usage-window add-ons.',
        completed: false,
      },
      {
        id: 'rd_5',
        title: 'Cross-border tax & identity verification (KYC)',
        detail: 'Complete Trust & KYC verification to unlock high-value international client payouts.',
        completed: false,
      },
    ],
  };
}

export function loadGlobalTalentState(): GlobalTalentState {
  if (typeof window === 'undefined') return createDefaultGlobalTalentState();
  try {
    const raw = window.localStorage.getItem(GLOBAL_TALENT_STORAGE_KEY);
    if (!raw) return createDefaultGlobalTalentState();
    const parsed = JSON.parse(raw) as Partial<GlobalTalentState>;
    const defaults = createDefaultGlobalTalentState();
    return {
      opportunities: Array.isArray(parsed.opportunities) ? parsed.opportunities : defaults.opportunities,
      savedIds: Array.isArray(parsed.savedIds) ? parsed.savedIds : defaults.savedIds,
      applications: Array.isArray(parsed.applications) ? parsed.applications : defaults.applications,
      readinessChecklist: Array.isArray(parsed.readinessChecklist)
        ? parsed.readinessChecklist
        : defaults.readinessChecklist,
    };
  } catch {
    return createDefaultGlobalTalentState();
  }
}

export function saveGlobalTalentState(state: GlobalTalentState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GLOBAL_TALENT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
