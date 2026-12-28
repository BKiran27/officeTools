import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Layers, ShieldCheck, Sparkles, Workflow } from "lucide-react";
import { PRODUCT_STUDIOS } from "@/lib/studios";
import { getCategoryById, getToolBySlug, getToolsByCategory, TOOLS } from "@/lib/tools-registry";
import { ToolIcon } from "@/components/tool-icon";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Product Studios — officeTools",
  description:
    "Explore the 6 unified officeTools Product Studios: Document, Image, Media, Data, Business, and Developer & STEM — 184 local browser tools with zero uploads.",
};

export default function StudiosPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-8 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]">
            <Layers className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            6 Unified Studios · {TOOLS.length} Local Tools
          </div>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl">
            Product Studios
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[var(--text-secondary)]">
            Discover officeTools through focused workspaces and real end-to-end workflows instead of digging through hundreds of unrelated links.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/assistant"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <Sparkles className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            Task Assistant
          </Link>
          <Link
            href="/workflows"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-teal-500 dark:text-zinc-950"
          >
            <Workflow className="h-3.5 w-3.5" />
            Workflow Studio
          </Link>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {PRODUCT_STUDIOS.map((studio) => {
          const totalCount = studio.categoryIds.reduce(
            (sum, id) => sum + getToolsByCategory(id).length,
            0
          );
          const featured = studio.featuredSlugs
            .map((s) => getToolBySlug(s))
            .filter((t): t is NonNullable<typeof t> => Boolean(t));

          return (
            <section
              key={studio.id}
              id={studio.id}
              className="bento-card flex scroll-mt-20 flex-col justify-between p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={cn(
                      "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border",
                      studio.accentClass
                    )}
                  >
                    <ToolIcon name={studio.icon} className="h-5 w-5" />
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--text-secondary)]">
                    <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                    {totalCount} tools
                  </span>
                </div>

                <h2 className="mt-4 text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  {studio.name}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {studio.description}
                </p>

                {/* Category pills */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {studio.categoryIds.map((catId) => {
                    const cat = getCategoryById(catId);
                    if (!cat) return null;
                    return (
                      <Link
                        key={catId}
                        href={`/category/${catId}`}
                        className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-teal-500/50 hover:text-teal-700 dark:hover:text-teal-300"
                      >
                        {cat.name} ({getToolsByCategory(catId).length})
                      </Link>
                    );
                  })}
                </div>

                {/* Featured tools */}
                <div className="mt-5 grid gap-1.5 sm:grid-cols-2">
                  {featured.map((tool) => (
                    <Link
                      key={tool.slug}
                      href={`/tools/${tool.slug}`}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-teal-600/40 hover:bg-[var(--bg-page)]"
                    >
                      <span className="truncate">{tool.name}</span>
                      <ArrowRight className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                    </Link>
                  ))}
                </div>
              </div>

              {/* Recommended Workflow */}
              <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
                <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Workflow · {studio.workflowTitle}
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  {studio.workflowSteps.map((step, i) => (
                    <span key={step.slug} className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/tools/${step.slug}`}
                        className="rounded-md bg-[var(--bg-subtle)] px-2 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:bg-teal-50 hover:text-teal-800 dark:hover:bg-teal-950/60 dark:hover:text-teal-300"
                      >
                        {step.label}
                      </Link>
                      {i < studio.workflowSteps.length - 1 && (
                        <ArrowRight className="h-3 w-3 text-[var(--text-muted)]" />
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
