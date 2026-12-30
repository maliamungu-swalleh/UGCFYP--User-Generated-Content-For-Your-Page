/**
 * UGCFYP — Extracted Platform Domains (Stages 08+)
 *
 * Implements confirmed rates, limits, invariants, and clearly labeled frontend-mock
 * state derived from README_bc5064ce.md:
 * - One unified wallet & double-entry ledger per canonical User.
 * - Nonzero commissions (0.01%–100%), locked at transaction start, always a ledger leg.
 * - Free ($0) vs Membership ($15/month or $150/year); earning paths never paywalled.
 * - Limit precedence: Per-user override > Plan limit > Global default > Safety rail.
 * - No social feed, follows, likes, comments, or Participant terminology.
 * - No React admin panel (Filament owns admin & security operations).
 * - Mock frontend operations NEVER claim real backend settlement or KYC approval.
 */

export type CurrencyCode = 'USD' | 'UGX' | 'KES' | 'NGN';
export type PlanKey = 'free' | 'membership';
export type BillingCycle = 'monthly' | 'annual';
export type FeatureMode = 'FREE' | 'MEMBERSHIP' | 'DISABLED';
export type CreatorTier = 'Nano' | 'Micro' | 'Mid' | 'Macro' | 'Mega';
export type TrustStatus =
  | 'not_started'
  | 'pending'
  | 'under_review'
  | 'additional_info_required'
  | 'verified'
  | 'rejected'
  | 'expired'
  | 'suspended';

export interface CommissionRule {
  key:
    | 'campaign_payout'
    | 'fan_subscription'
    | 'tip'
    | 'commerce'
    | 'event_ticket'
    | 'booking'
    | 'license'
    | 'adspace'
    | 'withdrawal'
    | 'deposit';
  label: string;
  ratePercent: number;
  note: string;
}

/** Confirmed reference commission schedule (README §17.6). Locked at transaction start. */
export const COMMISSION_SCHEDULE: CommissionRule[] = [
  { key: 'campaign_payout', label: 'Campaign payout', ratePercent: 15, note: 'Locked when escrow starts; recorded as ledger leg.' },
  { key: 'fan_subscription', label: 'Fan subscription', ratePercent: 15, note: 'User-to-creator product (separate from UGCFYP Membership).' },
  { key: 'tip', label: 'Tip', ratePercent: 10, note: 'Direct appreciation payment leg.' },
  { key: 'commerce', label: 'Commerce order', ratePercent: 10, note: 'Product or service listing settlement.' },
  { key: 'event_ticket', label: 'Event ticket', ratePercent: 10, note: 'Ticket sale settlement.' },
  { key: 'booking', label: 'Booking', ratePercent: 15, note: 'Booking workflow settlement (details to validate).' },
  { key: 'license', label: 'License', ratePercent: 20, note: 'Content or music usage license.' },
  { key: 'adspace', label: 'AdSpace', ratePercent: 20, note: 'Advertising placement inventory.' },
  { key: 'withdrawal', label: 'Withdrawal', ratePercent: 1, note: 'Capped fee (cap & rounding subject to final config).' },
  { key: 'deposit', label: 'Deposit', ratePercent: 0, note: 'No platform deposit commission reference.' },
];

export const WITHDRAWAL_FEE_CAP_USD = 25;

/** Confirmed minimum transaction references (README §17.5). */
export const MIN_TRANSACTION_AMOUNTS: Record<CurrencyCode, { amount: number; symbol: string; label: string }> = {
  USD: { amount: 5, symbol: '$', label: '$5 USD' },
  UGX: { amount: 20000, symbol: 'UGX ', label: '20,000 UGX' },
  KES: { amount: 500, symbol: 'KES ', label: '500 KES' },
  NGN: { amount: 2000, symbol: 'NGN ', label: '2,000 NGN' },
};

export interface PlanLimitRow {
  key: string;
  label: string;
  freeDisplay: string;
  membershipDisplay: string;
  freeValue: number | null;
  membershipValue: number | null;
  unit: 'count' | 'usd';
}

