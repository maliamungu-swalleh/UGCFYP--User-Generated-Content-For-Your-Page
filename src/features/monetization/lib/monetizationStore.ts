/**
 * UGCFYP — Fan Monetization Hub Store (16 Monetization Features)
 *
 * Covers every confirmed monetization stream:
 * 1. Tips and donations           9. Fan requests
 * 2. Fan subscriptions           10. Personalized greetings
 * 3. Exclusive content           11. Digital autographs
 * 4. Paid messages               12. Fan merchandise
 * 5. Paid video responses        13. Crowdfunding
 * 6. Fan clubs                   14. Project sponsorship
 * 7. Virtual meet-and-greets     15. Livestream contributions
 * 8. Physical meet-and-greets    16. Paid workshops
 *
 * Frontend-only localStorage persistence using UGCFYP reference commission rates
 * (10%–15% depending on transaction type, locked at transaction start).
 */

export type MonetizationCategory =
  | 'direct_support'
  | 'content_membership'
  | 'custom_interactions'
  | 'merch_collectibles'
  | 'projects_live'
  | 'education';

export type MonetizationFeatureId =
  | 'tips_donations'
  | 'fan_subscriptions'
  | 'exclusive_content'
  | 'paid_messages'
  | 'paid_video_responses'
  | 'fan_clubs'
  | 'virtual_meet_greets'
  | 'physical_meet_greets'
  | 'fan_requests'
  | 'personalized_greetings'
  | 'digital_autographs'
  | 'fan_merchandise'
  | 'crowdfunding'
  | 'project_sponsorship'
  | 'livestream_contributions'
  | 'paid_workshops';

export interface MonetizationFeatureItem {
  id: MonetizationFeatureId;
  name: string;
  howTalentsEarn: string;
  category: MonetizationCategory;
  enabled: boolean;
  priceUsd: number;
  billingLabel: string; // e.g. "per month / annual", "per greeting", "flexible"
  commissionRate: number; // locked reference %
  ctaLabel: string;
  offerNote: string;
  supportersCount: number;
  grossRevenueUsd: number;
  /** Optional funding target for crowdfunding & project sponsorship */
  goalUsd?: number;
}

export interface MonetizationTransaction {
  id: string;
  reference: string;
  featureId: MonetizationFeatureId;
  featureName: string;
  supporterHandle: string;
  note: string;
  grossUsd: number;
  commissionRate: number;
  commissionUsd: number;
  netUsd: number;
  createdAt: string;
}

export interface MonetizationState {
  features: MonetizationFeatureItem[];
  transactions: MonetizationTransaction[];
}

export const MONETIZATION_STORAGE_KEY = 'ugcfyp_monetization_hub_v1';

export const MONETIZATION_CATEGORY_META: Record<
  MonetizationCategory,
  { label: string; description: string }
> = {
  direct_support: {
    label: 'Direct Support',
    description: 'Voluntary fan tips, donations, and livestream contributions.',
  },
  content_membership: {
    label: 'Memberships & Content',
    description: 'Recurring subscriptions, exclusive drops, and fan clubs.',
  },
  custom_interactions: {
    label: '1-on-1 & Custom Requests',
    description: 'Paid messages, video replies, greetings, requests, and meet-and-greets.',
  },
  merch_collectibles: {
    label: 'Merch & Collectibles',
    description: 'Branded merchandise and signed digital autographs.',
  },
  projects_live: {
    label: 'Projects & Crowdfunding',
    description: 'Fan-funded campaigns and project sponsorships.',
  },
  education: {
    label: 'Education',
    description: 'Paid workshops and hands-on learning sessions.',
  },
};

