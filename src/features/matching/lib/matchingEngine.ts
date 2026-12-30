/**
 * UGCFYP — Matching & Opportunity Recommendations Engine
 *
 * Deterministic client-side compatibility engine powering all 6 matching lanes
 * plus personalized Opportunity Recommendations across 5 explicit dimensions:
 * 1. Audience compatibility
 * 2. Geographic compatibility
 * 3. Budget compatibility
 * 4. Niche compatibility
 * 5. Deliverable compatibility
 *
 * Strictly uses public demonstration profiles and local preview state.
 * No external API calls, no private email/secret leakage, no AI claims.
 */

import { PUBLIC_PROFILES, SUBTYPE_LABELS } from '@/src/features/discovery/data/profiles';
import type { MockAccountSession } from '@/src/features/auth/lib/authSession';
import type { CampaignItem, CommerceListingItem, PlatformDomainsState } from '@/src/features/platform/lib/platformDomains';
import type { ProfileSubtype, PublicProfile } from '@/src/types/discovery';

export type MatchingLane =
  | 'opportunities'
  | 'brand_creator'
  | 'campaign_creator'
  | 'musician_brand'
  | 'agency_brand'
  | 'label_artist'
  | 'product_creator';

export type CompatibilityDimensionKey =
  | 'audience'
  | 'geographic'
  | 'budget'
  | 'niche'
  | 'deliverable';

export interface CompatibilityWeights {
  audience: number;
  geographic: number;
  budget: number;
  niche: number;
  deliverable: number;
}

export interface DimensionResult {
  key: CompatibilityDimensionKey;
  label: string;
  shortLabel: string;
  score: number; // 0-100
  summary: string;
  matchedSignals: string[];
  gapNote?: string;
}

export interface MatchParticipant {
  id: string;
  kind: 'profile' | 'campaign' | 'product';
  title: string;
  subtitle: string;
  username?: string;
  avatarUrl?: string;
  location: string;
  regions: string[];
  languages: string[];
  niches: string[];
  deliverables: string[];
  audienceTags: string[];
  audienceReachLabel: string;
  budgetMinUsd: number;
  budgetMaxUsd: number;
  metaLabel?: string;
  isFromUserAccount?: boolean;
}

export interface MatchRecord {
  id: string;
  lane: Exclude<MatchingLane, 'opportunities'>;
  laneLabel: string;
  title: string;
  left: MatchParticipant;
  right: MatchParticipant;
  overallScore: number;
  strength: 'Strong Fit' | 'Good Fit' | 'Partial Fit';
  dimensions: Record<CompatibilityDimensionKey, DimensionResult>;
  highlights: string[];
  gaps: string[];
  recommendedActionLabel: string;
  opportunityContext?: string;
  targetRoute?: 'profile' | 'campaigns' | 'marketplace';
  isUserRelevant: boolean;
}

export interface MatchingFilters {
  query: string;
  minScore: number;
  region: string;
  budgetBand: 'all' | 'under_500' | '500_2000' | '2000_5000' | '5000_plus';
  niche: string;
  deliverable: string;
  sortBy: 'overall' | CompatibilityDimensionKey;
}

export interface MatchActionState {
  shortlistedIds: string[];
  dismissedIds: string[];
  sentIntroIds: string[];
}

export const MATCHING_PREFS_STORAGE_KEY = 'ugcfyp_matching_prefs_v1';
export const MATCHING_ACTIONS_STORAGE_KEY = 'ugcfyp_matching_actions_v1';

export const DEFAULT_WEIGHTS: CompatibilityWeights = {
  audience: 22,
  geographic: 18,
  budget: 20,
  niche: 22,
  deliverable: 18,
};

export const DEFAULT_MATCHING_FILTERS: MatchingFilters = {
  query: '',
  minScore: 0,
  region: 'all',
  budgetBand: 'all',
  niche: 'all',
  deliverable: 'all',
  sortBy: 'overall',
};

export const DIMENSION_META: Record<
  CompatibilityDimensionKey,
  { label: string; shortLabel: string; description: string }
> = {
  audience: {
    label: 'Audience compatibility',
    shortLabel: 'Audience',
    description: 'Shared demographics, buyer/listener segments, languages, and reach tier.',
  },
  geographic: {
    label: 'Geographic compatibility',
    shortLabel: 'Geography',
    description: 'Overlap across base cities, production markets, and distribution regions.',
  },
  budget: {
    label: 'Budget compatibility',
    shortLabel: 'Budget',
    description: 'Alignment between campaign/product spend range and talent or partner rates.',
  },
  niche: {
    label: 'Niche compatibility',
    shortLabel: 'Niche',
    description: 'Overlap across categories, creative niches, genres, and catalog focus.',
  },
  deliverable: {
    label: 'Deliverable compatibility',
    shortLabel: 'Deliverables',
    description: 'Match between requested formats, rights scope, and production capabilities.',
  },
};

export const MATCHING_LANES: Array<{
  id: MatchingLane;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    id: 'opportunities',
    label: 'Opportunity recommendations',
    shortLabel: 'Opportunities',
    description: 'Ranked collaboration opportunities tailored to your account type and compatibility criteria.',
  },
  {
    id: 'brand_creator',
    label: 'Brand-creator matching',
    shortLabel: 'Brand ↔ Creator',
    description: 'Pairs consumer brands with visual storytellers and UGC directors based on fit.',
  },
  {
    id: 'campaign_creator',
    label: 'Campaign-creator matching',
    shortLabel: 'Campaign ↔ Creator',
    description: 'Matches active campaign briefs directly with creators who fit deliverables, budget, and niche.',
  },
  {
    id: 'musician_brand',
    label: 'Musician-brand matching',
    shortLabel: 'Musician ↔ Brand',
    description: 'Connects independent composers, vocalists, and producers with brands seeking sonic identity and sync.',
  },
  {
    id: 'agency_brand',
    label: 'Agency-brand matching',
    shortLabel: 'Agency ↔ Brand',
    description: 'Aligns creative agencies and talent houses with brands launching cross-market productions.',
  },
  {
    id: 'label_artist',
    label: 'Record label & artist matching',
    shortLabel: 'Label ↔ Artist',
    description: 'Matches independent record labels with artists sharing catalog focus, genre, and regional reach.',
  },
  {
    id: 'product_creator',
    label: 'Product-creator matching',
    shortLabel: 'Product ↔ Creator',
    description: 'Pairs specific brand products and digital offerings with creators suited to demonstrate them.',
  },
];

interface ProfileSignalMeta {
  regions: string[];
  audienceTags: string[];
  audienceReachLabel: string;
  budgetMinUsd: number;
  budgetMaxUsd: number;
  deliverables: string[];
  keywords: string[];
}

