"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Flame,
  Star,
  Clock,
  Workflow,
  Download,
  Trash2,
  StickyNote,
  Sparkles,
  FileSearch,
  SlidersHorizontal,
  ArrowRight,
  LayoutDashboard,
  Check,
  AlertTriangle,
} from "lucide-react";
import { getToolBySlug, TOOLS } from "@/lib/tools-registry";
import { useToolPreferences } from "@/hooks/use-tool-preferences";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { ToolIcon } from "@/components/tool-icon";
import { useToast } from "@/components/providers/toast-provider";
import { cn } from "@/lib/utils";

interface SavedWorkflow {
  id: string;
  name: string;
  kind: "pdf" | "image" | "spreadsheet";
  steps: string[];
  createdAt: string;
}

const WORKFLOWS_KEY = "officetools:saved-workflows";
const NOTEPAD_KEY = "officetools:notepad";

export function WorkspaceClient() {
  const {
    density,
    setDensity,
    gamificationEnabled,
    setGamificationEnabled,
    streakDays,
    recentSearches,
    clearRecentSearches,
  } = useWorkspace();
  const { favoriteSlugs: favorites, recentSlugs: recents, clearRecent: clearRecents } = useToolPreferences();
  const { toast } = useToast();

  const [savedWorkflows, setSavedWorkflows] = useState<SavedWorkflow[]>([]);
  const [note, setNote] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    try {
      const rawWf = localStorage.getItem(WORKFLOWS_KEY);
      if (rawWf) {
        const parsed = JSON.parse(rawWf);
        if (Array.isArray(parsed)) setSavedWorkflows(parsed);
      }
      const rawNote = localStorage.getItem(NOTEPAD_KEY);
      if (rawNote) setNote(rawNote);
    } catch {
      // ignore localStorage restrictions
    }
  }, []);

  const handleNoteChange = (val: string) => {
    setNote(val);
    setNoteSaved(false);
    try {
      localStorage.setItem(NOTEPAD_KEY, val);
      setNoteSaved(true);
    } catch {
      // ignore
    }
  };

  const deleteWorkflow = (id: string) => {
    const next = savedWorkflows.filter((w) => w.id !== id);
    setSavedWorkflows(next);
    try {
      localStorage.setItem(WORKFLOWS_KEY, JSON.stringify(next));
      toast({ title: "Workflow removed", variant: "info" });
    } catch {
      // ignore
    }
  };

  const exportLocalData = () => {
    try {
      const payload: Record<string, string> = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("officetools:")) {
          const val = localStorage.getItem(key);
          if (val !== null) payload[key] = val;
        }
      }
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `officetools-workspace-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast({ title: "Workspace data exported", variant: "success" });
    } catch {
      toast({ title: "Could not export local data", variant: "error" });
    }
  };

  const clearAllLocalData = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 4000);
      return;
    }
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("officetools:")) keysToRemove.push(key);
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      setSavedWorkflows([]);
      setNote("");
      clearRecents();
      clearRecentSearches();
      setConfirmClear(false);
      toast({
        title: "Local workspace cleared",
        description: "All saved officeTools browser data has been removed.",
        variant: "success",
      });
    } catch {
      toast({ title: "Could not clear local data", variant: "error" });
    }
  };

  const favoriteTools = favorites
    .map((slug) => getToolBySlug(slug))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const recentTools = recents
    .map((slug) => getToolBySlug(slug))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-zinc-800">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800 dark:border-teal-800/70 dark:bg-teal-950/50 dark:text-teal-300">
            <LayoutDashboard className="h-3.5 w-3.5" />
            Local-first personal workspace
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Your Workspace
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
            Pinned tools, recent activity, saved automation workflows, quick notes, and interface preferences — stored only in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportLocalData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export data (JSON)
          </button>
          <button
            type="button"
            onClick={clearAllLocalData}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
              confirmClear
                ? "border-rose-500 bg-rose-600 text-white hover:bg-rose-700"
                : "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
            )}
          >
            {confirmClear ? <AlertTriangle className="h-3.5 w-3.5" /> : <Trash2 className="h-3.5 w-3.5" />}
            {confirmClear ? "Click again to confirm" : "Clear local data"}
          </button>
        </div>
      </div>

      {/* Stats & Quick Actions Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/90">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Available Tools</span>
            <Sparkles className="h-4 w-4 text-teal-600 dark:text-teal-400" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {TOOLS.length}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">100% browser-side processing</p>
        </div>

        <div className="rounded-xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/90">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Pinned Favourites</span>
            <Star className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {favoriteTools.length}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Star any tool to pin it here</p>
        </div>

        <div className="rounded-xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/90">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Saved Workflows</span>
            <Workflow className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {savedWorkflows.length}
          </p>
          <Link
            href="/workflows"
            className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
          >
            Open Workflow Studio <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {gamificationEnabled ? (
          <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-4 shadow-xs dark:border-amber-800/50 dark:bg-amber-950/30">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-amber-800 dark:text-amber-300">Daily Streak</span>
              <Flame className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-amber-900 dark:text-amber-100">
              {streakDays} {streakDays === 1 ? "day" : "days"}
            </p>
            <p className="mt-1 text-xs text-amber-700/80 dark:text-amber-300/80">
              Optional · disable in Preferences below
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/90">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Smart File Engine</span>
              <FileSearch className="h-4 w-4 text-sky-500" />
            </div>
            <p className="mt-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Inspect &amp; route any file
            </p>
            <Link
              href="/smart-file"
              className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
            >
              Drop a file <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        )}
      </div>

      {/* Main 2-column grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left 2 columns: Favourites, Recents, Saved Workflows */}
        <div className="space-y-6 lg:col-span-2">
          {/* Pinned Favourites */}
          <section className="rounded-xl border border-zinc-200/90 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/90">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-semibold text-zinc-900 dark:text-zinc-100">
                <Star className="h-4 w-4 text-amber-500" />
                Pinned Favourites
              </h2>
              <span className="text-xs text-zinc-500">{favoriteTools.length} tools</span>
            </div>
            {favoriteTools.length === 0 ? (
              <p className="rounded-lg border border-dashed border-zinc-200 p-6 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                No pinned tools yet. Open any tool and click the star icon to pin it for quick access.
              </p>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {favoriteTools.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={`/tools/${tool.slug}`}
                    className="flex items-center gap-3 rounded-lg border border-zinc-200/80 p-3 transition-colors hover:border-teal-400 hover:bg-teal-50/40 dark:border-zinc-800 dark:hover:border-teal-700 dark:hover:bg-teal-950/30"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                      <ToolIcon name={tool.icon} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {tool.name}
                      </p>
                      <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                        {tool.subcategory}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Recently Used */}
          <section className="rounded-xl border border-zinc-200/90 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/90">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-semibold text-zinc-900 dark:text-zinc-100">
                <Clock className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                Recently Used
              </h2>
              {recentTools.length > 0 && (
                <button
                  type="button"
                  onClick={clearRecents}
                  className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                >
                  Clear history
                </button>
              )}
            </div>
            {recentTools.length === 0 ? (
              <p className="rounded-lg border border-dashed border-zinc-200 p-6 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                Tools you open will automatically appear here for fast resuming.
              </p>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {recentTools.slice(0, 8).map((tool) => (
                  <Link
                    key={tool.slug}
                    href={`/tools/${tool.slug}`}
                    className="flex items-center gap-3 rounded-lg border border-zinc-200/80 p-3 transition-colors hover:border-teal-400 hover:bg-teal-50/40 dark:border-zinc-800 dark:hover:border-teal-700 dark:hover:bg-teal-950/30"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                      <ToolIcon name={tool.icon} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {tool.name}
                      </p>
                      <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                        {tool.description}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Saved Workflows */}
          <section className="rounded-xl border border-zinc-200/90 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/90">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-semibold text-zinc-900 dark:text-zinc-100">
                <Workflow className="h-4 w-4 text-indigo-500" />
                Saved Workflows
              </h2>
              <Link
                href="/workflows"
                className="text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
              >
                + Build workflow
              </Link>
            </div>
            {savedWorkflows.length === 0 ? (
              <p className="rounded-lg border border-dashed border-zinc-200 p-6 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                No custom workflows saved yet. Create reusable PDF, image, or spreadsheet pipelines in{" "}
                <Link href="/workflows" className="font-medium text-teal-700 underline dark:text-teal-400">
                  Workflow Studio
                </Link>
                .
              </p>
            ) : (
              <div className="space-y-2.5">
                {savedWorkflows.map((wf) => (
                  <div
                    key={wf.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200/80 p-3 dark:border-zinc-800"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {wf.name}
                      </p>
                      <p className="text-xs capitalize text-zinc-500 dark:text-zinc-400">
                        {wf.kind} · {wf.steps.length} steps
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Link
                        href="/workflows"
                        className="rounded-md bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 hover:bg-teal-100 dark:bg-teal-950/60 dark:text-teal-300"
                      >
                        Run
                      </Link>
                      <button
                        type="button"
                        onClick={() => deleteWorkflow(wf.id)}
                        className="rounded-md p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                        aria-label={`Delete ${wf.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right column: Scratchpad Note & Preferences */}
        <div className="space-y-6">
          {/* Quick Scratchpad */}
          <section className="rounded-xl border border-zinc-200/90 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/90">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-semibold text-zinc-900 dark:text-zinc-100">
                <StickyNote className="h-4 w-4 text-amber-500" />
                Quick Scratchpad
              </h2>
              {noteSaved && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  <Check className="h-3 w-3" /> Saved locally
                </span>
              )}
            </div>
            <textarea
              value={note}
              onChange={(e) => handleNoteChange(e.target.value)}
              rows={8}
              placeholder="Jot down quick notes, meeting reminders, or snippets. Saved automatically in your browser..."
              className="w-full resize-y rounded-lg border border-zinc-200 bg-zinc-50/70 p-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-100"
            />
          </section>

          {/* Preferences */}
          <section className="rounded-xl border border-zinc-200/90 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/90">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-zinc-900 dark:text-zinc-100">
              <SlidersHorizontal className="h-4 w-4 text-zinc-500" />
              Workspace Preferences
            </h2>
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Interface Density
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(["comfortable", "compact"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setDensity(mode)}
                      className={cn(
                        "rounded-lg border px-3 py-2 text-xs font-medium capitalize transition-colors",
                        density === mode
                          ? "border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-500 dark:bg-teal-950/50 dark:text-teal-300"
                          : "border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800"
                      )}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                <div>
                  <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                    Daily Productivity Streak
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Optional lightweight counter stored locally.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={gamificationEnabled}
                  onClick={() => setGamificationEnabled(!gamificationEnabled)}
                  className={cn(
                    "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors",
                    gamificationEnabled ? "bg-teal-600" : "bg-zinc-300 dark:bg-zinc-700"
                  )}
                >
                  <span
                    className={cn(
                      "inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform",
                      gamificationEnabled ? "translate-x-5" : "translate-x-1"
                    )}
                  />
                </button>
              </div>

              {recentSearches.length > 0 && (
                <div className="border-t border-zinc-100 pt-4 dark:border-zinc-800">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Recent Searches
                    </p>
                    <button
                      type="button"
                      onClick={clearRecentSearches}
                      className="text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {recentSearches.map((s) => (
                      <span
                        key={s}
                        className="rounded-md bg-zinc-100 px-2 py-1 text-[11px] text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
