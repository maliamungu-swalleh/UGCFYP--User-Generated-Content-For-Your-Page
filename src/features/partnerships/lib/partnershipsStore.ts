/**
 * UGCFYP — Brand Partnership Infrastructure Store & Matching Engine
 *
 * Connects brands with suitable creators using:
 * 1. Audience analytics (reach, engagement, authenticity, demographics, regions, CPM/EMV)
 * 2. Professional categories (niches, formats, languages, verified status, pricing)
 * 3. Campaign matching (links live campaigns & custom briefs with ranked scoring)
 * 4. Performance tracking (deliverables, KPI snapshots, ROAS, CPM, CPA, EMV)
 *
 * Frontend-only localStorage persistence using clearly labeled preview metrics.
 * Prepared for future Laravel 13 + Inertia.js v3 API endpoints.
 */

import { PUBLIC_PROFILES, SUBTYPE_LABELS } from '@/src/features/discovery/data/profiles';
import type { CampaignItem } from '@/src/features/platform/lib/platformDomains';
import type { ProfileSubtype, PublicProfile } from '@/src/types/discovery';

export type PartnershipStatus = 'shortlisted' | 'invited' | 'active' | 'delivered' | 'completed';

export interface PlatformAudienceMetric {
  platform: 'YouTube' | 'Instagram' | 'TikTok' | 'Spotify' | 'SoundCloud';
  handle: string;
  followers: number;
  engagementRate: number; // %
  avgViews: number;
}

export interface BreakdownSlice {
  label: string;
  percent: number;
}

export interface CreatorAnalyticsProfile {
  profile: PublicProfile;
  username: string;
  displayName: string;
  subtype: ProfileSubtype;
  subtypeLabel: string;
  avatarUrl: string;
  location: string;
  regions: string[];
  languages: string[];
  primaryCategory: string;
  categories: string[];
  niches: string[];
  deliverables: string[];
  verified: boolean;
  tierLabel: 'Nano' | 'Micro' | 'Mid' | 'Macro';
  // Audience Analytics
  totalFollowers: number;
  monthlyReach: number;
  engagementRate: number; // %
  avgViews: number;
  audienceAuthenticity: number; // %
  completionRate: number; // %
  topRegions: BreakdownSlice[];
  ageBrackets: BreakdownSlice[];
  genderSplit: { female: number; male: number; other: number };
  audienceSegments: string[];
  platforms: PlatformAudienceMetric[];
  // Commercial
  rateMinUsd: number;
  rateMaxUsd: number;
  avgRateUsd: number;
  estCpmUsd: number;
  emvMultiplier: number;
  turnaroundDays: number;
  pastBrandsCount: number;
  repeatHireRate: number; // %
}

export interface PartnershipDeliverable {
  id: string;
  label: string;
  dueDate: string;
  completed: boolean;
}

export interface PerformanceSnapshot {
  id: string;
  label: string; // e.g., "Wk 1", "Dec 28"
  date: string;
  impressions: number;
  views: number;
  engagements: number;
  clicks: number;
  conversions: number;
  spendUsd: number;
  revenueUsd: number;
}

export interface BrandPartnership {
  id: string;
  reference: string;
  brandName: string;
  creatorUsername: string;
  creatorName: string;
  creatorAvatar: string;
  creatorCategory: string;
  campaignId?: string;
  campaignTitle: string;
  status: PartnershipStatus;
  budgetUsd: number;
  commissionRate: 15;
  startDate: string;
  endDate: string;
  notes: string;
  deliverables: PartnershipDeliverable[];
  metrics: {
    impressions: number;
    views: number;
    engagements: number;
    clicks: number;
    conversions: number;
    spendToDateUsd: number;
    revenueAttributedUsd: number;
  };
  snapshots: PerformanceSnapshot[];
  updatedAt: string;
}

export interface PartnershipsState {
  partnerships: BrandPartnership[];
}

export interface CampaignMatchCriteria {
  campaignId?: string;
  title: string;
  category: string;
  region: string;
  budgetUsd: number;
  minEngagementRate: number;
  deliverableFormat: string;
  niches: string[];
}

export interface CreatorMatchDimension {
  key: 'audience' | 'category' | 'deliverable' | 'geography' | 'budget';
  label: string;
  score: number;
  note: string;
}

export interface CreatorCampaignMatch {
  creator: CreatorAnalyticsProfile;
  overallScore: number;
  fitLabel: 'Strong Fit' | 'Good Fit' | 'Partial Fit';
  dimensions: CreatorMatchDimension[];
  matchedSignals: string[];
  estCampaignImpressions: number;
  estCampaignCpm: number;
  estCampaignEmv: number;
}

