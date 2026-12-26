"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import {
  Search,
  ArrowRight,
  Star,
  History,
  X,
  Sparkles,
  Workflow,
  LayoutDashboard,
  BookOpen,
} from "lucide-react";
import { TOOLS, getCategoryById, getToolBySlug } from "@/lib/tools-registry";
import { ToolIcon } from "@/components/tool-icon";
import { useToolPreferences } from "@/hooks/use-tool-preferences";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { cn } from "@/lib/utils";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface CommandItem {
  id: string;
  label: string;
  subtitle: string;
  href: string;
  badge: string;
  icon: string;
  kind: "page" | "tool" | "recent" | "favorite";
  iconBoxClass?: string;
}

const WORKSPACE_PAGES: CommandItem[] = [
  { id: "page-smart-file", label: "Smart File Engine", subtitle: "Drop any file to detect magic bytes, preview & run quick actions", href: "/smart-file", badge: "Workspace", icon: "Sparkles", kind: "page" },
  { id: "page-workflows", label: "Workflow Automation Studio", subtitle: "Chain PDF, Image, or Spreadsheet steps into reusable pipelines", href: "/workflows", badge: "Studio", icon: "Workflow", kind: "page" },
  { id: "page-workspace", label: "My Workspace", subtitle: "Saved notes, workflows, pins, streak stats & local data export", href: "/workspace", badge: "Personal", icon: "LayoutDashboard", kind: "page" },
  { id: "page-guides", label: "Guides & Docs", subtitle: "12 practical walkthroughs for PDFs, GST, Excel, and privacy", href: "/guides", badge: "Docs", icon: "BookOpen", kind: "page" },
];

