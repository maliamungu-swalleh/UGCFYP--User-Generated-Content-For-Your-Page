/**
 * UGCFYP — Unified Creative, Talent, Skills, Opportunities & Monetization Ecosystem
 *
 * Central vision:
 * "One user. One PublicProfile. Multiple talents. Multiple professions. Unlimited opportunities to create value and earn."
 *
 * Tagline:
 * "One identity. Multiple talents. Multiple opportunities. Multiple income streams. A future without professional limitations."
 */

import type { UcpSection } from '@/src/types/discovery';

export const ECOSYSTEM_CORE_IDEA =
  'One user. One PublicProfile. Multiple talents. Multiple professions. Unlimited opportunities to create value and earn.';

export const ECOSYSTEM_TAGLINE =
  'One identity. Multiple talents. Multiple opportunities. Multiple income streams. A future without professional limitations.';

export const ECOSYSTEM_GUIDING_PRINCIPLE =
  'A person should never be limited to one profession, one skill, one employer, one industry, one audience or one way of earning. As the world changes, UGCFYP should help people adapt, create new value and remain economically active.';

export interface EcosystemPillar {
  no: number;
  title: string;
  summary: string;
  section: UcpSection;
}

export const ECOSYSTEM_PILLARS_13: EcosystemPillar[] = [
  {
    no: 1,
    title: 'Identity and PublicProfile',
    summary: 'One public identity, handle, biography, portfolio, skills, services, links, storefront and professional presence.',
    section: 'profile',
  },
  {
    no: 2,
    title: 'Talent and Skills',
    summary: 'Creative arts, music, entertainment, media, design, technology, education, writing, innovation, business, agriculture, crafts and emerging professions.',
    section: 'skills',
  },
  {
    no: 3,
    title: 'Creation and Innovation',
    summary: 'Create, develop, publish, showcase, commercialize and protect ideas, products, services and intellectual property.',
    section: 'studio',
  },
  {
    no: 4,
    title: 'Opportunities',
    summary: 'Jobs, gigs, campaigns, sponsorships, auditions, casting, competitions, grants, scholarships, exhibitions, research and collaborations.',
    section: 'opportunities',
  },
  {
    no: 5,
    title: 'Marketplace',
    summary: 'Professional services, digital products, physical products, equipment, facilities, creative resources and expertise.',
    section: 'marketplace',
  },
  {
    no: 6,
    title: 'Monetization',
    summary: 'Fans, clients, brands, businesses, audiences, institutions, intellectual property, education, events and partnerships.',
    section: 'monetization',
  },
  {
    no: 7,
    title: 'Professional Growth',
    summary: 'Learning, mentorship, training, certifications, career development and skill progression.',
    section: 'academy',
  },
  {
    no: 8,
    title: 'Future Industries',
    summary: 'AI, robotics, gaming, immersive technology, digital manufacturing, renewable energy, biotechnology and other emerging fields.',
    section: 'ai_tools',
  },
  {
    no: 9,
    title: 'Collaboration and Partnerships',
    summary: 'Teams, agencies, representation, joint ventures, referrals and project partnerships.',
    section: 'partnerships',
  },
  {
    no: 10,
    title: 'Funding and Financial Growth',
    summary: 'Grants, sponsorships, crowdfunding, investments, project funding and business development.',
    section: 'wallet',
  },
  {
    no: 11,
    title: 'AI Intelligence',
    summary: 'Opportunity matching, career guidance, skill recommendations, business assistance, analytics, research and workflow automation.',
    section: 'ai_tools',
  },
  {
    no: 12,
    title: 'Trust and Protection',
    summary: 'Verification, intellectual property protection, contracts, payment protection, dispute resolution and fraud prevention.',
    section: 'trust',
  },
  {
    no: 13,
    title: 'Global Market Access',
    summary: 'Local and international opportunities, currencies, languages, payments and cross-border business.',
    section: 'global_talent',
  },
];

export interface UnifiedMonetizationCategory {
  category: string;
  opportunities: string;
  feeNote: string;
  section: UcpSection;
  highlightZeroFee?: boolean;
}

