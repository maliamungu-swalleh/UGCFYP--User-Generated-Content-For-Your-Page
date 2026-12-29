import { useCallback, useEffect, useState } from 'react';

export const SAVED_PROFILES_STORAGE_KEY = 'ugcfyp_saved_profiles';

/**
 * Lightweight client-side bookmark store containing only public usernames.
 * Never persists emails, credentials, or private account data.
 */
export function loadSavedProfileUsernames(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_PROFILES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .map((u) => u.replace(/^@/, '').toLowerCase());
  } catch {
    return [];
  }
}

export function saveProfileUsernames(usernames: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    const unique = Array.from(
      new Set(usernames.map((u) => u.replace(/^@/, '').toLowerCase()).filter(Boolean)),
    );
    window.localStorage.setItem(SAVED_PROFILES_STORAGE_KEY, JSON.stringify(unique));
  } catch {
    // Ignore storage quota errors
  }
}

export function useSavedProfiles() {
  const [savedUsernames, setSavedUsernames] = useState<string[]>(() =>
    loadSavedProfileUsernames(),
  );

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === SAVED_PROFILES_STORAGE_KEY) {
        setSavedUsernames(loadSavedProfileUsernames());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggleSaved = useCallback((username: string): boolean => {
    const clean = username.replace(/^@/, '').toLowerCase();
    let added = false;
    setSavedUsernames((prev) => {
      const exists = prev.includes(clean);
      const next = exists ? prev.filter((u) => u !== clean) : [...prev, clean];
      added = !exists;
      saveProfileUsernames(next);
      return next;
    });
    return added;
  }, []);

  const isSaved = useCallback(
    (username: string): boolean => savedUsernames.includes(username.replace(/^@/, '').toLowerCase()),
    [savedUsernames],
  );

  const clearSaved = useCallback(() => {
    setSavedUsernames([]);
    saveProfileUsernames([]);
  }, []);

  return {
    savedUsernames,
    savedCount: savedUsernames.length,
    isSaved,
    toggleSaved,
    clearSaved,
  };
}
