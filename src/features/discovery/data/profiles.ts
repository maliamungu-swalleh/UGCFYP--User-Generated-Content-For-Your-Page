import type { ProfileFamily, ProfileSubtype, PublicProfile } from '@/src/types/discovery';

export const STAGE1_ASSETS = {
  heroCollective: '/src/assets/images/stage1_hero_collective_1798391812495.jpg',
  heroStudio: '/src/assets/images/hero_ugcfyp_studio_1798386109300.jpg',
  creativeShowcase: '/src/assets/images/workspace_creative_showcase_1798386109665.jpg',
  musicLabel: '/src/assets/images/workspace_music_label_1798386110190.jpg',
  brandStudio: '/src/assets/images/banner_brand_studio_1798391812141.jpg',
  agencyOffice: '/src/assets/images/banner_agency_office_1798391812306.jpg',
  avatarMaya: '/src/assets/images/avatar_user_maya_1798386109562.jpg',
  avatarTomas: '/src/assets/images/avatar_musician_tomas_1798391812666.jpg',
  avatarHana: '/src/assets/images/avatar_director_hana_1798391812753.jpg',
  editorialCreatives: '/src/assets/images/public_editorial_creatives_1798549150105.jpg',
  editorialBusinesses: '/src/assets/images/public_editorial_businesses_1798549150941.jpg',
  editorialFeatures: '/src/assets/images/public_editorial_features_1798549151445.jpg',
} as const;

export const FAMILY_LABELS: Record<ProfileFamily, string> = {
  creative: 'Creative',
  business: 'Business',
};

export const SUBTYPE_LABELS: Record<ProfileSubtype, string> = {
  creator: 'Creator',
  musician: 'Musician',
  brand: 'Brand',
  agency: 'Agency',
  record_label: 'Record Label',
};

export const FAMILY_SUBTYPES: Record<ProfileFamily, ProfileSubtype[]> = {
  creative: ['creator', 'musician'],
  business: ['brand', 'agency', 'record_label'],
};

interface InternalProfileRecord extends PublicProfile {
  /**
   * Internal visibility flags representing backend query gates.
   * Only records where BOTH isPublic and isComplete are true may be projected
   * into PUBLIC_PROFILES. In Laravel 13, this filtering belongs in Eloquent scopes
   * and API Resources rather than client-side JavaScript.
   */
  isPublic: boolean;
  isComplete: boolean;
}

