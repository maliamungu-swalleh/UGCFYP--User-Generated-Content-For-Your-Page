/**
 * UGCFYP — Services Marketplace & Order Lifecycle Store
 *
 * Implements the full services commerce model inside Marketplace:
 * - Service packages (Basic / Standard / Premium)
 * - Hourly pricing & Fixed project pricing
 * - Custom quotations (request -> issue -> accept & fund escrow)
 * - Customer requirements intake
 * - Revision management (included count, request, resolve)
 * - Delivery milestones (multi-step approval)
 * - Deposit collection & Escrow payments
 * - Service warranties (window, coverage terms, claim tracking)
 * - Customer reviews (verified order ratings)
 * - Repeat-client discounts (automatic % reduction)
 * - Service availability calendar (weekly schedule + blocked dates)
 * - International service orders (multi-currency preview)
 * - Locked 10% UGCFYP transaction commission on paid services (matches Commerce schedule)
 *
 * Frontend-only localStorage persistence; posts payment/escrow legs directly to
 * PlatformDomainsState's unified Wallet & double-entry Ledger.
 */

export const SERVICE_COMMISSION_RATE = 10; // Locked UGCFYP transaction commission (%)

export type ServicePricingModel = 'package' | 'hourly' | 'fixed' | 'custom_quote';
export type ServiceCurrency = 'USD' | 'EUR' | 'GBP' | 'UGX' | 'KES' | 'NGN' | 'ZAR';
export type ServicePackageTierKey = 'basic' | 'standard' | 'premium';

export const SERVICE_FX_RATES: Record<ServiceCurrency, { rate: number; symbol: string; label: string }> = {
  USD: { rate: 1, symbol: '$', label: 'USD · US Dollar' },
  EUR: { rate: 0.92, symbol: '€', label: 'EUR · Euro' },
  GBP: { rate: 0.79, symbol: '£', label: 'GBP · British Pound' },
  UGX: { rate: 3700, symbol: 'UGX ', label: 'UGX · Ugandan Shilling' },
  KES: { rate: 129, symbol: 'KES ', label: 'KES · Kenyan Shilling' },
  NGN: { rate: 1580, symbol: '₦', label: 'NGN · Nigerian Naira' },
  ZAR: { rate: 18.4, symbol: 'R', label: 'ZAR · South African Rand' },
};

export function formatServiceCurrency(amountUsd: number, currency: ServiceCurrency = 'USD'): string {
  const fx = SERVICE_FX_RATES[currency];
  const converted = amountUsd * fx.rate;
  const zeroDecimals = currency === 'UGX' || currency === 'KES' || currency === 'NGN';
  return `${fx.symbol}${converted.toLocaleString('en-US', {
    minimumFractionDigits: zeroDecimals ? 0 : 2,
    maximumFractionDigits: zeroDecimals ? 0 : 2,
  })}`;
}

export interface ServicePackageTier {
  tier: ServicePackageTierKey;
  name: string;
  priceUsd: number;
  deliveryDays: number;
  revisionsIncluded: number;
  deliverables: string;
}

export interface ServiceListing {
  id: string;
  reference: string;
  title: string;
  category: string;
  summary: string;
  pricingModel: ServicePricingModel;
  /** Used when pricingModel === 'hourly' */
  hourlyRateUsd?: number;
  estimatedHours?: number;
  /** Used when pricingModel === 'fixed' */
  fixedPriceUsd?: number;
  /** Used when pricingModel === 'package' */
  packages?: ServicePackageTier[];
  deliveryDays: number;
  revisionsIncluded: number;
  depositPercent: number; // 0-100 upfront deposit held in escrow
  escrowRequired: boolean;
  warrantyDays: number; // 0 means no warranty applicable
  warrantyTerms: string;
  repeatClientDiscountPercent: number; // 0-40%
  internationalEnabled: boolean;
  supportedCurrencies: ServiceCurrency[];
  requirementsPrompt: string;
  status: 'active' | 'paused';
  commissionRate: number; // Locked 10%
  ordersCompleted: number;
}