/** Confirmed platform plan limit matrix (README §18.2). */
export const PLAN_LIMITS: PlanLimitRow[] = [
  { key: 'campaigns_per_month', label: 'Campaigns per month', freeDisplay: '10', membershipDisplay: '100', freeValue: 10, membershipValue: 100, unit: 'count' },
  { key: 'applications_per_month', label: 'Applications per month', freeDisplay: '50', membershipDisplay: '1,000', freeValue: 50, membershipValue: 1000, unit: 'count' },
  { key: 'active_assignments', label: 'Active assignments', freeDisplay: '20', membershipDisplay: '100', freeValue: 20, membershipValue: 100, unit: 'count' },
  { key: 'commerce_orders_per_month', label: 'Commerce orders per month', freeDisplay: '500', membershipDisplay: 'Unlimited', freeValue: 500, membershipValue: null, unit: 'count' },
  { key: 'active_events', label: 'Active events', freeDisplay: '5', membershipDisplay: 'Unlimited', freeValue: 5, membershipValue: null, unit: 'count' },
  { key: 'daily_withdrawals', label: 'Daily withdrawals', freeDisplay: '$5,000', membershipDisplay: '$100,000', freeValue: 5000, membershipValue: 100000, unit: 'usd' },
  { key: 'monthly_withdrawals', label: 'Monthly withdrawals', freeDisplay: '$50,000', membershipDisplay: '$1,000,000', freeValue: 50000, membershipValue: 1000000, unit: 'usd' },
  { key: 'daily_deposits', label: 'Daily deposits', freeDisplay: '$10,000', membershipDisplay: '$100,000', freeValue: 10000, membershipValue: 100000, unit: 'usd' },
];

export const LIMIT_PRECEDENCE = [
  'Per-user override',
  'Plan limit',
  'Global default',
  'Safety rail',
] as const;

/** Proposed / validate consolidated 8 campaign types (README §11.1). */
export const CAMPAIGN_TYPES = [
  'Product Review & Demo',
  'UGC Video Production',
  'Music Sync & Sound',
  'Unboxing & First Look',
  'Tutorial & How-To',
  'Brand Storytelling',
  'Event Coverage',
  'Launch Spotlight',
] as const;

export const CREATOR_TIERS: Array<{ tier: CreatorTier; feeUsd: number; label: string }> = [
  { tier: 'Nano', feeUsd: 25, label: 'Nano tier' },
  { tier: 'Micro', feeUsd: 60, label: 'Micro tier' },
  { tier: 'Mid', feeUsd: 120, label: 'Mid tier' },
  { tier: 'Macro', feeUsd: 240, label: 'Macro tier' },
  { tier: 'Mega', feeUsd: 400, label: 'Mega tier' },
];

export function calculateCampaignPricing(params: {
  baseCost: number;
  deliverableCount: number;
  durationDays: number;
  tier: CreatorTier;
  optionalExtras: number;
}) {
  const base = Math.max(0, Number.isFinite(params.baseCost) ? params.baseCost : 0);
  const deliverables = Math.max(1, params.deliverableCount) * 40;
  const duration = Math.max(1, params.durationDays) * 8;
  const tierFee = CREATOR_TIERS.find((t) => t.tier === params.tier)?.feeUsd ?? 0;
  const optional = Math.max(0, params.optionalExtras);
  const subtotal = base + deliverables + duration + tierFee + optional;
  const platformFee = Number((subtotal * 0.15).toFixed(2)); // Locked 15% commission snapshot
  const contingency = Number((subtotal * 0.05).toFixed(2));
  const escrowTotal = Number((subtotal + platformFee + contingency).toFixed(2));
  return { base, deliverables, duration, tierFee, optional, subtotal, platformFee, contingency, escrowTotal, commissionRate: 15 };
}

export interface LedgerEntry {
  id: string;
  reference: string;
  timestamp: string;
  type: 'deposit' | 'withdrawal' | 'escrow_fund' | 'campaign_payout' | 'license' | 'commerce' | 'event_ticket' | 'adspace' | 'booking' | 'tip';
  description: string;
  currency: CurrencyCode;
  grossAmount: number;
  commissionRate: number;
  commissionAmount: number;
  netAmount: number;
  debitAccount: string;
  creditAccount: string;
  status: 'posted' | 'reserved' | 'pending' | 'reversed';
  idempotencyKey?: string;
}