export function createDefaultMonetizationState(): MonetizationState {
  return {
    features: [
      {
        id: 'tips_donations',
        name: 'Tips and donations',
        howTalentsEarn: 'Fans voluntarily send money.',
        category: 'direct_support',
        enabled: true,
        priceUsd: 5,
        billingLabel: 'From $5 (flexible)',
        commissionRate: 10,
        ctaLabel: 'Send tip',
        offerNote: 'Direct appreciation settled straight to your unified Wallet ledger.',
        supportersCount: 42,
        grossRevenueUsd: 465,
      },
      {
        id: 'fan_subscriptions',
        name: 'Fan subscriptions',
        howTalentsEarn: 'Fans pay monthly or annually.',
        category: 'content_membership',
        enabled: true,
        priceUsd: 9,
        billingLabel: '$9/mo or $90/yr',
        commissionRate: 15,
        ctaLabel: 'Subscribe',
        offerNote: 'Recurring supporter access (separate from UGCFYP platform Membership).',
        supportersCount: 28,
        grossRevenueUsd: 504,
      },
      {
        id: 'exclusive_content',
        name: 'Exclusive content',
        howTalentsEarn: 'Sell access to premium content.',
        category: 'content_membership',
        enabled: true,
        priceUsd: 15,
        billingLabel: 'One-time unlock',
        commissionRate: 10,
        ctaLabel: 'Unlock drop',
        offerNote: 'Behind-the-scenes films, uncut studio stems, presets, and private essays.',
        supportersCount: 19,
        grossRevenueUsd: 285,
      },
      {
        id: 'paid_messages',
        name: 'Paid messages',
        howTalentsEarn: 'Charge for personalized messages.',
        category: 'custom_interactions',
        enabled: true,
        priceUsd: 12,
        billingLabel: 'Per message reply',
        commissionRate: 15,
        ctaLabel: 'Message me',
        offerNote: 'Priority written feedback, Q&A, or creative advice within 48 hours.',
        supportersCount: 11,
        grossRevenueUsd: 132,
      },
      {
        id: 'paid_video_responses',
        name: 'Paid video responses',
        howTalentsEarn: 'Charge for personalized videos.',
        category: 'custom_interactions',
        enabled: true,
        priceUsd: 35,
        billingLabel: 'Per 60s video reply',
        commissionRate: 15,
        ctaLabel: 'Request video',
        offerNote: 'Personalized HD video response, critique, or creative breakdown.',
        supportersCount: 6,
        grossRevenueUsd: 210,
      },
      {
        id: 'fan_clubs',
        name: 'Fan clubs',
        howTalentsEarn: 'Offer exclusive membership communities.',
        category: 'content_membership',
        enabled: false,
        priceUsd: 18,
        billingLabel: '$18/mo club pass',
        commissionRate: 15,
        ctaLabel: 'Join club',
        offerNote: 'Private supporter community with early drops, polls, and Q&A threads.',
        supportersCount: 0,
        grossRevenueUsd: 0,
      },
      {
        id: 'virtual_meet_greets',
        name: 'Virtual meet-and-greets',
        howTalentsEarn: 'Charge for online interactions.',
        category: 'custom_interactions',
        enabled: true,
        priceUsd: 40,
        billingLabel: 'Per 15 min live slot',
        commissionRate: 15,
        ctaLabel: 'Book virtual slot',
        offerNote: 'Hosted online video hangout with scheduled time-zone slots.',
        supportersCount: 5,
        grossRevenueUsd: 200,
      },
      {
        id: 'physical_meet_greets',
        name: 'Physical meet-and-greets',
        howTalentsEarn: 'Sell personal interaction experiences.',
        category: 'custom_interactions',
        enabled: false,
        priceUsd: 75,
        billingLabel: 'Per event pass',
        commissionRate: 10,
        ctaLabel: 'Reserve pass',
        offerNote: 'In-person studio open house, backstage photo pass, or showcase meetup.',
        supportersCount: 0,
        grossRevenueUsd: 0,
      },
      {
        id: 'fan_requests',
        name: 'Fan requests',
        howTalentsEarn: 'Earn from requested creative work.',
        category: 'custom_interactions',
        enabled: true,
        priceUsd: 65,
        billingLabel: 'From $65 / request',
        commissionRate: 15,
        ctaLabel: 'Send request',
        offerNote: 'Custom acoustic covers, mini video edits, sketches, or commissioned concepts.',
        supportersCount: 4,
        grossRevenueUsd: 260,
      },
      {
        id: 'personalized_greetings',
        name: 'Personalized greetings',
        howTalentsEarn: 'Sell customized birthday, wedding and celebration messages.',
        category: 'custom_interactions',
        enabled: true,
        priceUsd: 30,
        billingLabel: 'Per celebration clip',
        commissionRate: 15,
        ctaLabel: 'Order greeting',
        offerNote: 'Custom birthday, wedding, graduation, and milestone shoutout videos.',
        supportersCount: 9,
        grossRevenueUsd: 270,
      },
      {
        id: 'digital_autographs',
        name: 'Digital autographs',
        howTalentsEarn: 'Sell signed digital memorabilia.',
        category: 'merch_collectibles',
        enabled: false,
        priceUsd: 20,
        billingLabel: 'Per signed edition',
        commissionRate: 10,
        ctaLabel: 'Get signed copy',
        offerNote: 'Numbered digital posters, lyric sheets, and signed high-res artwork.',
        supportersCount: 0,
        grossRevenueUsd: 0,
      },
      {
        id: 'fan_merchandise',
        name: 'Fan merchandise',
        howTalentsEarn: 'Sell branded merchandise.',
        category: 'merch_collectibles',
        enabled: true,
        priceUsd: 38,
        billingLabel: 'Per item / drop',
        commissionRate: 10,
        ctaLabel: 'Shop merch',
        offerNote: 'Limited-edition apparel, prints, vinyl editions, and studio goods.',
        supportersCount: 14,
        grossRevenueUsd: 532,
      },
      {
        id: 'crowdfunding',
        name: 'Crowdfunding',
        howTalentsEarn: 'Receive financial support for projects.',
        category: 'projects_live',
        enabled: true,
        priceUsd: 25,
        billingLabel: 'Back from $25',
        commissionRate: 10,
        ctaLabel: 'Back project',
        offerNote: 'Community-funded debut short film, EP release, or documentary tour.',
        supportersCount: 23,
        grossRevenueUsd: 1150,
        goalUsd: 2500,
      },
      {
        id: 'project_sponsorship',
        name: 'Project sponsorship',
        howTalentsEarn: 'Allow fans to fund specific projects.',
        category: 'projects_live',
        enabled: true,
        priceUsd: 150,
        billingLabel: 'Sponsor tier from $150',
        commissionRate: 10,
        ctaLabel: 'Sponsor project',
        offerNote: 'Executive-credit supporter tiers funding individual episodes or music videos.',
        supportersCount: 3,
        grossRevenueUsd: 450,
        goalUsd: 1500,
      },
      {
        id: 'livestream_contributions',
        name: 'Livestream contributions',
        howTalentsEarn: 'Receive support during live sessions.',
        category: 'direct_support',
        enabled: true,
        priceUsd: 10,
        billingLabel: 'During live streams',
        commissionRate: 10,
        ctaLabel: 'Boost live',
        offerNote: 'Real-time shoutout contributions during live performances and Q&As.',
        supportersCount: 31,
        grossRevenueUsd: 310,
      },
      {
        id: 'paid_workshops',
        name: 'Paid workshops',
        howTalentsEarn: 'Teach fans and interested learners.',
        category: 'education',
        enabled: true,
        priceUsd: 45,
        billingLabel: 'Per seat',
        commissionRate: 10,
        ctaLabel: 'Reserve seat',
        offerNote: 'Live cohort classes covering storytelling, lighting, editing, and sound.',
        supportersCount: 16,
        grossRevenueUsd: 720,
      },
    ],
    transactions: [
      {
        id: 'mtx_1',
        reference: 'MON-60421',
        featureId: 'paid_workshops',
        featureName: 'Paid workshops',
        supporterHandle: '@kofi.studio',
        note: 'Seat reserved · Daylight Framing Live Workshop',
        grossUsd: 45,
        commissionRate: 10,
        commissionUsd: 4.5,
        netUsd: 40.5,
        createdAt: '2026-12-29',
      },
      {
        id: 'mtx_2',
        reference: 'MON-60398',
        featureId: 'crowdfunding',
        featureName: 'Crowdfunding',
        supporterHandle: '@aminalens',
        note: 'Project pledge · Short Documentary Production',
        grossUsd: 75,
        commissionRate: 10,
        commissionUsd: 7.5,
        netUsd: 67.5,
        createdAt: '2026-12-28',
      },
      {
        id: 'mtx_3',
        reference: 'MON-60341',
        featureId: 'personalized_greetings',
        featureName: 'Personalized greetings',
        supporterHandle: '@david_m',
        note: 'Birthday celebration clip order',
        grossUsd: 30,
        commissionRate: 15,
        commissionUsd: 4.5,
        netUsd: 25.5,
        createdAt: '2026-12-27',
      },
      {
        id: 'mtx_4',
        reference: 'MON-60289',
        featureId: 'tips_donations',
        featureName: 'Tips and donations',
        supporterHandle: '@samanthalens',
        note: 'Thanks for the audio routing breakdown!',
        grossUsd: 15,
        commissionRate: 10,
        commissionUsd: 1.5,
        netUsd: 13.5,
        createdAt: '2026-12-25',
      },
    ],
  };
}

export function loadMonetizationState(): MonetizationState {
  if (typeof window === 'undefined') return createDefaultMonetizationState();
  try {
    const raw = window.localStorage.getItem(MONETIZATION_STORAGE_KEY);
    if (!raw) return createDefaultMonetizationState();
    const parsed = JSON.parse(raw) as Partial<MonetizationState>;
    const defaults = createDefaultMonetizationState();
    if (!Array.isArray(parsed.features) || parsed.features.length < 16) {
      return defaults;
    }
    return {
      features: parsed.features,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : defaults.transactions,
    };
  } catch {
    return createDefaultMonetizationState();
  }
}

export function saveMonetizationState(state: MonetizationState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MONETIZATION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