export const UNIFIED_MONETIZATION_MATRIX_12: UnifiedMonetizationCategory[] = [
  { category: 'Audience', opportunities: 'Tips, subscriptions, fan clubs, exclusive content', feeNote: '10%–15% ref. fee', section: 'monetization' },
  { category: 'Brand partnerships', opportunities: 'Campaigns, sponsorships, ambassador contracts, UGC', feeNote: '15% locked in escrow', section: 'campaigns' },
  { category: 'Professional services', opportunities: 'Freelancing, consulting, coaching, production', feeNote: '10% on paid orders', section: 'marketplace' },
  { category: 'Commerce', opportunities: 'Physical products, digital products, storefronts', feeNote: '10% order fee', section: 'marketplace' },
  { category: 'Intellectual property', opportunities: 'Licensing, royalties, publishing, distribution', feeNote: '20% license fee', section: 'marketplace' },
  { category: 'Education', opportunities: 'Courses, lessons, workshops, mentorship', feeNote: '10%–15% ref. fee', section: 'academy' },
  { category: 'Events', opportunities: 'Tickets, performances, exhibitions, experiences', feeNote: '10% ticket fee', section: 'marketplace' },
  { category: 'Innovation', opportunities: 'Invention licensing, research, prototypes, product development', feeNote: '20% license / custom', section: 'marketplace' },
  { category: 'Resources', opportunities: 'Equipment, studios, venues and workspace rentals', feeNote: '15% booking fee', section: 'bookings' },
  { category: 'Employment', opportunities: 'Jobs, contracts, recruitment and professional referrals', feeNote: 'No fee on job seeker', section: 'opportunities' },
  { category: 'Community funding', opportunities: 'Crowdfunding, pre-orders, community-supported projects', feeNote: '0% on grants & scholarships', section: 'monetization', highlightZeroFee: true },
  { category: 'Competition', opportunities: 'Prizes, bounties, challenges and innovation rewards', feeNote: 'No membership paywall', section: 'opportunities' },
];

export const FUTURE_PROOFING_ACTIONS: string[] = [
  'Discover new professions and emerging skills.',
  'Identify declining industries and changing market demand.',
  'Recommend relevant learning and development.',
  'Convert existing skills into new services and products.',
  'Connect users to new customers and opportunities.',
  'Support human creativity alongside AI-assisted workflows.',
  'Encourage multiple income streams.',
  'Help users commercialize new ideas and inventions.',
  'Connect African talent with global markets.',
  'Support local languages, local currencies and low-bandwidth environments.',
];

export const UNIFIED_ARCHITECTURE_RULES: string[] = [
  'One User and one PublicProfile.',
  'Multiple skills and professions under one identity.',
  'Creatives and Musicians share the same creative capability system.',
  'AccountType determines what a user is permitted to do, not who they are.',
  'All earning transactions use Finance and its ledger.',
  'Opportunities must support transparent ownership, agreements and payment protection.',
  'Professional capabilities should be extensible without redesigning the user’s identity.',
];

export interface EcosystemRoadmapPhase {
  step: number;
  phase: string;
  focus: string;
  status: 'Active' | 'In progress' | 'Next';
  section: UcpSection;
}

export const ECOSYSTEM_ROADMAP_6: EcosystemRoadmapPhase[] = [
  { step: 1, phase: 'Foundation', focus: 'Identity, PublicProfile, skills, portfolio, verification and social analytics.', status: 'Active', section: 'profile' },
  { step: 2, phase: 'Commercialization', focus: 'Campaigns, services, storefronts, bookings, tips, subscriptions and licensing.', status: 'Active', section: 'marketplace' },
  { step: 3, phase: 'Opportunities', focus: 'Jobs, auditions, grants, competitions, sponsorships and collaborations.', status: 'Active', section: 'opportunities' },
  { step: 4, phase: 'Professional growth', focus: 'Learning, mentorship, contracts, project management and business analytics.', status: 'Active', section: 'contracts' },
  { step: 5, phase: 'Intelligence', focus: 'AI assistance, matching, market intelligence and income diversification.', status: 'Active', section: 'ai_tools' },
  { step: 6, phase: 'Global expansion', focus: 'Emerging industries, innovation, international commerce and advanced partnerships.', status: 'Next', section: 'global_talent' },
];