export interface ComputedPartnershipKpis {
  engagementRate: number;
  ctr: number;
  cpm: number;
  cpc: number;
  cpa: number;
  roas: number;
  emv: number;
  deliverableDone: number;
  deliverableTotal: number;
  deliverablePercent: number;
}

export const PARTNERSHIPS_STORAGE_KEY = 'ugcfyp_brand_partnerships_v1';

export const PARTNERSHIP_STATUS_META: Record<
  PartnershipStatus,
  { label: string; description: string; badgeClass: string; next?: PartnershipStatus; nextLabel?: string }
> = {
  shortlisted: {
    label: 'Shortlisted',
    description: 'Saved for campaign review',
    badgeClass: 'bg-secondary text-foreground border-border',
    next: 'invited',
    nextLabel: 'Send Invite',
  },
  invited: {
    label: 'Invited',
    description: 'Brief & rate sent to creator',
    badgeClass: 'bg-info/15 text-info border-info/30',
    next: 'active',
    nextLabel: 'Activate',
  },
  active: {
    label: 'Active',
    description: 'Production & tracking live',
    badgeClass: 'bg-primary/15 text-primary border-primary/30',
    next: 'delivered',
    nextLabel: 'Mark Delivered',
  },
  delivered: {
    label: 'Delivered',
    description: 'Assets submitted for approval',
    badgeClass: 'bg-warning/15 text-warning border-warning/30',
    next: 'completed',
    nextLabel: 'Complete',
  },
  completed: {
    label: 'Completed',
    description: 'Closed with final performance',
    badgeClass: 'bg-positive/15 text-positive border-positive/30',
  },
};

const CREATOR_ANALYTICS_SEED: Record<
  string,
  Omit<
    CreatorAnalyticsProfile,
    'profile' | 'username' | 'displayName' | 'subtype' | 'subtypeLabel' | 'avatarUrl' | 'location' | 'languages' | 'primaryCategory' | 'categories' | 'niches'
  >
