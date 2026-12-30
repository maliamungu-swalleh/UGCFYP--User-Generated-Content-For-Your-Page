/**
 * UGCFYP — Independent Opportunities Feature Store
 *
 * Covers Jobs, Gigs, Competitions, Grants, and Professional Opportunities.
 * Uses strictly demonstration/preview records persisted in localStorage.
 */

export type OpportunityType =
  | 'job'
  | 'audition'
  | 'gig'
  | 'competition'
  | 'grant'
  | 'professional';

export type OpportunityFormat = 'Remote' | 'On-site' | 'Hybrid';

export interface OpportunityItem {
  id: string;
  reference: string;
  type: OpportunityType;
  title: string;
  organization: string;
  location: string;
  format: OpportunityFormat;
  compensationLabel: string;
  deadline: string;
  summary: string;
  skillsRequired: string[];
  eligibleModes: Array<'Creative' | 'Brand' | 'Agency' | 'Record Label' | 'Personal'>;
  postedByUser?: boolean;
  createdAt: string;
}

export interface OpportunityApplication {
  opportunityId: string;
  note: string;
  submittedAt: string;
  status: 'submitted' | 'shortlisted' | 'withdrawn';
}

export interface OpportunitiesState {
  items: OpportunityItem[];
  savedIds: string[];
  applications: OpportunityApplication[];
}

export const OPPORTUNITY_TYPE_META: Record<
  OpportunityType,
  { label: string; plural: string; description: string }
> = {
  job: {
    label: 'Job',
    plural: 'Jobs',
    description: 'Full-time, part-time, and retained roles with brands, agencies, and labels.',
  },
  audition: {
    label: 'Audition',
    plural: 'Auditions',
    description: 'Open casting calls, vocal auditions, commercial reads, and live showcases.',
  },
  gig: {
    label: 'Gig',
    plural: 'Gigs',
    description: 'Fixed-scope shoots, voiceovers, custom audio cues, and project bookings.',
  },
  competition: {
    label: 'Competition',
    plural: 'Competitions',
    description: 'Creative briefs, remix contests, and showcase challenges with awards.',
  },
  grant: {
    label: 'Grant',
    plural: 'Grants',
    description: 'Commission-free (0%) non-dilutive grants, scholarships, studio stipends, and independent talent funding.',
  },
  professional: {
    label: 'Professional Opportunity',
    plural: 'Professional',
    description: 'Residencies, fellowships, mentorship programs, and industry partnerships.',
  },
};

export const OPPORTUNITIES_STORAGE_KEY = 'ugcfyp_opportunities_v1';

