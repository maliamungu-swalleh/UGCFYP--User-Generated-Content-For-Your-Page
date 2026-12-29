import type { ExploreFilters, PublicProfile } from '@/src/types/discovery';

export const DEFAULT_EXPLORE_FILTERS: ExploreFilters = {
  query: '',
  family: 'all',
  subtype: 'all',
  location: '',
  language: '',
  sort: 'recent',
};

export function filterAndSortProfiles(
  profiles: PublicProfile[],
  filters: ExploreFilters,
): PublicProfile[] {
  const q = filters.query.trim().toLowerCase().replace(/^@/, '');

  const filtered = profiles.filter((profile) => {
    if (filters.family !== 'all' && profile.family !== filters.family) return false;
    if (filters.subtype !== 'all' && profile.subtype !== filters.subtype) return false;
    if (filters.location && (!profile.locationVisible || profile.location !== filters.location)) {
      return false;
    }
    if (filters.language && !profile.languages.includes(filters.language)) return false;

    if (!q) return true;

    const haystack = [
      profile.username,
      profile.handle,
      profile.displayName,
      profile.primaryCategory,
      profile.shortBio,
      profile.locationVisible ? profile.location : '',
      ...profile.categories,
      ...profile.niches,
      ...profile.genres,
      ...(profile.specialties ?? []),
      ...(profile.services ?? []),
      ...(profile.catalogFocus ?? []),
      profile.businessInfo?.industry ?? '',
      profile.musicInfo?.primaryRole ?? '',
      profile.musicInfo?.labelAffiliation ?? '',
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(q);
  });

  const sorted = [...filtered];
  if (filters.sort === 'name_asc') {
    sorted.sort((a, b) => a.displayName.localeCompare(b.displayName));
  } else if (filters.sort === 'name_desc') {
    sorted.sort((a, b) => b.displayName.localeCompare(a.displayName));
  } else if (filters.sort === 'showcase_desc') {
    sorted.sort(
      (a, b) =>
        b.portfolio.length - a.portfolio.length ||
        a.displayName.localeCompare(b.displayName),
    );
  } else {
    sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
  return sorted;
}

export async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDomain(url: string): string {
  return url.replace(/^https?:\/\//i, '').replace(/\/$/, '');
}