> = {
  mayaokafor: {
    regions: ['UK', 'Europe', 'West Africa'],
    deliverables: ['Vertical Video (9:16)', 'Product Stills', 'Launch Films', 'Script & Hook'],
    verified: true,
    tierLabel: 'Mid',
    totalFollowers: 148000,
    monthlyReach: 412000,
    engagementRate: 5.4,
    avgViews: 38500,
    audienceAuthenticity: 96,
    completionRate: 71,
    topRegions: [
      { label: 'United Kingdom', percent: 41 },
      { label: 'Europe (EU)', percent: 28 },
      { label: 'North America', percent: 18 },
      { label: 'West Africa', percent: 13 },
    ],
    ageBrackets: [
      { label: '18–24', percent: 24 },
      { label: '25–34', percent: 46 },
      { label: '35–44', percent: 21 },
      { label: '45+', percent: 9 },
    ],
    genderSplit: { female: 62, male: 35, other: 3 },
    audienceSegments: ['Design Enthusiasts', 'Young Professionals', 'Eco-Conscious Shoppers', 'Tech Buyers'],
    platforms: [
      { platform: 'Instagram', handle: '@mayaokafor', followers: 74000, engagementRate: 5.8, avgViews: 24000 },
      { platform: 'YouTube', handle: 'Maya Okafor Films', followers: 48000, engagementRate: 4.9, avgViews: 19500 },
      { platform: 'TikTok', handle: '@mayaokafor', followers: 26000, engagementRate: 5.1, avgViews: 16200 },
    ],
    rateMinUsd: 650,
    rateMaxUsd: 2800,
    avgRateUsd: 1450,
    estCpmUsd: 14.2,
    emvMultiplier: 2.9,
    turnaroundDays: 7,
    pastBrandsCount: 28,
    repeatHireRate: 79,
  },
  liamchen: {
    regions: ['North America', 'Asia-Pacific'],
    deliverables: ['Explainer Video', 'Unboxing & Review', 'Product Stills', 'Long-Form Demo'],
    verified: true,
    tierLabel: 'Micro',
    totalFollowers: 92000,
    monthlyReach: 284000,
    engagementRate: 6.1,
    avgViews: 27400,
    audienceAuthenticity: 97,
    completionRate: 78,
    topRegions: [
      { label: 'North America', percent: 54 },
      { label: 'Asia-Pacific', percent: 26 },
      { label: 'United Kingdom', percent: 12 },
      { label: 'Europe (EU)', percent: 8 },
    ],
    ageBrackets: [
      { label: '18–24', percent: 19 },
      { label: '25–34', percent: 49 },
      { label: '35–44', percent: 24 },
      { label: '45+', percent: 8 },
    ],
    genderSplit: { female: 28, male: 69, other: 3 },
    audienceSegments: ['Tech Buyers', 'Remote Workers', 'Audio Producers', 'Industrial Design Fans'],
    platforms: [
      { platform: 'YouTube', handle: 'Liam Chen Studio', followers: 58000, engagementRate: 6.4, avgViews: 21500 },
      { platform: 'Instagram', handle: '@liamchen', followers: 34000, engagementRate: 5.5, avgViews: 12800 },
    ],
    rateMinUsd: 450,
    rateMaxUsd: 2200,
    avgRateUsd: 1150,
    estCpmUsd: 12.8,
    emvMultiplier: 3.1,
    turnaroundDays: 6,
    pastBrandsCount: 21,
    repeatHireRate: 84,
  },
  sofiamendez: {
    regions: ['Europe', 'UK', 'Latin America'],
    deliverables: ['Vertical Video (9:16)', 'Routine Diaries', 'Product Stills', 'Bilingual Voiceover'],
    verified: true,
    tierLabel: 'Mid',
    totalFollowers: 118000,
    monthlyReach: 346000,
    engagementRate: 5.9,
    avgViews: 31800,
    audienceAuthenticity: 95,
    completionRate: 74,
    topRegions: [
      { label: 'Europe (EU)', percent: 47 },
      { label: 'Latin America', percent: 29 },
      { label: 'United Kingdom', percent: 14 },
      { label: 'North America', percent: 10 },
    ],
    ageBrackets: [
      { label: '18–24', percent: 31 },
      { label: '25–34', percent: 44 },
      { label: '35–44', percent: 18 },
      { label: '45+', percent: 7 },
    ],
    genderSplit: { female: 79, male: 18, other: 3 },
    audienceSegments: ['Clean Beauty Buyers', 'Wellness Audience', 'Eco-Conscious Shoppers', 'Bilingual ES/EN'],
    platforms: [
      { platform: 'TikTok', handle: '@sofiamendez', followers: 63000, engagementRate: 6.5, avgViews: 26400 },
      { platform: 'Instagram', handle: '@sofiamendez', followers: 55000, engagementRate: 5.2, avgViews: 17900 },
    ],
    rateMinUsd: 400,
    rateMaxUsd: 1900,
    avgRateUsd: 980,
    estCpmUsd: 11.4,
    emvMultiplier: 3.3,
    turnaroundDays: 5,
    pastBrandsCount: 34,
    repeatHireRate: 81,
  },
  tomasvega: {
    regions: ['Europe', 'UK', 'North America'],
    deliverables: ['Sync-Ready Stems', 'Original Composition', 'Sonic Logo', 'Instrumental Cuts'],
    verified: true,
    tierLabel: 'Micro',
    totalFollowers: 56000,
    monthlyReach: 162000,
    engagementRate: 4.8,
    avgViews: 14200,
    audienceAuthenticity: 98,
    completionRate: 82,
    topRegions: [
      { label: 'Europe (EU)', percent: 52 },
      { label: 'United Kingdom', percent: 21 },
      { label: 'North America', percent: 19 },
      { label: 'Asia-Pacific', percent: 8 },
    ],
    ageBrackets: [
      { label: '18–24', percent: 22 },
      { label: '25–34', percent: 45 },
      { label: '35–44', percent: 23 },
      { label: '45+', percent: 10 },
    ],
    genderSplit: { female: 39, male: 57, other: 4 },
    audienceSegments: ['Film & Design Listeners', 'Editorial Audiences', 'Electronic Music Fans', 'Ambient Listeners'],
    platforms: [
      { platform: 'Spotify', handle: 'Tomás Vega', followers: 38000, engagementRate: 4.6, avgViews: 11800 },
      { platform: 'SoundCloud', handle: '@tomasvega', followers: 18000, engagementRate: 5.2, avgViews: 6400 },
    ],
    rateMinUsd: 450,
    rateMaxUsd: 2400,
    avgRateUsd: 1200,
    estCpmUsd: 15.6,
    emvMultiplier: 2.5,
    turnaroundDays: 9,
    pastBrandsCount: 16,
    repeatHireRate: 75,
  },
  amaraosei: {
    regions: ['UK', 'Europe', 'West Africa', 'North America'],
    deliverables: ['Vocal Feature', 'Live Session Video', 'Sync-Ready Stems', 'Acoustic Cuts'],
    verified: true,
    tierLabel: 'Micro',
    totalFollowers: 84000,
    monthlyReach: 235000,
    engagementRate: 6.3,
    avgViews: 22900,
    audienceAuthenticity: 96,
    completionRate: 77,
    topRegions: [
      { label: 'United Kingdom', percent: 39 },
      { label: 'North America', percent: 27 },
      { label: 'West Africa', percent: 20 },
      { label: 'Europe (EU)', percent: 14 },
    ],
    ageBrackets: [
      { label: '18–24', percent: 34 },
      { label: '25–34', percent: 43 },
      { label: '35–44', percent: 17 },
      { label: '45+', percent: 6 },
    ],
    genderSplit: { female: 64, male: 33, other: 3 },
    audienceSegments: ['Indie Culture Listeners', 'Lifestyle & Fashion Fans', 'Acoustic Live Fans', 'Soul & R&B Listeners'],
    platforms: [
      { platform: 'Spotify', handle: 'Amara Osei', followers: 52000, engagementRate: 6.1, avgViews: 17400 },
      { platform: 'YouTube', handle: 'Amara Osei Sessions', followers: 32000, engagementRate: 6.6, avgViews: 14200 },
    ],
    rateMinUsd: 550,
    rateMaxUsd: 2900,
    avgRateUsd: 1380,
    estCpmUsd: 13.7,
    emvMultiplier: 3.0,
    turnaroundDays: 8,
    pastBrandsCount: 14,
    repeatHireRate: 78,
  },
  kaitoaudio: {
    regions: ['Asia-Pacific', 'North America', 'Europe'],
    deliverables: ['Sonic Logo', 'Sync-Ready Stems', 'Short-Form Audio Cues', 'Instrumental Cuts'],
    verified: false,
    tierLabel: 'Micro',
    totalFollowers: 64000,
    monthlyReach: 198000,
    engagementRate: 5.1,
    avgViews: 17600,
    audienceAuthenticity: 97,
    completionRate: 84,
    topRegions: [
      { label: 'Asia-Pacific', percent: 49 },
      { label: 'North America', percent: 25 },
      { label: 'Europe (EU)', percent: 19 },
      { label: 'United Kingdom', percent: 7 },
    ],
    ageBrackets: [
      { label: '18–24', percent: 28 },
      { label: '25–34', percent: 48 },
      { label: '35–44', percent: 18 },
      { label: '45+', percent: 6 },
    ],
    genderSplit: { female: 42, male: 55, other: 3 },
    audienceSegments: ['Design Enthusiasts', 'Urban Commuters', 'Podcast Listeners', 'Jazz & Lo-Fi Fans'],
    platforms: [
      { platform: 'SoundCloud', handle: '@kaitoaudio', followers: 41000, engagementRate: 5.3, avgViews: 13200 },
      { platform: 'Spotify', handle: 'Kaito Takahashi', followers: 23000, engagementRate: 4.8, avgViews: 8900 },
    ],
    rateMinUsd: 350,
    rateMaxUsd: 2000,
    avgRateUsd: 950,
    estCpmUsd: 11.9,
    emvMultiplier: 2.7,
    turnaroundDays: 5,
    pastBrandsCount: 19,
    repeatHireRate: 86,
  },
};

