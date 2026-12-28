"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import * as Collapsible from "@radix-ui/react-collapsible";
import {
  ChevronRight,
  ChevronDown,
  ShieldCheck,
  Star,
  Keyboard,
  HelpCircle,
  Columns2,
  PanelRight,
  Share2,
  Check,
  Printer,
} from "lucide-react";
import {
  ToolMeta,
  getCategoryById,
  getRelatedTools,
} from "@/lib/tools-registry";
import { ToolIcon } from "@/components/tool-icon";
import { ToolCard } from "@/components/tool-card";
import { useToolPreferences } from "@/hooks/use-tool-preferences";
import { useToast } from "@/components/providers/toast-provider";
import { cn } from "@/lib/utils";

type SplitRatio = "balanced" | "wide-output";

const SplitLayoutContext = createContext<SplitRatio>("balanced");

interface ToolLayoutProps {
  tool: ToolMeta;
  children: React.ReactNode;
}

export function ToolLayout({ tool, children }: ToolLayoutProps) {
  const category = getCategoryById(tool.category);
  const related = getRelatedTools(tool);
  const { recordRecent, toggleFavorite, isFavorite } = useToolPreferences();
  const { toast } = useToast();
  const [howOpen, setHowOpen] = useState(false);
  const [splitMode, setSplitMode] = useState<SplitRatio>("balanced");
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    recordRecent(tool.slug);
    try {
      const saved = localStorage.getItem("officetools:split-mode");
      if (saved === "wide-output" || saved === "balanced") setSplitMode(saved);
    } catch {
      // ignore
    }
  }, [tool.slug, recordRecent]);

  const setAndSaveSplit = (mode: SplitRatio) => {
    setSplitMode(mode);
    try {
      localStorage.setItem("officetools:split-mode", mode);
    } catch {
      // ignore
    }
  };

  const copyToolLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      toast({ title: "Tool link copied", variant: "success" });
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      toast({ title: "Could not copy link", variant: "error" });
    }
  };

  const fav = isFavorite(tool.slug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
        <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        {category && (
          <>
            <Link
              href={`/category/${category.id}`}
              className="hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              {category.name}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </>
        )}
        <span className="font-medium text-zinc-900 dark:text-zinc-100">{tool.name}</span>
      </nav>

      {/* Tool Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 md:flex-row md:items-start">
        <div className="flex items-start gap-4">
          <div
            className={cn(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border shadow-xs",
              category?.iconBoxClass ||
                "border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-800/70 dark:bg-teal-950/50 dark:text-teal-400"
            )}
          >
            <ToolIcon name={tool.icon} className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-3xl">
                {tool.name}
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                <ShieldCheck className="h-3 w-3" />
                On-device · Zero uploads
              </span>
            </div>
            <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-[var(--text-secondary)]">
              {tool.description}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
          {/* Desktop Split-Pane Ratio Toggle */}
          <div
            role="group"
            aria-label="Workspace split ratio"
            className="hidden shrink-0 items-center rounded-lg border border-zinc-200 bg-white p-0.5 lg:inline-flex dark:border-white/[0.08] dark:bg-zinc-900"
          >
            <button
              type="button"
              onClick={() => setAndSaveSplit("balanced")}
              title="50 / 50 balanced split"
              aria-pressed={splitMode === "balanced"}
              className={cn(
                "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium transition-colors cursor-pointer",
                splitMode === "balanced"
                  ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
              )}
            >
              <Columns2 className="h-3.5 w-3.5" />
              <span>50/50</span>
            </button>
            <button
              type="button"
              onClick={() => setAndSaveSplit("wide-output")}
              title="Focus output pane (40 / 60)"
              aria-pressed={splitMode === "wide-output"}
              className={cn(
                "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium transition-colors cursor-pointer",
                splitMode === "wide-output"
                  ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
              )}
            >
              <PanelRight className="h-3.5 w-3.5" />
              <span>Wide output</span>
            </button>
          </div>

          <button
            type="button"
            onClick={copyToolLink}
            aria-label="Copy tool URL"
            className={cn(
              "inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer",
              copiedLink
                ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700/70 dark:bg-emerald-950/50 dark:text-emerald-300"
                : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-white/[0.08] dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            )}
          >
            {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
            <span>{copiedLink ? "Link copied" : "Share"}</span>
          </button>

          {(tool.category === "calculators-converters" || tool.category === "generators") && (
            <button
              type="button"
              onClick={() => window.print()}
              aria-label="Print result"
              className="no-print inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-white/[0.08] dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => toggleFavorite(tool.slug)}
            aria-pressed={fav}
            className={cn(
              "inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer",
              fav
                ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-300"
                : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-white/[0.08] dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            )}
          >
            <Star className={cn("h-3.5 w-3.5", fav && "fill-amber-400 text-amber-500")} />
            <span>{fav ? "Pinned" : "Pin tool"}</span>
          </button>
        </div>
      </div>

      {/* Collapsible How It Works */}
      <Collapsible.Root open={howOpen} onOpenChange={setHowOpen} className="mb-6">
        <div className="rounded-xl border border-zinc-200/90 bg-white dark:border-white/[0.08] dark:bg-zinc-900/70">
          <Collapsible.Trigger asChild>
            <button
              type="button"
              className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-zinc-800 transition-colors hover:text-teal-700 dark:text-zinc-200 dark:hover:text-teal-400 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                How it works &amp; privacy guarantee
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-zinc-500 transition-transform duration-150",
                  howOpen && "rotate-180"
                )}
              />
            </button>
          </Collapsible.Trigger>
          <Collapsible.Content className="border-t border-zinc-200 px-4 py-3.5 text-sm text-zinc-600 dark:border-white/[0.08] dark:text-zinc-400">
            <ol className="list-decimal space-y-1.5 pl-5">
              {tool.howItWorks.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
              All computation runs inside your browser tab using standard Web APIs. Nothing is transmitted over the network.
            </p>
          </Collapsible.Content>
        </div>
      </Collapsible.Root>

      {/* Main Tool Workspace */}
      <SplitLayoutContext.Provider value={splitMode}>
        <main id="tool-workspace">{children}</main>
      </SplitLayoutContext.Provider>

      {/* Keyboard Shortcut Hints */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/80 px-4 py-2.5 text-xs text-zinc-500 dark:border-white/[0.08] dark:bg-zinc-900/50 dark:text-zinc-400">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-300">
            <Keyboard className="h-3.5 w-3.5" />
            Shortcuts:
          </span>
          <span>
            <kbd className="rounded border border-zinc-300 bg-white px-1.5 py-0.5 font-mono text-[11px] dark:border-zinc-700 dark:bg-zinc-800">
              ⌘/Ctrl+K
            </kbd>{" "}
            Switch tool
          </span>
          <span>
            <kbd className="rounded border border-zinc-300 bg-white px-1.5 py-0.5 font-mono text-[11px] dark:border-zinc-700 dark:bg-zinc-800">
              ?
            </kbd>{" "}
            All shortcuts
          </span>
          {tool.shortcuts?.map((sc) => (
            <span key={sc.keys}>
              <kbd className="rounded border border-zinc-300 bg-white px-1.5 py-0.5 font-mono text-[11px] dark:border-zinc-700 dark:bg-zinc-800">
                {sc.keys}
              </kbd>{" "}
              {sc.label}
            </span>
          ))}
        </div>
        <span>100% client-side execution</span>
      </div>

      {/* On This Page Jump Links + Structured Documentation & Q&A */}
      <section aria-label="Tool documentation" className="mt-10 rounded-xl border border-zinc-200/90 bg-white p-6 dark:border-white/[0.08] dark:bg-zinc-900/70">
        <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-zinc-100 pb-4 text-xs dark:border-white/[0.08]">
          <span className="font-semibold uppercase tracking-wider text-zinc-400">On this page:</span>
          <a href="#how-to-use" className="rounded-full border border-zinc-200 px-3 py-1 font-medium text-zinc-700 hover:border-teal-600/40 hover:text-teal-700 dark:border-zinc-700 dark:text-zinc-300 dark:hover:text-teal-400">
            How to use
          </a>
          <a href="#data-handling" className="rounded-full border border-zinc-200 px-3 py-1 font-medium text-zinc-700 hover:border-teal-600/40 hover:text-teal-700 dark:border-zinc-700 dark:text-zinc-300 dark:hover:text-teal-400">
            How your data is handled
          </a>
          <a href="#tool-faq" className="rounded-full border border-zinc-200 px-3 py-1 font-medium text-zinc-700 hover:border-teal-600/40 hover:text-teal-700 dark:border-zinc-700 dark:text-zinc-300 dark:hover:text-teal-400">
            Questions and answers
          </a>
        </div>

        <div className="grid gap-8 md:grid-cols-3 text-sm">
          <div id="how-to-use" className="scroll-mt-24">
            <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">About {tool.name}</h2>
            <ol className="mt-2.5 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {tool.howItWorks.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>

          <div id="data-handling" className="scroll-mt-24">
            <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">How your data is handled</h2>
            <p className="mt-2.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {tool.name} executes entirely inside your browser tab. Any files, images, spreadsheets, or text you open stay strictly on your device—nothing is uploaded, logged, or shared with remote servers.
            </p>
          </div>

          <div id="tool-faq" className="scroll-mt-24">
            <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">Questions &amp; answers</h2>
            <dl className="mt-2.5 space-y-2.5 text-xs">
              <div>
                <dt className="font-medium text-zinc-800 dark:text-zinc-200">Does it work offline?</dt>
                <dd className="mt-0.5 text-zinc-600 dark:text-zinc-400">
                  Yes. Once loaded or installed as a PWA, {tool.name} runs without an active internet connection.
                </dd>
              </div>
              <div>
                <dt className="font-medium text-zinc-800 dark:text-zinc-200">Are there file limits or watermarks?</dt>
                <dd className="mt-0.5 text-zinc-600 dark:text-zinc-400">
                  No sign-up, no ads, and no watermarks. Processing speed depends only on your device memory.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Related Tools */}
      {related.length > 0 && (
        <section aria-labelledby="related-tools-heading" className="mt-12 border-t border-zinc-200 pt-8 dark:border-white/[0.08]">
          <div className="mb-4 flex items-center justify-between">
            <h2
              id="related-tools-heading"
              className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
            >
              Related tools
            </h2>
            <Link
              href="/"
              className="text-sm font-medium text-teal-700 hover:underline dark:text-teal-400"
            >
              Browse all tools →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((rel) => (
              <ToolCard
                key={rel.slug}
                tool={rel}
                isFavorite={isFavorite(rel.slug)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/**
 * Reusable two-panel grid for tools (input left, output right on desktop; stacked on mobile).
 * Automatically adapts to user's selected split ratio (50/50 vs 40/60 Wide Output).
 */
export function ToolGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const splitMode = useContext(SplitLayoutContext);
  return (
    <div
      className={cn(
        "grid gap-6",
        splitMode === "wide-output" ? "lg:grid-cols-[2fr_3fr]" : "lg:grid-cols-2",
        className
      )}
    >
      {children}
    </div>
  );
}

/**
 * Reusable panel surface with header title, optional action buttons, and consistent padding/borders.
 */
export function ToolPanel({
  title,
  subtitle,
  icon,
  actions,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-5 py-3.5">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {icon && <span className="text-teal-600 dark:text-teal-400">{icon}</span>}
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      <div className="flex-1 p-5">{children}</div>
    </section>
  );
}