export interface CampaignItem {
  id: string;
  reference: string;
  title: string;
  ownerHandle: string;
  ownerName: string;
  ownerType: 'Brand' | 'Musician';
  type: string;
  tier: CreatorTier;
  deliverables: number;
  durationDays: number;
  baseCostUsd: number;
  escrowTotalUsd: number;
  commissionRate: number;
  status: 'draft' | 'escrow_funded' | 'active' | 'paused' | 'deliverable_submitted' | 'completed' | 'cancelled';
  summary: string;
  applicants: Array<{ handle: string; note: string; status: 'pending' | 'accepted' | 'rejected' }>;
  deliverableUrl?: string;
}

export interface ContentDraftItem {
  id: string;
  title: string;
  contentType: 'video' | 'photography' | 'article' | 'design';
  status: 'draft' | 'published' | 'archived';
  tags: string;
  rightsNote: string;
  updatedAt: string;
}

export interface MusicReleaseItem {
  id: string;
  title: string;
  primaryRole: string;
  genre: string;
  releaseYear: string;
  rightsHolder: string;
  isrcPlaceholder: string;
  licensingReady: boolean;
}

export interface LicenseOfferItem {
  id: string;
  reference: string;
  assetTitle: string;
  rightsHolder: string;
  territory: string;
  durationMonths: number;
  exclusivity: 'Non-exclusive' | 'Exclusive';
  priceUsd: number;
  commissionRate: 20;
  status: 'proposed' | 'active' | 'rejected' | 'expired';
}

export interface CommerceListingItem {
  id: string;
  title: string;
  category: string;
  priceUsd: number;
  ordersCount: number;
  status: 'active' | 'paused' | 'archived';
  commissionRate: 10;
}

export interface EventItem {
  id: string;
  title: string;
  date: string;
  location: string;
  ticketPriceUsd: number;
  soldCount: number;
  capacity: number;
  status: 'active' | 'cancelled';
  commissionRate: 10;
  issuedTickets?: Array<{ reference: string; checkedIn: boolean; issuedAt: string }>;
}

export interface AdSpaceListingItem {
  id: string;
  title: string;
  format: string;
  period: string;
  priceUsd: number;
  status: 'available' | 'booked';
  commissionRate: 20;
  proofNote?: string;
}

export interface PartnershipItem {
  id: string;
  title: string;
  counterparty: string;
  objective: string;
  term: string;
  status: 'proposal' | 'negotiating' | 'active' | 'completed' | 'terminated';
}

export type BookingCategory = 'appointment' | 'appearance' | 'facility' | 'equipment';

export interface BookingItem {
  id: string;
  reference: string;
  title: string;
  bookingType?: BookingCategory;
  clientOrProvider: string;
  scheduledDate: string;
  priceUsd: number;
  commissionRate: 15;
  status: 'requested' | 'confirmed' | 'completed' | 'cancelled';
}

export interface TipItem {
  id: string;
  reference: string;
  counterparty: string;
  note: string;
  amountUsd: number;
  commissionRate: 10;
  createdAt: string;
}

export interface SupportTicketItem {
  id: string;
  reference: string;
  category: 'Account & Identity' | 'Wallet & Ledger' | 'Campaigns' | 'Trust & KYC' | 'Technical';
  subject: string;
  message: string;
  referenceObject?: string;
  status: 'open' | 'awaiting_info' | 'resolved';
  createdAt: string;
}

export interface LegalAcceptanceItem {
  id: string;
  document: string;
  version: string;
  effectiveDate: string;
  acceptedAt: string;
}

export interface AcademyModuleItem {
  id: string;
  category: string;
  title: string;
  durationLabel: string;
  summary: string;
}

