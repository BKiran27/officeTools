"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Search,
  Sun,
  Moon,
  Monitor,
  ChevronDown,
  Github,
  Menu,
  X,
  WifiOff,
  ArrowRight,
} from "lucide-react";
import {
  CATEGORIES,
  CategoryId,
  getSubcategoriesForCategory,
  getToolsByCategory,
} from "@/lib/tools-registry";
import { SITE_CONFIG } from "@/lib/site";
import { useTheme } from "@/components/providers/theme-provider";
import { CommandPalette } from "@/components/command-palette";
import { ShortcutsModal } from "@/components/shortcuts-modal";
import { ToolIcon } from "@/components/tool-icon";
import { cn } from "@/lib/utils";

export function Navbar() {
  const { theme, setTheme } = useTheme();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<CategoryId | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsOffline(!navigator.onLine);
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const cycleTheme = () => {
    const next = theme === "system" ? "light" : theme === "light" ? "dark" : "system";
    setTheme(next);
  };

  const themeLabel =
    theme === "system"
      ? "System theme (click for light)"
      : theme === "light"
        ? "Light theme (click for dark)"
        : "Dark theme (click for system)";

  const activeCategory = openMenu ? CATEGORIES.find((c) => c.id === openMenu) : null;
  const activeGroups = openMenu ? getSubcategoriesForCategory(openMenu) : [];
  const activeCount = openMenu ? getToolsByCategory(openMenu).length : 0;

  return (
    <>
      <header
        ref={navRef}
        className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/90"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link
            href="/"
            onClick={() => setOpenMenu(null)}
            className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white shadow-xs dark:bg-teal-500 dark:text-zinc-950">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                <rect x="3" y="3" width="7.5" height="7.5" rx="2" fill="currentColor" />
                <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" fill="currentColor" fillOpacity="0.65" />
                <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" fill="currentColor" fillOpacity="0.65" />
                <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" fill="currentColor" />
              </svg>
            </span>
            <span className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              office<span className="text-teal-700 dark:text-teal-400">Tools</span>
            </span>
          </Link>

          {/* Desktop Category Mega-Menu Bar */}
          <nav aria-label="Tool categories" className="hidden items-center gap-0.5 lg:flex">
            {CATEGORIES.slice(0, 8).map((cat) => {
              const isOpen = openMenu === cat.id;
              return (
                <div key={cat.id} className="flex shrink-0 items-center">
                  <Link
                    href={`/category/${cat.id}`}
                    onClick={() => setOpenMenu(null)}
                    className="whitespace-nowrap rounded-l-lg px-1.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
                  >
                    {cat.shortName}
                  </Link>
                  <button
                    type="button"
                    aria-label={`${cat.name} menu`}
                    aria-expanded={isOpen}
                    onClick={() => setOpenMenu(isOpen ? null : cat.id)}
                    className={cn(
                      "rounded-r-lg p-1 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 cursor-pointer",
                      isOpen && "bg-zinc-100 text-teal-700 dark:bg-zinc-800 dark:text-teal-400"
                    )}
                  >
                    <ChevronDown className={cn("h-3 w-3 transition-transform", isOpen && "rotate-180")} />
                  </button>
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "hr-employee" ? null : "hr-employee")}
              aria-expanded={openMenu === "hr-employee" || openMenu === "meetings-teams" || openMenu === "communication"}
              className={cn(
                "whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-teal-950/50 cursor-pointer",
                (openMenu === "hr-employee" || openMenu === "meetings-teams" || openMenu === "communication") &&
                  "bg-teal-50 dark:bg-teal-950/50"
              )}
            >
              Office Hub ▾
            </button>
          </nav>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-1.5">
            {isOffline && (
              <span
                title="Offline mode active — cached tools work without internet"
                className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-300"
              >
                <WifiOff className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Offline</span>
              </span>
            )}

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open tool search (Ctrl+K)"
              className="flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-xs text-zinc-500 transition-colors hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden xl:inline">Search</span>
              <kbd className="hidden whitespace-nowrap rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 sm:inline-block dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={cycleTheme}
              aria-label={themeLabel}
              title={themeLabel}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
            >
              {theme === "system" ? (
                <Monitor className="h-4 w-4" />
              ) : theme === "light" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              aria-label="Keyboard shortcuts (?)"
              title="Keyboard shortcuts (?)"
              className="hidden h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white font-mono text-xs font-semibold text-zinc-600 transition-colors hover:bg-zinc-100 sm:flex dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
            >
              ?
            </button>

            <a
              href={SITE_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub repository"
              className="hidden h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-100 sm:flex dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Github className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 lg:hidden dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Desktop Grouped Mega-Menu Dropdown */}
        {openMenu && activeCategory && (
          <div className="hidden border-t border-zinc-200 bg-white shadow-xl lg:block dark:border-zinc-800 dark:bg-zinc-950">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
              {(openMenu === "hr-employee" || openMenu === "meetings-teams" || openMenu === "communication") && (
                <div className="mb-4 flex flex-wrap items-center gap-2 border-b border-zinc-100 pb-3 dark:border-zinc-800">
                  {(["hr-employee", "meetings-teams", "communication"] as const).map((hubId) => {
                    const hubCat = CATEGORIES.find((c) => c.id === hubId);
                    if (!hubCat) return null;
                    const active = openMenu === hubId;
                    return (
                      <button
                        key={hubId}
                        type="button"
                        onClick={() => setOpenMenu(hubId)}
                        className={cn(
                          "rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                          active
                            ? "border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-200"
                            : "border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900"
                        )}
                      >
                        {hubCat.name}
                      </button>
                    );
                  })}
                  <Link
                    href="/guides"
                    onClick={() => setOpenMenu(null)}
                    className="ml-auto rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
                  >
                    12 Practical Guides →
                  </Link>
                </div>
              )}
              <div className="mb-4 flex items-center justify-between border-b border-zinc-100 pb-3 dark:border-zinc-800">
                <div className="flex items-center gap-2.5">
                  <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg border", activeCategory.iconBoxClass)}>
                    <ToolIcon name={activeCategory.icon} className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {activeCategory.name}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {activeCategory.description}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/category/${activeCategory.id}`}
                  onClick={() => setOpenMenu(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
                >
                  <span>See all {activeCount} {activeCategory.shortName} tools</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {activeGroups.map((group) => (
                  <div key={group.name}>
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      {group.name}
                    </p>
                    <ul className="space-y-1">
                      {group.tools.map((t) => (
                        <li key={t.slug}>
                          <Link
                            href={`/tools/${t.slug}`}
                            onClick={() => setOpenMenu(null)}
                            className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
                          >
                            <ToolIcon name={t.icon} className="h-3.5 w-3.5 shrink-0 text-teal-700 dark:text-teal-400" />
                            <span className="truncate">{t.name}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Mobile / Tablet Drawer */}
        {mobileOpen && (
          <div className="border-t border-zinc-200 bg-white px-4 py-4 lg:hidden dark:border-zinc-800 dark:bg-zinc-950">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.id}`}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium text-zinc-800 dark:border-zinc-800 dark:text-zinc-200"
                >
                  <ToolIcon name={cat.icon} className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                  <span>{cat.shortName}</span>
                </Link>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-zinc-200 pt-3 text-sm dark:border-zinc-800">
              <Link href="/guides" onClick={() => setMobileOpen(false)} className="text-zinc-600 dark:text-zinc-400">
                Guides
              </Link>
              <Link href="/privacy" onClick={() => setMobileOpen(false)} className="text-zinc-600 dark:text-zinc-400">
                Privacy
              </Link>
              <Link href="/terms" onClick={() => setMobileOpen(false)} className="text-zinc-600 dark:text-zinc-400">
                Terms
              </Link>
              <Link href="/contact" onClick={() => setMobileOpen(false)} className="text-zinc-600 dark:text-zinc-400">
                Contact
              </Link>
            </div>
          </div>
        )}
      </header>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
      <ShortcutsModal open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
    </>
  );
}
