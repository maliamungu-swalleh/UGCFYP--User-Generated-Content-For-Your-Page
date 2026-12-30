/**
 * UGCFYP — Independent Skills Feature Store
 *
 * Manages multiple talents, professions, and specializations bound to the
 * canonical User's single PublicProfile. Syncs summary names cleanly into
 * PublicProfile.skills without touching private auth/security fields.
 */

export type SkillCategory =
  | 'Content & Video'
  | 'Music & Audio'
  | 'Design & Direction'
  | 'Strategy & Agency'
  | 'Brand & Marketing'
  | 'Label & Publishing'
  | 'Technical & Production';

export type SkillProficiency = 'Emerging' | 'Intermediate' | 'Advanced' | 'Expert';

export interface SkillEntry {
  id: string;
  name: string;
  category: SkillCategory;
  profession: string;
  specialization: string;
  proficiency: SkillProficiency;
  yearsExperience: string;
  featured: boolean;
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Content & Video',
  'Music & Audio',
  'Design & Direction',
  'Strategy & Agency',
  'Brand & Marketing',
  'Label & Publishing',
  'Technical & Production',
];

export const SKILL_PROFICIENCIES: SkillProficiency[] = [
  'Emerging',
  'Intermediate',
  'Advanced',
  'Expert',
];

export const SKILL_PRESETS: Array<Omit<SkillEntry, 'id' | 'featured'>> = [
  {
    name: 'Vertical Launch Video (9:16)',
    category: 'Content & Video',
    profession: 'Creator / Director',
    specialization: 'Short-form product storytelling',
    proficiency: 'Advanced',
    yearsExperience: '4 yrs',
  },
  {
    name: 'Commercial Sync Composition',
    category: 'Music & Audio',
    profession: 'Composer / Producer',
    specialization: 'Pre-cleared instrumental stems',
    proficiency: 'Expert',
    yearsExperience: '6 yrs',
  },
  {
    name: 'Editorial Product Photography',
    category: 'Design & Direction',
    profession: 'Photographer',
    specialization: 'Daylight studio & macro stills',
    proficiency: 'Advanced',
    yearsExperience: '5 yrs',
  },
  {
    name: 'Creator Casting & Strategy',
    category: 'Strategy & Agency',
    profession: 'Creative Producer',
    specialization: 'Cross-market talent pairing',
    proficiency: 'Advanced',
    yearsExperience: '5 yrs',
  },
  {
    name: 'UGC Brief Architecture',
    category: 'Brand & Marketing',
    profession: 'Brand Partnerships Lead',
    specialization: 'Performance-ready product briefs',
    proficiency: 'Intermediate',
    yearsExperience: '3 yrs',
  },
  {
    name: 'Catalog Rights & Publishing',
    category: 'Label & Publishing',
    profession: 'A&R / Rights Manager',
    specialization: 'Master metadata & clearance',
    proficiency: 'Expert',
    yearsExperience: '7 yrs',
  },
  {
    name: 'Color Grading & Sound Mixing',
    category: 'Technical & Production',
    profession: 'Post-Production Artist',
    specialization: 'Clean daylight LUT & dialogue polish',
    proficiency: 'Advanced',
    yearsExperience: '4 yrs',
  },
];

export const SKILLS_STORAGE_KEY = 'ugcfyp_skills_v1';

export function createDefaultSkills(): SkillEntry[] {
  return [
    {
      id: 'sk_1',
      name: 'Short-Form Product Storytelling',
      category: 'Content & Video',
      profession: 'Creator & Director',
      specialization: '9:16 daylight launch films & hook structure',
      proficiency: 'Advanced',
      yearsExperience: '4 yrs',
      featured: true,
    },
    {
      id: 'sk_2',
      name: 'Macro Product Photography',
      category: 'Design & Direction',
      profession: 'Still Photographer',
      specialization: 'Editorial textures for consumer goods & skincare',
      proficiency: 'Advanced',
      yearsExperience: '3 yrs',
      featured: true,
    },
    {
      id: 'sk_3',
      name: 'Audio Stem Editing',
      category: 'Music & Audio',
      profession: 'Sound Editor',
      specialization: 'Sync-ready cutdowns and dialogue mastering',
      proficiency: 'Intermediate',
      yearsExperience: '2 yrs',
      featured: false,
    },
  ];
}

export function loadSkills(): SkillEntry[] {
  if (typeof window === 'undefined') return createDefaultSkills();
  try {
    const raw = window.localStorage.getItem(SKILLS_STORAGE_KEY);
    if (!raw) return createDefaultSkills();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : createDefaultSkills();
  } catch {
    return createDefaultSkills();
  }
}

export function saveSkills(skills: SkillEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SKILLS_STORAGE_KEY, JSON.stringify(skills));
  } catch {
    // ignore storage quota errors
  }
}
