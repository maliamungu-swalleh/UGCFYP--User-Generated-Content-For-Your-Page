/**
 * UGCFYP — Proposed Capability Blueprint & Shared AI Infrastructure Registry
 *
 * Maps the 15 platform modules to their expanded capabilities without spawning
 * unnecessary duplicate top-level domains. AI operates as shared infrastructure
 * and domain-specific services across these existing workspaces.
 */

import type { UcpSection } from '@/src/types/discovery';
import type { AiBusinessToolId } from '@/src/features/ai-tools/lib/aiToolsConfig';

export interface CapabilityBlueprintRow {
  module: string;
  additionalCapabilities: string;
  architectureNote: string;
  section: UcpSection;
  aiService: string;
  recommendedAiToolId: AiBusinessToolId;
}

export const CAPABILITY_BLUEPRINT: CapabilityBlueprintRow[] = [
  {
    module: 'PublicProfile',
    additionalCapabilities: 'Portfolio, storefront, services, media kit, professional identity',
    architectureNote: 'Unified 12-group PublicProfile projection per canonical User',
    section: 'profile',
    aiService: 'Media kit & bio positioning',
    recommendedAiToolId: 'media_kit',
  },
  {
    module: 'Opportunity',
    additionalCapabilities: 'Jobs, auditions, competitions, grants and opportunities',
    architectureNote: 'Independent discovery board with save, apply, and post flows',
    section: 'opportunities',
    aiService: 'Pitch framing & role readiness',
    recommendedAiToolId: 'proposal',
  },
  {
    module: 'Marketplace',
    additionalCapabilities: 'Services, products, digital assets and equipment',
    architectureNote: 'Unified catalog across digital assets, services, and gear',
    section: 'marketplace',
    aiService: 'Offer packaging & listing copy',
    recommendedAiToolId: 'pricing',
  },
  {
    module: 'Booking',
    additionalCapabilities: 'Appointments, appearances, facilities and equipment',
    architectureNote: 'Typed booking requests settling with locked 15% commission',
    section: 'bookings',
    aiService: 'Intake scopes & scheduling briefs',
    recommendedAiToolId: 'proposal',
  },
  {
    module: 'Campaign',
    additionalCapabilities: 'Sponsorships, UGC, brand advertising',
    architectureNote: 'Escrow-backed briefs with locked commission snapshot',
    section: 'campaigns',
    aiService: 'Brief optimization & sponsor pitches',
    recommendedAiToolId: 'proposal',
  },
  {
    module: 'Partnership',
    additionalCapabilities: 'Collaboration, representation and referrals',
    architectureNote: 'Brand-creator matching, audience analytics & ROI tracking',
    section: 'partnerships',
    aiService: 'Fit scoring & collaboration strategy',
    recommendedAiToolId: 'campaign_matching',
  },
  {
    module: 'Commerce',
    additionalCapabilities: 'Inventory, orders, merchandise and digital delivery',
    architectureNote: 'Integrated inside Marketplace & Fan Monetization (10% ref. fee)',
    section: 'monetization',
    aiService: 'Tiered pricing & launch messaging',
    recommendedAiToolId: 'pricing',
  },
  {
    module: 'Licensing',
    additionalCapabilities: 'Intellectual property, rights and royalty management',
    architectureNote: 'Territory, exclusivity, duration & 20% commission snapshot',
    section: 'marketplace',
    aiService: 'Usage window & royalty tiering',
    recommendedAiToolId: 'pricing',
  },
  {
    module: 'Music',
    additionalCapabilities: 'Releases, compositions, beats and music services',
    architectureNote: 'Catalog, stem metadata & sync readiness inside Studio',
    section: 'studio',
    aiService: 'EPK drafting & sync catalog positioning',
    recommendedAiToolId: 'media_kit',
  },
  {
    module: 'Event',
    additionalCapabilities: 'Festivals, competitions, exhibitions and tickets',
    architectureNote: 'Ticketed events with check-in references (10% ref. fee)',
    section: 'marketplace',
    aiService: 'Event promotion & ticket campaigns',
    recommendedAiToolId: 'marketing',
  },
  {
    module: 'Academy',
    additionalCapabilities: 'Courses, mentorship, coaching and certification',
    architectureNote: 'Progress-tracked learning tracks & completion credentials',
    section: 'academy',
    aiService: 'Personalized upskilling roadmaps',
    recommendedAiToolId: 'analytics',
  },
  {
    module: 'Finance',
    additionalCapabilities: 'Payments, escrow, revenue splitting and earnings',
    architectureNote: 'Single double-entry Wallet ledger per canonical User UUID',
    section: 'wallet',
    aiService: 'Payout planning & escrow workflows',
    recommendedAiToolId: 'business_ops',
  },
  {
    module: 'Trust',
    additionalCapabilities: 'Verification, ownership evidence, fraud and disputes',
    architectureNote: 'KYC/KYB eligibility gating and audit-ready dispute records',
    section: 'trust',
    aiService: 'Evidence & risk-prevention checklists',
    recommendedAiToolId: 'business_ops',
  },
  {
    module: 'Communication',
    additionalCapabilities: 'Inquiries, messaging, negotiation and notifications',
    architectureNote: 'Unified inbox preferences, alerts & inquiry routing',
    section: 'notifications',
    aiService: 'Negotiation & follow-up replies',
    recommendedAiToolId: 'proposal',
  },
  {
    module: 'AI',
    additionalCapabilities: 'Career assistance, matching, analytics and automation',
    architectureNote: 'Shared server-side service layer powering all existing domains',
    section: 'ai_tools',
    aiService: 'Shared Gemini Interactions API layer',
    recommendedAiToolId: 'business_ops',
  },
];