const RAW_DEMONSTRATION_RECORDS: InternalProfileRecord[] = [
  // === CREATIVE: CREATORS (3) ===
  {
    id: 'prof_maya',
    username: 'mayaokafor',
    handle: '@mayaokafor',
    displayName: 'Maya Okafor',
    family: 'creative',
    subtype: 'creator',
    avatarUrl: STAGE1_ASSETS.avatarMaya,
    bannerUrl: STAGE1_ASSETS.creativeShowcase,
    shortBio:
      'Commercial short-form director and product storyteller crafting high-retention video assets for design-led consumer brands.',
    biography:
      'Based between Lagos and London, Maya directs documentary-style product films, launch vignettes, and tactile UGC creative tailored for modern consumer goods, travel gear, and design software. Her studio emphasizes natural lighting, honest storytelling, and clear usage rights.',
    primaryCategory: 'Video Production',
    categories: ['Video Production', 'Product Storytelling', 'Art Direction'],
    niches: ['Consumer Tech', 'Minimalist Home', 'Sustainable Fashion'],
    genres: [],
    location: 'London, UK',
    locationVisible: true,
    languages: ['English', 'French'],
    website: 'https://mayaokafor.example',
    externalLinks: [
      { id: 'l1', label: 'Portfolio Reel', url: 'https://mayaokafor.example/reel', platform: 'website' },
      { id: 'l2', label: 'YouTube', url: 'https://youtube.com', platform: 'youtube' },
      { id: 'l3', label: 'Instagram', url: 'https://instagram.com', platform: 'instagram' },
    ],
    specialties: ['Vertical Launch Films', 'Macro Product Stills', 'Script & Hook Structuring', 'Multilingual Cutdowns'],
    portfolio: [
      {
        id: 'p1',
        title: 'Everyday Objects — Ceramic Series',
        type: 'video',
        year: '2026',
        summary: 'Three-part daylight visual study highlighting matte stoneware production and daily rituals.',
        imageUrl: STAGE1_ASSETS.brandStudio,
        metadata: '4K Vertical · 3 Deliverables',
      },
      {
        id: 'p2',
        title: 'Modular Desk Setup Walkthrough',
        type: 'photography',
        year: '2025',
        summary: 'Editorial still photography series and natural light desk scenes for a European furniture studio.',
        imageUrl: STAGE1_ASSETS.heroStudio,
        metadata: '24 Stills · Editorial License',
      },
      {
        id: 'p3',
        title: 'Travel Kit Packing Narrative',
        type: 'video',
        year: '2025',
        summary: 'Concise field-tested story filmed on location across Lisbon and Porto.',
        imageUrl: STAGE1_ASSETS.creativeShowcase,
        metadata: '9:16 & 16:9 Masters',
      },
    ],
    isDemonstration: true,
    updatedAt: '2026-12-20',
    isPublic: true,
    isComplete: true,
  },
  {
    id: 'prof_liam',
    username: 'liamchen',
    handle: '@liamchen',
    displayName: 'Liam Chen',
    family: 'creative',
    subtype: 'creator',
    avatarUrl: STAGE1_ASSETS.heroStudio,
    bannerUrl: STAGE1_ASSETS.heroCollective,
    shortBio:
      'Industrial design photographer and technical creator producing clear walkthroughs for hardware, audio, and productivity tools.',
    biography:
      'Liam works out of Toronto, translating complex physical products into calm, accessible visual explainers. His work balances crisp studio lighting with practical user demonstrations suited for product pages and international launches.',
    primaryCategory: 'Hardware & Tech',
    categories: ['Hardware & Tech', 'Photography', 'Explainer Video'],
    niches: ['Audio Gear', 'Productivity Software', 'Everyday Carry'],
    genres: [],
    location: 'Toronto, Canada',
    locationVisible: true,
    languages: ['English', 'Mandarin'],
    website: 'https://liamchen.example',
    externalLinks: [
      { id: 'l4', label: 'Work Archive', url: 'https://liamchen.example/work', platform: 'website' },
      { id: 'l5', label: 'YouTube Channel', url: 'https://youtube.com', platform: 'youtube' },
    ],
    specialties: ['Overhead Unboxing Films', 'Hardware Feature Walkthroughs', 'Clean Studio Product Stills'],
    portfolio: [
      {
        id: 'p4',
        title: 'Studio Monitor Acoustic Test',
        type: 'video',
        year: '2026',
        summary: 'Detailed room setup and real-world acoustic comparison for independent producers.',
        imageUrl: STAGE1_ASSETS.musicLabel,
        metadata: '16:9 Explainer · EN / ZH',
      },
      {
        id: 'p5',
        title: 'Field Recording Kit Essay',
        type: 'photography',
        year: '2025',
        summary: 'Clean flat-lay photography and practical portability notes for documentary filmmakers.',
        imageUrl: STAGE1_ASSETS.heroCollective,
        metadata: '18 Stills · Web Ready',
      },
    ],
    isDemonstration: true,
    updatedAt: '2026-12-18',
    isPublic: true,
    isComplete: true,
  },
  {
    id: 'prof_sofia',
    username: 'sofiamendez',
    handle: '@sofiamendez',
    displayName: 'Sofía Méndez',
    family: 'creative',
    subtype: 'creator',
    avatarUrl: STAGE1_ASSETS.avatarHana,
    bannerUrl: STAGE1_ASSETS.brandStudio,
    shortBio:
      'Bilingual lifestyle and skincare creator focusing on ingredient education, calm routines, and natural daylight production.',
    biography:
      'From Madrid, Sofía develops Spanish and English visual stories for skincare, wellness, and botanical homeware labels. She prioritizes transparent presentation and warm, unhurried framing over fast-cut trends.',
    primaryCategory: 'Skincare & Wellness',
    categories: ['Skincare & Wellness', 'Lifestyle Content', 'Editorial Photography'],
    niches: ['Clean Beauty', 'Botanical Care', 'Slow Living'],
    genres: [],
    location: 'Madrid, Spain',
    locationVisible: true,
    languages: ['Spanish', 'English'],
    website: 'https://sofiamendez.example',
    externalLinks: [
      { id: 'l6', label: 'Lookbook', url: 'https://sofiamendez.example', platform: 'website' },
      { id: 'l7', label: 'TikTok', url: 'https://tiktok.com', platform: 'tiktok' },
      { id: 'l8', label: 'Instagram', url: 'https://instagram.com', platform: 'instagram' },
    ],
    specialties: ['Bilingual Voiceover Scripts', 'Texture Macro Shoots', 'Routine Diaries'],
    portfolio: [
      {
        id: 'p6',
        title: 'Morning Botanical Ritual',
        type: 'video',
        year: '2026',
        summary: 'Soft-lit sequence featuring glass serum packaging and natural linen textures.',
        imageUrl: STAGE1_ASSETS.brandStudio,
        metadata: 'Bilingual ES / EN',
      },
      {
        id: 'p7',
        title: 'Summer Mineral SPF Guide',
        type: 'photography',
        year: '2025',
        summary: 'Clean outdoor portrait and swatch series photographed in coastal daylight.',
        imageUrl: STAGE1_ASSETS.creativeShowcase,
        metadata: '15 Editorial Images',
      },
    ],
    isDemonstration: true,
    updatedAt: '2026-12-14',
    isPublic: true,
    isComplete: true,
  },

  // === CREATIVE: MUSICIANS (3) ===
  {
    id: 'prof_tomas',
    username: 'tomasvega',
    handle: '@tomasvega',
    displayName: 'Tomás Vega',
    family: 'creative',
    subtype: 'musician',
    avatarUrl: STAGE1_ASSETS.avatarTomas,
    bannerUrl: STAGE1_ASSETS.musicLabel,
    shortBio:
      'Independent electronic composer and sound designer producing warm analog instrumentals and clearable stems for visual media.',
    biography:
      'Working from a daylight studio in Berlin, Tomás writes textured downtempo, ambient electronica, and cinematic cues. Every public showcase entry documents instrumentation, tempo context, and clear composition notes for commercial discovery.',
    primaryCategory: 'Original Music',
    categories: ['Original Music', 'Sound Design', 'Film Scoring'],
    niches: ['Commercial Sync', 'Editorial Soundtracks', 'Brand Sonic Identity'],
    genres: ['Ambient', 'Downtempo', 'Electronic'],
    location: 'Berlin, Germany',
    locationVisible: true,
    languages: ['German', 'English', 'Spanish'],
    website: 'https://tomasvega.example',
    externalLinks: [
      { id: 'l9', label: 'Spotify', url: 'https://open.spotify.com', platform: 'spotify' },
      { id: 'l10', label: 'SoundCloud', url: 'https://soundcloud.com', platform: 'soundcloud' },
    ],
    musicInfo: {
      primaryRole: 'Composer & Producer',
      labelAffiliation: 'Blue Harbor Records',
      releaseCount: 14,
      featuredReleaseTitle: 'North Window Studies',
      featuredReleaseYear: '2026',
    },
    portfolio: [
      {
        id: 'm1',
        title: 'North Window Studies (EP)',
        type: 'audio',
        year: '2026',
        summary: 'Four analog synthesizer and upright piano sketches built for quiet visual storytelling.',
        imageUrl: STAGE1_ASSETS.musicLabel,
        metadata: '4 Tracks · Instrumental Stems',
      },
      {
        id: 'm2',
        title: 'Harbor Fog — Single',
        type: 'release',
        year: '2025',
        summary: 'Warm percussive downtempo piece mastered for streaming and documentary film.',
        imageUrl: STAGE1_ASSETS.heroStudio,
        metadata: '3:42 · 94 BPM',
      },
    ],
    isDemonstration: true,
    updatedAt: '2026-12-22',
    isPublic: true,
    isComplete: true,
  },
  {
    id: 'prof_amara',
    username: 'amaraosei',
    handle: '@amaraosei',
    displayName: 'Amara Osei',
    family: 'creative',
    subtype: 'musician',
    avatarUrl: STAGE1_ASSETS.avatarMaya,
    bannerUrl: STAGE1_ASSETS.musicLabel,
    shortBio:
      'Vocalist, songwriter, and neo-soul arranger crafting intimate acoustic sessions and contemporary rhythm collaborations.',
    biography:
      'Split between Accra and Manchester, Amara blends live percussion, soft electric piano, and layered harmonies. Her public profile highlights original recordings, acoustic cuts, and international songwriting sessions.',
    primaryCategory: 'Vocal & Songwriting',
    categories: ['Vocal & Songwriting', 'Live Sessions', 'Music Production'],
    niches: ['Acoustic Storytelling', 'Editorial Films', 'Cultural Collaborations'],
    genres: ['Neo-Soul', 'R&B', 'Alt-Pop'],
    location: 'Manchester, UK',
    locationVisible: true,
    languages: ['English'],
    website: 'https://amaraosei.example',
    externalLinks: [
      { id: 'l11', label: 'Spotify', url: 'https://open.spotify.com', platform: 'spotify' },
      { id: 'l12', label: 'YouTube Sessions', url: 'https://youtube.com', platform: 'youtube' },
    ],
    musicInfo: {
      primaryRole: 'Vocalist & Songwriter',
      releaseCount: 9,
      featuredReleaseTitle: 'Quiet Meridians',
      featuredReleaseYear: '2026',
    },
    portfolio: [
      {
        id: 'm3',
        title: 'Quiet Meridians (Live Session)',
        type: 'audio',
        year: '2026',
        summary: 'One-take studio arrangement with Rhodes piano and upright bass.',
        imageUrl: STAGE1_ASSETS.musicLabel,
        metadata: 'Live Room Audio · 5 Tracks',
      },
      {
        id: 'm4',
        title: 'Paper Lanterns',
        type: 'release',
        year: '2025',
        summary: 'Minimalist alt-R&B single exploring late-evening city atmospheres.',
        imageUrl: STAGE1_ASSETS.heroCollective,
        metadata: '3:18 · Stereo + Vocal Stem',
      },
    ],
    isDemonstration: true,
    updatedAt: '2026-12-16',
    isPublic: true,
    isComplete: true,
  },
  {
    id: 'prof_kaito',
    username: 'kaitoaudio',
    handle: '@kaitoaudio',
    displayName: 'Kaito Takahashi',
    family: 'creative',
    subtype: 'musician',
    avatarUrl: STAGE1_ASSETS.avatarTomas,
    bannerUrl: STAGE1_ASSETS.heroStudio,
    shortBio:
      'Tokyo-based sonic designer and modern jazz instrumentalist composing crisp lo-fi textures and short-form cues.',
    biography:
      'Kaito fuses brushed drums, tape-saturated Rhodes chords, and concise melodic motifs suited for architectural films, product unveilings, and international podcasts.',
    primaryCategory: 'Instrumental Music',
    categories: ['Instrumental Music', 'Sonic Branding', 'Audio Engineering'],
    niches: ['Architecture Films', 'Podcast Themes', 'Design Brands'],
    genres: ['Nu-Jazz', 'Lo-Fi', 'Instrumental'],
    location: 'Tokyo, Japan',
    locationVisible: true,
    languages: ['Japanese', 'English'],
    website: 'https://kaitoaudio.example',
    externalLinks: [
      { id: 'l13', label: 'SoundCloud', url: 'https://soundcloud.com', platform: 'soundcloud' },
      { id: 'l14', label: 'Website', url: 'https://kaitoaudio.example', platform: 'website' },
    ],
    musicInfo: {
      primaryRole: 'Multi-Instrumentalist & Engineer',
      labelAffiliation: 'Meridian Sound Group',
      releaseCount: 21,
      featuredReleaseTitle: 'Shibuya Rain Notes',
      featuredReleaseYear: '2026',
    },
    portfolio: [
      {
        id: 'm5',
        title: 'Shibuya Rain Notes',
        type: 'release',
        year: '2026',
        summary: 'Warm tape-recorded instrumental album ideal for calm urban visuals.',
        imageUrl: STAGE1_ASSETS.heroStudio,
        metadata: '8 Tracks · 24-bit Masters',
      },
      {
        id: 'm6',
        title: 'Minimal Cue Collection Vol. 2',
        type: 'audio',
        year: '2025',
        summary: 'Concise 15-, 30-, and 60-second audio logos and transitions.',
        imageUrl: STAGE1_ASSETS.musicLabel,
        metadata: 'Cue Pack · 12 Edits',
      },
    ],
    isDemonstration: true,
    updatedAt: '2026-12-11',
    isPublic: true,
    isComplete: true,
  },

  // === BUSINESS: BRANDS (3) ===
  {
    id: 'prof_solace',
    username: 'solacebotanicals',
    handle: '@solacebotanicals',
    displayName: 'Solace Botanicals',
    family: 'business',
    subtype: 'brand',
    avatarUrl: STAGE1_ASSETS.brandStudio,
    bannerUrl: STAGE1_ASSETS.brandStudio,
    shortBio:
      'Ingredient-transparent skincare house developing refillable glass essentials with daylight botanical photography.',
    biography:
      'Founded in Copenhagen, Solace Botanicals partners with photographers, educators, and documentary creators who favor clarity over hype. Every product formulation is published alongside sourcing notes and simple daily routine guidance.',
    primaryCategory: 'Beauty & Personal Care',
    categories: ['Beauty & Personal Care', 'Sustainable Retail', 'Design'],
    niches: ['Refillable Packaging', 'Clean Skincare', 'Nordic Minimalism'],
    genres: [],
    location: 'Copenhagen, Denmark',
    locationVisible: true,
    languages: ['English', 'Danish'],
    website: 'https://solacebotanicals.example',
    externalLinks: [
      { id: 'l15', label: 'Brand Journal', url: 'https://solacebotanicals.example/journal', platform: 'website' },
      { id: 'l16', label: 'Instagram', url: 'https://instagram.com', platform: 'instagram' },
    ],
    businessInfo: {
      foundedYear: '2021',
      industry: 'Botanical Skincare & Home Care',
      serviceRegions: ['Europe', 'North America', 'UK'],
      teamSizeRange: '15–30',
      publicInquiryNote: 'Seeking calm, daylight-first photography and honest routine explainers.',
    },
    portfolio: [
      {
        id: 'b1',
        title: 'Refillable Apothecary Line',
        type: 'product',
        year: '2026',
        summary: 'Matte frosted glass vessel range designed for long-term bathroom reuse.',
        imageUrl: STAGE1_ASSETS.brandStudio,
        metadata: '6 Core Products',
      },
      {
        id: 'b2',
        title: 'Winter Barrier Guide',
        type: 'case_study',
        year: '2025',
        summary: 'Editorial educational booklet explaining lipid care in dry northern climates.',
        imageUrl: STAGE1_ASSETS.creativeShowcase,
        metadata: 'Editorial Series',
      },
    ],
    isDemonstration: true,
    updatedAt: '2026-12-21',
    isPublic: true,
    isComplete: true,
  },
  {
    id: 'prof_northline',
    username: 'northlinegoods',
    handle: '@northlinegoods',
    displayName: 'Northline Goods',
    family: 'business',
    subtype: 'brand',
    avatarUrl: STAGE1_ASSETS.heroCollective,
    bannerUrl: STAGE1_ASSETS.heroStudio,
    shortBio:
      'Everyday carry and commuter hardware company focused on durable recycled fabrics and modular studio gear.',
    biography:
      'Headquartered in Seattle, Northline Goods builds weatherproof bags, desk organizers, and travel accessories tested across Pacific Northwest seasons. We collaborate with practical filmmakers and photographers who document real daily wear.',
    primaryCategory: 'Apparel & Accessories',
    categories: ['Apparel & Accessories', 'Travel Gear', 'Industrial Design'],
    niches: ['Everyday Carry', 'Remote Work', 'Outdoor Commute'],
    genres: [],
    location: 'Seattle, USA',
    locationVisible: true,
    languages: ['English'],
    website: 'https://northlinegoods.example',
    externalLinks: [
      { id: 'l17', label: 'Storefront', url: 'https://northlinegoods.example', platform: 'website' },
      { id: 'l18', label: 'YouTube', url: 'https://youtube.com', platform: 'youtube' },
    ],
    businessInfo: {
      foundedYear: '2019',
      industry: 'Technical Carry & Design Objects',
      serviceRegions: ['North America', 'Europe', 'Japan'],
      teamSizeRange: '30–60',
      publicInquiryNote: 'Open to long-form product field tests and overhead pack studies.',
    },
    portfolio: [
      {
        id: 'b3',
        title: 'Transit 22L Daypack',
        type: 'product',
        year: '2026',
        summary: 'Recycled canvas commuter pack with modular laptop and camera insert.',
        imageUrl: STAGE1_ASSETS.heroStudio,
        metadata: 'Flagship Release',
      },
      {
        id: 'b3b',
        title: 'Field Carry System Lookbook',
        type: 'case_study',
        year: '2025',
        summary: 'All-weather packing study photographed across ferry routes and rail commutes in the Pacific Northwest.',
        imageUrl: STAGE1_ASSETS.heroCollective,
        metadata: '20 Stills · Field Tested',
      },
    ],
    isDemonstration: true,
    updatedAt: '2026-12-15',
    isPublic: true,
    isComplete: true,
  },
  {
    id: 'prof_velo',
    username: 'veloatelier',
    handle: '@veloatelier',
    displayName: 'Vélo Atelier',
    family: 'business',
    subtype: 'brand',
    avatarUrl: STAGE1_ASSETS.creativeShowcase,
    bannerUrl: STAGE1_ASSETS.agencyOffice,
    shortBio:
      'Independent urban mobility and cycling apparel label uniting architectural tailoring with commuter durability.',
    biography:
      'Created in Amsterdam, Vélo Atelier designs quiet technical outerwear and cycling accessories that transition effortlessly from morning rides to studio meetings.',
    primaryCategory: 'Mobility & Apparel',
    categories: ['Mobility & Apparel', 'Outerwear', 'Lifestyle Design'],
    niches: ['Urban Cycling', 'Technical Menswear', 'City Travel'],
    genres: [],
    location: 'Amsterdam, Netherlands',
    locationVisible: true,
    languages: ['Dutch', 'English'],
    website: 'https://veloatelier.example',
    externalLinks: [
      { id: 'l19', label: 'Atelier Site', url: 'https://veloatelier.example', platform: 'website' },
      { id: 'l20', label: 'Press Kit', url: 'https://veloatelier.example/press', platform: 'press' },
    ],
    businessInfo: {
      foundedYear: '2022',
      industry: 'Urban Mobility Apparel',
      serviceRegions: ['Benelux', 'DACH', 'UK'],
      teamSizeRange: '10–25',
      publicInquiryNote: 'Seeking urban documentary photographers and commuter lifestyle filmmakers.',
    },
    portfolio: [
      {
        id: 'b4',
        title: 'Canal Rain Trench',
        type: 'product',
        year: '2026',
        summary: 'Breathable three-layer shell tested for year-round European commutes.',
        imageUrl: STAGE1_ASSETS.agencyOffice,
        metadata: 'Autumn / Winter',
      },
      {
        id: 'b4b',
        title: 'Amsterdam Morning Commute Film',
        type: 'video',
        year: '2025',
        summary: 'Two-minute daylight portrait tracking tailoring movement across city bridges and studios.',
        imageUrl: STAGE1_ASSETS.creativeShowcase,
        metadata: '16:9 & 9:16 Cuts',
      },
    ],
    isDemonstration: true,
    updatedAt: '2026-12-09',
    isPublic: true,
    isComplete: true,
  },

  // === BUSINESS: AGENCIES (3) ===
  {
    id: 'prof_meridian',
    username: 'meridiancollective',
    handle: '@meridiancollective',
    displayName: 'Meridian Collective',
    family: 'business',
    subtype: 'agency',
    avatarUrl: STAGE1_ASSETS.avatarHana,
    bannerUrl: STAGE1_ASSETS.agencyOffice,
    shortBio:
      'International creative strategy and talent production agency connecting design-first brands with documentary creators.',
    biography:
      'With production hubs in London and Singapore, Meridian Collective manages creative direction, casting research, multilingual delivery, and licensing clarity across digital and broadcast touchpoints.',
    primaryCategory: 'Creative Agency',
    categories: ['Creative Agency', 'Brand Strategy', 'Production'],
    niches: ['Design Brands', 'Hospitality', 'Cross-Border Launches'],
    genres: [],
    location: 'London, UK',
    locationVisible: true,
    languages: ['English', 'Japanese', 'French'],
    website: 'https://meridiancollective.example',
    externalLinks: [
      { id: 'l21', label: 'Agency Site', url: 'https://meridiancollective.example', platform: 'website' },
      { id: 'l22', label: 'LinkedIn', url: 'https://linkedin.com', platform: 'linkedin' },
    ],
    services: [
      'Creative Direction & Concepting',
      'Cross-Market Talent Discovery',
      'Multilingual Adaptation & Subtitling',
      'Usage Rights Structuring',
    ],
    businessInfo: {
      foundedYear: '2018',
      industry: 'Creative Production & Talent Strategy',
      serviceRegions: ['Europe', 'Asia-Pacific', 'North America'],
      teamSizeRange: '25–50',
      publicInquiryNote: 'Accepting introductions from multilingual directors, photographers, and composers.',
    },
    portfolio: [
      {
        id: 'a1',
        title: 'Nordic Hospitality Visual System',
        type: 'case_study',
        year: '2026',
        summary: 'Coordinated photography and architectural short films across four boutique properties.',
        imageUrl: STAGE1_ASSETS.agencyOffice,
        metadata: '4 Markets · Film + Stills',
      },
      {
        id: 'a2',
        title: 'Global Audio Launch Playbook',
        type: 'case_study',
        year: '2025',
        summary: 'Structured creative briefs pairing independent musicians with product film directors.',
        imageUrl: STAGE1_ASSETS.heroCollective,
        metadata: 'Cross-Disciplinary',
      },
    ],
    isDemonstration: true,
    updatedAt: '2026-12-23',
    isPublic: true,
    isComplete: true,
  },
  {
    id: 'prof_harbor',
    username: 'harborcreative',
    handle: '@harborcreative',
    displayName: 'Harbor Creative',
    family: 'business',
    subtype: 'agency',
    avatarUrl: STAGE1_ASSETS.agencyOffice,
    bannerUrl: STAGE1_ASSETS.heroCollective,
    shortBio:
      'Boutique content production agency specializing in culinary, hospitality, and craft beverage storytelling.',
    biography:
      'Operating from Lisbon and Dublin, Harbor Creative pairs local directors and food stylists with regional hospitality groups looking for authentic, editorial photography and concise video series.',
    primaryCategory: 'Content Production',
    categories: ['Content Production', 'Hospitality', 'Art Direction'],
    niches: ['Specialty Coffee', 'Boutique Hotels', 'Food & Beverage'],
    genres: [],
    location: 'Lisbon, Portugal',
    locationVisible: true,
    languages: ['Portuguese', 'English'],
    website: 'https://harborcreative.example',
    externalLinks: [
      { id: 'l23', label: 'Selected Work', url: 'https://harborcreative.example', platform: 'website' },
      { id: 'l24', label: 'LinkedIn', url: 'https://linkedin.com', platform: 'linkedin' },
    ],
    services: ['On-Location Film Production', 'Food & Drink Styling', 'Seasonal Asset Libraries'],
    businessInfo: {
      foundedYear: '2020',
      industry: 'Hospitality & Culinary Media',
      serviceRegions: ['Iberia', 'UK & Ireland', 'France'],
      teamSizeRange: '10–20',
      publicInquiryNote: 'Collaborating with regional food stylists, photographers, and hospitality creators.',
    },
    portfolio: [
      {
        id: 'a3',
        title: 'Atlantic Roastery Origin Story',
        type: 'case_study',
        year: '2025',
        summary: 'Editorial short-form portrait series highlighting small-batch roasting craft.',
        imageUrl: STAGE1_ASSETS.creativeShowcase,
        metadata: 'Print & Digital Stills',
      },
      {
        id: 'a3b',
        title: 'Coastal Table Seasonal Archive',
        type: 'photography',
        year: '2026',
        summary: 'Forty-image culinary and interior direction library for three boutique coastal hotels.',
        imageUrl: STAGE1_ASSETS.brandStudio,
        metadata: '40 Editorial Stills',
      },
    ],
    isDemonstration: true,
    updatedAt: '2026-12-13',
    isPublic: true,
    isComplete: true,
  },
  {
    id: 'prof_kinetik',
    username: 'kinetiktalent',
    handle: '@kinetiktalent',
    displayName: 'Kinetik Talent House',
    family: 'business',
    subtype: 'agency',
    avatarUrl: STAGE1_ASSETS.heroCollective,
    bannerUrl: STAGE1_ASSETS.agencyOffice,
    shortBio:
      'Independent creator representation and partnership advisory serving technical reviewers, filmmakers, and composers.',
    biography:
      'Based in New York, Kinetik Talent House helps independent professionals negotiate fair commercial terms, maintain clean public profiles, and build durable relationships with reputable brands.',
    primaryCategory: 'Talent Advisory',
    categories: ['Talent Advisory', 'Partnership Management', 'Licensing'],
    niches: ['Tech Creators', 'Film Directors', 'Independent Composers'],
    genres: [],
    location: 'New York, USA',
    locationVisible: true,
    languages: ['English', 'Spanish'],
    website: 'https://kinetiktalent.example',
    externalLinks: [
      { id: 'l25', label: 'Roster Overview', url: 'https://kinetiktalent.example', platform: 'website' },
      { id: 'l26', label: 'LinkedIn', url: 'https://linkedin.com', platform: 'linkedin' },
    ],
    services: ['Commercial Representation', 'Rights & Term Advisory', 'Cross-Border Scheduling'],
    businessInfo: {
      foundedYear: '2021',
      industry: 'Creator & Composer Management',
      serviceRegions: ['North America', 'Europe'],
      teamSizeRange: '8–15',
      publicInquiryNote: 'Open to commercial advisory inquiries from technical reviewers and independent composers.',
    },
    portfolio: [
      {
        id: 'a4',
        title: 'Annual Licensing Clarity Guide',
        type: 'case_study',
        year: '2026',
        summary: 'Public reference framework helping independent creators communicate scope transparently.',
        imageUrl: STAGE1_ASSETS.agencyOffice,
        metadata: 'Advisory Publication',
      },
      {
        id: 'a4b',
        title: 'Cross-Border Production Roster',
        type: 'case_study',
        year: '2025',
        summary: 'Structured overview of twelve represented directors and sound designers across six time zones.',
        imageUrl: STAGE1_ASSETS.heroCollective,
        metadata: 'Public Roster Summary',
      },
    ],
    isDemonstration: true,
    updatedAt: '2026-12-10',
    isPublic: true,
    isComplete: true,
  },

  // === BUSINESS: RECORD LABELS (2) ===
  {
    id: 'prof_blueharbor',
    username: 'blueharborrecords',
    handle: '@blueharborrecords',
    displayName: 'Blue Harbor Records',
    family: 'business',
    subtype: 'record_label',
    avatarUrl: STAGE1_ASSETS.musicLabel,
    bannerUrl: STAGE1_ASSETS.musicLabel,
    shortBio:
      'Independent catalog label releasing ambient, downtempo, and modern acoustic music with transparent master metadata.',
    biography:
      'Founded in Amsterdam and Berlin, Blue Harbor Records develops independent instrumental artists and maintains a carefully documented catalog suited for editorial films, exhibitions, and brand soundtracks.',
    primaryCategory: 'Record Label',
    categories: ['Record Label', 'Music Publishing', 'Catalog Curation'],
    niches: ['Film Soundtracks', 'Exhibition Audio', 'Independent Releases'],
    genres: ['Ambient', 'Downtempo', 'Contemporary Classical'],
    location: 'Amsterdam, Netherlands',
    locationVisible: true,
    languages: ['English', 'Dutch', 'German'],
    website: 'https://blueharborrecords.example',
    externalLinks: [
      { id: 'l27', label: 'Catalog Index', url: 'https://blueharborrecords.example/catalog', platform: 'website' },
      { id: 'l28', label: 'Spotify', url: 'https://open.spotify.com', platform: 'spotify' },
    ],
    catalogFocus: [
      'Analog Electronic & Downtempo Masters',
      'Solo Piano & Acoustic Chamber Sketches',
      'Pre-Cleared Editorial Instrumental Stems',
    ],
    businessInfo: {
      foundedYear: '2017',
      industry: 'Independent Recorded Music & Publishing',
      serviceRegions: ['Europe', 'North America', 'Japan'],
      teamSizeRange: '10–20',
      publicInquiryNote: 'Clear catalog metadata published for editorial films, exhibitions, and brand soundtracks.',
    },
    portfolio: [
      {
        id: 'r1',
        title: 'Coastal Signals Compilation',
        type: 'release',
        year: '2026',
        summary: 'Twelve-track compilation featuring European ambient and acoustic composers.',
        imageUrl: STAGE1_ASSETS.musicLabel,
        metadata: 'Catalog BH-042',
      },
      {
        id: 'r2',
        title: 'North Window Studies (Release)',
        type: 'release',
        year: '2026',
        summary: 'Tomás Vega’s daylight synth and piano EP distributed internationally.',
        imageUrl: STAGE1_ASSETS.heroStudio,
        metadata: 'Catalog BH-040',
      },
    ],
    isDemonstration: true,
    updatedAt: '2026-12-19',
    isPublic: true,
    isComplete: true,
  },
  {
    id: 'prof_meridiansound',
    username: 'meridiansoundgroup',
    handle: '@meridiansoundgroup',
    displayName: 'Meridian Sound Group',
    family: 'business',
    subtype: 'record_label',
    avatarUrl: STAGE1_ASSETS.heroStudio,
    bannerUrl: STAGE1_ASSETS.musicLabel,
    shortBio:
      'Cross-regional independent label curating nu-jazz, soul, and contemporary instrumental releases across Tokyo and London.',
    biography:
      'Meridian Sound Group champions studio-first musicianship, vinyl pressing craft, and well-structured catalog documentation for international creative teams.',
    primaryCategory: 'Record Label',
    categories: ['Record Label', 'Artist Development', 'Vinyl & Digital'],
    niches: ['Sync-Ready Jazz', 'Boutique Retail Audio', 'Live Studio Sessions'],
    genres: ['Nu-Jazz', 'Neo-Soul', 'Lo-Fi'],
    location: 'Tokyo, Japan',
    locationVisible: true,
    languages: ['Japanese', 'English'],
    website: 'https://meridiansound.example',
    externalLinks: [
      { id: 'l29', label: 'Label Catalog', url: 'https://meridiansound.example', platform: 'website' },
      { id: 'l30', label: 'SoundCloud', url: 'https://soundcloud.com', platform: 'soundcloud' },
    ],
    catalogFocus: [
      'Live Room Jazz & Rhythm Section Sessions',
      'Neo-Soul Vocal & Instrumental Editions',
      'Warm Analog Lo-Fi & Podcast Themes',
    ],
    businessInfo: {
      foundedYear: '2019',
      industry: 'Independent Record Label',
      serviceRegions: ['Japan', 'UK', 'Europe'],
      teamSizeRange: '12–25',
      publicInquiryNote: 'Open to inquiries from visual directors and independent instrumentalists.',
    },
    portfolio: [
      {
        id: 'r3',
        title: 'Midnight Transit Sessions',
        type: 'release',
        year: '2026',
        summary: 'Live quartet recording captured straight to quarter-inch analog tape in Tokyo.',
        imageUrl: STAGE1_ASSETS.musicLabel,
        metadata: 'Catalog MSG-028',
      },
      {
        id: 'r3b',
        title: 'Shibuya Rain Notes (Vinyl Edition)',
        type: 'release',
        year: '2026',
        summary: 'Limited heavyweight pressing of Kaito Takahashi’s instrumental tape album.',
        imageUrl: STAGE1_ASSETS.heroStudio,
        metadata: 'Catalog MSG-027',
      },
    ],
    isDemonstration: true,
    updatedAt: '2026-12-12',
    isPublic: true,
    isComplete: true,
  },

  // === EXCLUDED NON-PUBLIC / INCOMPLETE DEMONSTRATION RECORD ===
  // Demonstrates that only public AND completed profiles enter PUBLIC_PROFILES.
  {
    id: 'prof_private_hidden',
    username: 'privateplaceholder',
    handle: '@privateplaceholder',
    displayName: 'Unpublished Draft Profile',
    family: 'creative',
    subtype: 'creator',
    avatarUrl: STAGE1_ASSETS.heroStudio,
    bannerUrl: STAGE1_ASSETS.heroStudio,
    shortBio: 'Should never appear in public Guest Discovery.',
    biography: 'Incomplete unpublished profile excluded from guest projection.',
    primaryCategory: 'Hidden',
    categories: [],
    niches: [],
    genres: [],
    location: 'Hidden',
    locationVisible: false,
    languages: ['English'],
    website: '',
    externalLinks: [],
    portfolio: [],
    isDemonstration: true,
    updatedAt: '2026-12-01',
    isPublic: false,
    isComplete: false,
  },
];

