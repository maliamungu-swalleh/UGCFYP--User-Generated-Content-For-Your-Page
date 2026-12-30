/**
 * UGCFYP — Stage 01: Guest Discovery
 * Strict public-only TypeScript domain types.
 * Never add private email, passwords, wallet, transaction, workspace,
 * or campaign fields to PublicProfile or any Stage 01 guest view.
 */

export type PublicRouteKey =
  | 'home'
  | 'explore'
  | 'yellow_pages'
  | 'profile'
  | 'about'
  | 'how_it_works'
  | 'features'
  | 'for_creatives'
  | 'for_businesses'
  | 'help'
  | 'contact'
  | 'terms'
  | 'privacy'
  | 'register'
  | 'login'
  | 'verify_email'
  | 'email_verified'
  | 'email_verification_expired'
  | 'forgot_password'
  | 'reset_password'
  | 'two_factor'
  | 'onboarding'
  | 'account'
  | 'not_found';

export type UcpSection =
  | 'overview'
  | 'profile'
  | 'settings'
  | 'modes'
  | 'wallet'
  | 'monetization'
  | 'affiliates'
  | 'matching'
  | 'partnerships'
  | 'contracts'
  | 'workspaces'
  | 'innovation'
  | 'global_talent'
  | 'ai_tools'
  | 'skills'
  | 'opportunities'
  | 'campaigns'
  | 'studio'
  | 'bookings'
  | 'marketplace'
  | 'membership'
  | 'trust'
  | 'academy'
  | 'security'
  | 'notifications'
  | 'privacy'
  | 'preferences'
  | 'help';

export type ProfileFamily = 'creative' | 'business';

export type CreativeSubtype = 'creator' | 'musician';
export type BusinessSubtype = 'brand' | 'agency' | 'record_label';
export type ProfileSubtype = CreativeSubtype | BusinessSubtype;

export interface ExternalPublicLink {
  id: string;
  label: string;
  url: string;
  platform: 'website' | 'youtube' | 'spotify' | 'instagram' | 'linkedin' | 'soundcloud' | 'tiktok' | 'press';
}

export interface PortfolioItem {
  id: string;
  title: string;
  type: 'video' | 'photography' | 'audio' | 'case_study' | 'release' | 'product' | 'achievement';
  year: string;
  summary: string;
  imageUrl?: string;
  externalUrl?: string;
  metadata?: string;
}

export type ProfileThemeStyle = 'default' | 'oled' | 'minimal' | 'editorial';
export type ProfileLayoutStyle = 'standard' | 'compact' | 'showcase';

export interface ProfileAppearance {
  theme: ProfileThemeStyle;
  layout: ProfileLayoutStyle;
}

export interface SocialConnection {
  id: string;
  platform: 'YouTube' | 'Spotify' | 'Instagram' | 'TikTok' | 'SoundCloud' | 'LinkedIn' | 'Apple Music' | 'X';
  handle: string;
  url: string;
  category: 'social' | 'music';
  connected: boolean;
}

export interface AudienceInsights {
  showPublicAnalytics: boolean;
  followersLabel: string;
  subscribersLabel: string;
  engagementRateLabel?: string;
  topRegionLabel?: string;
  monthlyReachLabel?: string;
}

export interface ProfileVerification {
  status: 'unverified' | 'identity_verified' | 'business_verified' | 'official_partner';
  label: string;
  verifiedSince?: string;
}

export interface ProfileContact {
  openForInquiries: boolean;
  publicBusinessEmail?: string;
  inquiryUrl?: string;
  preferredMethod: 'platform' | 'email' | 'booking_link';
  responseNote?: string;
}

export interface StorefrontItem {
  id: string;
  title: string;
  kind: 'product' | 'service';
  priceLabel: string;
  summary: string;
  externalUrl?: string;
}

export interface MonetizationEntry {
  id: string;
  kind: 'tip' | 'donation' | 'booking' | 'subscription';
  enabled: boolean;
  label: string;
  priceLabel?: string;
  description: string;
  ctaLabel: string;
}

export interface PublicBusinessInfo {
  foundedYear: string;
  industry: string;
  serviceRegions: string[];
  teamSizeRange?: string;
  publicInquiryNote?: string;
}

export interface PublicMusicInfo {
  primaryRole: string;
  labelAffiliation?: string;
  releaseCount: number;
  featuredReleaseTitle: string;
  featuredReleaseYear: string;
}

/**
 * Public Profile projection exposed to unauthenticated guests.
 * Note: In the future Laravel 13 + Inertia.js backend, this projection MUST be
 * serialized server-side from an explicit allowlist Resource class — never by
 * stripping private fields in React.
 */
export interface PublicProfile {
  id: string;
  /** Unique username without leading @, used for /@username URLs */
  username: string;
  /** Formatted handle with leading @ */
  handle: string;
  displayName: string;
  family: ProfileFamily;
  subtype: ProfileSubtype;
  avatarUrl: string;
  bannerUrl: string;
  shortBio: string;
  biography: string;
  primaryCategory: string;
  categories: string[];
  niches: string[];
  genres: string[];
  location: string;
  locationVisible: boolean;
  languages: string[];
  website: string;
  externalLinks: ExternalPublicLink[];
  portfolio: PortfolioItem[];
  /** Subtype-specific optional metadata */
  specialties?: string[];
  services?: string[];
  musicInfo?: PublicMusicInfo;
  catalogFocus?: string[];
  businessInfo?: PublicBusinessInfo;
  /** Unified 12-group PublicProfile domain extensions */
  appearance?: ProfileAppearance;
  skills?: string[];
  socialConnections?: SocialConnection[];
  audienceInsights?: AudienceInsights;
  verification?: ProfileVerification;
  contact?: ProfileContact;
  storefront?: StorefrontItem[];
  monetization?: MonetizationEntry[];
  /** Demonstration data marker — always true in Stage 01 */
  isDemonstration: true;
  updatedAt: string;
}

export type ProfileSortOption = 'recent' | 'name_asc' | 'name_desc' | 'showcase_desc';

export interface ExploreFilters {
  query: string;
  family: 'all' | ProfileFamily;
  subtype: 'all' | ProfileSubtype;
  location: string;
  language: string;
  sort: ProfileSortOption;
}

export interface HelpArticle {
  id: string;
  category: 'Getting Started' | 'Public Profiles' | 'Account & Access' | 'Trust & Privacy' | 'Platform Overview';
  title: string;
  summary: string;
  body: string[];
  updatedLabel: string;
  isDemonstration: true;
}

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  category: string;
}
