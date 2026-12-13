"use client";

import { useCallback, useEffect, useState } from "react";

const RECENT_KEY = "officetools:recent";
const FAVORITES_KEY = "officetools:favorites";
const MAX_RECENT = 8;

function readList(key: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function useToolPreferences() {
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const [favoriteSlugs, setFavoriteSlugs] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setRecentSlugs(readList(RECENT_KEY));
    setFavoriteSlugs(readList(FAVORITES_KEY));
    setHydrated(true);

    const onStorage = (e: StorageEvent) => {
      if (e.key === RECENT_KEY) setRecentSlugs(readList(RECENT_KEY));
      if (e.key === FAVORITES_KEY) setFavoriteSlugs(readList(FAVORITES_KEY));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const recordRecent = useCallback((slug: string) => {
    if (typeof window === "undefined") return;
    setRecentSlugs((prev) => {
      const next = [slug, ...prev.filter((item) => item !== slug)].slice(0, MAX_RECENT);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((slug: string) => {
    if (typeof window === "undefined") return;
    setFavoriteSlugs((prev) => {
      const exists = prev.includes(slug);
      const next = exists ? prev.filter((item) => item !== slug) : [slug, ...prev];
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const isFavorite = useCallback(
    (slug: string) => favoriteSlugs.includes(slug),
    [favoriteSlugs]
  );

  const clearRecent = useCallback(() => {
    if (typeof window === "undefined") return;
    setRecentSlugs([]);
    try {
      localStorage.removeItem(RECENT_KEY);
    } catch {
      // ignore
    }
  }, []);

  return {
    recentSlugs,
    favoriteSlugs,
    hydrated,
    recordRecent,
    toggleFavorite,
    isFavorite,
    clearRecent,
  };
}