export interface ConsolidationDecision {
  capability: string;
  targetModules: string;
  rationale: string;
  section: UcpSection;
}

export const CONSOLIDATION_DECISIONS: ConsolidationDecision[] = [
  {
    capability: 'SocialConnections',
    targetModules: 'PublicProfile',
    rationale: 'Lives inside the unified 12-group PublicProfile domain alongside links and audience insights.',
    section: 'profile',
  },
  {
    capability: 'Portfolio',
    targetModules: 'PublicProfile (initially)',
    rationale: 'Work samples, achievements, and project showcases render on one PublicProfile.',
    section: 'profile',
  },
  {
    capability: 'Storefront',
    targetModules: 'PublicProfile & Commerce',
    rationale: 'Public product/service display lives on PublicProfile; orders settle via Commerce.',
    section: 'profile',
  },
  {
    capability: 'Pricing',
    targetModules: 'Marketplace & Commerce',
    rationale: 'Rate tiers, offers, and checkout pricing stay inside commercial domains (plus AI Pricing helper).',
    section: 'marketplace',
  },
  {
    capability: 'Royalty',
    targetModules: 'Licensing & Finance',
    rationale: 'Terms live in Licensing; payouts/splits post in the Finance ledger (expandable later if needed).',
    section: 'wallet',
  },
  {
    capability: 'Challenge',
    targetModules: 'Opportunity',
    rationale: 'Creative challenges and contests belong under Opportunities alongside competitions.',
    section: 'opportunities',
  },
  {
    capability: 'Certification',
    targetModules: 'Academy',
    rationale: 'Courses, coaching, mentorship, and readiness certifications stay unified in Academy.',
    section: 'academy',
  },
  {
    capability: 'Representation',
    targetModules: 'Partnership',
    rationale: 'Agency representation, collaborations, and referrals live in Brand Partnerships.',
    section: 'partnerships',
  },
  {
    capability: 'Employment',
    targetModules: 'Opportunity',
    rationale: 'Full-time, part-time, and retained creative roles live inside Opportunities.',
    section: 'opportunities',
  },
  {
    capability: 'Protection',
    targetModules: 'Trust & Licensing',
    rationale: 'Verification, fraud prevention, disputes, and IP rights evidence share Trust & Licensing.',
    section: 'trust',
  },
  {
    capability: 'Business',
    targetModules: 'AccountType & commercial domains',
    rationale: 'Business powers come from 1-to-1 AccountType upgrades across Brand, Agency, and Record Label.',
    section: 'modes',
  },
];