const PROFILE_SIGNAL_MAP: Record<string, ProfileSignalMeta> = {
  // Creators
  mayaokafor: {
    regions: ['UK', 'Europe', 'West Africa'],
    audienceTags: ['Design Enthusiasts', 'Young Professionals', 'Eco-Conscious Shoppers', 'Tech Buyers'],
    audienceReachLabel: '65K–110K organic reach',
    budgetMinUsd: 600,
    budgetMaxUsd: 2800,
    deliverables: ['Vertical Video (9:16)', 'Product Stills', 'Launch Films', 'Script & Hook'],
    keywords: ['video', 'product', 'minimalist', 'home', 'fashion', 'tech', 'design', 'skincare', 'travel', 'daylight', 'storytelling'],
  },
  liamchen: {
    regions: ['North America', 'Asia-Pacific'],
    audienceTags: ['Tech Buyers', 'Remote Workers', 'Audio Producers', 'Industrial Design Fans'],
    audienceReachLabel: '45K–85K organic reach',
    budgetMinUsd: 450,
    budgetMaxUsd: 2200,
    deliverables: ['Explainer Video', 'Unboxing & Review', 'Product Stills', 'Long-Form Demo'],
    keywords: ['hardware', 'tech', 'audio', 'desk', 'software', 'carry', 'commute', 'bag', 'daypack', 'unboxing', 'walkthrough', 'review'],
  },
  sofiamendez: {
    regions: ['Europe', 'UK', 'Latin America'],
    audienceTags: ['Clean Beauty Buyers', 'Wellness Audience', 'Eco-Conscious Shoppers', 'Bilingual ES/EN'],
    audienceReachLabel: '55K–95K organic reach',
    budgetMinUsd: 400,
    budgetMaxUsd: 1900,
    deliverables: ['Vertical Video (9:16)', 'Routine Diaries', 'Product Stills', 'Bilingual Voiceover'],
    keywords: ['skincare', 'beauty', 'botanical', 'clean', 'wellness', 'refillable', 'routine', 'editorial', 'daylight', 'lifestyle'],
  },

  // Musicians
  tomasvega: {
    regions: ['Europe', 'UK', 'North America'],
    audienceTags: ['Film & Design Listeners', 'Editorial Audiences', 'Electronic Music Fans', 'Ambient Listeners'],
    audienceReachLabel: '38K monthly listeners',
    budgetMinUsd: 400,
    budgetMaxUsd: 2500,
    deliverables: ['Sync-Ready Stems', 'Original Composition', 'Sonic Logo', 'Instrumental Cuts'],
    keywords: ['ambient', 'downtempo', 'electronic', 'sync', 'score', 'editorial', 'minimal', 'film', 'soundtrack', 'design', 'analog'],
  },
  amaraosei: {
    regions: ['UK', 'Europe', 'West Africa', 'North America'],
    audienceTags: ['Indie Culture Listeners', 'Lifestyle & Fashion Fans', 'Acoustic Live Fans', 'Soul & R&B Listeners'],
    audienceReachLabel: '52K monthly listeners',
    budgetMinUsd: 500,
    budgetMaxUsd: 3000,
    deliverables: ['Vocal Feature', 'Live Session Video', 'Sync-Ready Stems', 'Acoustic Cuts'],
    keywords: ['neo-soul', 'r&b', 'alt-pop', 'vocal', 'acoustic', 'editorial', 'lifestyle', 'beauty', 'fashion', 'storytelling', 'live'],
  },
  kaitoaudio: {
    regions: ['Japan', 'Asia-Pacific', 'North America', 'Europe'],
    audienceTags: ['Design Enthusiasts', 'Urban Commuters', 'Podcast Listeners', 'Jazz & Lo-Fi Fans'],
    audienceReachLabel: '41K monthly listeners',
    budgetMinUsd: 350,
    budgetMaxUsd: 2000,
    deliverables: ['Sonic Logo', 'Sync-Ready Stems', 'Short-Form Audio Cues', 'Instrumental Cuts'],
    keywords: ['nu-jazz', 'lo-fi', 'instrumental', 'jazz', 'architecture', 'podcast', 'design', 'urban', 'mobility', 'travel', 'minimal'],
  },

  // Brands
  solacebotanicals: {
    regions: ['Europe', 'North America', 'UK'],
    audienceTags: ['Clean Beauty Buyers', 'Eco-Conscious Shoppers', 'Wellness Audience', 'Design Enthusiasts'],
    audienceReachLabel: 'Nordic + EU DTC base',
    budgetMinUsd: 500,
    budgetMaxUsd: 3200,
    deliverables: ['Vertical Video (9:16)', 'Product Stills', 'Routine Diaries', 'Bilingual Voiceover', 'Sync-Ready Stems', 'Creative Strategy'],
    keywords: ['skincare', 'beauty', 'botanical', 'clean', 'refillable', 'daylight', 'editorial', 'minimal', 'wellness', 'lifestyle', 'ambient'],
  },
  northlinegoods: {
    regions: ['North America', 'Europe', 'Japan'],
    audienceTags: ['Remote Workers', 'Tech Buyers', 'Urban Commuters', 'Industrial Design Fans'],
    audienceReachLabel: 'US + EU commuter base',
    budgetMinUsd: 400,
    budgetMaxUsd: 4500,
    deliverables: ['Unboxing & Review', 'Explainer Video', 'Vertical Video (9:16)', 'Product Stills', 'Long-Form Demo', 'Sync-Ready Stems', 'Production Management'],
    keywords: ['carry', 'commute', 'travel', 'hardware', 'desk', 'tech', 'modular', 'bag', 'daypack', 'product', 'unboxing', 'jazz', 'lo-fi'],
  },
  veloatelier: {
    regions: ['Europe', 'UK', 'Benelux'],
    audienceTags: ['Urban Commuters', 'Design Enthusiasts', 'Eco-Conscious Shoppers', 'Young Professionals'],
    audienceReachLabel: 'EU mobility & apparel base',
    budgetMinUsd: 600,
    budgetMaxUsd: 3800,
    deliverables: ['Launch Films', 'Vertical Video (9:16)', 'Product Stills', 'Sonic Logo', 'Creative Strategy', 'Cross-Market Casting'],
    keywords: ['mobility', 'cycling', 'apparel', 'outerwear', 'fashion', 'urban', 'travel', 'architecture', 'editorial', 'electronic', 'minimal', 'film'],
  },

  // Agencies
  meridiancollective: {
    regions: ['Europe', 'Asia-Pacific', 'North America', 'UK'],
    audienceTags: ['Design Enthusiasts', 'Eco-Conscious Shoppers', 'Global DTC Brands', 'Young Professionals'],
    audienceReachLabel: 'Multi-market studio roster',
    budgetMinUsd: 2000,
    budgetMaxUsd: 12000,
    deliverables: ['Creative Strategy', 'Cross-Market Casting', 'Launch Films', 'Production Management', 'Multilingual Adaptation'],
    keywords: ['strategy', 'design', 'launch', 'cross-border', 'hospitality', 'multilingual', 'editorial', 'fashion', 'beauty', 'mobility', 'film'],
  },
  harborcreative: {
    regions: ['Europe', 'UK', 'Iberia'],
    audienceTags: ['Lifestyle & Fashion Fans', 'Eco-Conscious Shoppers', 'Hospitality Guests', 'Design Enthusiasts'],
    audienceReachLabel: 'EU boutique production hub',
    budgetMinUsd: 1200,
    budgetMaxUsd: 6500,
    deliverables: ['Launch Films', 'Product Stills', 'Production Management', 'Seasonal Asset Library'],
    keywords: ['hospitality', 'culinary', 'lifestyle', 'editorial', 'beauty', 'botanical', 'storytelling', 'europe', 'photography'],
  },
  kinetiktalent: {
    regions: ['North America', 'Europe', 'UK'],
    audienceTags: ['Tech Buyers', 'Remote Workers', 'Audio Producers', 'Film & Design Listeners'],
    audienceReachLabel: '12 represented creators/composers',
    budgetMinUsd: 1500,
    budgetMaxUsd: 8000,
    deliverables: ['Cross-Market Casting', 'Usage Rights Structuring', 'Creative Strategy', 'Production Management'],
    keywords: ['tech', 'hardware', 'carry', 'commute', 'audio', 'licensing', 'creator', 'composer', 'film', 'review', 'nordic'],
  },

  // Record Labels
  blueharborrecords: {
    regions: ['Europe', 'North America', 'UK', 'Japan'],
    audienceTags: ['Ambient Listeners', 'Electronic Music Fans', 'Film & Design Listeners', 'Editorial Audiences'],
    audienceReachLabel: '40+ release catalog',
    budgetMinUsd: 600,
    budgetMaxUsd: 4000,
    deliverables: ['Catalog Distribution', 'Sync-Ready Stems', 'Publishing Admin', 'Master Licensing'],
    keywords: ['ambient', 'downtempo', 'electronic', 'classical', 'piano', 'film', 'soundtrack', 'instrumental', 'europe', 'editorial', 'stem'],
  },
  meridiansoundgroup: {
    regions: ['Japan', 'UK', 'Europe', 'Asia-Pacific'],
    audienceTags: ['Jazz & Lo-Fi Fans', 'Soul & R&B Listeners', 'Acoustic Live Fans', 'Design Enthusiasts'],
    audienceReachLabel: '28+ catalog releases',
    budgetMinUsd: 500,
    budgetMaxUsd: 3500,
    deliverables: ['Catalog Distribution', 'Vinyl & Digital Pressing', 'Sync-Ready Stems', 'Artist Development'],
    keywords: ['nu-jazz', 'neo-soul', 'lo-fi', 'jazz', 'r&b', 'instrumental', 'vocal', 'live', 'tokyo', 'london', 'studio', 'analog'],
  },
};

