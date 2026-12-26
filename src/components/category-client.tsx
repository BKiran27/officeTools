"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Search, LayoutGrid, List, ShieldCheck } from "lucide-react";
import {
  CategoryMeta,
  ToolMeta,
  getSubcategoriesForCategory,
  getToolsByCategory,
} from "@/lib/tools-registry";
import { ToolIcon } from "@/components/tool-icon";
import { ToolCard } from "@/components/tool-card";
import { useToolPreferences } from "@/hooks/use-tool-preferences";
import { cn } from "@/lib/utils";

export function CategoryClient({ category }: { category: CategoryMeta }) {
  const allTools = getToolsByCategory(category.id);
  const groups = getSubcategoriesForCategory(category.id);
  const picks = allTools.filter((t) => t.popular).slice(0, 6);
  const featuredPicks: ToolMeta[] = picks.length > 0 ? picks : allTools.slice(0, 4);

  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const { toggleFavorite, isFavorite } = useToolPreferences();

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => ({
        ...g,
        tools: g.tools.filter((t) =>
          `${t.name} ${t.description} ${t.keywords.join(" ")}`.toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.tools.length > 0);
  }, [groups, query]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
        <Link href="/" className="hover:text-[var(--text-primary)]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-[var(--text-primary)]">{category.name}</span>
      </nav>

      {/* Flagship Category Header */}
      <div className="mb-8 flex flex-col justify-between gap-5 border-b border-[var(--border-subtle)] pb-7 sm:flex-row sm:items-end">
        <div className="flex items-start gap-4">
          <div
            className={cn(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border shadow-xs",
              category.iconBoxClass
            )}
          >
            <ToolIcon name={category.icon} className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-3xl">
                {category.name}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                <ShieldCheck className="h-3 w-3" />
                {allTools.length} local tools
              </span>
            </div>
            <p className="mt-1.5 max-w-2xl text-[15px] text-[var(--text-secondary)]">
              {category.description}
            </p>
          </div>
        </div>

        {/* Inline filter + View toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${category.shortName}…`}
              aria-label={`Filter ${category.name} tools`}
              className="h-9 w-44 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-8 pr-2.5 text-xs focus:border-teal-600 focus:outline-none sm:w-52"
            />
          </div>
          <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={cn(
                "rounded-md p-1.5 transition-colors cursor-pointer",
                viewMode === "grid"
                  ? "bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                  : "text-[var(--text-muted)]"
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="Compact list view"
              className={cn(
                "rounded-md p-1.5 transition-colors cursor-pointer",
                viewMode === "list"
                  ? "bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                  : "text-[var(--text-muted)]"
              )}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Popular picks strip */}
      {!query && featuredPicks.length > 0 && (
        <section className="mb-8" aria-labelledby="cat-picks-heading">
          <h2
            id="cat-picks-heading"
            className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]"
          >
            Popular in {category.shortName}
          </h2>
          <div className="flex flex-wrap gap-2">
            {featuredPicks.map((tool) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] shadow-xs transition-all hover:border-teal-600/40 hover:text-teal-700 dark:hover:text-teal-400"
              >
                <ToolIcon name={tool.icon} className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                <span>{tool.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Jump to Subcategory Pills */}
      {!query && groups.length > 1 && (
        <nav aria-label="Jump to subcategory" className="no-scrollbar mb-9 flex items-center gap-1.5 overflow-x-auto pb-1">
          <span className="mr-1 shrink-0 text-[11px] font-medium text-[var(--text-muted)]">Jump to:</span>
          {groups.map((g) => {
            const anchor = g.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
            return (
              <a
                key={g.name}
                href={`#${anchor}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-teal-600/40 hover:text-teal-700 dark:hover:text-teal-400"
              >
                <span>{g.name}</span>
                <span className="font-mono text-[10px] text-[var(--text-muted)]">{g.tools.length}</span>
              </a>
            );
          })}
        </nav>
      )}

      {/* Subcategory Sections */}
      {filteredGroups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-10 text-center text-sm text-[var(--text-muted)]">
          No tools matched &ldquo;{query}&rdquo; in {category.name}.
        </div>
      ) : (
        <div className="space-y-10">
          {filteredGroups.map((g) => {
            const anchor = g.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
            return (
              <section key={g.name} id={anchor} className="scroll-mt-20">
                <h2 className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2 text-base font-semibold text-[var(--text-primary)]">
                  <span>{g.name}</span>
                  <span className="font-mono text-[11px] font-normal text-[var(--text-muted)]">
                    {g.tools.length}
                  </span>
                </h2>
                <div
                  className={cn(
                    "grid gap-3",
                    viewMode === "grid" ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2"
                  )}
                >
                  {g.tools.map((tool) => (
                    <ToolCard
                      key={tool.slug}
                      tool={tool}
                      compact={viewMode === "list"}
                      isFavorite={isFavorite(tool.slug)}
                      onToggleFavorite={toggleFavorite}
                      showCategory={false}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
