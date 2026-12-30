/**
 * UGCFYP — AI-Powered Creative Business Tools Catalog & 15-Domain Matrix
 *
 * Connects AI assistance (media kits, pricing, proposals, campaign matching,
 * marketing, analytics, and business management) directly to all 15 UGCFYP
 * business domains and their primary problem statements.
 */

import type { UcpSection } from '@/src/types/discovery';

export type AiBusinessToolId =
  | 'media_kit'
  | 'pricing'
  | 'proposal'
  | 'campaign_matching'
  | 'marketing'
  | 'analytics'
  | 'business_ops';

export interface AiBusinessToolMeta {
  id: AiBusinessToolId;
  label: string;
  shortLabel: string;
  description: string;
  placeholderGoal: string;
  defaultDomain: UgcfypDomainKey;
}

export type UgcfypDomainKey =
  | 'PublicProfile'
  | 'Campaign'
  | 'Partnership'
  | 'Commerce'
  | 'Booking'
  | 'Event'
  | 'Music'
  | 'Licensing'
  | 'AdSpace'
  | 'Finance'
  | 'Trust'
  | 'Communication'
  | 'Support'
  | 'Academy'
  | 'Subscription';

export interface UgcfypDomainEntry {
  domain: UgcfypDomainKey;
  problem: string;
  recommendedToolId: AiBusinessToolId;
  section: UcpSection;
  starterPrompt: string;
}

export interface SavedAiDraft {
  id: string;
  toolId: AiBusinessToolId;
  domain: UgcfypDomainKey;
  goal: string;
  text: string;
  model: string;
  createdAt: string;
}

export const AI_DRAFTS_STORAGE_KEY = 'ugcfyp_ai_tools_history_v1';

export const AI_BUSINESS_TOOLS: AiBusinessToolMeta[] = [
  {
    id: 'media_kit',
    label: 'Media Kit Builder',
    shortLabel: 'Media Kit',
    description: 'Craft a sharp, brand-ready creator, musician, or studio media kit.',
    placeholderGoal:
      'Create a concise one-page media kit pitching my short-form video and daylight photography work to sustainable consumer brands in Europe and North America.',
    defaultDomain: 'PublicProfile',
  },
  {
    id: 'pricing',
    label: 'Pricing & Rate Card',
    shortLabel: 'Pricing',
    description: 'Build tiered rate packages, usage-rights add-ons, and negotiation talking points.',
    placeholderGoal:
      'Build a 3-tier rate card for 9:16 product storytelling videos, macro stills, and 6–12 month paid social usage rights.',
    defaultDomain: 'Commerce',
  },
  {
    id: 'proposal',
    label: 'Proposal & Pitch Writer',
    shortLabel: 'Proposals',
    description: 'Generate ready-to-send campaign proposals, booking pitches, and client emails.',
    placeholderGoal:
      'Write a persuasive outreach proposal to a clean skincare brand pitching a 3-part morning routine series with bilingual EN/ES cutdowns.',
    defaultDomain: 'Campaign',
  },
  {
    id: 'campaign_matching',
    label: 'Campaign Matching Advisor',
    shortLabel: 'Matching',
    description: 'Analyze brief fit, spot gaps, and sharpen angles before applying or inviting.',
    placeholderGoal:
      'Evaluate how well a minimalist tech creator fits a commuter daypack launch campaign targeting remote workers in the UK and US.',
    defaultDomain: 'Partnership',
  },
  {
    id: 'marketing',
    label: 'Marketing & Launch Copy',
    shortLabel: 'Marketing',
    description: 'Plan rollout messaging, promo hooks, newsletter slots, and audience campaigns.',
    placeholderGoal:
      'Plan a 2-week launch campaign to promote my new digital LUT pack and live lighting workshop to filmmakers and designers.',
    defaultDomain: 'AdSpace',
  },
  {
    id: 'analytics',
    label: 'Analytics Interpreter',
    shortLabel: 'Analytics',
    description: 'Turn campaign KPIs into clear insights, benchmarks, and next-step actions.',
    placeholderGoal:
      'Interpret these campaign results: 145K impressions, 5.4% engagement rate, 3,200 link clicks, 94 conversions, $1,400 spend, $4,512 revenue.',
    defaultDomain: 'Partnership',
  },
  {
    id: 'business_ops',
    label: 'Business Management',
    shortLabel: 'Operations',
    description: 'Structure workflows, contracts, escrow protection, disputes, and team comms.',
    placeholderGoal:
      'Create a clean production checklist and payment-protection workflow for an international brand deal with 3 deliverables and licensing terms.',
    defaultDomain: 'Finance',
  },
];

