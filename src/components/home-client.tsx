"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Search,
  ShieldCheck,
  UserX,
  UploadCloud,
  ArrowRight,
  Star,
  History,
  X,
  Cpu,
  WifiOff,
  BookOpen,
} from "lucide-react";
import {
  CATEGORIES,
  OUR_PICK_SLUGS,
  TOOLS,
  getCategoryById,
  getSubcategoriesForCategory,
  getToolBySlug,
  getToolsByCategory,
  matchToolsForFile,
} from "@/lib/tools-registry";
import { GUIDES } from "@/lib/guides";
import { ToolCard } from "@/components/tool-card";
import { ToolIcon } from "@/components/tool-icon";
import { useToolPreferences } from "@/hooks/use-tool-preferences";
import { savePendingFile } from "@/lib/file-handoff";
import { cn, formatBytes } from "@/lib/utils";

export function HomeClient() {
  const [query, setQuery] = useState("");
  const [showAllResults, setShowAllResults] = useState(false);
  const [droppedFile, setDroppedFile] = useState<{ file: File; name: string; size: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onSlash = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;
      if (isEditing) return;
      if (e.key === "/" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onSlash);
    return () => window.removeEventListener("keydown", onSlash);
  }, []);

  const { recentSlugs, favoriteSlugs, hydrated, toggleFavorite, isFavorite, clearRecent } =
    useToolPreferences();

  const searchMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return TOOLS.filter((tool) => {
      const cat = getCategoryById(tool.category);
      return `${tool.name} ${tool.description} ${tool.subcategory} ${tool.keywords.join(" ")} ${cat?.name || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [query]);

  const fileMatches = useMemo(() => {
    if (!droppedFile) return [];
    return matchToolsForFile(droppedFile.name);
  }, [droppedFile]);

  const ourPicks = useMemo(
    () =>
      OUR_PICK_SLUGS.map((s) => getToolBySlug(s)).filter(
        (t): t is NonNullable<typeof t> => Boolean(t)
      ),
    []
  );

  const favoriteTools = useMemo(
    () =>
      favoriteSlugs
        .map((s) => getToolBySlug(s))
        .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [favoriteSlugs]
  );

  const recentTools = useMemo(
    () =>
      recentSlugs
        .map((s) => getToolBySlug(s))
        .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [recentSlugs]
  );

  const handleUniversalDrop = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const f = files[0];
    setDroppedFile({ file: f, name: f.name, size: f.size });
    void savePendingFile(f);
  };

  const isSearching = query.trim().length > 0;

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-zinc-200/80 bg-white dark:border-white/[0.08] dark:bg-zinc-950">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-88 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(20,184,166,0.14),transparent)]"
        />
        <div className="relative mx-auto max-w-4xl px-4 pb-10 pt-8 text-center sm:px-6 sm:pt-12 lg:px-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-teal-500/25 bg-teal-500/10 px-3 py-1 text-xs font-medium text-teal-800 dark:text-teal-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span>officeTools · {TOOLS.length} Local Browser Tools</span>
          </div>

          <h1 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
            Free online tools that keep your files on your device
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-zinc-600 sm:text-base dark:text-zinc-400">
            PDFs, images, audio &amp; video, text, spreadsheets, and everyday calculations.
            Processed in your browser, not uploaded. No sign-up.
          </p>

          {/* Live Search Combobox */}
          <div className="mx-auto mt-6 max-w-2xl">
            <div className="group relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-zinc-400 transition-colors group-focus-within:text-teal-600 dark:group-focus-within:text-teal-400" />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowAllResults(false);
                }}
                aria-label="Search all tools"
                placeholder={`Search ${TOOLS.length} tools — e.g. compress pdf, resize photo, or json`}
                className="h-14 w-full rounded-2xl border border-zinc-200 bg-white pl-12 pr-14 text-base text-zinc-900 shadow-sm transition-all placeholder:text-zinc-400 focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15 dark:border-white/[0.1] dark:bg-zinc-900/95 dark:text-zinc-100 dark:shadow-[0_0_32px_rgba(20,184,166,0.06)] dark:focus:border-teal-400 dark:focus:ring-teal-400/15"
              />
              {!query && (
                <kbd className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] text-zinc-400 sm:inline-block dark:border-white/10 dark:bg-zinc-800">
                  /
                </kbd>
              )}
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Interactive Quick Filter Chips */}
            {!isSearching && (
              <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
                {["PDF", "Image", "Audio", "JSON", "CSV", "Tax", "Invoice", "QR"].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      setQuery(chip);
                      setShowAllResults(false);
                    }}
                    className="rounded-full border border-zinc-200 bg-zinc-50/90 px-2.5 py-1 text-[11px] font-medium text-zinc-600 transition-colors hover:border-teal-500/40 hover:bg-teal-500/10 hover:text-teal-700 dark:border-white/[0.08] dark:bg-zinc-900/80 dark:text-zinc-400 dark:hover:text-teal-300 cursor-pointer"
                  >
                    #{chip}
                  </button>
                ))}
              </div>
            )}

            {/* Universal File Dropzone (Just like DoItJag) */}
            {!isSearching && (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleUniversalDrop(e.dataTransfer.files);
                }}
                className={cn(
                  "mt-3.5 rounded-xl border border-dashed px-4 py-3 text-center transition-colors",
                  isDragging
                    ? "border-teal-600 bg-teal-50/70 dark:border-teal-400 dark:bg-teal-950/30"
                    : "border-zinc-300 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-900/50"
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  className="sr-only"
                  onChange={(e) => {
                    handleUniversalDrop(e.target.files);
                    e.target.value = "";
                  }}
                />
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                  <UploadCloud className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                  <span>Drop any file here to see which tools can open it, or</span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="font-semibold text-teal-700 underline hover:text-teal-800 dark:text-teal-400 cursor-pointer"
                  >
                    choose a file
                  </button>
                </div>

                {droppedFile && (
                  <div className="mt-3 border-t border-zinc-200 pt-3 text-left dark:border-zinc-800">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-medium text-zinc-800 dark:text-zinc-200">
                        Matching tools for <code className="font-mono">{droppedFile.name}</code> ({formatBytes(droppedFile.size)}):
                      </span>
                      <button
                        type="button"
                        onClick={() => setDroppedFile(null)}
                        className="text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                    {fileMatches.length === 0 ? (
                      <p className="text-xs text-zinc-500">
                        No specialized tool matched this extension directly—try Hash Generator or Base64 Encoder.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {fileMatches.map((tool) => (
                          <Link
                            key={tool.slug}
                            href={`/tools/${tool.slug}?handoff=1`}
                            onClick={() => void savePendingFile(droppedFile.file)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:border-teal-600/50 hover:text-teal-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:text-teal-400"
                          >
                            <ToolIcon name={tool.icon} className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" />
                            <span>{tool.name}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {/* Live Search Results Mode */}
        {isSearching ? (
          <section aria-label="Search results">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {searchMatches.length} {searchMatches.length === 1 ? "tool" : "tools"} for &ldquo;{query}&rdquo;
              </h2>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-xs font-medium text-teal-700 hover:underline dark:text-teal-400 cursor-pointer"
              >
                Clear search
              </button>
            </div>

            {searchMatches.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
                <p className="text-base font-medium text-zinc-900 dark:text-zinc-100">
                  No tools matched &ldquo;{query}&rdquo;
                </p>
                <p className="mt-1 text-sm text-zinc-500">
                  Try searching for PDF, image, audio, JSON, Excel, QR, or invoice.
                </p>
              </div>
            ) : (
              <>
                <div className="grid gap-3 md:grid-cols-2">
                  {(showAllResults ? searchMatches : searchMatches.slice(0, 20)).map((tool) => {
                    const cat = getCategoryById(tool.category);
                    return (
                      <Link
                        key={tool.slug}
                        href={`/tools/${tool.slug}`}
                        className="group flex items-start gap-3.5 rounded-xl border border-zinc-200 bg-white p-4 transition-all hover:border-teal-600/40 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/90"
                      >
                        <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border", cat?.iconBoxClass)}>
                          <ToolIcon name={tool.icon} className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="truncate text-sm font-semibold text-zinc-900 group-hover:text-teal-700 dark:text-zinc-100 dark:group-hover:text-teal-400">
                              {tool.name}
                            </h3>
                            <span className="shrink-0 text-[11px] text-zinc-400">
                              {cat?.shortName} › {tool.subcategory}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-1 text-xs text-zinc-600 dark:text-zinc-400">
                            {tool.description}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
                {searchMatches.length > 20 && !showAllResults && (
                  <div className="mt-5 text-center">
                    <button
                      type="button"
                      onClick={() => setShowAllResults(true)}
                      className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 cursor-pointer"
                    >
                      Show all {searchMatches.length} tools
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        ) : (
          <>
            {/* Pinned & Recently Used (Compact Strip so Our Picks stays above the fold) */}
            {hydrated && favoriteTools.length > 0 && (
              <section aria-labelledby="favorites-heading">
                <div className="mb-3 flex items-center gap-2">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                  <h2 id="favorites-heading" className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Pinned favourites
                  </h2>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {favoriteTools.map((tool) => (
                    <ToolCard
                      key={`fav-${tool.slug}`}
                      tool={tool}
                      isFavorite={true}
                      onToggleFavorite={toggleFavorite}
                      compact={true}
                    />
                  ))}
                </div>
              </section>
            )}

            {hydrated && recentTools.length > 0 && (
              <section aria-labelledby="recent-heading">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <History className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                    <h2 id="recent-heading" className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Recently used
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={clearRecent}
                    className="text-xs font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 cursor-pointer"
                  >
                    Clear history
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {recentTools.slice(0, 4).map((tool) => (
                    <ToolCard
                      key={`recent-${tool.slug}`}
                      tool={tool}
                      isFavorite={isFavorite(tool.slug)}
                      onToggleFavorite={toggleFavorite}
                      compact={true}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Our Picks 4x2 Quick Grid */}
            <section aria-labelledby="our-picks-heading">
              <div className="mb-4 flex flex-wrap items-baseline gap-2.5">
                <h2 id="our-picks-heading" className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                  Our picks
                </h2>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  Chosen by us, not by usage data
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {ourPicks.map((tool) => {
                  const cat = getCategoryById(tool.category);
                  return (
                    <Link
                      key={tool.slug}
                      href={`/tools/${tool.slug}`}
                      className="card-elevate group flex flex-col items-center justify-center gap-2.5 rounded-xl border border-zinc-200/90 bg-white px-4 py-5 text-center shadow-xs hover:border-teal-600/40 hover:shadow-md dark:border-white/[0.08] dark:bg-zinc-900/90 dark:hover:border-teal-400/40"
                    >
                      <div className={cn("flex h-11 w-11 items-center justify-center rounded-xl border transition-transform group-hover:scale-105", cat?.iconBoxClass)}>
                        <ToolIcon name={tool.icon} className="h-5 w-5" />
                      </div>
                      <span className="text-sm font-medium text-zinc-900 group-hover:text-teal-700 dark:text-zinc-100 dark:group-hover:text-teal-400">
                        {tool.name}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>

            {/* Office Productivity Hub (6 Focused Workspaces) */}
            <section aria-labelledby="office-hub-heading">
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 id="office-hub-heading" className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                    Office Productivity Hub
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    Everyday workflows organized by department — processed 100% locally in your browser.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    id: "documents",
                    title: "Documents & PDFs",
                    desc: "Merge, compress, redact IDs, compare revisions, and inspect signatures.",
                    links: [
                      ["pdf-merge", "PDF Merge"],
                      ["redact-pdf", "PDF Redactor"],
                      ["pdf-compare", "Compare PDFs"],
                    ],
                  },
                  {
                    id: "data-spreadsheets",
                    title: "Excel & Spreadsheets",
                    desc: "Formulas, data cleaner, sheet merger, diff reports, charts, and pivots.",
                    links: [
                      ["excel-formula-generator", "Formula Generator"],
                      ["excel-data-cleaner", "Data Cleaner"],
                      ["pivot-table-helper", "Pivot Helper"],
                    ],
                  },
                  {
                    id: "generators",
                    title: "Business Operations",
                    desc: "GST invoices, proposals, challans, expenses, budgets, and org charts.",
                    links: [
                      ["invoice-generator", "Invoice Generator"],
                      ["expense-tracker", "Expense Tracker"],
                      ["delivery-challan-generator", "Delivery Challan"],
                    ],
                  },
                  {
                    id: "hr-employee",
                    title: "HR & Employees",
                    desc: "ID badges, payslips, attendance, leave balance, shifts, and appraisals.",
                    links: [
                      ["employee-id-card-generator", "ID Card Generator"],
                      ["payslip-generator", "Payslip Generator"],
                      ["shift-schedule-generator", "Shift Scheduler"],
                    ],
                  },
                  {
                    id: "meetings-teams",
                    title: "Meetings & Teams",
                    desc: "Agendas, MOM (DOCX/PDF), Gantt timelines, RACI, tasks, and Pomodoro.",
                    links: [
                      ["meeting-minutes-generator", "Meeting Minutes"],
                      ["project-timeline-maker", "Gantt Timeline"],
                      ["raci-matrix-generator", "RACI Matrix"],
                    ],
                  },
                  {
                    id: "communication",
                    title: "Email & Communication",
                    desc: "HTML signatures, ICS invites, memos, notices, and email templates.",
                    links: [
                      ["email-signature-generator", "Email Signature"],
                      ["meeting-invitation-generator", "ICS Invite"],
                      ["internal-memo-generator", "Internal Memo"],
                    ],
                  },
                ].map((hub) => {
                  const cat = getCategoryById(hub.id as Parameters<typeof getCategoryById>[0]);
                  const count = getToolsByCategory(hub.id as Parameters<typeof getToolsByCategory>[0]).length;
                  return (
                    <div
                      key={hub.id}
                      className="card-elevate flex flex-col justify-between rounded-xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-white/[0.08] dark:bg-zinc-900/80"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg border", cat?.iconBoxClass)}>
                              <ToolIcon name={cat?.icon || "Sparkles"} className="h-4.5 w-4.5" />
                            </div>
                            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{hub.title}</h3>
                          </div>
                          <span className="rounded-full bg-zinc-100 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                            {count}
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">{hub.desc}</p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {hub.links.map(([slug, label]) => (
                            <Link
                              key={slug}
                              href={`/tools/${slug}`}
                              className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-[11px] font-medium text-zinc-700 transition-colors hover:border-teal-500/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:text-teal-300"
                            >
                              {label}
                            </Link>
                          ))}
                        </div>
                      </div>
                      <Link
                        href={`/category/${hub.id}`}
                        className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
                      >
                        <span>Explore {count} tools</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Spotlight Card (Official Documents, Signatures, Tax & Business) */}
            <section
              aria-labelledby="spotlight-docs-heading"
              className="rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/80"
            >
              <div>
                <h2
                  id="spotlight-docs-heading"
                  className="flex items-center gap-2 text-base font-bold text-zinc-900 dark:text-zinc-50"
                >
                  <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  <span>Inspect signatures, redact IDs &amp; prepare portal documents</span>
                </h2>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                  Validate PDF signature fields, mask sensitive digits, or resize portal photos and PDFs below 100 KB:
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[
                    "pdf-signature-inspector",
                    "bulk-pdf-signature-checker",
                    "pdf-sign",
                    "pdf-page-organizer",
                    "id-masker",
                    "exam-photo-resizer",
                    "pdf-compress",
                    "pdf-watermark",
                    "docx-converter",
                    "pdf-viewer",
                  ].map((slug) => {
                    const tool = getToolBySlug(slug);
                    if (!tool) return null;
                    return (
                      <Link
                        key={slug}
                        href={`/tools/${slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:border-emerald-500/50 hover:bg-emerald-50 hover:text-emerald-900 dark:border-zinc-700/80 dark:bg-zinc-950/70 dark:text-zinc-200 dark:hover:border-emerald-500/50 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-200"
                      >
                        <ToolIcon name={tool.icon} className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>{tool.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 border-t border-zinc-200/80 pt-5 dark:border-zinc-800">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Finance, GST &amp; business workflow tools
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[
                    "income-tax-regime-calculator",
                    "gst-vat-calculator",
                    "loan-emi-calculator",
                    "sip-calculator",
                    "invoice-generator",
                    "quotation-generator",
                    "overtime-salary-calculator",
                    "cbm-calculator",
                    "discount-calculator",
                  ].map((slug) => {
                    const tool = getToolBySlug(slug);
                    if (!tool) return null;
                    return (
                      <Link
                        key={slug}
                        href={`/tools/${slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:border-amber-500/50 hover:bg-amber-50 hover:text-amber-900 dark:border-zinc-700/80 dark:bg-zinc-950/70 dark:text-zinc-200 dark:hover:border-amber-500/50 dark:hover:bg-amber-950/40 dark:hover:text-amber-200"
                      >
                        <ToolIcon name={tool.icon} className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                        <span>{tool.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Browse by Category 4x2 Card Grid */}
            <section id="all-tools" aria-labelledby="browse-category-heading">
              <h2
                id="browse-category-heading"
                className="mb-5 text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
              >
                Browse by category
              </h2>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {CATEGORIES.map((category) => {
                  const catTools = getToolsByCategory(category.id);
                  const subcats = getSubcategoriesForCategory(category.id)
                    .map((g) => g.name)
                    .slice(0, 4);

                  return (
                    <div
                      key={category.id}
                      id={`category-${category.id}`}
                      className="card-elevate flex flex-col justify-between rounded-xl border border-zinc-200/90 bg-white p-5 shadow-xs hover:border-zinc-300 hover:shadow-md dark:border-white/[0.08] dark:bg-zinc-900/90 dark:hover:border-white/[0.15]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <Link
                            href={`/category/${category.id}`}
                            className="flex items-center gap-2.5 group"
                          >
                            <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg border", category.iconBoxClass)}>
                              <ToolIcon name={category.icon} className="h-4 w-4" />
                            </div>
                            <h3 className="text-base font-semibold text-zinc-900 group-hover:text-teal-700 dark:text-zinc-100 dark:group-hover:text-teal-400">
                              {category.name}
                            </h3>
                          </Link>
                          <span className="text-xs font-medium text-zinc-400">
                            {catTools.length} tools
                          </span>
                        </div>

                        <p className="mt-2 line-clamp-1 text-xs text-zinc-500 dark:text-zinc-400">
                          {subcats.join(" · ")}
                        </p>

                        <ul className="mt-4 space-y-1.5 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                          {catTools.slice(0, 4).map((tool) => (
                            <li key={tool.slug}>
                              <Link
                                href={`/tools/${tool.slug}`}
                                className="flex items-center gap-2 rounded-md px-1.5 py-1 text-sm text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
                              >
                                <ToolIcon name={tool.icon} className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                                <span className="truncate">{tool.name}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-4 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                        <Link
                          href={`/category/${category.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
                        >
                          <span>See all {catTools.length} {category.shortName} tools</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Guides Section */}
            <section aria-labelledby="guides-heading">
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 id="guides-heading" className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                    Guides
                  </h2>
                  <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
                    Practical walkthroughs with worked examples and privacy tips:
                  </p>
                </div>
                <Link
                  href="/guides"
                  className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
                >
                  All {GUIDES.length} guides →
                </Link>
              </div>

              <div className="grid gap-x-8 gap-y-3 md:grid-cols-2">
                {GUIDES.map((guide) => (
                  <Link
                    key={guide.slug}
                    href={`/guides/${guide.slug}`}
                    className="group flex items-start justify-between gap-3 border-b border-zinc-200/80 py-2.5 text-sm transition-colors hover:border-teal-600/50 dark:border-zinc-800"
                  >
                    <span className="flex items-start gap-2.5 font-medium text-zinc-800 underline-offset-4 group-hover:text-teal-700 group-hover:underline dark:text-zinc-200 dark:group-hover:text-teal-400">
                      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400 group-hover:text-teal-700 dark:group-hover:text-teal-400" />
                      <span>{guide.title}</span>
                    </span>
                    <span className="shrink-0 text-xs text-zinc-400">{guide.readTime}</span>
                  </Link>
                ))}
              </div>
            </section>

            {/* How officeTools Handles Your Files */}
            <section
              aria-labelledby="privacy-architecture-heading"
              className="rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/90"
            >
              <h2
                id="privacy-architecture-heading"
                className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
              >
                How officeTools handles your files
              </h2>

              <div className="mt-6 grid gap-6 md:grid-cols-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-400">
                    <Cpu className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      Processed on your device
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      Every tool runs inside your browser tab using Canvas, Web Crypto, Web Audio, and local JS libraries. Your files, text, and numbers are never uploaded.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-400">
                    <WifiOff className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      Works offline as a PWA
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      Heavy tool libraries and the PDF.js worker are self-hosted and cached locally—keep working even without internet.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-400">
                    <UserX className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      Free, no sign-up, no ads
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      No accounts, no watermarks, and no behavioral trackers. Pinned favourites and recent tools stay strictly in this browser.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                  Read the full architecture breakdown in our{" "}
                  <Link href="/privacy" className="font-medium text-teal-700 underline dark:text-teal-400">
                    Privacy Policy
                  </Link>
                  .
                </span>
                <Link href="/contact" className="hover:underline">
                  Feedback &amp; tool requests →
                </Link>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