export function getCreatorAnalyticsProfiles(): CreatorAnalyticsProfile[] {
  return PUBLIC_PROFILES.filter((p) => p.family === 'creative').map((profile) => {
    const seed = CREATOR_ANALYTICS_SEED[profile.username.toLowerCase()] ?? {
      regions: ['Global'],
      deliverables: profile.specialties ?? ['Vertical Video (9:16)', 'Product Stills'],
      verified: false,
      tierLabel: 'Micro' as const,
      totalFollowers: 45000,
      monthlyReach: 120000,
      engagementRate: 4.5,
      avgViews: 12000,
      audienceAuthenticity: 94,
      completionRate: 70,
      topRegions: [{ label: 'Global', percent: 100 }],
      ageBrackets: [
        { label: '18–24', percent: 30 },
        { label: '25–34', percent: 45 },
        { label: '35–44', percent: 18 },
        { label: '45+', percent: 7 },
      ],
      genderSplit: { female: 50, male: 48, other: 2 },
      audienceSegments: profile.niches.slice(0, 3),
      platforms: [
        { platform: 'Instagram', handle: profile.handle, followers: 45000, engagementRate: 4.5, avgViews: 12000 },
      ],
      rateMinUsd: 400,
      rateMaxUsd: 1800,
      avgRateUsd: 950,
      estCpmUsd: 14.0,
      emvMultiplier: 2.5,
      turnaroundDays: 7,
      pastBrandsCount: 8,
      repeatHireRate: 70,
    };

    return {
      profile,
      username: profile.username,
      displayName: profile.displayName,
      subtype: profile.subtype,
      subtypeLabel: SUBTYPE_LABELS[profile.subtype],
      avatarUrl: profile.avatarUrl,
      location: profile.location,
      languages: profile.languages,
      primaryCategory: profile.primaryCategory,
      categories: profile.categories,
      niches: [...profile.categories, ...profile.niches, ...profile.genres],
      ...seed,
    };
  });
}

