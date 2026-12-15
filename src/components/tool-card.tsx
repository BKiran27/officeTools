"use client";

import React from "react";
import Link from "next/link";
import { Star, ArrowUpRight } from "lucide-react";
import { ToolMeta, getCategoryById } from "@/lib/tools-registry";
import { ToolIcon } from "@/components/tool-icon";
import { cn } from "@/lib/utils";

interface ToolCardProps {
  tool: ToolMeta;
  isFavorite?: boolean;
  onToggleFavorite?: (slug: string) => void;
  showCategory?: boolean;
  compact?: boolean;
}

export function ToolCard({
  tool,
  isFavorite = false,
  onToggleFavorite,
  showCategory = true,
  compact = false,
}: ToolCardProps) {
  const category = getCategoryById(tool.category);

  if (compact) {
    return (
      <div className="card-elevate group relative flex items-center gap-3 rounded-xl border border-zinc-200/90 bg-white px-3.5 py-3 shadow-xs hover:border-teal-600/40 hover:shadow-md dark:border-white/[0.08] dark:bg-zinc-900/90 dark:hover:border-teal-400/40">
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-transform group-hover:scale-105",
            category?.iconBoxClass ||
              "border-zinc-200 bg-zinc-50 text-teal-700 dark:border-zinc-800 dark:bg-zinc-800/80 dark:text-teal-400"
          )}
        >
          <ToolIcon name={tool.icon} className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <Link href={`/tools/${tool.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            <h3 className="truncate text-sm font-semibold text-zinc-900 group-hover:text-teal-700 dark:text-zinc-100 dark:group-hover:text-teal-400">
              {tool.name}
            </h3>
          </Link>
          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
            {category?.shortName} · {tool.subcategory}
          </p>
        </div>
        {onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleFavorite(tool.slug);
            }}
            aria-label={isFavorite ? `Unpin ${tool.name}` : `Pin ${tool.name} to favorites`}
            className={cn(
              "relative z-10 rounded-md p-1 transition-opacity cursor-pointer",
              isFavorite
                ? "text-amber-500 opacity-100"
                : "text-zinc-400 opacity-0 group-hover:opacity-100 hover:text-zinc-600 dark:hover:text-zinc-200"
            )}
          >
            <Star className={cn("h-3.5 w-3.5", isFavorite && "fill-amber-400")} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="card-elevate group relative flex flex-col justify-between rounded-xl border border-zinc-200/90 bg-white p-5 shadow-xs hover:border-teal-600/40 hover:shadow-md dark:border-white/[0.08] dark:bg-zinc-900/90 dark:hover:border-teal-400/40">
      <div>
        <div className="mb-3 flex items-start justify-between gap-2">
          <Link
            href={`/tools/${tool.slug}`}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-lg border transition-transform group-hover:scale-105",
              category?.iconBoxClass ||
                "border-zinc-200 bg-zinc-50 text-teal-700 dark:border-zinc-800 dark:bg-zinc-800/80 dark:text-teal-400"
            )}
            tabIndex={-1}
          >
            <ToolIcon name={tool.icon} className="h-5 w-5" />
          </Link>

          <div className="flex items-center gap-1">
            {onToggleFavorite && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onToggleFavorite(tool.slug);
                }}
                aria-label={isFavorite ? `Unpin ${tool.name}` : `Pin ${tool.name} to favorites`}
                title={isFavorite ? "Unpin favorite" : "Pin to favorites"}
                className={cn(
                  "relative z-10 rounded-lg p-1.5 transition-all cursor-pointer",
                  isFavorite
                    ? "text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                    : "text-zinc-400 opacity-40 hover:bg-zinc-100 hover:text-zinc-600 group-hover:opacity-100 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                )}
              >
                <Star className={cn("h-4 w-4", isFavorite && "fill-amber-400")} />
              </button>
            )}
          </div>
        </div>

        <Link
          href={`/tools/${tool.slug}`}
          className="after:absolute after:inset-0 focus-visible:outline-none"
        >
          <h3 className="flex items-center gap-1.5 text-base font-semibold text-zinc-900 transition-colors group-hover:text-teal-700 dark:text-zinc-100 dark:group-hover:text-teal-400">
            <span>{tool.name}</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
          </h3>
        </Link>
        <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {tool.description}
        </p>
      </div>

      {showCategory && category && (
        <div className="mt-4 flex items-center justify-between pt-2">
          <span
            className={cn(
              "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
              category.accentClass
            )}
          >
            {category.shortName}
          </span>
          <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
            Local
          </span>
        </div>
      )}
    </div>
  );
}
