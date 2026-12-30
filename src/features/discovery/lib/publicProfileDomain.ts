/**
 * UGCFYP — Unified PublicProfile Domain Helpers
 *
 * Supplies deterministic public-only presentation data for all 12 PublicProfile
 * feature groups on demonstration profiles without leaking any private account fields.
 */

import type {
  AudienceInsights,
  MonetizationEntry,
  ProfileAppearance,
  ProfileContact,
  ProfileVerification,
  PublicProfile,
  SocialConnection,
  StorefrontItem,
} from '@/src/types/discovery';

export interface ResolvedPublicProfileDomain {
  appearance: ProfileAppearance;
  skills: string[];
  socialConnections: SocialConnection[];
  audienceInsights: AudienceInsights;
  verification: ProfileVerification;
  contact: ProfileContact;
  storefront: StorefrontItem[];
  monetization: MonetizationEntry[];
}

export function createDefaultMonetization(subtype: PublicProfile['subtype']): MonetizationEntry[] {
  const isMusic = subtype === 'musician' || subtype === 'record_label';
  const isBusiness = subtype === 'brand' || subtype === 'agency' || subtype === 'record_label';
  return [
    {
      id: 'mon_tip',
      kind: 'tip',
      enabled: true,
      label: isMusic ? 'Artist Tip Jar' : 'Direct Tip',
      priceLabel: 'From $5',
      description: 'Send direct appreciation settled through the unified Wallet ledger.',
      ctaLabel: 'Send tip',
    },
    {
      id: 'mon_donation',
      kind: 'donation',
      enabled: !isBusiness,
      label: 'Project Support',
      priceLabel: 'Custom amount',
      description: 'Support independent releases, equipment, and upcoming showcases.',
      ctaLabel: 'Support work',
    },
    {
      id: 'mon_booking',
      kind: 'booking',
      enabled: true,
      label: isBusiness ? 'Discovery Consultation' : 'Direct Session Booking',
      priceLabel: isBusiness ? 'From $180' : 'From $120',
      description: 'Reserve a scheduled consultation, creative review, or production session.',
      ctaLabel: 'Request booking',
    },
    {
      id: 'mon_sub',
      kind: 'subscription',
      enabled: true,
      label: isMusic ? 'Backstage Audio Club' : 'Member Access Pass',
      priceLabel: '$9 / month',
      description: 'Ongoing subscriber perks and early access (separate from UGCFYP Membership).',
      ctaLabel: 'View membership',
    },
  ];
}

function buildDefaultSocials(profile: PublicProfile): SocialConnection[] {
  const handle = `@${profile.username}`;
  const isMusic = profile.subtype === 'musician' || profile.subtype === 'record_label';
  const out: SocialConnection[] = [];

  for (const link of profile.externalLinks) {
    if (link.platform === 'youtube') {
      out.push({ id: `sc_${link.id}`, platform: 'YouTube', handle, url: link.url, category: 'social', connected: true });
    } else if (link.platform === 'instagram') {
      out.push({ id: `sc_${link.id}`, platform: 'Instagram', handle, url: link.url, category: 'social', connected: true });
    } else if (link.platform === 'tiktok') {
      out.push({ id: `sc_${link.id}`, platform: 'TikTok', handle, url: link.url, category: 'social', connected: true });
    } else if (link.platform === 'linkedin') {
      out.push({ id: `sc_${link.id}`, platform: 'LinkedIn', handle, url: link.url, category: 'social', connected: true });
    } else if (link.platform === 'spotify') {
      out.push({ id: `sc_${link.id}`, platform: 'Spotify', handle, url: link.url, category: 'music', connected: true });
    } else if (link.platform === 'soundcloud') {
      out.push({ id: `sc_${link.id}`, platform: 'SoundCloud', handle, url: link.url, category: 'music', connected: true });
    }
  }

  if (out.length === 0) {
    out.push({
      id: `sc_default_${profile.id}`,
      platform: isMusic ? 'Spotify' : 'Instagram',
      handle,
      url: profile.website || 'https://ugcfyp.app',
      category: isMusic ? 'music' : 'social',
      connected: Boolean(profile.website),
    });
  }

  return out;
}

function buildDefaultSkills(profile: PublicProfile): string[] {
  const base = [
    ...(profile.specialties ?? []),
    ...(profile.services ?? []),
    ...(profile.catalogFocus ?? []),
    ...profile.categories,
  ];
  if (profile.musicInfo?.primaryRole) base.unshift(profile.musicInfo.primaryRole);
  return Array.from(new Set(base.filter(Boolean))).slice(0, 8);
}