export function getAnalyticsFilterOptions(creators: CreatorAnalyticsProfile[]) {
  const categories = new Set<string>();
  const regions = new Set<string>();
  const deliverables = new Set<string>();
  const platforms = new Set<string>();

  for (const c of creators) {
    categories.add(c.primaryCategory);
    for (const cat of c.categories) categories.add(cat);
    for (const r of c.regions) regions.add(r);
    for (const d of c.deliverables) deliverables.add(d);
    for (const p of c.platforms) platforms.add(p.platform);
  }

  return {
    categories: Array.from(categories).sort(),
    regions: Array.from(regions).sort(),
    deliverables: Array.from(deliverables).sort(),
    platforms: Array.from(platforms).sort(),
  };
}

export function computePartnershipKpis(p: BrandPartnership): ComputedPartnershipKpis {
  const { impressions, views, engagements, clicks, conversions, spendToDateUsd, revenueAttributedUsd } = p.metrics;
  const effectiveSpend = Math.max(0, spendToDateUsd || p.budgetUsd);
  const engagementRate = impressions > 0 ? (engagements / impressions) * 100 : 0;
  const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
  const cpm = impressions > 0 ? (effectiveSpend / impressions) * 1000 : 0;
  const cpc = clicks > 0 ? effectiveSpend / clicks : 0;
  const cpa = conversions > 0 ? effectiveSpend / conversions : 0;
  const roas = effectiveSpend > 0 ? revenueAttributedUsd / effectiveSpend : 0;
  // Standard EMV heuristic: ($0.012 per impression + $0.22 per engagement + $0.65 per click)
  const emv = impressions * 0.012 + engagements * 0.22 + clicks * 0.65 + (views * 0.004);
  const deliverableTotal = p.deliverables.length;
  const deliverableDone = p.deliverables.filter((d) => d.completed).length;
  const deliverablePercent = deliverableTotal > 0 ? Math.round((deliverableDone / deliverableTotal) * 100) : 0;

  return {
    engagementRate,
    ctr,
    cpm,
    cpc,
    cpa,
    roas,
    emv,
    deliverableDone,
    deliverableTotal,
    deliverablePercent,
  };
}

