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
}

export function ToolCard({
  tool,
  isFavorite = false,
  onToggleFavorite,
  showCategory = true,
}: ToolCardProps) {
  const category = getCategoryById(tool.category);

  return (
    <div className="group relative flex flex-col justify-between rounded-xl border border-zinc-200/90 bg-white p-5 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-teal-600/40 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/90 dark:hover:border-teal-500/40">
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
                  "relative z-10 rounded-lg p-1.5 transition-colors cursor-pointer",
                  isFavorite
                    ? "text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                    : "text-zinc-400 opacity-70 hover:bg-zinc-100 hover:text-zinc-600 group-hover:opacity-100 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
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
            <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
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
          <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
            Local
          </span>
        </div>
      )}
    </div>
  );
}
