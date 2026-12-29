/**
 * UGCFYP — Stage 07: Account Mode & Professional Capability Upgrades
 *
 * Pure capability definitions, application status metadata, validation helpers,
 * and state transition rules enforcing the canonical single-identity model:
 * - Every user retains ONE canonical User, UUID, handle, public identity,
 *   authentication identity, unified wallet, and transaction history.
 * - Personal is always active as the universal baseline capability.
 * - At most ONE professional capability (Creative, Brand, Agency, or Record Label)
 *   may be active at any time.
 * - ONLY an Approved application activates a professional capability.
 */

import type { BusinessSubtype, CreativeSubtype } from '@/src/types/discovery';

export type AccountModeKey = 'personal' | 'creative' | 'brand' | 'agency' | 'record_label';
export type ProfessionalModeKey = Exclude<AccountModeKey, 'personal'>;
export type ModeSubtype = CreativeSubtype | BusinessSubtype;

export type CapabilityApplicationStatus =
  | 'draft'
  | 'pending'
  | 'under_review'
  | 'additional_info_required'
  | 'approved'
  | 'rejected'
  | 'withdrawn';

export interface CapabilityLinkItem {
  id: string;
  label: string;
  url: string;
}

export interface CreativeApplicationData {
  professionalDisplayName: string;
  subtype: CreativeSubtype;
  description: string;
  portfolioUrl: string;
  professionalLinks: CapabilityLinkItem[];
}

export interface BusinessApplicationData {
  legalOrTradingName: string;
  subtype: BusinessSubtype;
  businessDescription: string;
  website: string;
  contactEmail: string;
  contactPhone?: string;
  publicBusinessLinks: CapabilityLinkItem[];
}

export interface CapabilityApplication {
  id: string;
  reference: string;
  mode: ProfessionalModeKey;
  subtype: ModeSubtype;
  status: CapabilityApplicationStatus;
  submittedAt?: string;
  updatedAt: string;
  reviewerNote?: string;
  declarationAccepted: boolean;
  termsAccepted: boolean;
  creativeData?: CreativeApplicationData;
  businessData?: BusinessApplicationData;
}

export interface AccountCapabilityState {
  /** Personal baseline is ALWAYS active; never stored as revocable. */
  activeProfessionalMode: ProfessionalModeKey | null;
  activeSubtype: ModeSubtype | null;
  activatedAt?: string;
  applications: CapabilityApplication[];
}

export interface AccountModeDefinition {
  key: AccountModeKey;
  name: string;
  family: 'baseline' | 'creative' | 'business';
  tagline: string;
  description: string;
  requiresApplication: boolean;
  sharedFamilyLabel?: string;
  capabilities: string[];
  requiredChecklist: string[];
  optionalChecklist: string[];
}