interface ProductOpportunity {
  id: string;
  brandUsername: string;
  brandName: string;
  brandAvatar: string;
  productTitle: string;
  category: string;
  location: string;
  regions: string[];
  languages: string[];
  niches: string[];
  deliverables: string[];
  audienceTags: string[];
  audienceReachLabel: string;
  budgetMinUsd: number;
  budgetMaxUsd: number;
  summary: string;
  keywords: string[];
}

const SEEDED_PRODUCT_OPPORTUNITIES: ProductOpportunity[] = [
  {
    id: 'prod_solace_refill',
    brandUsername: 'solacebotanicals',
    brandName: 'Solace Botanicals',
    brandAvatar: '/src/assets/images/banner_brand_studio_1798391812141.jpg',
    productTitle: 'Refillable Botanical Serum Kit',
    category: 'Clean Skincare',
    location: 'Copenhagen, Denmark',
    regions: ['Europe', 'UK', 'North America'],
    languages: ['English', 'Spanish', 'Danish'],
    niches: ['Clean Beauty', 'Botanical Care', 'Minimalist Home', 'Refillable Packaging'],
    deliverables: ['Vertical Video (9:16)', 'Routine Diaries', 'Product Stills', 'Bilingual Voiceover'],
    audienceTags: ['Clean Beauty Buyers', 'Eco-Conscious Shoppers', 'Wellness Audience'],
    audienceReachLabel: 'DTC Launch · Q1 2027',
    budgetMinUsd: 500,
    budgetMaxUsd: 1800,
    summary: 'Frosted glass refillable serum designed for morning skincare routines and natural daylight texture shots.',
    keywords: ['skincare', 'beauty', 'botanical', 'refillable', 'routine', 'editorial', 'daylight'],
  },
  {
    id: 'prod_northline_transit',
    brandUsername: 'northlinegoods',
    brandName: 'Northline Goods',
    brandAvatar: '/src/assets/images/stage1_hero_collective_1798391812495.jpg',
    productTitle: 'Transit 22L Modular Daypack',
    category: 'Everyday Carry',
    location: 'Seattle, USA',
    regions: ['North America', 'Europe', 'Japan'],
    languages: ['English'],
    niches: ['Everyday Carry', 'Remote Work', 'Consumer Tech', 'Travel Gear'],
    deliverables: ['Unboxing & Review', 'Explainer Video', 'Product Stills', 'Long-Form Demo'],
    audienceTags: ['Remote Workers', 'Tech Buyers', 'Urban Commuters'],
    audienceReachLabel: 'Flagship Product Drop',
    budgetMinUsd: 600,
    budgetMaxUsd: 2400,
    summary: 'Weatherproof recycled-canvas commuter pack with removable camera and audio field-kit inserts.',
    keywords: ['carry', 'daypack', 'travel', 'hardware', 'tech', 'modular', 'unboxing', 'desk'],
  },
  {
    id: 'prod_velo_trench',
    brandUsername: 'veloatelier',
    brandName: 'Vélo Atelier',
    brandAvatar: '/src/assets/images/workspace_creative_showcase_1798386109665.jpg',
    productTitle: 'Canal 3L Rain Trench',
    category: 'Urban Mobility Apparel',
    location: 'Amsterdam, Netherlands',
    regions: ['Europe', 'UK', 'Benelux'],
    languages: ['English', 'Dutch', 'French'],
    niches: ['Urban Cycling', 'Sustainable Fashion', 'City Travel', 'Technical Menswear'],
    deliverables: ['Launch Films', 'Vertical Video (9:16)', 'Product Stills'],
    audienceTags: ['Urban Commuters', 'Design Enthusiasts', 'Young Professionals'],
    audienceReachLabel: 'Autumn / Winter Lookbook',
    budgetMinUsd: 700,
    budgetMaxUsd: 2900,
    summary: 'Architectural waterproof commuter shell built for bicycle-to-studio transitions across European cities.',
    keywords: ['cycling', 'outerwear', 'apparel', 'fashion', 'urban', 'travel', 'editorial'],
  },
];

interface CampaignBriefMeta {
  regions: string[];
  languages: string[];
  niches: string[];
  deliverableFormats: string[];
  audienceTags: string[];
  budgetMinUsd: number;
  budgetMaxUsd: number;
  location: string;
}