export const ACADEMY_MODULES: AcademyModuleItem[] = [
  {
    id: 'acad_1',
    category: 'Foundations',
    title: 'One Canonical Identity & Account Modes',
    durationLabel: '6 min read',
    summary: 'How Personal baseline pairs with Creative, Brand, Agency, and Record Label capabilities without duplicate wallets.',
  },
  {
    id: 'acad_2',
    category: 'Campaigns',
    title: 'Pricing, Escrow & Deliverable Approvals',
    durationLabel: '8 min read',
    summary: 'Structuring deliverables, locking the 15% commission snapshot, funding escrow before activation, and avoiding self-application.',
  },
  {
    id: 'acad_3',
    category: 'Finance',
    title: 'Understanding Double-Entry Ledger Legs',
    durationLabel: '5 min read',
    summary: 'How deposits, reserved escrow, commissions, and reversals keep balances auditable across every currency.',
  },
  {
    id: 'acad_4',
    category: 'Rights & Licensing',
    title: 'Territory, Exclusivity & 20% License Terms',
    durationLabel: '7 min read',
    summary: 'Documenting clear usage windows and rights-holder metadata for content and music licensing.',
  },
  {
    id: 'acad_5',
    category: 'Mentorship & Coaching',
    title: '1-on-1 Portfolio & Rate-Card Coaching',
    durationLabel: '12 min guide',
    summary: 'Prepare commercial media kits, pitch decks, and pricing packages with peer mentor feedback.',
  },
  {
    id: 'acad_6',
    category: 'Certification',
    title: 'UGCFYP Commercial Readiness Certification',
    durationLabel: '10 min check',
    summary: 'Verify mastery of rights clarity, escrow protection, and brand-safe campaign delivery.',
  },
];

export interface PlatformDomainsState {
  wallet: {
    availableUsd: number;
    pendingUsd: number;
    reservedEscrowUsd: number;
    withdrawnTodayUsd: number;
    withdrawnMonthUsd: number;
    depositedTodayUsd: number;
  };
  ledger: LedgerEntry[];
  campaigns: CampaignItem[];
  contentDrafts: ContentDraftItem[];
  musicReleases: MusicReleaseItem[];
  licenses: LicenseOfferItem[];
  commerceListings: CommerceListingItem[];
  commerceOrdersThisMonth: number;
  events: EventItem[];
  adSpaces: AdSpaceListingItem[];
  partnerships: PartnershipItem[];
  bookings: BookingItem[];
  tips: TipItem[];
  plan: PlanKey;
  billingCycle: BillingCycle;
  renewalDate: string;
  trust: {
    status: TrustStatus;
    subjectType: 'individual' | 'business';
    submittedAt?: string;
    note?: string;
  };
  supportTickets: SupportTicketItem[];
  legalAcceptances: LegalAcceptanceItem[];
  completedAcademyIds: string[];
}

export const PLATFORM_STATE_STORAGE_KEY = 'ugcfyp_mock_platform_state';

export function makeRef(prefix: string): string {
  return `${prefix}-${Math.floor(10000 + Math.random() * 89999)}`;
}