function buildDefaultStorefront(profile: PublicProfile): StorefrontItem[] {
  if (profile.subtype === 'musician') {
    return [
      {
        id: `sf_${profile.id}_1`,
        title: `${profile.musicInfo?.featuredReleaseTitle ?? 'Original'} Stem Pack`,
        kind: 'product',
        priceLabel: '$39',
        summary: 'Pre-cleared instrumental stems and alternate cuts ready for digital video projects.',
      },
      {
        id: `sf_${profile.id}_2`,
        title: 'Custom Brand Audio Cue (30s)',
        kind: 'service',
        priceLabel: 'From $350',
        summary: 'Original melodic motif and mastered mix tailored for launch films or podcasts.',
      },
    ];
  }
  if (profile.subtype === 'creator') {
    return [
      {
        id: `sf_${profile.id}_1`,
        title: 'Daylight Color & Framing LUT Pack',
        kind: 'product',
        priceLabel: '$29',
        summary: 'Natural-light grading presets tuned for clean product and studio photography.',
      },
      {
        id: `sf_${profile.id}_2`,
        title: 'Vertical Launch Clip Package',
        kind: 'service',
        priceLabel: 'From $480',
        summary: 'Three 9:16 edited deliverables including script hook review and daylight stills.',
      },
    ];
  }
  if (profile.subtype === 'agency') {
    return [
      {
        id: `sf_${profile.id}_1`,
        title: 'Creative Campaign Sprint',
        kind: 'service',
        priceLabel: 'From $1,800',
        summary: 'Brief architecture, creator casting shortlist, and multi-market delivery guide.',
      },
      {
        id: `sf_${profile.id}_2`,
        title: 'Rights & Usage Framework Guide',
        kind: 'product',
        priceLabel: '$79',
        summary: 'Practical licensing checklist for digital and broadcast creator collaborations.',
      },
    ];
  }
  if (profile.subtype === 'record_label') {
    return [
      {
        id: `sf_${profile.id}_1`,
        title: 'Editorial Sync Catalog Pass',
        kind: 'product',
        priceLabel: '$149',
        summary: 'Curated compilation of cleared ambient, acoustic, and instrumental cues.',
      },
      {
        id: `sf_${profile.id}_2`,
        title: 'Master Clearance Inquiry',
        kind: 'service',
        priceLabel: 'Custom quote',
        summary: 'Commercial usage clearance across digital, film, and international territories.',
      },
    ];
  }
  return [
    {
      id: `sf_${profile.id}_1`,
      title: profile.portfolio[0]?.title ?? 'Flagship Product Collection',
      kind: 'product',
      priceLabel: 'Direct storefront',
      summary: profile.portfolio[0]?.summary ?? 'Public showcase release open for creator collaborations.',
    },
    {
      id: `sf_${profile.id}_2`,
      title: 'Creator Seeding & Brief Program',
      kind: 'service',
      priceLabel: 'Open inquiries',
      summary: profile.businessInfo?.publicInquiryNote ?? 'Structured product partnership inquiries.',
    },
  ];
}

function buildDefaultAudience(profile: PublicProfile): AudienceInsights {
  const seed = profile.username.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const followers = 18 + (seed % 72);
  const subs = 4 + (seed % 26);
  const engagement = (3.2 + (seed % 28) / 10).toFixed(1);
  return {
    showPublicAnalytics: true,
    followersLabel: `${followers}.${seed % 9}K`,
    subscribersLabel: `${subs}.${(seed * 3) % 9}K`,
    engagementRateLabel: `${engagement}%`,
    topRegionLabel: profile.businessInfo?.serviceRegions[0] ?? profile.location,
    monthlyReachLabel: `${followers * 2 + 12}K`,
  };
}

export function resolvePublicProfileDomain(profile: PublicProfile): ResolvedPublicProfileDomain {
  const isBusiness = profile.family === 'business';
  return {
    appearance: profile.appearance ?? {
      theme: 'default',
      layout: 'standard',
    },
    skills: profile.skills && profile.skills.length > 0 ? profile.skills : buildDefaultSkills(profile),
    socialConnections:
      profile.socialConnections && profile.socialConnections.length > 0
        ? profile.socialConnections
        : buildDefaultSocials(profile),
    audienceInsights: profile.audienceInsights ?? buildDefaultAudience(profile),
    verification: profile.verification ?? {
      status: isBusiness ? 'business_verified' : 'identity_verified',
      label: isBusiness ? 'Verified Business' : 'Verified Identity',
      verifiedSince: profile.businessInfo?.foundedYear ?? '2026',
    },
    contact: profile.contact ?? {
      openForInquiries: true,
      publicBusinessEmail: isBusiness ? `partnerships@${profile.username}.example` : undefined,
      inquiryUrl: profile.website || undefined,
      preferredMethod: isBusiness ? 'email' : 'platform',
      responseNote: profile.businessInfo?.publicInquiryNote ?? 'Typically responds to structured briefs within 2 business days.',
    },
    storefront:
      profile.storefront && profile.storefront.length > 0
        ? profile.storefront
        : buildDefaultStorefront(profile),
    monetization:
      profile.monetization && profile.monetization.length > 0
        ? profile.monetization
        : createDefaultMonetization(profile.subtype),
  };
}