const DEFAULT_CAMPAIGN_BRIEFS: Array<CampaignItem & CampaignBriefMeta> = [
  {
    id: 'camp_seed_1',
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
    location: 'Seattle, USA',
    regions: ['North America', 'Europe', 'UK'],
    languages: ['English'],
    niches: ['Everyday Carry', 'Consumer Tech', 'Minimalist Home', 'Remote Work'],
    deliverableFormats: ['Vertical Video (9:16)', 'Product Stills', 'Explainer Video'],
    audienceTags: ['Remote Workers', 'Tech Buyers', 'Design Enthusiasts'],
    budgetMinUsd: 550,
    budgetMaxUsd: 1600,
  },
  {
    id: 'camp_seed_2',
    reference: 'CMP-10488',
    title: 'Midnight Echoes Visual Loop & Sync Brief',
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
    location: 'Amsterdam, Netherlands',
    regions: ['Europe', 'UK', 'Japan'],
    languages: ['English', 'Dutch'],
    niches: ['Ambient', 'Editorial Soundtracks', 'Film Soundtracks', 'Architecture Films'],
    deliverableFormats: ['Sync-Ready Stems', 'Instrumental Cuts', 'Live Session Video', 'Original Composition'],
    audienceTags: ['Ambient Listeners', 'Film & Design Listeners', 'Editorial Audiences'],
    budgetMinUsd: 700,
    budgetMaxUsd: 2100,
  },
  {
    id: 'camp_seed_3',
    reference: 'CMP-10514',
    title: 'Bilingual Mineral SPF Routine Diaries',
    ownerHandle: 'solacebotanicals',
    ownerName: 'Solace Botanicals',
    ownerType: 'Brand',
    type: 'Tutorial & How-To',
    tier: 'Micro',
    deliverables: 3,
    durationDays: 18,
    baseCostUsd: 650,
    escrowTotalUsd: 1094.0,
    commissionRate: 15,
    status: 'active',
    summary: 'Calm ES/EN daily mineral SPF application diaries and macro glass-bottle photography.',
    applicants: [],
    location: 'Copenhagen, Denmark',
    regions: ['Europe', 'UK', 'Latin America'],
    languages: ['English', 'Spanish'],
    niches: ['Clean Beauty', 'Skincare & Wellness', 'Botanical Care', 'Slow Living'],
    deliverableFormats: ['Vertical Video (9:16)', 'Routine Diaries', 'Product Stills', 'Bilingual Voiceover'],
    audienceTags: ['Clean Beauty Buyers', 'Bilingual ES/EN', 'Wellness Audience'],
    budgetMinUsd: 650,
    budgetMaxUsd: 1950,
  },
  {
    id: 'camp_seed_4',
    reference: 'CMP-10562',
    title: 'Urban Commute Launch Film Cutdowns',
    ownerHandle: 'veloatelier',
    ownerName: 'Vélo Atelier',
    ownerType: 'Brand',
    type: 'Launch Spotlight',
    tier: 'Mid',
    deliverables: 4,
    durationDays: 28,
    baseCostUsd: 1100,
    escrowTotalUsd: 1820.0,
    commissionRate: 15,
    status: 'active',
    summary: '9:16 launch film cutdowns and street-level commuter portraits across wet-weather urban routes.',
    applicants: [],
    location: 'Amsterdam, Netherlands',
    regions: ['Europe', 'UK', 'Benelux'],
    languages: ['English', 'Dutch', 'French'],
    niches: ['Urban Cycling', 'Sustainable Fashion', 'City Travel', 'Product Storytelling'],
    deliverableFormats: ['Launch Films', 'Vertical Video (9:16)', 'Product Stills'],
    audienceTags: ['Urban Commuters', 'Young Professionals', 'Design Enthusiasts'],
    budgetMinUsd: 1100,
    budgetMaxUsd: 3000,
  },
];

function normalizeTokens(values: string[]): string[] {
  const out = new Set<string>();
  for (const val of values) {
    const clean = val.toLowerCase().trim();
    if (!clean) continue;
    out.add(clean);
    for (const part of clean.split(/[^a-z0-9]+/)) {
      if (part.length >= 3 && !['and', 'the', 'for', 'with', 'all'].includes(part)) {
        out.add(part);
      }
    }
  }
  return Array.from(out);
}

function overlapStats(a: string[], b: string[]): { ratio: number; matches: string[] } {
  const normA = normalizeTokens(a);
  const normB = new Set(normalizeTokens(b));
  const exactMatches: string[] = [];

  for (const item of a) {
    const low = item.toLowerCase().trim();
    if (b.some((x) => x.toLowerCase().trim() === low)) {
      if (!exactMatches.includes(item)) exactMatches.push(item);
    }
  }

  let hits = 0;
  for (const tok of normA) {
    if (normB.has(tok)) hits += 1;
  }
  const denom = Math.max(1, Math.min(normA.length, normB.size));
  const ratio = Math.min(1, hits / denom);

  if (exactMatches.length === 0) {
    for (const item of a) {
      const tokens = normalizeTokens([item]);
      if (tokens.some((t) => normB.has(t)) && !exactMatches.includes(item)) {
        exactMatches.push(item);
      }
    }
  }
  return { ratio, matches: exactMatches.slice(0, 4) };
}

function scoreBudgetOverlap(
  minA: number,
  maxA: number,
  minB: number,
  maxB: number,
): { score: number; summary: string; matchedSignals: string[]; gapNote?: string } {
  const lowA = Math.min(minA, maxA);
  const highA = Math.max(minA, maxA);
  const lowB = Math.min(minB, maxB);
  const highB = Math.max(minB, maxB);

  const overlapStart = Math.max(lowA, lowB);
  const overlapEnd = Math.min(highA, highB);

  const fmt = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

  if (overlapEnd >= overlapStart) {
    const overlapSpan = overlapEnd - overlapStart;
    const minSpan = Math.max(1, Math.min(highA - lowA, highB - lowB));
    const ratio = Math.min(1, overlapSpan / minSpan);
    const score = Math.round(78 + ratio * 22);
    return {
      score,
      summary: `Aligned spend window: ${fmt(overlapStart)}–${fmt(overlapEnd)}`,
      matchedSignals: [`Overlap ${fmt(overlapStart)}–${fmt(overlapEnd)}`, `Side A: ${fmt(lowA)}–${fmt(highA)}`],
    };
  }

  const gap = overlapStart - overlapEnd;
  const baseline = Math.max(highA, highB, 500);
  const penalty = Math.min(58, Math.round((gap / baseline) * 110));
  const score = Math.max(32, 74 - penalty);
  return {
    score,
    summary: `Budget ranges differ by ~${fmt(gap)}`,
    matchedSignals: [`Range A: ${fmt(lowA)}–${fmt(highA)}`, `Range B: ${fmt(lowB)}–${fmt(highB)}`],
    gapNote: `Confirm budget flexibility (~${fmt(gap)} gap between estimate bands).`,
  };
}

