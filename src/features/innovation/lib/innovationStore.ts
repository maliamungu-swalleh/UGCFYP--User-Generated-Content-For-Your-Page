/**
 * UGCFYP — Innovation, Prototypes & Emerging Industries Store (Domains #27 & #48)
 *
 * Supports capturing ideas, inventions, research, prototypes, ownership evidence
 * timestamps, and commercialization paths across future industries.
 * Frontend-only localStorage persistence for preview.
 */

export type InnovationStage = 'idea' | 'research' | 'prototype' | 'ip_documented' | 'commercialized';

export type CommercializationPath =
  | 'Licensing (20% fee)'
  | 'Service / Product Launch (10% fee)'
  | 'Grant / Scholarship (0% fee)'
  | 'Crowdfunding / Pre-order'
  | 'Joint Venture Partnership';

export interface InnovationProject {
  id: string;
  reference: string;
  title: string;
  industry: string;
  stage: InnovationStage;
  summary: string;
  commercializationPath: CommercializationPath;
  targetMarket: string;
  evidenceHash?: string;
  evidenceLoggedAt?: string;
  createdAt: string;
}

export interface EmergingIndustryBrief {
  id: string;
  industry: string;
  demandLevel: 'Rapid Growth' | 'High Demand' | 'Emerging';
  risingSkills: string[];
  monetizationAngle: string;
  actionSection: 'skills' | 'marketplace' | 'opportunities' | 'global_talent';
}

export const INNOVATION_STORAGE_KEY = 'ugcfyp_innovation_lab_v1';

export const FUTURE_INDUSTRIES = [
  'AI & Automation',
  'Audio & Creative Tech',
  'Renewable Energy',
  'Digital Manufacturing',
  'Gaming & Interactive',
  'Immersive Tech (AR/VR)',
  'Robotics',
  'Biotechnology & Agritech',
] as const;

export const INNOVATION_STAGE_ORDER: InnovationStage[] = [
  'idea',
  'research',
  'prototype',
  'ip_documented',
  'commercialized',
];

export const INNOVATION_STAGE_LABEL: Record<InnovationStage, string> = {
  idea: 'Idea',
  research: 'Research',
  prototype: 'Prototype',
  ip_documented: 'IP Documented',
  commercialized: 'Commercialized',
};

export const EMERGING_INDUSTRY_BRIEFS: EmergingIndustryBrief[] = [
  {
    id: 'ind_1',
    industry: 'AI & Automation',
    demandLevel: 'Rapid Growth',
    risingSkills: ['Creative Workflow Design', 'Prompt Systems', 'AI Media Operations'],
    monetizationAngle: 'Package workflow audits, custom media automation services, and training workshops.',
    actionSection: 'marketplace',
  },
  {
    id: 'ind_2',
    industry: 'Gaming & Interactive',
    demandLevel: 'Rapid Growth',
    risingSkills: ['Interactive Sound Design', '3D Environment Art', 'Spatial Storytelling'],
    monetizationAngle: 'License modular audio packs, assets, and custom soundscapes to global indie studios.',
    actionSection: 'global_talent',
  },
  {
    id: 'ind_3',
    industry: 'Renewable Energy',
    demandLevel: 'High Demand',
    risingSkills: ['Clean-Tech Product Films', 'Solar Field Media', 'Technical Documentation'],
    monetizationAngle: 'Partner with sustainability brands, NGOs, and grant-funded regional installations.',
    actionSection: 'opportunities',
  },
  {
    id: 'ind_4',
    industry: 'Immersive Tech (AR/VR)',
    demandLevel: 'Emerging',
    risingSkills: ['Spatial Audio', 'AR Product Previews', 'Virtual Exhibition Curation'],
    monetizationAngle: 'Sell branded virtual showcase experiences, museum installations, and product demos.',
    actionSection: 'skills',
  },
  {
    id: 'ind_5',
    industry: 'Biotechnology & Agritech',
    demandLevel: 'Emerging',
    risingSkills: ['Science Communication', 'Rural Supply Storytelling', 'Packaging Innovation'],
    monetizationAngle: 'Secure commission-free research grants and educational content contracts.',
    actionSection: 'opportunities',
  },
  {
    id: 'ind_6',
    industry: 'Digital Manufacturing & Robotics',
    demandLevel: 'Emerging',
    risingSkills: ['CAD Prototyping', '3D Craft Production', 'Hardware Explainers'],
    monetizationAngle: 'Offer physical/digital storefronts, pre-order crowdfunding, and prototype licensing.',
    actionSection: 'marketplace',
  },
];

export function createEvidenceHash(ref: string, title: string): string {
  const input = `${ref}:${title}:${Date.now()}`;
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h * 33 + input.charCodeAt(i)) >>> 0;
  }
  return `EVD-${h.toString(16).toUpperCase().padStart(8, '0')}`;
}

export function createDefaultInnovations(): InnovationProject[] {
  const today = new Date().toISOString().slice(0, 10);
  return [
    {
      id: 'inn_1',
      reference: 'INN-50108',
      title: 'Low-Bandwidth Mobile Audio Stem Packager',
      industry: 'Audio & Creative Tech',
      stage: 'prototype',
      summary: 'Browser-ready stem compression workflow helping East African producers share studio-grade licensing demos on mobile networks.',
      commercializationPath: 'Service / Product Launch (10% fee)',
      targetMarket: 'Africa & Global Indie Producers',
      evidenceHash: 'EVD-8F102B4C',
      evidenceLoggedAt: '2026-12-19',
      createdAt: '2026-12-10',
    },
    {
      id: 'inn_2',
      reference: 'INN-50114',
      title: 'Solar-Powered Field Recording Micro-Rig',
      industry: 'Renewable Energy',
      stage: 'research',
      summary: 'Portable off-grid audio and LED interview kit engineered for remote documentary and agritech field teams.',
      commercializationPath: 'Grant / Scholarship (0% fee)',
      targetMarket: 'NGOs, Journalists & Rural Creators',
      createdAt: today,
    },
    {
      id: 'inn_3',
      reference: 'INN-50129',
      title: 'Bilingual Product Storytelling Templates for Export Brands',
      industry: 'AI & Automation',
      stage: 'ip_documented',
      summary: 'Structured commercial video scripting and captioning frameworks connecting local makers with EU and UK e-commerce buyers.',
      commercializationPath: 'Licensing (20% fee)',
      targetMarket: 'Export Makers & Cross-Border Agencies',
      evidenceHash: 'EVD-3C77A19E',
      evidenceLoggedAt: today,
      createdAt: '2026-12-22',
    },
  ];
}

export function loadInnovations(): InnovationProject[] {
  if (typeof window === 'undefined') return createDefaultInnovations();
  try {
    const raw = window.localStorage.getItem(INNOVATION_STORAGE_KEY);
    if (!raw) return createDefaultInnovations();
    const parsed = JSON.parse(raw) as InnovationProject[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : createDefaultInnovations();
  } catch {
    return createDefaultInnovations();
  }
}

export function saveInnovations(items: InnovationProject[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(INNOVATION_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}
