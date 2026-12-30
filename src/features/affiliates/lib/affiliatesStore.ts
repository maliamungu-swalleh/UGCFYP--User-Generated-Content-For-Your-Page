/**
 * UGCFYP — Affiliate & Referrals Store (Domain #21)
 *
 * Covers referral links, affiliate partner programs, conversion attribution,
 * and commission tracking wired into the unified Wallet & double-entry Ledger.
 * Frontend-only localStorage persistence for preview.
 */

export type AffiliateLane = 'services' | 'marketplace' | 'campaigns' | 'events' | 'talent_referral';

export interface ReferralLinkItem {
  id: string;
  code: string;
  label: string;
  lane: AffiliateLane;
  destinationPath: string;
  commissionPercent: number;
  cookieDays: number;
  clicks: number;
  conversions: number;
  earnedUsd: number;
  status: 'active' | 'paused';
  createdAt: string;
}

export interface AffiliatePartnerProgram {
  id: string;
  partnerName: string;
  programTitle: string;
  lane: AffiliateLane;
  commissionPercent: number;
  cookieDays: number;
  avgOrderUsd: number;
  status: 'active' | 'pending' | 'paused';
}

export interface AttributionEvent {
  id: string;
  reference: string;
  linkCode: string;
  partnerOrLabel: string;
  lane: AffiliateLane;
  grossOrderUsd: number;
  commissionPercent: number;
  commissionEarnedUsd: number;
  status: 'pending' | 'posted';
  createdAt: string;
}

export interface AffiliatesState {
  links: ReferralLinkItem[];
  programs: AffiliatePartnerProgram[];
  attributions: AttributionEvent[];
}

export const AFFILIATES_STORAGE_KEY = 'ugcfyp_affiliates_v1';

export const AFFILIATE_LANE_META: Record<
  AffiliateLane,
  { label: string; defaultPath: string; defaultFee: number }
> = {
  services: { label: 'Services Order', defaultPath: '/account/services', defaultFee: 5 },
  marketplace: { label: 'Marketplace Product', defaultPath: '/account/marketplace', defaultFee: 8 },
  campaigns: { label: 'Brand Campaign', defaultPath: '/account/campaigns', defaultFee: 5 },
  events: { label: 'Event Tickets', defaultPath: '/account/marketplace', defaultFee: 10 },
  talent_referral: { label: 'Talent / Partner Referral', defaultPath: '/register', defaultFee: 5 },
};

export function createDefaultAffiliatesState(): AffiliatesState {
  const today = new Date().toISOString().slice(0, 10);
  return {
    links: [
      {
        id: 'aff_1',
        code: 'UGC-STUDIO10',
        label: 'UGC Video Production Packages Referral',
        lane: 'services',
        destinationPath: '/account/services?ref=UGC-STUDIO10',
        commissionPercent: 5,
        cookieDays: 30,
        clicks: 184,
        conversions: 7,
        earnedUsd: 133,
        status: 'active',
        createdAt: '2026-12-08',
      },
      {
        id: 'aff_2',
        code: 'LUT-PACK8',
        label: 'Daylight LUT & Grading Pack Affiliate',
        lane: 'marketplace',
        destinationPath: '/account/marketplace?ref=LUT-PACK8',
        commissionPercent: 10,
        cookieDays: 45,
        clicks: 312,
        conversions: 19,
        earnedUsd: 93.1,
        status: 'active',
        createdAt: '2026-12-12',
      },
      {
        id: 'aff_3',
        code: 'TALENT-AFRICA',
        label: 'Global Talent & Brand Referral Link',
        lane: 'talent_referral',
        destinationPath: '/register?ref=TALENT-AFRICA',
        commissionPercent: 5,
        cookieDays: 60,
        clicks: 96,
        conversions: 3,
        earnedUsd: 45,
        status: 'active',
        createdAt: '2026-12-19',
      },
    ],
    programs: [
      {
        id: 'prg_1',
        partnerName: 'Northline Goods',
        programTitle: 'Desk Hardware & Studio Gear Partner',
        lane: 'marketplace',
        commissionPercent: 8,
        cookieDays: 30,
        avgOrderUsd: 190,
        status: 'active',
      },
      {
        id: 'prg_2',
        partnerName: 'Blue Harbor Records',
        programTitle: 'Sync Catalog Referral Program',
        lane: 'campaigns',
        commissionPercent: 6,
        cookieDays: 45,
        avgOrderUsd: 350,
        status: 'active',
      },
      {
        id: 'prg_3',
        partnerName: 'Kigali Live Collective',
        programTitle: 'Festival & Workshop Ticket Affiliates',
        lane: 'events',
        commissionPercent: 10,
        cookieDays: 14,
        avgOrderUsd: 45,
        status: 'pending',
      },
    ],
    attributions: [
      {
        id: 'atr_1',
        reference: 'ATR-61042',
        linkCode: 'UGC-STUDIO10',
        partnerOrLabel: 'Commercial UGC Video Package (Standard)',
        lane: 'services',
        grossOrderUsd: 380,
        commissionPercent: 5,
        commissionEarnedUsd: 19,
        status: 'posted',
        createdAt: today,
      },
      {
        id: 'atr_2',
        reference: 'ATR-61028',
        linkCode: 'LUT-PACK8',
        partnerOrLabel: 'Clean Daylight LUT & Grading Pack',
        lane: 'marketplace',
        grossOrderUsd: 49,
        commissionPercent: 10,
        commissionEarnedUsd: 4.9,
        status: 'posted',
        createdAt: '2026-12-26',
      },
    ],
  };
}

export function loadAffiliatesState(): AffiliatesState {
  if (typeof window === 'undefined') return createDefaultAffiliatesState();
  try {
    const raw = window.localStorage.getItem(AFFILIATES_STORAGE_KEY);
    if (!raw) return createDefaultAffiliatesState();
    const parsed = JSON.parse(raw) as Partial<AffiliatesState>;
    const defaults = createDefaultAffiliatesState();
    return {
      links: Array.isArray(parsed.links) ? parsed.links : defaults.links,
      programs: Array.isArray(parsed.programs) ? parsed.programs : defaults.programs,
      attributions: Array.isArray(parsed.attributions) ? parsed.attributions : defaults.attributions,
    };
  } catch {
    return createDefaultAffiliatesState();
  }
}

export function saveAffiliatesState(state: AffiliatesState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AFFILIATES_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