function computeCompatibility(
  left: MatchParticipant,
  right: MatchParticipant,
  weights: CompatibilityWeights,
): {
  dimensions: Record<CompatibilityDimensionKey, DimensionResult>;
  overallScore: number;
  strength: 'Strong Fit' | 'Good Fit' | 'Partial Fit';
  highlights: string[];
  gaps: string[];
} {
  // 1. Audience compatibility (tags + languages)
  const audTags = overlapStats(left.audienceTags, right.audienceTags);
  const langMatch = overlapStats(left.languages, right.languages);
  const audienceScore = Math.round(
    Math.min(99, Math.max(38, 42 + audTags.ratio * 38 + langMatch.ratio * 20)),
  );
  const audienceMatches = [...audTags.matches.slice(0, 2), ...langMatch.matches.slice(0, 2)];

  // 2. Geographic compatibility (regions + city/country)
  const regionMatch = overlapStats(left.regions, right.regions);
  const locMatch = overlapStats([left.location], [right.location]);
  const geographicScore = Math.round(
    Math.min(99, Math.max(36, 38 + regionMatch.ratio * 48 + locMatch.ratio * 14)),
  );
  const geoMatches = regionMatch.matches.length > 0 ? regionMatch.matches : locMatch.matches;

  // 3. Budget compatibility
  const budgetRes = scoreBudgetOverlap(
    left.budgetMinUsd,
    left.budgetMaxUsd,
    right.budgetMinUsd,
    right.budgetMaxUsd,
  );

  // 4. Niche compatibility
  const nicheMatch = overlapStats(left.niches, right.niches);
  const nicheScore = Math.round(Math.min(99, Math.max(35, 36 + nicheMatch.ratio * 63)));

  // 5. Deliverable compatibility
  const delivMatch = overlapStats(left.deliverables, right.deliverables);
  const deliverableScore = Math.round(Math.min(99, Math.max(38, 40 + delivMatch.ratio * 59)));

  const dimensions: Record<CompatibilityDimensionKey, DimensionResult> = {
    audience: {
      key: 'audience',
      label: 'Audience compatibility',
      shortLabel: 'Audience',
      score: audienceScore,
      summary:
        audienceMatches.length > 0
          ? `Shared audience & language signals: ${audienceMatches.join(', ')}`
          : 'Complementary audience reach — confirm target demographics.',
      matchedSignals: audienceMatches,
      gapNote:
        audienceScore < 68 ? 'Audience segments only partially overlap; review channel insights.' : undefined,
    },
    geographic: {
      key: 'geographic',
      label: 'Geographic compatibility',
      shortLabel: 'Geography',
      score: geographicScore,
      summary:
        geoMatches.length > 0
          ? `Active in shared markets: ${geoMatches.join(', ')}`
          : `Cross-region pairing (${left.location} ↔ ${right.location})`,
      matchedSignals: geoMatches,
      gapNote:
        geographicScore < 66 ? `Confirm remote shipping or time-zone handoff (${left.location} / ${right.location}).` : undefined,
    },
    budget: {
      key: 'budget',
      label: 'Budget compatibility',
      shortLabel: 'Budget',
      score: budgetRes.score,
      summary: budgetRes.summary,
      matchedSignals: budgetRes.matchedSignals,
      gapNote: budgetRes.gapNote,
    },
    niche: {
      key: 'niche',
      label: 'Niche compatibility',
      shortLabel: 'Niche',
      score: nicheScore,
      summary:
        nicheMatch.matches.length > 0
          ? `Aligned niches & themes: ${nicheMatch.matches.join(', ')}`
          : 'Adjacent category pairing — strong opportunity for fresh creative angle.',
      matchedSignals: nicheMatch.matches,
      gapNote:
        nicheScore < 62 ? 'Review past showcase work for category tone fit.' : undefined,
    },
    deliverable: {
      key: 'deliverable',
      label: 'Deliverable compatibility',
      shortLabel: 'Deliverables',
      score: deliverableScore,
      summary:
        delivMatch.matches.length > 0
          ? `Matched formats: ${delivMatch.matches.join(', ')}`
          : 'Check custom deliverable scope and usage rights before starting.',
      matchedSignals: delivMatch.matches,
      gapNote:
        deliverableScore < 66 ? 'Confirm exact asset ratios, cutdowns, and usage window.' : undefined,
    },
  };

  const weightTotal = Math.max(
    1,
    weights.audience + weights.geographic + weights.budget + weights.niche + weights.deliverable,
  );
  const overallScore = Math.round(
    (dimensions.audience.score * weights.audience +
      dimensions.geographic.score * weights.geographic +
      dimensions.budget.score * weights.budget +
      dimensions.niche.score * weights.niche +
      dimensions.deliverable.score * weights.deliverable) /
      weightTotal,
  );

  const strength: 'Strong Fit' | 'Good Fit' | 'Partial Fit' =
    overallScore >= 80 ? 'Strong Fit' : overallScore >= 64 ? 'Good Fit' : 'Partial Fit';

  const highlights: string[] = [];
  if (nicheMatch.matches[0]) highlights.push(`Niche: ${nicheMatch.matches[0]}`);
  if (geoMatches[0]) highlights.push(`Region: ${geoMatches[0]}`);
  if (delivMatch.matches[0]) highlights.push(`Format: ${delivMatch.matches[0]}`);
  if (langMatch.matches[0]) highlights.push(`Lang: ${langMatch.matches[0]}`);
  if (highlights.length === 0) highlights.push('Cross-category collaboration potential');

  const gaps = (Object.values(dimensions) as DimensionResult[])
    .map((d) => d.gapNote)
    .filter((g): g is string => Boolean(g))
    .slice(0, 2);

  return { dimensions, overallScore, strength, highlights: highlights.slice(0, 3), gaps };
}

function profileToParticipant(profile: PublicProfile): MatchParticipant {
  const meta = PROFILE_SIGNAL_MAP[profile.username.toLowerCase()] ?? {
    regions: profile.businessInfo?.serviceRegions ?? ['Europe', 'North America'],
    audienceTags: profile.niches.slice(0, 3),
    audienceReachLabel: 'Active public profile',
    budgetMinUsd: 500,
    budgetMaxUsd: 2500,
    deliverables: profile.specialties ?? profile.services ?? ['Vertical Video (9:16)', 'Product Stills'],
    keywords: [...profile.categories, ...profile.niches, ...profile.genres],
  };

  return {
    id: profile.id,
    kind: 'profile',
    title: profile.displayName,
    subtitle: `${SUBTYPE_LABELS[profile.subtype]} · ${profile.primaryCategory}`,
    username: profile.username,
    avatarUrl: profile.avatarUrl,
    location: profile.location,
    regions: meta.regions,
    languages: profile.languages,
    niches: [...profile.categories, ...profile.niches, ...profile.genres],
    deliverables: meta.deliverables,
    audienceTags: meta.audienceTags,
    audienceReachLabel: meta.audienceReachLabel,
    budgetMinUsd: meta.budgetMinUsd,
    budgetMaxUsd: meta.budgetMaxUsd,
    metaLabel: profile.handle,
  };
}