export function createDefaultPlatformState(): PlatformDomainsState {
  const today = new Date().toISOString().slice(0, 10);
  return {
    wallet: {
      availableUsd: 1240,
      pendingUsd: 320,
      reservedEscrowUsd: 450,
      withdrawnTodayUsd: 0,
      withdrawnMonthUsd: 250,
      depositedTodayUsd: 500,
    },
    ledger: [
      {
        id: 'led_1',
        reference: 'DEP-2026-4102',
        timestamp: `${today} · 09:05`,
        type: 'deposit',
        description: 'Preview wallet funding (USD)',
        currency: 'USD',
        grossAmount: 500,
        commissionRate: 0,
        commissionAmount: 0,
        netAmount: 500,
        debitAccount: 'External Clearing (Preview)',
        creditAccount: 'User Wallet · Available (USD)',
        status: 'posted',
      },
      {
        id: 'led_2',
        reference: 'ESC-2026-3098',
        timestamp: '2026-12-26 · 14:22',
        type: 'escrow_fund',
        description: 'Campaign escrow reservation · Daylight Product Launch',
        currency: 'USD',
        grossAmount: 450,
        commissionRate: 15,
        commissionAmount: 67.5,
        netAmount: 382.5,
        debitAccount: 'User Wallet · Available (USD)',
        creditAccount: 'System Escrow · Reserved (USD)',
        status: 'reserved',
      },
      {
        id: 'led_3',
        reference: 'COM-2026-2881',
        timestamp: '2026-12-22 · 11:40',
        type: 'commerce',
        description: 'Digital LUT pack order (10% commission leg)',
        currency: 'USD',
        grossAmount: 100,
        commissionRate: 10,
        commissionAmount: 10,
        netAmount: 90,
        debitAccount: 'Buyer Payment Clearing',
        creditAccount: 'User Wallet · Available (USD) + Platform Revenue (10%)',
        status: 'posted',
      },
    ],
    campaigns: [
      {
        id: 'camp_1',
        reference: 'CMP-10421',
        title: 'Daylight Desk Setup Short-Form Series',
        ownerHandle: 'northlinegoods',
        ownerName: 'Northline Goods',
        ownerType: 'Brand',
        type: 'UGC Video Production',
        tier: 'Micro',
        deliverables: 2,
        durationDays: 14,
        baseCostUsd: 400,
        escrowTotalUsd: 709.6,
        commissionRate: 15,
        status: 'active',
        summary: 'Two vertical product storytelling clips highlighting modular aluminum desk hardware in natural light.',
        applicants: [],
      },
      {
        id: 'camp_2',
        reference: 'CMP-10488',
        title: 'Midnight Echoes Sync Preview',
        ownerHandle: 'blueharborrecords',
        ownerName: 'Blue Harbor Records',
        ownerType: 'Musician',
        type: 'Music Sync & Sound',
        tier: 'Mid',
        deliverables: 3,
        durationDays: 21,
        baseCostUsd: 550,
        escrowTotalUsd: 1126.4,
        commissionRate: 15,
        status: 'active',
        summary: 'Visual loop concepts pairing acoustic instrumental stems with calm architectural footage.',
        applicants: [],
      },
    ],
    contentDrafts: [
      {
        id: 'cnt_1',
        title: 'Minimal Studio Lighting Breakdown',
        contentType: 'video',
        status: 'published',
        tags: 'lighting, studio, hardware',
        rightsNote: 'Original work owned by canonical account.',
        updatedAt: '2026-12-20',
      },
      {
        id: 'cnt_2',
        title: 'Autumn Packaging Photography Series',
        contentType: 'photography',
        status: 'draft',
        tags: 'packaging, editorial',
        rightsNote: 'Draft — rights metadata pending confirmation.',
        updatedAt: '2026-12-27',
      },
    ],
    musicReleases: [
      {
        id: 'mus_1',
        title: 'Quiet Harbor (Instrumental)',
        primaryRole: 'Producer & Composer',
        genre: 'Ambient Electronic',
        releaseYear: '2026',
        rightsHolder: 'Canonical Account Holder',
        isrcPlaceholder: 'PREVIEW-2026-001',
        licensingReady: true,
      },
    ],
    licenses: [
      {
        id: 'lic_1',
        reference: 'LIC-33019',
        assetTitle: 'Quiet Harbor (Instrumental)',
        rightsHolder: '@mayaokafor',
        territory: 'Worldwide (Digital)',
        durationMonths: 12,
        exclusivity: 'Non-exclusive',
        priceUsd: 250,
        commissionRate: 20,
        status: 'proposed',
      },
    ],
    commerceListings: [
      {
        id: 'prd_1',
        title: 'Clean Daylight LUT & Grading Pack',
        category: 'Digital Assets',
        priceUsd: 49,
        ordersCount: 18,
        status: 'active',
        commissionRate: 10,
      },
    ],
    commerceOrdersThisMonth: 18,
    events: [
      {
        id: 'evt_1',
        title: 'Creator Audio & Lighting Roundtable',
        date: '2027-01-18',
        location: 'Online Livestream (Preview)',
        ticketPriceUsd: 20,
        soldCount: 34,
        capacity: 150,
        status: 'active',
        commissionRate: 10,
      },
    ],
    adSpaces: [
      {
        id: 'ads_1',
        title: 'Weekly Audio Newsletter Sponsor Slot',
        format: 'Featured Banner + Copy',
        period: 'Feb 2027 · Issue #14',
        priceUsd: 350,
        status: 'available',
        commissionRate: 20,
      },
    ],
    partnerships: [
      {
        id: 'prt_1',
        title: 'Q1 Hardware Showcase Collaboration',
        counterparty: 'Velo Atelier',
        objective: 'Co-produce three product films and shared licensing reference rights.',
        term: 'Jan – Mar 2027',
        status: 'negotiating',
      },
    ],
    bookings: [
      {
        id: 'bkg_1',
        reference: 'BKG-20418',
        title: 'Studio Direction & Lighting Review (90 min)',
        clientOrProvider: 'Northline Goods',
        scheduledDate: '2027-01-24',
        priceUsd: 180,
        commissionRate: 15,
        status: 'requested',
      },
    ],
    tips: [
      {
        id: 'tip_1',
        reference: 'TIP-51092',
        counterparty: '@samanthalens',
        note: 'Appreciation for the audio routing breakdown.',
        amountUsd: 15,
        commissionRate: 10,
        createdAt: '2026-12-23',
      },
    ],
    plan: 'free',
    billingCycle: 'monthly',
    renewalDate: '2027-01-28',
    trust: {
      status: 'not_started',
      subjectType: 'individual',
    },
    supportTickets: [
      {
        id: 'sup_1',
        reference: 'SUP-88412',
        category: 'Account & Identity',
        subject: 'Confirming single-wallet behavior after Creative upgrade',
        message: 'Checking that upgrading Account Mode keeps my existing UUID and transaction ledger intact.',
        status: 'resolved',
        createdAt: '2026-12-21',
      },
    ],
    legalAcceptances: [
      {
        id: 'leg_1',
        document: 'Terms of Service',
        version: 'v1.0-preview',
        effectiveDate: '2026-12-01',
        acceptedAt: today,
      },
      {
        id: 'leg_2',
        document: 'Privacy Policy',
        version: 'v1.0-preview',
        effectiveDate: '2026-12-01',
        acceptedAt: today,
      },
    ],
    completedAcademyIds: ['acad_1'],
  };
}

