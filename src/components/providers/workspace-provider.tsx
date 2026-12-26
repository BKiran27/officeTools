"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type UiDensity = "comfortable" | "compact";

interface WorkspaceContextValue {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (v: boolean) => void;
  density: UiDensity;
  toggleDensity: () => void;
  setDensity: (d: UiDensity) => void;
  gamificationEnabled: boolean;
  setGamificationEnabled: (v: boolean) => void;
  streakDays: number;
  recentSearches: string[];
  addRecentSearch: (q: string) => void;
  clearRecentSearches: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

const SIDEBAR_KEY = "officetools:sidebar-collapsed";
const DENSITY_KEY = "officetools:density";
const GAMIFY_KEY = "officetools:gamification";
const STREAK_KEY = "officetools:streak";
const SEARCHES_KEY = "officetools:recent-searches";

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsedState] = useState(false);
  const [density, setDensityState] = useState<UiDensity>("comfortable");
  const [gamificationEnabled, setGamificationState] = useState(true);
  const [streakDays, setStreakDays] = useState(1);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  useEffect(() => {
    try {
      const savedSidebar = localStorage.getItem(SIDEBAR_KEY);
      if (savedSidebar === "true") setSidebarCollapsedState(true);

      const savedDensity = localStorage.getItem(DENSITY_KEY) as UiDensity | null;
      if (savedDensity === "compact" || savedDensity === "comfortable") {
        setDensityState(savedDensity);
        document.documentElement.dataset.density = savedDensity;
      }

      const savedGamify = localStorage.getItem(GAMIFY_KEY);
      if (savedGamify === "false") setGamificationState(false);

      const savedSearches = localStorage.getItem(SEARCHES_KEY);
      if (savedSearches) {
        const parsed = JSON.parse(savedSearches);
        if (Array.isArray(parsed)) setRecentSearches(parsed.filter((s) => typeof s === "string").slice(0, 6));
      }

      // Track lightweight local daily streak
      const today = new Date().toISOString().slice(0, 10);
      const rawStreak = localStorage.getItem(STREAK_KEY);
      if (rawStreak) {
        const data = JSON.parse(rawStreak) as { lastDate: string; count: number };
        if (data.lastDate === today) {
          setStreakDays(Math.max(1, data.count));
        } else {
          const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
          const nextCount = data.lastDate === yesterday ? data.count + 1 : 1;
          setStreakDays(nextCount);
          localStorage.setItem(STREAK_KEY, JSON.stringify({ lastDate: today, count: nextCount }));
        }
      } else {
        localStorage.setItem(STREAK_KEY, JSON.stringify({ lastDate: today, count: 1 }));
      }
    } catch {
      // ignore localStorage restrictions
    }
  }, []);

  const setSidebarCollapsed = useCallback((v: boolean) => {
    setSidebarCollapsedState(v);
    try { localStorage.setItem(SIDEBAR_KEY, String(v)); } catch { /* ignore */ }
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsedState((prev) => {
      const next = !prev;
      try { localStorage.setItem(SIDEBAR_KEY, String(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);

  const setDensity = useCallback((d: UiDensity) => {
    setDensityState(d);
    if (typeof document !== "undefined") {
      document.documentElement.dataset.density = d;
    }
    try { localStorage.setItem(DENSITY_KEY, d); } catch { /* ignore */ }
  }, []);

  const toggleDensity = useCallback(() => {
    setDensity(density === "comfortable" ? "compact" : "comfortable");
  }, [density, setDensity]);

  const setGamificationEnabled = useCallback((v: boolean) => {
    setGamificationState(v);
    try { localStorage.setItem(GAMIFY_KEY, String(v)); } catch { /* ignore */ }
  }, []);

  const addRecentSearch = useCallback((q: string) => {
    const clean = q.trim();
    if (!clean || clean.length < 2) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((s) => s.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
      try { localStorage.setItem(SEARCHES_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    try { localStorage.removeItem(SEARCHES_KEY); } catch { /* ignore */ }
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        sidebarCollapsed,
        toggleSidebar,
        setSidebarCollapsed,
        density,
        toggleDensity,
        setDensity,
        gamificationEnabled,
        setGamificationEnabled,
        streakDays,
        recentSearches,
        addRecentSearch,
        clearRecentSearches,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider");
  }
  return ctx;
}