function userSessionToParticipant(session: MockAccountSession): MatchParticipant | null {
  const mode = session.capabilityState.activeProfessionalMode;
  if (!mode) return null;
  const subtype: ProfileSubtype =
    session.capabilityState.activeSubtype ??
    (mode === 'creative' ? 'creator' : mode === 'brand' ? 'brand' : mode === 'agency' ? 'agency' : 'record_label');

  const rateText = session.industryProfile?.creative?.rateRange ?? '';
  const numbers = rateText.match(/\d[\d,]*/g)?.map((n) => Number(n.replace(/,/g, ''))) ?? [];
  const budgetMinUsd = numbers[0] && numbers[0] >= 50 ? numbers[0] : mode === 'agency' ? 1800 : 500;
  const budgetMaxUsd =
    numbers[1] && numbers[1] > budgetMinUsd
      ? numbers[1]
      : mode === 'agency'
        ? 7500
        : mode === 'brand'
          ? 3500
          : 2200;

  const deliverables: string[] = [];
  if (mode === 'creative' && subtype === 'creator') {
    deliverables.push(
      ...(session.industryProfile?.creative?.creatorFormats ?? []),
      'Vertical Video (9:16)',
      'Product Stills',
    );
  } else if (mode === 'creative' && subtype === 'musician') {
    deliverables.push(
      ...(session.industryProfile?.creative?.musicianRoles ?? []),
      'Sync-Ready Stems',
      'Instrumental Cuts',
    );
  } else if (mode === 'agency') {
    deliverables.push(
      ...(session.industryProfile?.agency?.specialties ?? []),
      'Creative Strategy',
      'Production Management',
    );
  } else if (mode === 'record_label') {
    deliverables.push(
      ...(session.industryProfile?.record_label?.catalogFocus ?? []),
      'Catalog Distribution',
      'Sync-Ready Stems',
    );
  } else {
    deliverables.push(
      ...(session.industryProfile?.brand?.campaignFocus ?? []),
      'Vertical Video (9:16)',
      'Product Stills',
    );
  }

  const regions = session.industryProfile?.agency?.regionsServed
    ? session.industryProfile.agency.regionsServed.split(',').map((r) => r.trim()).filter(Boolean)
    : session.location
      ? [session.location, 'Europe', 'North America']
      : ['Global', 'Europe', 'North America'];

  return {
    id: `user_${session.uuid}`,
    kind: 'profile',
    title: session.displayName || 'Your Profile',
    subtitle: `${SUBTYPE_LABELS[subtype]} · Your Account`,
    username: session.username || undefined,
    avatarUrl: session.avatarUrl,
    location: session.location || 'Remote / Global',
    regions,
    languages: session.languages.length > 0 ? session.languages : ['English'],
    niches: Array.from(new Set([...session.categories, ...session.niches, ...session.genres])),
    deliverables: Array.from(new Set(deliverables)),
    audienceTags: session.niches.length > 0 ? session.niches : ['Design Enthusiasts', 'Young Professionals'],
    audienceReachLabel: 'Your active profile',
    budgetMinUsd,
    budgetMaxUsd,
    metaLabel: session.username ? `@${session.username.replace(/^@/, '')}` : 'You',
    isFromUserAccount: true,
  };
}

function makeRecord(params: {
  id: string;
  lane: Exclude<MatchingLane, 'opportunities'>;
  laneLabel: string;
  title: string;
  left: MatchParticipant;
  right: MatchParticipant;
  weights: CompatibilityWeights;
  recommendedActionLabel: string;
  opportunityContext?: string;
  targetRoute?: 'profile' | 'campaigns' | 'marketplace';
  isUserRelevant: boolean;
}): MatchRecord {
  const result = computeCompatibility(params.left, params.right, params.weights);
  return {
    id: params.id,
    lane: params.lane,
    laneLabel: params.laneLabel,
    title: params.title,
    left: params.left,
    right: params.right,
    overallScore: result.overallScore,
    strength: result.strength,
    dimensions: result.dimensions,
    highlights: result.highlights,
    gaps: result.gaps,
    recommendedActionLabel: params.recommendedActionLabel,
    opportunityContext: params.opportunityContext,
    targetRoute: params.targetRoute,
    isUserRelevant: params.isUserRelevant,
  };
}

function deriveCampaignBriefs(platformState: PlatformDomainsState): Array<CampaignItem & CampaignBriefMeta> {
  const seen = new Set<string>();
  const merged: Array<CampaignItem & CampaignBriefMeta> = [];

  for (const camp of platformState.campaigns) {
    seen.add(camp.id);
    const seedMatch = DEFAULT_CAMPAIGN_BRIEFS.find(
      (s) => s.reference === camp.reference || s.title === camp.title,
    );
    if (seedMatch) {
      merged.push({ ...seedMatch, ...camp });
      continue;
    }
    const isMusic = camp.type.toLowerCase().includes('music') || camp.ownerType === 'Musician';
    merged.push({
      ...camp,
      location: 'Remote / Multi-Market',
      regions: ['Europe', 'North America', 'UK'],
      languages: ['English'],
      niches: isMusic
        ? ['Ambient', 'Commercial Sync', 'Editorial Soundtracks']
        : ['Consumer Tech', 'Product Storytelling', 'Clean Beauty', 'Everyday Carry'],
      deliverableFormats: isMusic
        ? ['Sync-Ready Stems', 'Instrumental Cuts', 'Short-Form Audio Cues']
        : ['Vertical Video (9:16)', 'Product Stills', 'Explainer Video'],
      audienceTags: isMusic
        ? ['Film & Design Listeners', 'Editorial Audiences']
        : ['Young Professionals', 'Tech Buyers', 'Design Enthusiasts'],
      budgetMinUsd: Math.max(250, Math.round(camp.baseCostUsd * 0.9)),
      budgetMaxUsd: Math.max(700, Math.round(camp.escrowTotalUsd * 1.4)),
    });
  }

  for (const seed of DEFAULT_CAMPAIGN_BRIEFS) {
    if (!merged.some((c) => c.reference === seed.reference || c.title === seed.title)) {
      merged.push(seed);
    }
  }
  return merged;
}

function deriveProductOpportunities(platformState: PlatformDomainsState): ProductOpportunity[] {
  const extras: ProductOpportunity[] = platformState.commerceListings
    .filter((item: CommerceListingItem) => item.status === 'active')
    .slice(0, 2)
    .map((item) => ({
      id: `prod_comm_${item.id}`,
      brandUsername: 'northlinegoods',
      brandName: 'Northline Goods',
      brandAvatar: '/src/assets/images/stage1_hero_collective_1798391812495.jpg',
      productTitle: item.title,
      category: item.category,
      location: 'Remote / Global',
      regions: ['North America', 'Europe', 'UK'],
      languages: ['English'],
      niches: ['Consumer Tech', 'Video Production', 'Everyday Carry', 'Minimalist Home'],
      deliverables: ['Explainer Video', 'Vertical Video (9:16)', 'Product Stills'],
      audienceTags: ['Tech Buyers', 'Audio Producers', 'Remote Workers'],
      audienceReachLabel: `${item.ordersCount} orders · Marketplace listing`,
      budgetMinUsd: Math.max(250, item.priceUsd * 8),
      budgetMaxUsd: Math.max(1200, item.priceUsd * 30),
      summary: `Marketplace offering (${item.category}) open for creator tutorials, workflow demos, and visual showcases.`,
      keywords: [item.title.toLowerCase(), item.category.toLowerCase(), 'digital', 'video', 'lighting'],
    }));

  return [...SEEDED_PRODUCT_OPPORTUNITIES, ...extras];
}