export function loadPlatformState(): PlatformDomainsState {
  if (typeof window === 'undefined') return createDefaultPlatformState();
  try {
    const raw = window.localStorage.getItem(PLATFORM_STATE_STORAGE_KEY);
    if (!raw) return createDefaultPlatformState();
    const parsed = JSON.parse(raw) as Partial<PlatformDomainsState>;
    const defaults = createDefaultPlatformState();
    return {
      ...defaults,
      ...parsed,
      wallet: { ...defaults.wallet, ...(parsed.wallet ?? {}) },
      trust: { ...defaults.trust, ...(parsed.trust ?? {}) },
      ledger: Array.isArray(parsed.ledger) ? parsed.ledger : defaults.ledger,
      campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : defaults.campaigns,
      contentDrafts: Array.isArray(parsed.contentDrafts) ? parsed.contentDrafts : defaults.contentDrafts,
      musicReleases: Array.isArray(parsed.musicReleases) ? parsed.musicReleases : defaults.musicReleases,
      licenses: Array.isArray(parsed.licenses) ? parsed.licenses : defaults.licenses,
      commerceListings: Array.isArray(parsed.commerceListings) ? parsed.commerceListings : defaults.commerceListings,
      events: Array.isArray(parsed.events) ? parsed.events : defaults.events,
      adSpaces: Array.isArray(parsed.adSpaces) ? parsed.adSpaces : defaults.adSpaces,
      partnerships: Array.isArray(parsed.partnerships) ? parsed.partnerships : defaults.partnerships,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : defaults.bookings,
      tips: Array.isArray(parsed.tips) ? parsed.tips : defaults.tips,
      supportTickets: Array.isArray(parsed.supportTickets) ? parsed.supportTickets : defaults.supportTickets,
      legalAcceptances: Array.isArray(parsed.legalAcceptances) ? parsed.legalAcceptances : defaults.legalAcceptances,
      completedAcademyIds: Array.isArray(parsed.completedAcademyIds)
        ? parsed.completedAcademyIds
        : defaults.completedAcademyIds,
    };
  } catch {
    return createDefaultPlatformState();
  }
}

export function savePlatformState(state: PlatformDomainsState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PLATFORM_STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function formatMoney(amount: number, currency: CurrencyCode = 'USD'): string {
  if (currency === 'USD') {
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `${currency} ${amount.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}