export type DomainCatalogueGroup =
  | 'Core domains'
  | 'Opportunities and professional work'
  | 'Commerce and monetization'
  | 'Learning, talent development and innovation'
  | 'Finance, trust and protection'
  | 'Intelligence and communication'
  | 'Recommended supporting domains';

export type DomainCatalogueStatus = 'live' | 'consolidated' | 'planned';

export interface DomainCatalogueEntry {
  no: number;
  domain: string;
  group: DomainCatalogueGroup;
  responsibility: string;
  status: DomainCatalogueStatus;
  consolidatedInto?: string;
  section?: UcpSection;
}

export const DOMAIN_CATALOGUE_GROUPS: DomainCatalogueGroup[] = [
  'Core domains',
  'Opportunities and professional work',
  'Commerce and monetization',
  'Learning, talent development and innovation',
  'Finance, trust and protection',
  'Intelligence and communication',
  'Recommended supporting domains',
];

export const DOMAIN_CATALOGUE_48: DomainCatalogueEntry[] = [
  // 1. Core domains (1-6)
  { no: 1, domain: 'PublicProfile', group: 'Core domains', responsibility: 'One public identity, handle, biography, skills, portfolio, storefront and social connections.', status: 'live', section: 'profile' },
  { no: 2, domain: 'AccountType', group: 'Core domains', responsibility: 'Professional capability types: Creative, Brand, Agency and RecordLabel.', status: 'live', section: 'modes' },
  { no: 3, domain: 'Skills', group: 'Core domains', responsibility: 'Skills, talents, professions, specializations, competencies and skill classifications.', status: 'live', section: 'skills' },
  { no: 4, domain: 'Portfolio', group: 'Core domains', responsibility: 'Work samples, projects, achievements, case studies and professional showcases.', status: 'consolidated', consolidatedInto: 'PublicProfile (initially)', section: 'profile' },
  { no: 5, domain: 'SocialConnections', group: 'Core domains', responsibility: 'Connected social and music platforms, public analytics and audience metrics.', status: 'consolidated', consolidatedInto: 'PublicProfile', section: 'profile' },
  { no: 6, domain: 'Discovery', group: 'Core domains', responsibility: 'Search, recommendations, talent discovery and opportunity discovery.', status: 'live', section: 'matching' },

  // 2. Opportunities and professional work (7-14)
  { no: 7, domain: 'Opportunity', group: 'Opportunities and professional work', responsibility: 'Jobs, gigs, auditions, casting, grants, scholarships, competitions and challenges.', status: 'live', section: 'opportunities' },
  { no: 8, domain: 'Campaign', group: 'Opportunities and professional work', responsibility: 'Influencer campaigns, brand partnerships, sponsorships and UGC assignments.', status: 'live', section: 'campaigns' },
  { no: 9, domain: 'Marketplace', group: 'Opportunities and professional work', responsibility: 'Professional services, products, resources, equipment and facilities marketplace.', status: 'live', section: 'marketplace' },
  { no: 10, domain: 'Booking', group: 'Opportunities and professional work', responsibility: 'Appointments, performances, consultations, services and resource reservations.', status: 'live', section: 'bookings' },
  { no: 11, domain: 'Partnership', group: 'Opportunities and professional work', responsibility: 'Collaborations, representation, agencies, referrals and joint ventures.', status: 'live', section: 'partnerships' },
  { no: 12, domain: 'Workspace', group: 'Opportunities and professional work', responsibility: 'Professional workspaces, teams, memberships, projects and collaboration.', status: 'live', section: 'workspaces' },
  { no: 13, domain: 'Project', group: 'Opportunities and professional work', responsibility: 'Project execution, tasks, milestones, deliverables and client coordination.', status: 'live', section: 'marketplace' },
  { no: 14, domain: 'Contract', group: 'Opportunities and professional work', responsibility: 'Agreements, proposals, terms, signatures and contractual obligations.', status: 'live', section: 'contracts' },

  // 3. Commerce and monetization (15-23)
  { no: 15, domain: 'Commerce', group: 'Commerce and monetization', responsibility: 'Physical and digital products, orders, inventory and sales.', status: 'live', section: 'marketplace' },
  { no: 16, domain: 'Storefront', group: 'Commerce and monetization', responsibility: 'Public-facing product and service presentation and purchasing entry points.', status: 'consolidated', consolidatedInto: 'PublicProfile & Commerce', section: 'profile' },
  { no: 17, domain: 'Subscription', group: 'Commerce and monetization', responsibility: 'Fan subscriptions, memberships and recurring paid access.', status: 'live', section: 'monetization' },
  { no: 18, domain: 'Donation', group: 'Commerce and monetization', responsibility: 'Tips, donations, gifts and voluntary financial support.', status: 'live', section: 'monetization' },
  { no: 19, domain: 'Licensing', group: 'Commerce and monetization', responsibility: 'Intellectual property, copyright permissions, licensing and royalty agreements.', status: 'live', section: 'marketplace' },
  { no: 20, domain: 'Royalty', group: 'Commerce and monetization', responsibility: 'Royalty calculations, allocations, statements and distributions.', status: 'consolidated', consolidatedInto: 'Licensing & Finance', section: 'wallet' },
  { no: 21, domain: 'Affiliate', group: 'Commerce and monetization', responsibility: 'Referral links, affiliate partnerships, attribution and commissions.', status: 'live', section: 'affiliates' },
  { no: 22, domain: 'Advertising', group: 'Commerce and monetization', responsibility: 'AdSpace, sponsored placements and advertising inventory.', status: 'live', section: 'marketplace' },
  { no: 23, domain: 'Event', group: 'Commerce and monetization', responsibility: 'Events, concerts, festivals, exhibitions, tickets and experiences.', status: 'live', section: 'marketplace' },

  // 4. Learning, talent development and innovation (24-29)
  { no: 24, domain: 'Academy', group: 'Learning, talent development and innovation', responsibility: 'Courses, lessons, workshops, training and educational programs.', status: 'live', section: 'academy' },
  { no: 25, domain: 'Mentorship', group: 'Learning, talent development and innovation', responsibility: 'Mentoring, coaching, guidance and professional development relationships.', status: 'live', section: 'academy' },
  { no: 26, domain: 'Certification', group: 'Learning, talent development and innovation', responsibility: 'Skill assessments, credentials, qualifications and certifications.', status: 'consolidated', consolidatedInto: 'Academy', section: 'academy' },
  { no: 27, domain: 'Innovation', group: 'Learning, talent development and innovation', responsibility: 'Ideas, inventions, research, prototypes and commercialization.', status: 'live', section: 'innovation' },
  { no: 28, domain: 'Challenge', group: 'Learning, talent development and innovation', responsibility: 'Paid challenges, competitions, creative contests and innovation tasks.', status: 'consolidated', consolidatedInto: 'Opportunity', section: 'opportunities' },
  { no: 29, domain: 'Resource', group: 'Learning, talent development and innovation', responsibility: 'Equipment, studios, venues, workspaces and shared professional resources.', status: 'live', section: 'bookings' },

  // 5. Finance, trust and protection (30-35)
  { no: 30, domain: 'Finance', group: 'Finance, trust and protection', responsibility: 'Unified wallet, double-entry ledger, payments, escrow, withdrawals and deposits.', status: 'live', section: 'wallet' },
  { no: 31, domain: 'Pricing', group: 'Finance, trust and protection', responsibility: 'Pricing models, quotations, rate cards and commercial valuation.', status: 'consolidated', consolidatedInto: 'Marketplace & Commerce', section: 'marketplace' },
  { no: 32, domain: 'Trust', group: 'Finance, trust and protection', responsibility: 'Identity verification, KYC/KYB, fraud prevention and compliance evidence.', status: 'live', section: 'trust' },
  { no: 33, domain: 'Dispute', group: 'Finance, trust and protection', responsibility: 'Complaints, transaction disputes, mediation and resolution.', status: 'live', section: 'help' },
  { no: 34, domain: 'Protection', group: 'Finance, trust and protection', responsibility: 'Intellectual property evidence, ownership protection and rights management.', status: 'consolidated', consolidatedInto: 'Trust & Licensing', section: 'trust' },
  { no: 35, domain: 'Risk', group: 'Finance, trust and protection', responsibility: 'Transaction monitoring, financial risk, abuse detection and risk decisions.', status: 'live', section: 'trust' },

  // 6. Intelligence and communication (36-41)
  { no: 36, domain: 'AI', group: 'Intelligence and communication', responsibility: 'AI agents, server-managed integrations, intelligent assistance and automation.', status: 'live', section: 'ai_tools' },
  { no: 37, domain: 'Analytics', group: 'Intelligence and communication', responsibility: 'Performance, audience, financial, marketplace and business analytics.', status: 'live', section: 'partnerships' },
  { no: 38, domain: 'Communication', group: 'Intelligence and communication', responsibility: 'Inquiries, messaging, negotiations and conversations.', status: 'live', section: 'notifications' },
  { no: 39, domain: 'Notification', group: 'Intelligence and communication', responsibility: 'Email, SMS, push and in-platform notifications.', status: 'live', section: 'notifications' },
  { no: 40, domain: 'Localization', group: 'Intelligence and communication', responsibility: 'Languages, currencies, regional settings and internationalization.', status: 'live', section: 'preferences' },
  { no: 41, domain: 'Integration', group: 'Intelligence and communication', responsibility: 'External social platforms, music providers, payment providers and third-party APIs.', status: 'live', section: 'trust' },

  // 7. Recommended supporting domains (42-48)
  { no: 42, domain: 'Funding', group: 'Recommended supporting domains', responsibility: 'Grants, scholarships, crowdfunding, sponsorship funding and project funding.', status: 'live', section: 'monetization' },
  { no: 43, domain: 'Employment', group: 'Recommended supporting domains', responsibility: 'Recruitment, employment opportunities, contracts and professional hiring.', status: 'consolidated', consolidatedInto: 'Opportunity', section: 'opportunities' },
  { no: 44, domain: 'Representation', group: 'Recommended supporting domains', responsibility: 'Talent representation, management agreements and agency relationships.', status: 'consolidated', consolidatedInto: 'Partnership', section: 'partnerships' },
  { no: 45, domain: 'Business', group: 'Recommended supporting domains', responsibility: 'Business operations, commercial records and business performance tools.', status: 'consolidated', consolidatedInto: 'AccountType & commercial domains', section: 'modes' },
  { no: 46, domain: 'Travel', group: 'Recommended supporting domains', responsibility: 'Travel arrangements, accommodation and logistics for professional engagements.', status: 'live', section: 'bookings' },
  { no: 47, domain: 'Insurance', group: 'Recommended supporting domains', responsibility: 'Eligible professional, event, equipment and project insurance integrations.', status: 'live', section: 'trust' },
  { no: 48, domain: 'Research', group: 'Recommended supporting domains', responsibility: 'Industry research, market intelligence and emerging profession analysis.', status: 'live', section: 'innovation' },
];

export interface OutsideDomainItem {
  component: string;
  responsibility: string;
}

export const OUTSIDE_DOMAIN_ARCHITECTURE: OutsideDomainItem[] = [
  { component: 'Laravel Fortify', responsibility: 'Registration, authentication, password management, email verification and MFA.' },
  { component: 'App\\Models\\User', responsibility: 'Canonical User model with UUID.' },
  { component: 'Filament Admin', responsibility: 'Administrative interface.' },
  { component: 'Filament Security', responsibility: 'Administrative security interface.' },
  { component: 'Infrastructure', responsibility: 'External providers, queues, storage, payment integrations and technical services.' },
  { component: 'Presentation', responsibility: 'HTTP controllers, requests, middleware and user-facing interfaces.' },
  { component: 'Authorization', responsibility: 'Permissions, policies and administrative authorization.' },
];


