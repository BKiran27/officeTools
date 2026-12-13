"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { Search, ArrowRight, Star, History, X } from "lucide-react";
import { TOOLS, getCategoryById, getToolBySlug } from "@/lib/tools-registry";
import { ToolIcon } from "@/components/tool-icon";
import { useToolPreferences } from "@/hooks/use-tool-preferences";
import { cn } from "@/lib/utils";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const { recentSlugs, favoriteSlugs } = useToolPreferences();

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

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const pinned = favoriteSlugs
        .map((s) => getToolBySlug(s))
        .filter((t): t is NonNullable<typeof t> => Boolean(t));
      const recent = recentSlugs
        .filter((s) => !favoriteSlugs.includes(s))
        .map((s) => getToolBySlug(s))
        .filter((t): t is NonNullable<typeof t> => Boolean(t));
      const rest = TOOLS.filter(
        (t) => !favoriteSlugs.includes(t.slug) && !recentSlugs.includes(t.slug)
      );
      return [...pinned, ...recent, ...rest].slice(0, 14);
    }

    return TOOLS.filter((tool) => {
      const cat = getCategoryById(tool.category);
      const haystack = `${tool.name} ${tool.description} ${tool.keywords.join(" ")} ${cat?.name || ""}`.toLowerCase();
      return haystack.includes(q);
    }).slice(0, 14);
  }, [query, favoriteSlugs, recentSlugs]);

  useEffect(() => {
    setActiveIndex(0);
  }, [results.length, query]);

  const navigateTo = (slug: string) => {
    onOpenChange(false);
    router.push(`/tools/${slug}`);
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
      if (target) navigateTo(target.slug);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-xs transition-opacity" />
        <Dialog.Content
          aria-label="Search tools"
          onKeyDown={handleKeyDown}
          className="fixed left-1/2 top-[12%] z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
        >
          <Dialog.Title className="sr-only">Search officeTools</Dialog.Title>
          <Dialog.Description className="sr-only">
            Type to filter all 38 browser-based office tools and press Enter to open.
          </Dialog.Description>

          <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3.5 dark:border-zinc-800">
            <Search className="h-5 w-5 shrink-0 text-zinc-400" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools (e.g. PDF merge, JSON, compress, QR)..."
              className="w-full bg-transparent text-base text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
            />
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close command palette"
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <div className="max-h-[60vh] overflow-y-auto p-2">
            {results.length === 0 ? (
              <div className="px-4 py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
                No tools matching &ldquo;{query}&rdquo;. Try &ldquo;PDF&rdquo;, &ldquo;CSV&rdquo;, or &ldquo;hash&rdquo;.
              </div>
            ) : (
              <ul role="listbox" aria-label="Tool results" className="space-y-1">
                {results.map((tool, index) => {
                  const category = getCategoryById(tool.category);
                  const isFav = favoriteSlugs.includes(tool.slug);
                  const isRecent = !query && recentSlugs.includes(tool.slug);
                  const active = index === activeIndex;

                  return (
                    <li key={tool.slug} role="option" aria-selected={active}>
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => navigateTo(tool.slug)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-100 cursor-pointer",
                          active
                            ? "bg-teal-50 text-teal-950 dark:bg-teal-950/50 dark:text-teal-50"
                            : "text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800/70"
                        )}
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-teal-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-teal-400">
                          <ToolIcon name={tool.icon} className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-medium">{tool.name}</span>
                            {isFav && <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />}
                            {isRecent && !isFav && <History className="h-3.5 w-3.5 text-zinc-400" />}
                          </div>
                          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                            {tool.description}
                          </p>
                        </div>
                        <span className="hidden shrink-0 rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 sm:inline-block dark:bg-zinc-800 dark:text-zinc-400">
                          {category?.shortName}
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-zinc-400" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-zinc-200 bg-zinc-50/80 px-4 py-2 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-400">
            <div className="flex items-center gap-3">
              <span>↑↓ Navigate</span>
              <span>↵ Open</span>
              <span>Esc Close</span>
            </div>
            <span>Runs 100% locally</span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