export interface ServiceMilestone {
  id: string;
  title: string;
  amountUsd: number;
  dueDate: string;
  status: 'pending' | 'submitted' | 'approved';
}

export interface ServiceRevision {
  id: string;
  requestedAt: string;
  note: string;
  status: 'open' | 'resolved';
}

export interface ServiceOrder {
  id: string;
  reference: string;
  serviceId: string;
  serviceTitle: string;
  clientName: string;
  clientCountry: string;
  isInternational: boolean;
  currency: ServiceCurrency;
  isRepeatClient: boolean;
  pricingModel: ServicePricingModel;
  selectedPackageTier?: ServicePackageTierKey;
  hoursBooked?: number;
  requirements: string;
  subtotalUsd: number;
  discountPercent: number;
  discountUsd: number;
  grossTotalUsd: number;
  depositPercent: number;
  depositUsd: number;
  escrowHeldUsd: number;
  commissionRate: number; // Locked at order start (10%)
  commissionUsd: number;
  netCreatorUsd: number;
  paymentStatus: 'awaiting_deposit' | 'deposit_collected' | 'escrow_funded' | 'released' | 'refunded';
  orderStatus: 'in_progress' | 'in_review' | 'completed' | 'cancelled';
  milestones: ServiceMilestone[];
  revisionsIncluded: number;
  revisions: ServiceRevision[];
  warrantyDays: number;
  warrantyTerms: string;
  warrantyStatus: 'none' | 'active' | 'claim_open' | 'expired';
  warrantyExpiresAt?: string;
  warrantyClaimNote?: string;
  createdAt: string;
  paidAt?: string;
  reviewId?: string;
}

export interface ServiceQuote {
  id: string;
  reference: string;
  serviceTitle: string;
  clientName: string;
  clientCountry: string;
  currency: ServiceCurrency;
  isRepeatClient: boolean;
  pricingModel: Exclude<ServicePricingModel, 'custom_quote'>;
  proposedPriceUsd: number;
  depositPercent: number;
  deliveryDays: number;
  revisionsIncluded: number;
  warrantyDays: number;
  requirements: string;
  scopeSummary: string;
  validUntil: string;
  status: 'requested' | 'quoted' | 'accepted' | 'declined';
  createdAt: string;
}

export interface ServiceReview {
  id: string;
  orderReference: string;
  serviceId: string;
  serviceTitle: string;
  clientName: string;
  clientCountry: string;
  rating: number; // 1-5
  comment: string;
  createdAt: string;
  isRepeatClient: boolean;
}

export type WeekdayKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface ServiceAvailability {
  timezone: string;
  availableDays: WeekdayKey[];
  startTime: string;
  endTime: string;
  maxConcurrentOrders: number;
  leadTimeDays: number;
  acceptingInternational: boolean;
  blockedDates: string[];
}

export interface ServicesDomainState {
  listings: ServiceListing[];
  quotes: ServiceQuote[];
  orders: ServiceOrder[];
  reviews: ServiceReview[];
  availability: ServiceAvailability;
}

export const SERVICES_STORAGE_KEY = 'ugcfyp_services_marketplace_v1';

export interface ServicePricingCalculation {
  subtotalUsd: number;
  discountPercent: number;
  discountUsd: number;
  grossTotalUsd: number;
  depositUsd: number;
  balanceDueUsd: number;
  commissionRate: number;
  commissionUsd: number;
  netCreatorUsd: number;
}