// Natural-language intent aliases so conversational queries land on the right tool
const INTENT_RULES: Array<{ terms: string[]; slugs: string[] }> = [
  { terms: ["shrink", "reduce", "smaller", "200 kb", "100 kb", "compress pdf"], slugs: ["pdf-compress"] },
  { terms: ["classes", "miss", "skip", "bunk", "attendance"], slugs: ["attendance-calculator"] },
  { terms: ["invoice", "bill", "gst bill"], slugs: ["invoice-generator"] },
  { terms: ["fourier", "harmonic", "waveform", "square wave"], slugs: ["fourier-series-visualizer"] },
  { terms: ["polish screenshot", "mockup", "frame screenshot", "shot"], slugs: ["screenshot-studio"] },
  { terms: ["excel to csv", "xlsx to csv"], slugs: ["excel-to-csv"] },
  { terms: ["cgpa", "sgpa", "grade", "gpa"], slugs: ["cgpa-sgpa-calculator"] },
  { terms: ["marks needed", "final exam", "pass exam"], slugs: ["marks-needed-calculator"] },
  { terms: ["redact", "hide aadhaar", "black out", "mask pan"], slugs: ["redact-pdf", "id-masker"] },
  { terms: ["cpu", "round robin", "fcfs", "sjf", "gantt scheduling"], slugs: ["cpu-scheduling-simulator"] },
  { terms: ["kmap", "karnaugh", "boolean simplify"], slugs: ["kmap-boolean-solver"] },
  { terms: ["mom", "meeting minutes", "docx minutes"], slugs: ["meeting-minutes-generator"] },
];

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const { recentSlugs, favoriteSlugs } = useToolPreferences();
  const { recentSearches, addRecentSearch, clearRecentSearches } = useWorkspace();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [open]);

  const results = useMemo<CommandItem[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const pinned = favoriteSlugs
        .map((s) => getToolBySlug(s))
        .filter((t): t is NonNullable<typeof t> => Boolean(t))
        .slice(0, 4)
        .map((t): CommandItem => ({
          id: `fav-${t.slug}`,
          label: t.name,
          subtitle: t.description,
          href: `/tools/${t.slug}`,
          badge: "Pinned",
          icon: t.icon,
          kind: "favorite",
          iconBoxClass: getCategoryById(t.category)?.iconBoxClass,
        }));

      const recent = recentSlugs
        .filter((s) => !favoriteSlugs.includes(s))
        .map((s) => getToolBySlug(s))
        .filter((t): t is NonNullable<typeof t> => Boolean(t))
        .slice(0, 4)
        .map((t): CommandItem => ({
          id: `rec-${t.slug}`,
          label: t.name,
          subtitle: t.description,
          href: `/tools/${t.slug}`,
          badge: "Recent",
          icon: t.icon,
          kind: "recent",
          iconBoxClass: getCategoryById(t.category)?.iconBoxClass,
        }));

      return [...WORKSPACE_PAGES, ...pinned, ...recent];
    }

    const intentSlugs = new Set<string>();
    for (const rule of INTENT_RULES) {
      if (rule.terms.some((t) => q.includes(t))) {
        rule.slugs.forEach((s) => intentSlugs.add(s));
      }
    }

    const pageHits = WORKSPACE_PAGES.filter((p) =>
      `${p.label} ${p.subtitle} ${p.badge}`.toLowerCase().includes(q)
    );

    const tokens = q.split(/\s+/).filter(Boolean);
    const scoredTools = TOOLS.map((tool) => {
      const cat = getCategoryById(tool.category);
      const haystack = `${tool.name} ${tool.description} ${tool.subcategory} ${tool.keywords.join(" ")} ${cat?.name || ""}`.toLowerCase();
      let score = 0;
      if (intentSlugs.has(tool.slug)) score += 100;
      if (tool.name.toLowerCase().includes(q)) score += 40;
      if (haystack.includes(q)) score += 20;
      for (const tok of tokens) {
        if (haystack.includes(tok)) score += 5;
      }
      return { tool, score, cat };
    })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map(({ tool, cat }): CommandItem => ({
        id: `tool-${tool.slug}`,
        label: tool.name,
        subtitle: tool.description,
        href: `/tools/${tool.slug}`,
        badge: cat?.shortName || "Tool",
        icon: tool.icon,
        kind: "tool",
        iconBoxClass: cat?.iconBoxClass,
      }));

    return [...pageHits, ...scoredTools].slice(0, 14);
  }, [query, favoriteSlugs, recentSlugs]);

  useEffect(() => {
    setActiveIndex(0);
  }, [results.length, query]);

  const navigateTo = (href: string, searchText?: string) => {
    if (searchText) addRecentSearch(searchText);
    onOpenChange(false);
    router.push(href);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = results[activeIndex];
      if (target) navigateTo(target.href, query);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-xs transition-opacity" />
        <Dialog.Content
          aria-label="Universal Command Centre"
          onKeyDown={handleKeyDown}
          className="fixed left-1/2 top-[10%] z-50 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-white/[0.1] dark:bg-zinc-900"
        >
          <Dialog.Title className="sr-only">officeTools Command Centre</Dialog.Title>
          <Dialog.Description className="sr-only">
            Search all {TOOLS.length} tools, studios, workflows, or describe what you want to accomplish.
          </Dialog.Description>

          <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3.5 dark:border-white/[0.08]">
            <Search className="h-5 w-5 shrink-0 text-teal-600 dark:text-teal-400" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Ask or search ${TOOLS.length} tools — e.g. "reduce pdf to 200 kb", "how many classes can I miss"...`}
              className="w-full bg-transparent text-sm sm:text-base text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
            />
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close command centre"
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          {!query && recentSearches.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 border-b border-zinc-100 px-4 py-2 text-xs dark:border-white/[0.06]">
              <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">Recent searches</span>
              {recentSearches.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setQuery(s)}
                  className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] text-zinc-600 hover:border-teal-500/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 cursor-pointer"
                >
                  {s}
                </button>
              ))}
              <button
                type="button"
                onClick={clearRecentSearches}
                className="ml-auto text-[10px] text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}

          <div className="max-h-[58vh] overflow-y-auto p-2">
            {results.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  No direct match for &ldquo;{query}&rdquo;
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Try describing the task (e.g. &ldquo;compress pdf&rdquo;, &ldquo;polish screenshot&rdquo;, &ldquo;fourier wave&rdquo;, or &ldquo;invoice&rdquo;).
                </p>
              </div>
            ) : (
              <ul role="listbox" className="space-y-0.5">
                {results.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  const renderIcon = () => {
                    if (item.kind === "page") {
                      if (item.icon === "Sparkles") return <Sparkles className="h-4 w-4 text-teal-600 dark:text-teal-400" />;
                      if (item.icon === "Workflow") return <Workflow className="h-4 w-4 text-teal-600 dark:text-teal-400" />;
                      if (item.icon === "LayoutDashboard") return <LayoutDashboard className="h-4 w-4 text-teal-600 dark:text-teal-400" />;
                      return <BookOpen className="h-4 w-4 text-teal-600 dark:text-teal-400" />;
                    }
                    return <ToolIcon name={item.icon} className="h-4 w-4" />;
                  };
                  return (
                    <li key={item.id} role="option" aria-selected={isActive}>
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => navigateTo(item.href, query)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer",
                          isActive
                            ? "bg-teal-50 text-teal-950 dark:bg-teal-950/60 dark:text-teal-50"
                            : "text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800/70"
                        )}
                      >
                        <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800", item.iconBoxClass)}>
                          {renderIcon()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-semibold">{item.label}</span>
                            {item.kind === "favorite" && <Star className="h-3 w-3 fill-amber-400 text-amber-500" />}
                            {item.kind === "recent" && <History className="h-3 w-3 text-zinc-400" />}
                          </div>
                          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{item.subtitle}</p>
                        </div>
                        <span className="shrink-0 rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                          {item.badge}
                        </span>
                        <ArrowRight className={cn("h-4 w-4 shrink-0 text-teal-600 transition-opacity", isActive ? "opacity-100" : "opacity-0")} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-zinc-200 bg-zinc-50/70 px-4 py-2 text-[11px] text-zinc-500 dark:border-white/[0.08] dark:bg-zinc-950/50">
            <span>
              <kbd className="rounded border border-zinc-300 bg-white px-1 py-0.5 font-mono text-[10px] dark:border-zinc-700 dark:bg-zinc-800">↑↓</kbd> Navigate ·{" "}
              <kbd className="rounded border border-zinc-300 bg-white px-1 py-0.5 font-mono text-[10px] dark:border-zinc-700 dark:bg-zinc-800">↵</kbd> Open ·{" "}
              <kbd className="rounded border border-zinc-300 bg-white px-1 py-0.5 font-mono text-[10px] dark:border-zinc-700 dark:bg-zinc-800">Esc</kbd> Close
            </span>
            <span className="font-mono text-[10px] text-teal-700 dark:text-teal-400">100% local · {TOOLS.length} tools</span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
