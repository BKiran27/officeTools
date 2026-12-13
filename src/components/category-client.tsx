"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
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

  const { toggleFavorite, isFavorite } = useToolPreferences();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
        <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-zinc-900 dark:text-zinc-100">{category.name}</span>
      </nav>

      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-center dark:border-zinc-800">
        <div className="flex items-start gap-4">
          <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border", category.iconBoxClass)}>
            <ToolIcon name={category.icon} className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
              {category.name}
            </h1>
            <p className="mt-1 text-base text-zinc-600 dark:text-zinc-400">
              {category.description}
            </p>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          {allTools.length} free tools · no sign-up
        </span>
      </div>

      {/* Our Picks in this category */}
      {featuredPicks.length > 0 && (
        <section className="mb-8" aria-labelledby="cat-picks-heading">
          <h2 id="cat-picks-heading" className="mb-3 text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Popular in {category.shortName}
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {featuredPicks.map((tool) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-800 transition-colors hover:border-teal-600/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:text-teal-400"
              >
                <ToolIcon name={tool.icon} className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                <span>{tool.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Jump to Subcategory Pills */}
      {groups.length > 1 && (
        <nav aria-label="Jump to subcategory" className="mb-10 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Jump to:</span>
          {groups.map((g) => {
            const anchor = g.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
            return (
              <a
                key={g.name}
                href={`#${anchor}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700 hover:border-teal-600/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-teal-400"
              >
                <span>{g.name}</span>
                <span className="text-zinc-400">{g.tools.length}</span>
              </a>
            );
          })}
        </nav>
      )}

      {/* Subcategory Sections */}
      <div className="space-y-10">
        {groups.map((g) => {
          const anchor = g.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
          return (
            <section key={g.name} id={anchor} className="scroll-mt-24">
              <h2 className="mb-4 border-b border-zinc-200 pb-2 text-lg font-semibold text-zinc-900 dark:border-zinc-800 dark:text-zinc-100">
                {g.name}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {g.tools.map((tool) => (
                  <ToolCard
                    key={tool.slug}
                    tool={tool}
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
    </div>
  );
}