export function createDefaultPartnershipsState(): PartnershipsState {
  const creators = getCreatorAnalyticsProfiles();
  const maya = creators.find((c) => c.username === 'mayaokafor') ?? creators[0];
  const liam = creators.find((c) => c.username === 'liamchen') ?? creators[0];
  const sofia = creators.find((c) => c.username === 'sofiamendez') ?? creators[0];
  const tomas = creators.find((c) => c.username === 'tomasvega') ?? creators[0];

  return {
    partnerships: [
      {
        id: 'bp_maya_velo',
        reference: 'PRT-20418',
        brandName: 'Vélo Atelier',
        creatorUsername: maya.username,
        creatorName: maya.displayName,
        creatorAvatar: maya.avatarUrl,
        creatorCategory: maya.primaryCategory,
        campaignId: 'camp_seed_4',
        campaignTitle: 'Urban Commute Launch Film Cutdowns',
        status: 'active',
        budgetUsd: 1850,
        commissionRate: 15,
        startDate: '2026-12-08',
        endDate: '2027-01-14',
        notes: '3× vertical 9:16 launch cuts plus 12 natural daylight stills for EU paid social.',
        deliverables: [
          { id: 'd1', label: 'Creative script & storyboard approval', dueDate: '2026-12-12', completed: true },
          { id: 'd2', label: 'Launch Film Cut #1 (9:16, 30s)', dueDate: '2026-12-20', completed: true },
          { id: 'd3', label: '12× Daylight Product Stills', dueDate: '2026-12-27', completed: true },
          { id: 'd4', label: 'Launch Film Cuts #2 & #3 (15s hooks)', dueDate: '2027-01-08', completed: false },
        ],
        metrics: {
          impressions: 194500,
          views: 142800,
          engagements: 11280,
          clicks: 4120,
          conversions: 138,
          spendToDateUsd: 1480,
          revenueAttributedUsd: 6624,
        },
        snapshots: [
          { id: 's1', label: 'Wk 1', date: '2026-12-14', impressions: 36200, views: 25400, engagements: 2040, clicks: 720, conversions: 21, spendUsd: 380, revenueUsd: 1008 },
          { id: 's2', label: 'Wk 2', date: '2026-12-21', impressions: 71800, views: 54100, engagements: 4290, clicks: 1540, conversions: 49, spendUsd: 540, revenueUsd: 2352 },
          { id: 's3', label: 'Wk 3', date: '2026-12-28', impressions: 86500, views: 63300, engagements: 4950, clicks: 1860, conversions: 68, spendUsd: 560, revenueUsd: 3264 },
        ],
        updatedAt: '2026-12-29',
      },
      {
        id: 'bp_liam_northline',
        reference: 'PRT-20392',
        brandName: 'Northline Goods',
        creatorUsername: liam.username,
        creatorName: liam.displayName,
        creatorAvatar: liam.avatarUrl,
        creatorCategory: liam.primaryCategory,
        campaignId: 'camp_1',
        campaignTitle: 'Daylight Desk Setup Short-Form Series',
        status: 'completed',
        budgetUsd: 1200,
        commissionRate: 15,
        startDate: '2026-11-18',
        endDate: '2026-12-16',
        notes: 'Overhead desk walkthrough + YouTube hardware feature integrated with tracked link.',
        deliverables: [
          { id: 'd5', label: 'Overhead unboxing & setup video (16:9)', dueDate: '2026-11-28', completed: true },
          { id: 'd6', label: '2× Vertical short-form cutdowns', dueDate: '2026-12-06', completed: true },
          { id: 'd7', label: 'Final analytics & usage handoff', dueDate: '2026-12-16', completed: true },
        ],
        metrics: {
          impressions: 132400,
          views: 98200,
          engagements: 8210,
          clicks: 3340,
          conversions: 112,
          spendToDateUsd: 1200,
          revenueAttributedUsd: 5376,
        },
        snapshots: [
          { id: 's4', label: 'Wk 1', date: '2026-11-25', impressions: 28000, views: 21000, engagements: 1710, clicks: 650, conversions: 19, spendUsd: 300, revenueUsd: 912 },
          { id: 's5', label: 'Wk 2', date: '2026-12-02', impressions: 44100, views: 32900, engagements: 2840, clicks: 1150, conversions: 41, spendUsd: 400, revenueUsd: 1968 },
          { id: 's6', label: 'Wk 3', date: '2026-12-09', impressions: 35800, views: 26300, engagements: 2180, clicks: 940, conversions: 33, spendUsd: 300, revenueUsd: 1584 },
          { id: 's7', label: 'Wk 4', date: '2026-12-16', impressions: 24500, views: 18000, engagements: 1480, clicks: 600, conversions: 19, spendUsd: 200, revenueUsd: 912 },
        ],
        updatedAt: '2026-12-17',
      },
      {
        id: 'bp_sofia_solace',
        reference: 'PRT-20461',
        brandName: 'Solace Botanicals',
        creatorUsername: sofia.username,
        creatorName: sofia.displayName,
        creatorAvatar: sofia.avatarUrl,
        creatorCategory: sofia.primaryCategory,
        campaignId: 'camp_seed_3',
        campaignTitle: 'Bilingual Mineral SPF Routine Diaries',
        status: 'delivered',
        budgetUsd: 980,
        commissionRate: 15,
        startDate: '2026-12-05',
        endDate: '2027-01-04',
        notes: 'Bilingual ES/EN morning skincare routine diary + macro glass-bottle stills.',
        deliverables: [
          { id: 'd8', label: 'Bilingual routine diary (ES + EN)', dueDate: '2026-12-18', completed: true },
          { id: 'd9', label: '10× Macro texture stills', dueDate: '2026-12-24', completed: true },
          { id: 'd10', label: 'Final caption & disclosure check', dueDate: '2026-12-30', completed: true },
        ],
        metrics: {
          impressions: 96800,
          views: 74500,
          engagements: 6190,
          clicks: 2410,
          conversions: 89,
          spendToDateUsd: 980,
          revenueAttributedUsd: 4005,
        },
        snapshots: [
          { id: 's8', label: 'Wk 1', date: '2026-12-19', impressions: 41200, views: 31800, engagements: 2680, clicks: 980, conversions: 36, spendUsd: 490, revenueUsd: 1620 },
          { id: 's9', label: 'Wk 2', date: '2026-12-28', impressions: 55600, views: 42700, engagements: 3510, clicks: 1430, conversions: 53, spendUsd: 490, revenueUsd: 2385 },
        ],
        updatedAt: '2026-12-28',
      },
      {
        id: 'bp_tomas_blueharbor',
        reference: 'PRT-20488',
        brandName: 'Solace Botanicals',
        creatorUsername: tomas.username,
        creatorName: tomas.displayName,
        creatorAvatar: tomas.avatarUrl,
        creatorCategory: tomas.primaryCategory,
        campaignId: 'camp_2',
        campaignTitle: 'Midnight Echoes Sync Preview',
        status: 'invited',
        budgetUsd: 1150,
        commissionRate: 15,
        startDate: '2027-01-06',
        endDate: '2027-01-27',
        notes: 'Custom 30s & 60s ambient stems for daylight skincare launch film.',
        deliverables: [
          { id: 'd11', label: 'Initial 2 sonic mood sketches', dueDate: '2027-01-12', completed: false },
          { id: 'd12', label: 'Final mastered stems (WAV)', dueDate: '2027-01-22', completed: false },
        ],
        metrics: {
          impressions: 0,
          views: 0,
          engagements: 0,
          clicks: 0,
          conversions: 0,
          spendToDateUsd: 0,
          revenueAttributedUsd: 0,
        },
        snapshots: [],
        updatedAt: '2026-12-29',
      },
    ],
  };
}