export const UGCFYP_DOMAIN_MATRIX: UgcfypDomainEntry[] = [
  {
    domain: 'PublicProfile',
    problem: 'Visibility, identity and professional presentation',
    recommendedToolId: 'media_kit',
    section: 'profile',
    starterPrompt:
      'Rewrite my public profile positioning, bio, headline, and media-kit summary so international brands immediately understand my niche and value.',
  },
  {
    domain: 'Campaign',
    problem: 'Brand deals and promotional opportunities',
    recommendedToolId: 'proposal',
    section: 'campaigns',
    starterPrompt:
      'Draft a strong campaign application proposal highlighting creative concept, deliverables, turnaround schedule, and clear usage scope.',
  },
  {
    domain: 'Partnership',
    problem: 'Business relationships and collaborations',
    recommendedToolId: 'campaign_matching',
    section: 'partnerships',
    starterPrompt:
      'Outline how to structure a long-term quarterly brand partnership including KPI targets, reporting cadence, and fit checkpoints.',
  },
  {
    domain: 'Commerce',
    problem: 'Selling products and services',
    recommendedToolId: 'pricing',
    section: 'marketplace',
    starterPrompt:
      'Design a 3-tier pricing structure for my digital products and creative service packages with clear value differentiation.',
  },
  {
    domain: 'Booking',
    problem: 'Finding and managing paid bookings',
    recommendedToolId: 'proposal',
    section: 'bookings',
    starterPrompt:
      'Write a booking intake response and scope summary for a paid 90-minute consultation or on-location shoot request.',
  },
  {
    domain: 'Event',
    problem: 'Event participation and ticket opportunities',
    recommendedToolId: 'marketing',
    section: 'marketplace',
    starterPrompt:
      'Create a promotional plan and ticket-launch copy for an upcoming creator workshop and live roundtable event.',
  },
  {
    domain: 'Music',
    problem: 'Music monetization and professional music activities',
    recommendedToolId: 'media_kit',
    section: 'studio',
    starterPrompt:
      'Create an artist EPK / media kit summary highlighting original releases, stem availability, sync suitability, and live sessions.',
  },
  {
    domain: 'Licensing',
    problem: 'Copyright, licensing and royalties',
    recommendedToolId: 'pricing',
    section: 'marketplace',
    starterPrompt:
      'Recommend clear non-exclusive vs. exclusive licensing tiers, territory windows, duration pricing, and royalty split checkpoints.',
  },
  {
    domain: 'AdSpace',
    problem: 'Advertising and promotion',
    recommendedToolId: 'marketing',
    section: 'marketplace',
    starterPrompt:
      'Draft sponsor pitch copy and placement descriptions for selling newsletter, podcast, or channel AdSpace inventory.',
  },
  {
    domain: 'Finance',
    problem: 'Payments, earnings and financial protection',
    recommendedToolId: 'business_ops',
    section: 'wallet',
    starterPrompt:
      'Build an invoice, escrow milestone, and multi-currency payout checklist to protect earnings on international creative projects.',
  },
  {
    domain: 'Trust',
    problem: 'Verification, fraud prevention and disputes',
    recommendedToolId: 'business_ops',
    section: 'trust',
    starterPrompt:
      'Draft a scope-verification and dispute-prevention checklist covering KYC readiness, deliverable approvals, and evidence logs.',
  },
  {
    domain: 'Communication',
    problem: 'Professional communication',
    recommendedToolId: 'proposal',
    section: 'notifications',
    starterPrompt:
      'Write concise professional message templates for rate follow-ups, deadline changes, and positive revision feedback.',
  },
  {
    domain: 'Support',
    problem: 'User assistance and issue resolution',
    recommendedToolId: 'business_ops',
    section: 'help',
    starterPrompt:
      'Organize a clear issue-escalation summary with reference IDs, timeline, expected outcome, and supporting documentation.',
  },
  {
    domain: 'Academy',
    problem: 'Education, mentorship and skills development',
    recommendedToolId: 'analytics',
    section: 'academy',
    starterPrompt:
      'Create a 30-day upskilling roadmap to improve storytelling hooks, licensing literacy, and commercial campaign delivery.',
  },
  {
    domain: 'Subscription',
    problem: 'Recurring fan and customer support',
    recommendedToolId: 'marketing',
    section: 'membership',
    starterPrompt:
      'Design compelling subscriber tiers, monthly member perks, and retention messaging for recurring fan or customer support.',
  },
];

export function loadSavedAiDrafts(): SavedAiDraft[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(AI_DRAFTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAiDrafts(drafts: SavedAiDraft[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AI_DRAFTS_STORAGE_KEY, JSON.stringify(drafts.slice(0, 30)));
  } catch {
    // Ignore storage quota errors
  }
}