export const ACCOUNT_MODE_DEFINITIONS: Record<AccountModeKey, AccountModeDefinition> = {
  personal: {
    key: 'personal',
    name: 'Personal',
    family: 'baseline',
    tagline: 'Universal baseline capability included with every UGCFYP account.',
    description:
      'Every registered member starts with full Personal access — never restricted or inferior. Personal covers core platform usage, profile ownership, and universal wallet and purchase eligibility (subject to KYC, compliance, risk controls, and platform limits).',
    requiresApplication: false,
    capabilities: [
      'Full public profile management and discovery presence',
      'Account settings, privacy, security, and notification controls',
      'Unified wallet & purchase eligibility (subject to compliance & limits)',
      'Seamless path to add a professional capability without a new account',
    ],
    requiredChecklist: [],
    optionalChecklist: [],
  },
  creative: {
    key: 'creative',
    name: 'Creative',
    family: 'creative',
    tagline: 'Shared Creative capabilities for Creators and Musicians.',
    description:
      'Inherits every Personal baseline capability and adds the shared Creative capability set. Choosing Creator or Musician defines your creative subtype — it never creates a separate Account Mode or removes shared Creative features.',
    requiresApplication: true,
    sharedFamilyLabel: 'Shared Creative capability set',
    capabilities: [
      'All Personal baseline capabilities included',
      'Shared Creative profile presentation and discovery eligibility',
      'Support for Creator and Musician subtypes under one capability set',
      'Eligibility for future Creative workflows on your single canonical account',
    ],
    requiredChecklist: [
      'Professional display name',
      'Creative subtype selection (Creator or Musician)',
      'Short creative description',
      'Primary portfolio or public work URL',
      'Accuracy declaration and terms acknowledgement',
    ],
    optionalChecklist: [
      'Additional public professional links',
      'Supporting documents (placeholder for future Trust integration)',
    ],
  },
  brand: {
    key: 'brand',
    name: 'Brand',
    family: 'business',
    tagline: 'Business capabilities for consumer, digital, and product-led brands.',
    description:
      'Inherits Personal baseline capabilities plus shared Business capabilities, tailored for companies commissioning or presenting brand identity on UGCFYP. Full business workspaces are intentionally outside Stage 07.',
    requiresApplication: true,
    sharedFamilyLabel: 'Shared Business capability set + Brand profile layer',
    capabilities: [
      'All Personal baseline capabilities included',
      'Shared Business capability authorization',
      'Brand-specific public classification on your single canonical identity',
      'Unified wallet and transaction history retained without duplication',
    ],
    requiredChecklist: [
      'Legal or trading name',
      'Business subtype (Brand)',
      'Business description',
      'Official website URL',
      'Business contact email',
      'Accuracy declaration and terms acknowledgement',
    ],
    optionalChecklist: [
      'Business contact phone',
      'Additional public business links',
      'Supporting documents (placeholder for future Trust integration)',
    ],
  },
  agency: {
    key: 'agency',
    name: 'Agency',
    family: 'business',
    tagline: 'Business capabilities for creative, talent, and production agencies.',
    description:
      'Inherits Personal baseline capabilities plus shared Business capabilities, tailored for agencies coordinating strategy, production, or representation. Full agency workspaces are intentionally outside Stage 07.',
    requiresApplication: true,
    sharedFamilyLabel: 'Shared Business capability set + Agency profile layer',
    capabilities: [
      'All Personal baseline capabilities included',
      'Shared Business capability authorization',
      'Agency-specific public classification on your single canonical identity',
      'Unified wallet and transaction history retained without duplication',
    ],
    requiredChecklist: [
      'Legal or trading name',
      'Business subtype (Agency)',
      'Business description',
      'Official website URL',
      'Business contact email',
      'Accuracy declaration and terms acknowledgement',
    ],
    optionalChecklist: [
      'Business contact phone',
      'Additional public business links',
      'Supporting documents (placeholder for future Trust integration)',
    ],
  },
  record_label: {
    key: 'record_label',
    name: 'Record Label',
    family: 'business',
    tagline: 'Business capabilities for independent and established record labels.',
    description:
      'Inherits Personal baseline capabilities plus shared Business capabilities, tailored for music labels representing catalogs and recording artists. Full label workspaces are intentionally outside Stage 07.',
    requiresApplication: true,
    sharedFamilyLabel: 'Shared Business capability set + Record Label profile layer',
    capabilities: [
      'All Personal baseline capabilities included',
      'Shared Business capability authorization',
      'Record Label-specific public classification on your single canonical identity',
      'Unified wallet and transaction history retained without duplication',
    ],
    requiredChecklist: [
      'Legal or trading name',
      'Business subtype (Record Label)',
      'Business description',
      'Official website URL',
      'Business contact email',
      'Accuracy declaration and terms acknowledgement',
    ],
    optionalChecklist: [
      'Business contact phone',
      'Additional public business links',
      'Supporting documents (placeholder for future Trust integration)',
    ],
  },
};

export const PROFESSIONAL_MODE_KEYS: ProfessionalModeKey[] = [
  'creative',
  'brand',
  'agency',
  'record_label',
];

export const ALL_MODE_KEYS: AccountModeKey[] = [
  'personal',
  'creative',
  'brand',
  'agency',
  'record_label',
];

export const CREATIVE_SUBTYPE_META: Array<{
  value: CreativeSubtype;
  label: string;
  description: string;
}> = [
  {
    value: 'creator',
    label: 'Creator',
    description: 'Video, photography, writing, design, or visual storytelling. Shares the full Creative capability set.',
  },
  {
    value: 'musician',
    label: 'Musician',
    description: 'Vocalists, composers, producers, and sonic artists. Shares the full Creative capability set.',
  },
];

export const BUSINESS_SUBTYPE_META: Array<{
  value: BusinessSubtype;
  modeKey: Exclude<ProfessionalModeKey, 'creative'>;
  label: string;
  description: string;
}> = [
  {
    value: 'brand',
    modeKey: 'brand',
    label: 'Brand',
    description: 'Consumer, lifestyle, retail, or software companies.',
  },
  {
    value: 'agency',
    modeKey: 'agency',
    label: 'Agency',
    description: 'Creative strategy, production, media, or representation teams.',
  },
  {
    value: 'record_label',
    modeKey: 'record_label',
    label: 'Record Label',
    description: 'Independent catalogs, music curation, and artist representation.',
  },
];