export function buildAllMatches(params: {
  session: MockAccountSession;
  platformState: PlatformDomainsState;
  weights: CompatibilityWeights;
}): MatchRecord[] {
  const { session, platformState, weights } = params;
  const activeMode = session.capabilityState.activeProfessionalMode;
  const activeSubtype = session.capabilityState.activeSubtype;

  const creators = PUBLIC_PROFILES.filter((p) => p.subtype === 'creator');
  const musicians = PUBLIC_PROFILES.filter((p) => p.subtype === 'musician');
  const brands = PUBLIC_PROFILES.filter((p) => p.subtype === 'brand');
  const agencies = PUBLIC_PROFILES.filter((p) => p.subtype === 'agency');
  const labels = PUBLIC_PROFILES.filter((p) => p.subtype === 'record_label');

  const records: MatchRecord[] = [];
  const userPart = userSessionToParticipant(session);

  // 1. Brand-Creator matching
  for (const brand of brands) {
    for (const creator of creators) {
      records.push(
        makeRecord({
          id: `bc_${brand.username}_${creator.username}`,
          lane: 'brand_creator',
          laneLabel: 'Brand ↔ Creator',
          title: `${brand.displayName} × ${creator.displayName}`,
          left: profileToParticipant(brand),
          right: profileToParticipant(creator),
          weights,
          recommendedActionLabel: 'Send partnership intro',
          opportunityContext: brand.businessInfo?.publicInquiryNote,
          targetRoute: 'profile',
          isUserRelevant:
            activeMode === 'brand' ||
            (activeMode === 'creative' && activeSubtype !== 'musician') ||
            activeMode === null,
        }),
      );
    }
  }

  // 2. Campaign-Creator matching
  const campaigns = deriveCampaignBriefs(platformState);
  for (const camp of campaigns) {
    const campPart: MatchParticipant = {
      id: camp.id,
      kind: 'campaign',
      title: camp.title,
      subtitle: `${camp.type} · ${camp.ownerName}`,
      username: camp.ownerHandle,
      avatarUrl:
        PUBLIC_PROFILES.find((p) => p.username === camp.ownerHandle)?.avatarUrl ??
        '/src/assets/images/banner_brand_studio_1798391812141.jpg',
      location: camp.location,
      regions: camp.regions,
      languages: camp.languages,
      niches: camp.niches,
      deliverables: camp.deliverableFormats,
      audienceTags: camp.audienceTags,
      audienceReachLabel: `${camp.deliverables} deliverables · ${camp.durationDays}d`,
      budgetMinUsd: camp.budgetMinUsd,
      budgetMaxUsd: camp.budgetMaxUsd,
      metaLabel: camp.reference,
    };

    const talentPool = camp.type.toLowerCase().includes('music') ? musicians : creators;
    for (const talent of talentPool) {
      records.push(
        makeRecord({
          id: `cc_${camp.id}_${talent.username}`,
          lane: 'campaign_creator',
          laneLabel: 'Campaign ↔ Creator',
          title: `${camp.title} → ${talent.displayName}`,
          left: campPart,
          right: profileToParticipant(talent),
          weights,
          recommendedActionLabel: 'Apply / Pitch to brief',
          opportunityContext: camp.summary,
          targetRoute: 'campaigns',
          isUserRelevant: activeMode === 'creative' || activeMode === 'brand' || activeMode === null,
        }),
      );
    }

    // Inject personalized user-to-campaign match if upgraded to Creative
    if (userPart && activeMode === 'creative') {
      records.push(
        makeRecord({
          id: `cc_user_${camp.id}`,
          lane: 'campaign_creator',
          laneLabel: 'Campaign ↔ Creator',
          title: `${camp.title} (Your Match)`,
          left: campPart,
          right: userPart,
          weights,
          recommendedActionLabel: 'Pitch your profile',
          opportunityContext: camp.summary,
          targetRoute: 'campaigns',
          isUserRelevant: true,
        }),
      );
    }
  }

  // 3. Musician-Brand matching
  for (const musician of musicians) {
    for (const brand of brands) {
      records.push(
        makeRecord({
          id: `mb_${musician.username}_${brand.username}`,
          lane: 'musician_brand',
          laneLabel: 'Musician ↔ Brand',
          title: `${musician.displayName} × ${brand.displayName}`,
          left: profileToParticipant(musician),
          right: profileToParticipant(brand),
          weights,
          recommendedActionLabel: 'Propose sync pairing',
          opportunityContext: `${musician.musicInfo?.featuredReleaseTitle ?? 'Catalog stems'} for brand visuals & launch audio.`,
          targetRoute: 'profile',
          isUserRelevant:
            (activeMode === 'creative' && activeSubtype === 'musician') || activeMode === 'brand',
        }),
      );
    }
  }

  // 4. Agency-Brand matching
  for (const agency of agencies) {
    for (const brand of brands) {
      records.push(
        makeRecord({
          id: `ab_${agency.username}_${brand.username}`,
          lane: 'agency_brand',
          laneLabel: 'Agency ↔ Brand',
          title: `${agency.displayName} × ${brand.displayName}`,
          left: profileToParticipant(agency),
          right: profileToParticipant(brand),
          weights,
          recommendedActionLabel: 'Request agency deck',
          opportunityContext: agency.businessInfo?.publicInquiryNote,
          targetRoute: 'profile',
          isUserRelevant: activeMode === 'agency' || activeMode === 'brand',
        }),
      );
    }
  }

  // 5. Record Label & Artist matching
  for (const label of labels) {
    for (const musician of musicians) {
      records.push(
        makeRecord({
          id: `la_${label.username}_${musician.username}`,
          lane: 'label_artist',
          laneLabel: 'Label ↔ Artist',
          title: `${label.displayName} × ${musician.displayName}`,
          left: profileToParticipant(label),
          right: profileToParticipant(musician),
          weights,
          recommendedActionLabel: 'Submit demo / Roster intro',
          opportunityContext: label.catalogFocus?.[0] ?? 'Independent catalog collaboration.',
          targetRoute: 'profile',
          isUserRelevant:
            activeMode === 'record_label' || (activeMode === 'creative' && activeSubtype === 'musician'),
        }),
      );
    }
  }

  // 6. Product-Creator matching
  const products = deriveProductOpportunities(platformState);
  for (const prod of products) {
    const prodPart: MatchParticipant = {
      id: prod.id,
      kind: 'product',
      title: prod.productTitle,
      subtitle: `${prod.category} · ${prod.brandName}`,
      username: prod.brandUsername,
      avatarUrl: prod.brandAvatar,
      location: prod.location,
      regions: prod.regions,
      languages: prod.languages,
      niches: prod.niches,
      deliverables: prod.deliverables,
      audienceTags: prod.audienceTags,
      audienceReachLabel: prod.audienceReachLabel,
      budgetMinUsd: prod.budgetMinUsd,
      budgetMaxUsd: prod.budgetMaxUsd,
      metaLabel: prod.brandName,
    };

    for (const creator of creators) {
      records.push(
        makeRecord({
          id: `pc_${prod.id}_${creator.username}`,
          lane: 'product_creator',
          laneLabel: 'Product ↔ Creator',
          title: `${prod.productTitle} → ${creator.displayName}`,
          left: prodPart,
          right: profileToParticipant(creator),
          weights,
          recommendedActionLabel: 'Pitch product showcase',
          opportunityContext: prod.summary,
          targetRoute: 'marketplace',
          isUserRelevant:
            activeMode === 'brand' ||
            (activeMode === 'creative' && activeSubtype !== 'musician') ||
            activeMode === null,
        }),
      );
    }
  }

  return records.sort((a, b) => b.overallScore - a.overallScore);
}

