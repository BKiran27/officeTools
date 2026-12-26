"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  Sun,
  Moon,
  Monitor,
  Github,
  Menu,
  X,
  WifiOff,
  Sparkles,
  Workflow,
  LayoutDashboard,
} from "lucide-react";
import { CATEGORIES, TOOLS, getToolsByCategory } from "@/lib/tools-registry";
import { SITE_CONFIG } from "@/lib/site";
import { useTheme } from "@/components/providers/theme-provider";
import { CommandPalette } from "@/components/command-palette";
import { ShortcutsModal } from "@/components/shortcuts-modal";
import { ToolIcon } from "@/components/tool-icon";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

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
    setMobileOpen(false);
  }, [pathname]);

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

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-white/85 backdrop-blur-md dark:bg-[#0c0e10]/85">
        <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-5 lg:px-6">
          {/* Left: Brand */}
          <div className="flex shrink-0 items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-900 text-white shadow-xs dark:bg-teal-500 dark:text-zinc-950">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                  <rect x="3" y="3" width="7.5" height="7.5" rx="2" fill="currentColor" />
                  <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" fill="currentColor" fillOpacity="0.6" />
                  <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" fill="currentColor" fillOpacity="0.6" />
                  <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" fill="currentColor" />
                </svg>
              </span>
              <span className="text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                office<span className="text-teal-700 dark:text-teal-400">Tools</span>
              </span>
            </Link>
            <span className="hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--text-muted)] md:inline-block">
              {TOOLS.length} local
            </span>
          </div>

          {/* Center: Raycast-style Command Search Bar */}
          <div className="hidden flex-1 justify-center px-4 sm:flex">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command search (Ctrl+K)"
              className="group flex h-9 w-full max-w-md items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 px-3 text-xs text-[var(--text-muted)] transition-all hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)] cursor-pointer"
            >
              <span className="flex min-w-0 items-center gap-2">
                <Search className="h-3.5 w-3.5 shrink-0 transition-colors group-hover:text-teal-600 dark:group-hover:text-teal-400" />
                <span className="truncate">Search {TOOLS.length} tools or ask what to do…</span>
              </span>
              <kbd className="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--text-muted)]">
                Ctrl K
              </kbd>
            </button>
          </div>

          {/* Right: Quiet, disciplined actions */}
          <div className="flex shrink-0 items-center gap-1.5">
            {isOffline && (
              <span
                title="Offline mode active — cached tools work without internet"
                className="inline-flex items-center gap-1 rounded-full border border-amber-300/70 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-300"
              >
                <WifiOff className="h-3 w-3" />
                <span className="hidden sm:inline">Offline</span>
              </span>
            )}

            <Link
              href="/smart-file"
              className={cn(
                "hidden h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors xl:inline-flex",
                pathname?.startsWith("/smart-file")
                  ? "bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100"
              )}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Smart File
            </Link>

            <Link
              href="/workflows"
              className={cn(
                "hidden h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors xl:inline-flex",
                pathname?.startsWith("/workflows")
                  ? "bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100"
              )}
            >
              <Workflow className="h-3.5 w-3.5" />
              Workflows
            </Link>

            <Link
              href="/workspace"
              className={cn(
                "hidden h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors lg:inline-flex",
                pathname?.startsWith("/workspace")
                  ? "bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100"
              )}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Workspace
            </Link>

            <span className="mx-1 hidden h-4 w-px bg-[var(--border-subtle)] lg:inline-block" />

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Search tools"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-zinc-600 transition-colors hover:bg-zinc-100 sm:hidden dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={cycleTheme}
              aria-label={themeLabel}
              title={themeLabel}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-zinc-600 transition-colors hover:border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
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
              className="hidden h-8 w-8 items-center justify-center rounded-lg border border-transparent font-mono text-xs font-semibold text-zinc-500 transition-colors hover:border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] hover:text-zinc-900 sm:flex dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
            >
              ?
            </button>

            <a
              href={SITE_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub repository"
              className="hidden h-8 w-8 items-center justify-center rounded-lg border border-transparent text-zinc-600 transition-colors hover:border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] hover:text-zinc-900 sm:flex dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <Github className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-zinc-700 lg:hidden dark:text-zinc-300"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-down Navigation Drawer */}
        {mobileOpen && (
          <div className="max-h-[75vh] overflow-y-auto border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 lg:hidden">
            <div className="mb-3 grid grid-cols-3 gap-2">
              <Link
                href="/smart-file"
                className="flex flex-col items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-2.5 text-[11px] font-medium"
              >
                <Sparkles className="h-4 w-4 text-teal-600" />
                Smart File
              </Link>
              <Link
                href="/workflows"
                className="flex flex-col items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-2.5 text-[11px] font-medium"
              >
                <Workflow className="h-4 w-4 text-teal-600" />
                Workflows
              </Link>
              <Link
                href="/workspace"
                className="flex flex-col items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-2.5 text-[11px] font-medium"
              >
                <LayoutDashboard className="h-4 w-4 text-teal-600" />
                Workspace
              </Link>
            </div>
            <p className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              Studios &amp; Categories
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.id}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] px-2.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <ToolIcon name={cat.icon} className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                    <span className="truncate">{cat.shortName}</span>
                  </span>
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">
                    {getToolsByCategory(cat.id).length}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
      <ShortcutsModal open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
    </>
  );
}