export function loadPartnershipsState(): PartnershipsState {
  if (typeof window === 'undefined') return createDefaultPartnershipsState();
  try {
    const raw = window.localStorage.getItem(PARTNERSHIPS_STORAGE_KEY);
    if (!raw) return createDefaultPartnershipsState();
    const parsed = JSON.parse(raw) as Partial<PartnershipsState>;
    if (!Array.isArray(parsed.partnerships)) return createDefaultPartnershipsState();
    return { partnerships: parsed.partnerships };
  } catch {
    return createDefaultPartnershipsState();
  }
}

export function savePartnershipsState(state: PartnershipsState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PARTNERSHIPS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function buildCriteriaFromCampaign(campaign: CampaignItem): CampaignMatchCriteria {
  const isMusic = campaign.type.toLowerCase().includes('music') || campaign.ownerType === 'Musician';
  const titleLow = campaign.title.toLowerCase();
  let category = isMusic ? 'Original Music' : 'Video Production';
  if (titleLow.includes('skincare') || titleLow.includes('spf')) category = 'Skincare & Wellness';
  if (titleLow.includes('desk') || titleLow.includes('hardware') || titleLow.includes('tech')) category = 'Hardware & Tech';

  return {
    campaignId: campaign.id,
    title: campaign.title,
    category,
    region: 'Europe',
    budgetUsd: Math.max(600, Math.round(campaign.escrowTotalUsd * 0.9)),
    minEngagementRate: 4.5,
    deliverableFormat: isMusic ? 'Sync-Ready Stems' : 'Vertical Video (9:16)',
    niches: isMusic
      ? ['Ambient', 'Editorial Soundtracks', 'Sound Design']
      : ['Product Storytelling', 'Consumer Tech', 'Minimalist Home', 'Clean Beauty'],
  };
}

export function scoreCreatorsForCampaign(
  creators: CreatorAnalyticsProfile[],
  criteria: CampaignMatchCriteria,
): CreatorCampaignMatch[] {
  const matches = creators.map((creator) => {
    const matchedSignals: string[] = [];

    // 1. Audience Analytics fit (engagement vs min target, authenticity, reach efficiency)
    const engDelta = creator.engagementRate - criteria.minEngagementRate;
    const audienceScore = Math.round(
      Math.max(
        42,
        Math.min(
          99,
          72 + engDelta * 7 + (creator.audienceAuthenticity - 92) * 2.2 + (creator.verified ? 4 : 0),
        ),
      ),
    );
    if (creator.engagementRate >= criteria.minEngagementRate) {
      matchedSignals.push(`${creator.engagementRate.toFixed(1)}% ER (meets target)`);
    }

    // 2. Category & Niche fit
    const targetCatLow = criteria.category.toLowerCase();
    const catExact =
      criteria.category === 'all' ||
      creator.primaryCategory.toLowerCase() === targetCatLow ||
      creator.categories.some((c) => c.toLowerCase() === targetCatLow);
    const catPartial =
      !catExact &&
      creator.categories.some(
        (c) => c.toLowerCase().includes(targetCatLow.split(' ')[0]) || targetCatLow.includes(c.toLowerCase().split(' ')[0]),
      );
    const nicheOverlap = creator.niches.filter((n) =>
      criteria.niches.some((tn) => tn.toLowerCase() === n.toLowerCase() || n.toLowerCase().includes(tn.toLowerCase().split(' ')[0])),
    );
    const categoryScore = Math.round(
      Math.max(
        38,
        Math.min(99, (catExact ? 84 : catPartial ? 66 : 48) + Math.min(15, nicheOverlap.length * 6)),
      ),
    );
    if (catExact && criteria.category !== 'all') matchedSignals.push(creator.primaryCategory);
    else if (nicheOverlap[0]) matchedSignals.push(nicheOverlap[0]);

    // 3. Deliverable & Format fit
    const delivExact =
      criteria.deliverableFormat === 'all' ||
      creator.deliverables.some((d) => d.toLowerCase() === criteria.deliverableFormat.toLowerCase());
    const delivPartial =
      !delivExact &&
      creator.deliverables.some((d) =>
        d.toLowerCase().includes(criteria.deliverableFormat.toLowerCase().split(' ')[0]),
      );
    const deliverableScore = delivExact ? 95 : delivPartial ? 74 : 48;
    if (delivExact && criteria.deliverableFormat !== 'all') matchedSignals.push(criteria.deliverableFormat);

    // 4. Geographic & Market overlap
    const geoExact =
      criteria.region === 'all' ||
      creator.regions.some((r) => r.toLowerCase() === criteria.region.toLowerCase()) ||
      creator.topRegions.some((r) => r.label.toLowerCase().includes(criteria.region.toLowerCase()));
    const geographyScore = geoExact ? 92 : 58;
    if (geoExact && criteria.region !== 'all') matchedSignals.push(`${criteria.region} reach`);

    // 5. Budget & CPM efficiency
    const inRange = criteria.budgetUsd >= creator.rateMinUsd && criteria.budgetUsd <= creator.rateMaxUsd * 1.15;
    const closeAbove = criteria.budgetUsd > creator.rateMaxUsd * 1.15;
    const ratio = criteria.budgetUsd / Math.max(1, creator.avgRateUsd);
    let budgetScore = 90;
    if (inRange) {
      budgetScore = Math.round(Math.min(98, 84 + (1 - Math.min(1, Math.abs(1 - ratio))) * 14));
      matchedSignals.push(`Within $${creator.rateMinUsd.toLocaleString()}–$${creator.rateMaxUsd.toLocaleString()}`);
    } else if (closeAbove) {
      budgetScore = 76;
    } else {
      const deficit = (creator.rateMinUsd - criteria.budgetUsd) / Math.max(1, creator.rateMinUsd);
      budgetScore = Math.round(Math.max(38, 72 - deficit * 55));
    }

    const dimensions: CreatorMatchDimension[] = [
      { key: 'audience', label: 'Audience Analytics', score: audienceScore, note: `${creator.engagementRate.toFixed(1)}% ER · ${creator.audienceAuthenticity}% authentic` },
      { key: 'category', label: 'Professional Category', score: categoryScore, note: `${creator.primaryCategory}` },
      { key: 'deliverable', label: 'Deliverable Format', score: deliverableScore, note: creator.deliverables.slice(0, 2).join(', ') },
      { key: 'geography', label: 'Market Geography', score: geographyScore, note: creator.regions.slice(0, 2).join(', ') },
      { key: 'budget', label: 'Budget & CPM Fit', score: budgetScore, note: `$${creator.rateMinUsd.toLocaleString()}–$${creator.rateMaxUsd.toLocaleString()} · $${creator.estCpmUsd.toFixed(1)} CPM` },
    ];

    const overallScore = Math.round(
      audienceScore * 0.25 +
        categoryScore * 0.25 +
        deliverableScore * 0.18 +
        geographyScore * 0.14 +
        budgetScore * 0.18,
    );

    const fitLabel: 'Strong Fit' | 'Good Fit' | 'Partial Fit' =
      overallScore >= 82 ? 'Strong Fit' : overallScore >= 68 ? 'Good Fit' : 'Partial Fit';

    const estCampaignImpressions = Math.round(
      Math.min(creator.monthlyReach * 0.65, (criteria.budgetUsd / Math.max(6, creator.estCpmUsd)) * 1000),
    );
    const estCampaignCpm = estCampaignImpressions > 0 ? (criteria.budgetUsd / estCampaignImpressions) * 1000 : creator.estCpmUsd;
    const estCampaignEmv = Math.round(criteria.budgetUsd * creator.emvMultiplier);

    return {
      creator,
      overallScore,
      fitLabel,
      dimensions,
      matchedSignals: matchedSignals.slice(0, 4),
      estCampaignImpressions,
      estCampaignCpm,
      estCampaignEmv,
    };
  });

  return matches.sort((a, b) => b.overallScore - a.overallScore);
}

export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(value >= 100_000 ? 0 : 1)}K`;
  return Math.round(value).toString();
}

export function exportPartnershipsCsv(partnerships: BrandPartnership[]): string {
  const header = [
    'Reference',
    'Brand',
    'Creator',
    'Category',
    'Campaign',
    'Status',
    'Budget USD',
    'Spend To Date USD',
    'Impressions',
    'Views',
    'Engagements',
    'Engagement Rate %',
    'Clicks',
    'Conversions',
    'Revenue Attributed USD',
    'ROAS',
    'CPM USD',
    'EMV USD',
  ];
  const rows = partnerships.map((p) => {
    const k = computePartnershipKpis(p);
    return [
      p.reference,
      p.brandName,
      p.creatorName,
      p.creatorCategory,
      p.campaignTitle,
      p.status,
      p.budgetUsd.toFixed(2),
      p.metrics.spendToDateUsd.toFixed(2),
      p.metrics.impressions,
      p.metrics.views,
      p.metrics.engagements,
      k.engagementRate.toFixed(2),
      p.metrics.clicks,
      p.metrics.conversions,
      p.metrics.revenueAttributedUsd.toFixed(2),
      k.roas.toFixed(2),
      k.cpm.toFixed(2),
      k.emv.toFixed(2),
    ].map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',');
  });
  return [header.join(','), ...rows].join('\n');
}