export function getFilterOptions(records: MatchRecord[]) {
  const regions = new Set<string>();
  const niches = new Set<string>();
  const deliverables = new Set<string>();

  for (const r of records) {
    for (const reg of [...r.left.regions, ...r.right.regions]) regions.add(reg);
    for (const n of [...r.left.niches, ...r.right.niches]) niches.add(n);
    for (const d of [...r.left.deliverables, ...r.right.deliverables]) deliverables.add(d);
  }

  return {
    regions: Array.from(regions).sort(),
    niches: Array.from(niches).sort().slice(0, 24),
    deliverables: Array.from(deliverables).sort(),
  };
}

export function filterAndSortMatches(
  records: MatchRecord[],
  lane: MatchingLane,
  filters: MatchingFilters,
  dismissedIds: Set<string>,
): MatchRecord[] {
  const q = filters.query.trim().toLowerCase();

  const filtered = records.filter((rec) => {
    if (dismissedIds.has(rec.id)) return false;

    if (lane === 'opportunities') {
      if (!rec.isUserRelevant) return false;
    } else if (rec.lane !== lane) {
      return false;
    }

    if (rec.overallScore < filters.minScore) return false;

    if (filters.region !== 'all') {
      const target = filters.region.toLowerCase();
      const hasRegion =
        rec.left.regions.some((r) => r.toLowerCase() === target) ||
        rec.right.regions.some((r) => r.toLowerCase() === target);
      if (!hasRegion) return false;
    }

    if (filters.niche !== 'all') {
      const target = filters.niche.toLowerCase();
      const hasNiche =
        rec.left.niches.some((n) => n.toLowerCase() === target) ||
        rec.right.niches.some((n) => n.toLowerCase() === target);
      if (!hasNiche) return false;
    }

    if (filters.deliverable !== 'all') {
      const target = filters.deliverable.toLowerCase();
      const hasDel =
        rec.left.deliverables.some((d) => d.toLowerCase() === target) ||
        rec.right.deliverables.some((d) => d.toLowerCase() === target);
      if (!hasDel) return false;
    }

    if (filters.budgetBand !== 'all') {
      const mid =
        (Math.max(rec.left.budgetMinUsd, rec.right.budgetMinUsd) +
          Math.min(rec.left.budgetMaxUsd, rec.right.budgetMaxUsd)) /
        2;
      const avg = Number.isFinite(mid) && mid > 0 ? mid : (rec.left.budgetMaxUsd + rec.right.budgetMaxUsd) / 2;
      if (filters.budgetBand === 'under_500' && avg >= 500) return false;
      if (filters.budgetBand === '500_2000' && (avg < 500 || avg > 2000)) return false;
      if (filters.budgetBand === '2000_5000' && (avg < 2000 || avg > 5000)) return false;
      if (filters.budgetBand === '5000_plus' && avg < 5000) return false;
    }

    if (q) {
      const hay = [
        rec.title,
        rec.laneLabel,
        rec.opportunityContext ?? '',
        rec.left.title,
        rec.left.subtitle,
        rec.left.location,
        rec.right.title,
        rec.right.subtitle,
        rec.right.location,
        ...rec.left.niches,
        ...rec.right.niches,
        ...rec.left.deliverables,
        ...rec.right.deliverables,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (filters.sortBy === 'overall') return b.overallScore - a.overallScore;
    return b.dimensions[filters.sortBy].score - a.dimensions[filters.sortBy].score;
  });

  return sorted;
}

export function loadMatchingWeights(): CompatibilityWeights {
  if (typeof window === 'undefined') return DEFAULT_WEIGHTS;
  try {
    const raw = window.localStorage.getItem(MATCHING_PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_WEIGHTS;
    const parsed = JSON.parse(raw) as Partial<CompatibilityWeights>;
    return {
      audience: typeof parsed.audience === 'number' ? parsed.audience : DEFAULT_WEIGHTS.audience,
      geographic: typeof parsed.geographic === 'number' ? parsed.geographic : DEFAULT_WEIGHTS.geographic,
      budget: typeof parsed.budget === 'number' ? parsed.budget : DEFAULT_WEIGHTS.budget,
      niche: typeof parsed.niche === 'number' ? parsed.niche : DEFAULT_WEIGHTS.niche,
      deliverable: typeof parsed.deliverable === 'number' ? parsed.deliverable : DEFAULT_WEIGHTS.deliverable,
    };
  } catch {
    return DEFAULT_WEIGHTS;
  }
}

export function saveMatchingWeights(weights: CompatibilityWeights): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MATCHING_PREFS_STORAGE_KEY, JSON.stringify(weights));
  } catch {
    // ignore quota issues
  }
}

export function loadMatchActions(): MatchActionState {
  if (typeof window === 'undefined') {
    return { shortlistedIds: [], dismissedIds: [], sentIntroIds: [] };
  }
  try {
    const raw = window.localStorage.getItem(MATCHING_ACTIONS_STORAGE_KEY);
    if (!raw) return { shortlistedIds: [], dismissedIds: [], sentIntroIds: [] };
    const parsed = JSON.parse(raw) as Partial<MatchActionState>;
    return {
      shortlistedIds: Array.isArray(parsed.shortlistedIds) ? parsed.shortlistedIds : [],
      dismissedIds: Array.isArray(parsed.dismissedIds) ? parsed.dismissedIds : [],
      sentIntroIds: Array.isArray(parsed.sentIntroIds) ? parsed.sentIntroIds : [],
    };
  } catch {
    return { shortlistedIds: [], dismissedIds: [], sentIntroIds: [] };
  }
}

export function saveMatchActions(state: MatchActionState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MATCHING_ACTIONS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota issues
  }
}

export function formatBudgetRange(minUsd: number, maxUsd: number): string {
  return `$${Math.round(minUsd).toLocaleString('en-US')}–$${Math.round(maxUsd).toLocaleString('en-US')}`;
}