export const APPLICATION_STATUS_META: Record<
  CapabilityApplicationStatus,
  {
    label: string;
    description: string;
    tone: 'neutral' | 'primary' | 'warning' | 'positive' | 'destructive';
    grantsAccess: boolean;
  }
> = {
  draft: {
    label: 'Draft',
    description: 'Saved privately before submission. Edit anytime — does not grant professional capabilities.',
    tone: 'neutral',
    grantsAccess: false,
  },
  pending: {
    label: 'Pending',
    description: 'Submitted and awaiting initial review. Does not grant professional capabilities yet.',
    tone: 'warning',
    grantsAccess: false,
  },
  under_review: {
    label: 'Under Review',
    description: 'Currently being reviewed in the queue. Professional capabilities remain inactive until approved.',
    tone: 'primary',
    grantsAccess: false,
  },
  additional_info_required: {
    label: 'Additional Information Required',
    description: 'More detail is needed before review can continue. Update and resubmit to proceed.',
    tone: 'warning',
    grantsAccess: false,
  },
  approved: {
    label: 'Approved',
    description: 'Approved — activates this professional capability alongside your Personal baseline.',
    tone: 'positive',
    grantsAccess: true,
  },
  rejected: {
    label: 'Rejected',
    description: 'Not approved in this cycle. Personal baseline remains fully available; you may submit a new application.',
    tone: 'destructive',
    grantsAccess: false,
  },
  withdrawn: {
    label: 'Withdrawn',
    description: 'Withdrawn by you before completion. Retained in application history only.',
    tone: 'neutral',
    grantsAccess: false,
  },
};

export const ALL_APPLICATION_STATUSES: CapabilityApplicationStatus[] = [
  'draft',
  'pending',
  'under_review',
  'additional_info_required',
  'approved',
  'rejected',
  'withdrawn',
];

export function getSubtypeLabel(subtype: ModeSubtype): string {
  switch (subtype) {
    case 'creator':
      return 'Creator';
    case 'musician':
      return 'Musician';
    case 'brand':
      return 'Brand';
    case 'agency':
      return 'Agency';
    case 'record_label':
      return 'Record Label';
  }
}

export function generateApplicationReference(): string {
  const num = Math.floor(1000 + Math.random() * 8999);
  return `APP-2026-${num}`;
}

export function createDefaultCapabilityState(): AccountCapabilityState {
  return {
    activeProfessionalMode: null,
    activeSubtype: null,
    applications: [],
  };
}

/**
 * Pure transition helper enforcing:
 * 1. ONLY an 'approved' application activates a professional capability.
 * 2. At most ONE professional capability is active across Creative, Brand, Agency, Record Label.
 * 3. Pending/Draft/Rejected/Withdrawn never grant professional access.
 */
export function applyApplicationStatusChange(
  state: AccountCapabilityState,
  appId: string,
  nextStatus: CapabilityApplicationStatus,
  reviewerNote?: string,
): AccountCapabilityState {
  const today = new Date().toISOString().slice(0, 10);
  const target = state.applications.find((item) => item.id === appId);
  if (!target) return state;

  const updatedApps = state.applications.map((item) =>
    item.id === appId
      ? {
          ...item,
          status: nextStatus,
          updatedAt: today,
          submittedAt:
            item.submittedAt || (nextStatus === 'pending' ? today : undefined),
          reviewerNote: reviewerNote !== undefined ? reviewerNote : item.reviewerNote,
        }
      : item,
  );

  if (nextStatus === 'approved') {
    return {
      activeProfessionalMode: target.mode,
      activeSubtype: target.subtype,
      activatedAt: today,
      applications: updatedApps,
    };
  }

  // If the previously approved app is moved away from 'approved', clear active capability
  const wasActiveMatch =
    target.status === 'approved' &&
    state.activeProfessionalMode === target.mode &&
    state.activeSubtype === target.subtype;

  return {
    ...state,
    activeProfessionalMode: wasActiveMatch ? null : state.activeProfessionalMode,
    activeSubtype: wasActiveMatch ? null : state.activeSubtype,
    activatedAt: wasActiveMatch ? undefined : state.activatedAt,
    applications: updatedApps,
  };
}