export function createDefaultOpportunitiesState(): OpportunitiesState {
  return {
    items: [
      {
        id: 'opp_job_1',
        reference: 'OPP-40102',
        type: 'job',
        title: 'Senior Short-Form Content Producer',
        organization: 'Northline Goods',
        location: 'Seattle, USA / Remote',
        format: 'Remote',
        compensationLabel: '$6,200 / month',
        deadline: '2027-01-31',
        summary:
          'Lead monthly product film calendars, brief freelance directors, and oversee daylight studio photography standards.',
        skillsRequired: ['Vertical Video (9:16)', 'Art Direction', 'UGC Brief Architecture'],
        eligibleModes: ['Creative', 'Agency'],
        createdAt: '2026-12-22',
      },
      {
        id: 'opp_aud_1',
        reference: 'OPP-40109',
        type: 'audition',
        title: 'Lead Vocalist & Acoustic Showcase Audition',
        organization: 'Meridian Sound Group',
        location: 'London / Lagos / Remote Tape',
        format: 'Hybrid',
        compensationLabel: '$1,800 showcase fee + royalties',
        deadline: '2027-02-05',
        summary:
          'Open vocal audition for an intimate neo-soul and live acoustic series filmed in London with remote self-tape submissions welcome.',
        skillsRequired: ['Vocal Performance', 'Live Sessions', 'Songwriting'],
        eligibleModes: ['Creative', 'Personal'],
        createdAt: '2026-12-29',
      },
      {
        id: 'opp_gig_1',
        reference: 'OPP-40118',
        type: 'gig',
        title: 'Bilingual Skincare Routine Film Package',
        organization: 'Solace Botanicals',
        location: 'Europe / UK',
        format: 'Remote',
        compensationLabel: '$1,450 fixed',
        deadline: '2027-01-20',
        summary:
          'Deliver three 30-second routine videos in English and Spanish plus 12 macro frosted-glass product stills.',
        skillsRequired: ['Bilingual Voiceover', 'Macro Product Photography', 'Routine Diaries'],
        eligibleModes: ['Creative'],
        createdAt: '2026-12-24',
      },
      {
        id: 'opp_comp_1',
        reference: 'OPP-40144',
        type: 'competition',
        title: 'Nordic Mobility Sound & Visual Challenge',
        organization: 'Vélo Atelier × Blue Harbor Records',
        location: 'Global',
        format: 'Remote',
        compensationLabel: '$5,000 prize pool',
        deadline: '2027-02-14',
        summary:
          'Pair original ambient stems with a 45-second urban commuter visual vignette. Winners receive licensing deals and showcase features.',
        skillsRequired: ['Commercial Sync Composition', 'Short-Form Product Storytelling'],
        eligibleModes: ['Creative', 'Personal'],
        createdAt: '2026-12-26',
      },
      {
        id: 'opp_grant_1',
        reference: 'OPP-40169',
        type: 'grant',
        title: 'Independent Creator & Audio Micro-Grant (Q1 2027)',
        organization: 'Meridian Sound Group',
        location: 'UK, Europe & Japan',
        format: 'Remote',
        compensationLabel: '$3,000 grant',
        deadline: '2027-02-28',
        summary:
          'Non-repayable production grant funding studio rentals, live session filming, or mastering for emerging musicians and filmmakers.',
        skillsRequired: ['Music Production', 'Live Sessions', 'Editorial Soundtracks'],
        eligibleModes: ['Creative', 'Personal'],
        createdAt: '2026-12-27',
      },
      {
        id: 'opp_prof_1',
        reference: 'OPP-40195',
        type: 'professional',
        title: 'Cross-Border Agency Production Residency',
        organization: 'Meridian Collective',
        location: 'London / Lisbon',
        format: 'Hybrid',
        compensationLabel: '$4,200 stipend + travel',
        deadline: '2027-03-10',
        summary:
          'Eight-week residency pairing directors, photographers, and brand strategists on real hospitality and design launches.',
        skillsRequired: ['Creator Casting & Strategy', 'Editorial Product Photography', 'Launch Films'],
        eligibleModes: ['Creative', 'Agency'],
        createdAt: '2026-12-28',
      },
      {
        id: 'opp_gig_2',
        reference: 'OPP-40212',
        type: 'gig',
        title: '30s Sonic Identity & Stem Pack Commission',
        organization: 'Kinetik Talent House',
        location: 'New York, USA / Remote',
        format: 'Remote',
        compensationLabel: '$900 fixed',
        deadline: '2027-01-25',
        summary:
          'Compose a calm instrumental theme with 15s, 30s, and 60s stem cutdowns for an annual creator advisory podcast series.',
        skillsRequired: ['Audio Stem Editing', 'Commercial Sync Composition'],
        eligibleModes: ['Creative', 'Record Label'],
        createdAt: '2026-12-28',
      },
    ],
    savedIds: [],
    applications: [],
  };
}

export function loadOpportunitiesState(): OpportunitiesState {
  if (typeof window === 'undefined') return createDefaultOpportunitiesState();
  try {
    const raw = window.localStorage.getItem(OPPORTUNITIES_STORAGE_KEY);
    if (!raw) return createDefaultOpportunitiesState();
    const parsed = JSON.parse(raw) as Partial<OpportunitiesState>;
    const defaults = createDefaultOpportunitiesState();
    return {
      items: Array.isArray(parsed.items) ? parsed.items : defaults.items,
      savedIds: Array.isArray(parsed.savedIds) ? parsed.savedIds : [],
      applications: Array.isArray(parsed.applications) ? parsed.applications : [],
    };
  } catch {
    return createDefaultOpportunitiesState();
  }
}

export function saveOpportunitiesState(state: OpportunitiesState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(OPPORTUNITIES_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota issues
  }
}