export function calculateServicePricing(params: {
  baseAmountUsd: number;
  isRepeatClient: boolean;
  repeatClientDiscountPercent: number;
  depositPercent: number;
  commissionRate?: number;
}): ServicePricingCalculation {
  const commissionRate = params.commissionRate ?? SERVICE_COMMISSION_RATE;
  const subtotalUsd = Math.max(0, Number(params.baseAmountUsd.toFixed(2)));
  const discountPercent = params.isRepeatClient
    ? Math.min(50, Math.max(0, params.repeatClientDiscountPercent))
    : 0;
  const discountUsd = Number((subtotalUsd * (discountPercent / 100)).toFixed(2));
  const grossTotalUsd = Math.max(0, Number((subtotalUsd - discountUsd).toFixed(2)));
  const clampedDeposit = Math.min(100, Math.max(0, params.depositPercent));
  const depositUsd = Number((grossTotalUsd * (clampedDeposit / 100)).toFixed(2));
  const balanceDueUsd = Number((grossTotalUsd - depositUsd).toFixed(2));
  const commissionUsd = Number((grossTotalUsd * (commissionRate / 100)).toFixed(2));
  const netCreatorUsd = Number((grossTotalUsd - commissionUsd).toFixed(2));
  return {
    subtotalUsd,
    discountPercent,
    discountUsd,
    grossTotalUsd,
    depositUsd,
    balanceDueUsd,
    commissionRate,
    commissionUsd,
    netCreatorUsd,
  };
}

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function createDefaultServicesState(): ServicesDomainState {
  const today = new Date().toISOString().slice(0, 10);
  return {
    listings: [
      {
        id: 'svc_pkg_1',
        reference: 'SRV-40120',
        title: 'Commercial UGC Video Production Packages',
        category: 'Video & UGC Production',
        summary: 'Scripted short-form product videos delivered ready for paid social and international brand campaigns.',
        pricingModel: 'package',
        packages: [
          { tier: 'basic', name: 'Basic', priceUsd: 180, deliveryDays: 5, revisionsIncluded: 1, deliverables: '1 × 30s vertical video + raw captions' },
          { tier: 'standard', name: 'Standard', priceUsd: 380, deliveryDays: 7, revisionsIncluded: 2, deliverables: '2 × 30s videos + 2 hook variants + music clearance' },
          { tier: 'premium', name: 'Premium', priceUsd: 690, deliveryDays: 10, revisionsIncluded: 3, deliverables: '4 × 30s videos + 4 hooks + raw B-roll + 90-day paid usage' },
        ],
        deliveryDays: 7,
        revisionsIncluded: 2,
        depositPercent: 30,
        escrowRequired: true,
        warrantyDays: 14,
        warrantyTerms: 'Audio sync, caption accuracy, and platform export re-renders covered free for 14 days post-delivery.',
        repeatClientDiscountPercent: 10,
        internationalEnabled: true,
        supportedCurrencies: ['USD', 'EUR', 'GBP', 'UGX', 'KES', 'NGN', 'ZAR'],
        requirementsPrompt: 'Brand brief, target audience, product link, aspect ratio (9:16 / 16:9), and key CTA.',
        status: 'active',
        commissionRate: SERVICE_COMMISSION_RATE,
        ordersCompleted: 9,
      },
      {
        id: 'svc_hr_1',
        reference: 'SRV-40145',
        title: 'Creative Direction & Music Sync Strategy',
        category: 'Advisory & Consulting',
        summary: 'Live strategy hours covering campaign scripting, global licensing positioning, and audience growth.',
        pricingModel: 'hourly',
        hourlyRateUsd: 85,
        estimatedHours: 3,
        deliveryDays: 3,
        revisionsIncluded: 1,
        depositPercent: 50,
        escrowRequired: true,
        warrantyDays: 7,
        warrantyTerms: 'Follow-up written summary corrections and deck link fixes included for 7 days.',
        repeatClientDiscountPercent: 15,
        internationalEnabled: true,
        supportedCurrencies: ['USD', 'EUR', 'GBP', 'KES', 'ZAR'],
        requirementsPrompt: 'Share current links, campaign goals, target markets, and preferred call window.',
        status: 'active',
        commissionRate: SERVICE_COMMISSION_RATE,
        ordersCompleted: 6,
      },
      {
        id: 'svc_fix_1',
        reference: 'SRV-40178',
        title: 'Brand Identity & Audio Mixing Bundle',
        category: 'Audio & Post-Production',
        summary: 'Fixed-scope mixing, mastering, and launch visual kit delivered through staged approval milestones.',
        pricingModel: 'fixed',
        fixedPriceUsd: 450,
        deliveryDays: 10,
        revisionsIncluded: 2,
        depositPercent: 40,
        escrowRequired: true,
        warrantyDays: 30,
        warrantyTerms: 'Loudness spec re-masters (LUFS streaming targets) and stem re-exports covered for 30 days.',
        repeatClientDiscountPercent: 12,
        internationalEnabled: true,
        supportedCurrencies: ['USD', 'EUR', 'GBP', 'UGX', 'NGN'],
        requirementsPrompt: 'Upload dry stems (24-bit WAV), reference tracks, BPM, and release target date.',
        status: 'active',
        commissionRate: SERVICE_COMMISSION_RATE,
        ordersCompleted: 4,
      },
    ],
    quotes: [
      {
        id: 'qte_1',
        reference: 'QTE-55210',
        serviceTitle: 'Multi-Market Launch Film & Cutdowns',
        clientName: 'Solara Audio GmbH',
        clientCountry: 'Germany',
        currency: 'EUR',
        isRepeatClient: true,
        pricingModel: 'fixed',
        proposedPriceUsd: 820,
        depositPercent: 35,
        deliveryDays: 14,
        revisionsIncluded: 3,
        warrantyDays: 21,
        requirements: 'Hero 60s launch film plus 3 social cutdowns in English with German subtitle files.',
        scopeSummary: 'Includes scripting, studio lighting capture, color grading, and localized SRT captions.',
        validUntil: addDaysIso(12),
        status: 'quoted',
        createdAt: today,
      },
    ],
    orders: [
      {
        id: 'ord_1',
        reference: 'ORD-78102',
        serviceId: 'svc_pkg_1',
        serviceTitle: 'Commercial UGC Video Production Packages',
        clientName: 'Northline Goods',
        clientCountry: 'United Kingdom',
        isInternational: true,
        currency: 'GBP',
        isRepeatClient: true,
        pricingModel: 'package',
        selectedPackageTier: 'standard',
        requirements: 'Two 30s daylight desk-setup clips highlighting anodized aluminum finish; deliver in 9:16 4K.',
        subtotalUsd: 380,
        discountPercent: 10,
        discountUsd: 38,
        grossTotalUsd: 342,
        depositPercent: 30,
        depositUsd: 102.6,
        escrowHeldUsd: 342,
        commissionRate: SERVICE_COMMISSION_RATE,
        commissionUsd: 34.2,
        netCreatorUsd: 307.8,
        paymentStatus: 'escrow_funded',
        orderStatus: 'in_progress',
        milestones: [
          { id: 'ms_1', title: 'Concept script & shotlist approval', amountUsd: 102.6, dueDate: addDaysIso(2), status: 'approved' },
          { id: 'ms_2', title: 'First-cut edit delivery', amountUsd: 136.8, dueDate: addDaysIso(5), status: 'submitted' },
          { id: 'ms_3', title: 'Final masters & raw captions', amountUsd: 102.6, dueDate: addDaysIso(7), status: 'pending' },
        ],
        revisionsIncluded: 2,
        revisions: [
          { id: 'rev_1', requestedAt: today, note: 'Tighten opening hook by 1.2s and brighten key light on product label.', status: 'open' },
        ],
        warrantyDays: 14,
        warrantyTerms: 'Audio sync, caption accuracy, and platform export re-renders covered free for 14 days post-delivery.',
        warrantyStatus: 'active',
        warrantyExpiresAt: addDaysIso(21),
        createdAt: today,
      },
      {
        id: 'ord_2',
        reference: 'ORD-78044',
        serviceId: 'svc_fix_1',
        serviceTitle: 'Brand Identity & Audio Mixing Bundle',
        clientName: 'Kigali Sound Collective',
        clientCountry: 'Rwanda',
        isInternational: true,
        currency: 'USD',
        isRepeatClient: false,
        pricingModel: 'fixed',
        requirements: 'Full EP 3-track stereo master for streaming (-14 LUFS) plus instrumental versions.',
        subtotalUsd: 450,
        discountPercent: 0,
        discountUsd: 0,
        grossTotalUsd: 450,
        depositPercent: 40,
        depositUsd: 180,
        escrowHeldUsd: 0,
        commissionRate: SERVICE_COMMISSION_RATE,
        commissionUsd: 45,
        netCreatorUsd: 405,
        paymentStatus: 'released',
        orderStatus: 'completed',
        milestones: [
          { id: 'ms_21', title: 'Stem prep & rough balance', amountUsd: 180, dueDate: '2026-12-18', status: 'approved' },
          { id: 'ms_22', title: 'Final streaming & club masters', amountUsd: 270, dueDate: '2026-12-24', status: 'approved' },
        ],
        revisionsIncluded: 2,
        revisions: [],
        warrantyDays: 30,
        warrantyTerms: 'Loudness spec re-masters (LUFS streaming targets) and stem re-exports covered for 30 days.',
        warrantyStatus: 'active',
        warrantyExpiresAt: addDaysIso(24),
        createdAt: '2026-12-14',
        paidAt: '2026-12-24',
        reviewId: 'rvw_1',
      },
    ],
    reviews: [
      {
        id: 'rvw_1',
        orderReference: 'ORD-78044',
        serviceId: 'svc_fix_1',
        serviceTitle: 'Brand Identity & Audio Mixing Bundle',
        clientName: 'Kigali Sound Collective',
        clientCountry: 'Rwanda',
        rating: 5,
        comment: 'Crisp streaming masters delivered ahead of schedule with clear milestone sign-offs.',
        createdAt: '2026-12-25',
        isRepeatClient: false,
      },
      {
        id: 'rvw_2',
        orderReference: 'ORD-77981',
        serviceId: 'svc_pkg_1',
        serviceTitle: 'Commercial UGC Video Production Packages',
        clientName: 'Northline Goods',
        clientCountry: 'United Kingdom',
        rating: 5,
        comment: 'Strong pacing and clean lighting—booked a repeat package with the loyalty discount.',
        createdAt: '2026-12-10',
        isRepeatClient: true,
      },
    ],
    availability: {
      timezone: 'EAT (UTC+3)',
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      startTime: '09:00',
      endTime: '17:30',
      maxConcurrentOrders: 4,
      leadTimeDays: 2,
      acceptingInternational: true,
      blockedDates: ['2027-01-01', '2027-01-15'],
    },
  };
}

export function loadServicesState(): ServicesDomainState {
  if (typeof window === 'undefined') return createDefaultServicesState();
  try {
    const raw = window.localStorage.getItem(SERVICES_STORAGE_KEY);
    if (!raw) return createDefaultServicesState();
    const parsed = JSON.parse(raw) as Partial<ServicesDomainState>;
    const defaults = createDefaultServicesState();
    return {
      listings: Array.isArray(parsed.listings) ? parsed.listings : defaults.listings,
      quotes: Array.isArray(parsed.quotes) ? parsed.quotes : defaults.quotes,
      orders: Array.isArray(parsed.orders) ? parsed.orders : defaults.orders,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : defaults.reviews,
      availability: { ...defaults.availability, ...(parsed.availability ?? {}) },
    };
  } catch {
    return createDefaultServicesState();
  }
}

export function saveServicesState(state: ServicesDomainState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