/**
 * Only public and completed demonstration profiles are exposed to Guest Discovery.
 */
export const PUBLIC_PROFILES: PublicProfile[] = RAW_DEMONSTRATION_RECORDS.filter(
  (record) => record.isPublic && record.isComplete,
).map(({ isPublic: _p, isComplete: _c, ...publicFields }) => publicFields);

export const AVAILABLE_LOCATIONS: string[] = Array.from(
  new Set(PUBLIC_PROFILES.filter((p) => p.locationVisible).map((p) => p.location)),
).sort();

export const AVAILABLE_LANGUAGES: string[] = Array.from(
  new Set(PUBLIC_PROFILES.flatMap((p) => p.languages)),
).sort();

export const AVAILABLE_CATEGORIES: string[] = Array.from(
  new Set(PUBLIC_PROFILES.map((p) => p.primaryCategory)),
).sort();

export interface CategoryDirectoryEntry {
  category: string;
  count: number;
  families: ProfileFamily[];
  sampleNames: string[];
}

export function buildCategoryIndex(profiles: PublicProfile[]): CategoryDirectoryEntry[] {
  const map = new Map<string, { count: number; families: Set<ProfileFamily>; sampleNames: string[] }>();
  for (const profile of profiles) {
    const key = profile.primaryCategory;
    const entry = map.get(key) ?? { count: 0, families: new Set<ProfileFamily>(), sampleNames: [] };
    entry.count += 1;
    entry.families.add(profile.family);
    if (entry.sampleNames.length < 3) {
      entry.sampleNames.push(profile.displayName);
    }
    map.set(key, entry);
  }
  return Array.from(map.entries())
    .map(([category, data]) => ({
      category,
      count: data.count,
      families: Array.from(data.families),
      sampleNames: data.sampleNames,
    }))
    .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));
}

