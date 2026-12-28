"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Search,
  ArrowRight,
  ArrowUpRight,
  UploadCloud,
  Sparkles,
  Workflow,
  LayoutDashboard,
  ShieldCheck,
  WifiOff,
  UserX,
  Star,
  Clock,
  X,
  LayoutGrid,
  List,
  GraduationCap,
  Cpu,
  Briefcase,
  Code2,
  ChevronDown,
  Zap,
  Lock,
} from "lucide-react";
import {
  CATEGORIES,
  CategoryId,
  OUR_PICK_SLUGS,
  TOOLS,
  getCategoryById,
  getToolBySlug,
  getToolsByCategory,
  matchToolsForFile,
} from "@/lib/tools-registry";
import { PRODUCT_STUDIOS } from "@/lib/studios";
import { ToolCard } from "@/components/tool-card";
import { ToolIcon } from "@/components/tool-icon";
import { useToolPreferences } from "@/hooks/use-tool-preferences";
import { savePendingFile } from "@/lib/file-handoff";
import { cn, formatBytes } from "@/lib/utils";

type PreviewTab = "search" | "drop" | "recent";
type ViewMode = "grid" | "list";

const FAQ_ITEMS = [
  {
    q: "Are my files ever uploaded to a server?",
    a: "No. All PDF, image, audio, spreadsheet, and calculator operations run locally inside your browser tab using Web APIs and client-side libraries (pdf-lib, PDF.js, SheetJS, Canvas, Web Crypto). You can verify this in DevTools or Airplane Mode.",
  },
  {
    q: "Do I need an account or subscription?",
    a: "Never. All 184 tools, Smart File Engine, Workflow Studio, and Personal Workspace are 100% free with zero sign-up and no ads.",
  },
  {
    q: "Does officeTools work offline?",
    a: "Yes. Install officeTools as a PWA (desktop or mobile) and previously visited pages and tools continue functioning offline using cached local assets.",
  },
  {
    q: "Where are my pinned tools, notes, and workflows stored?",
    a: "Everything personal — favourites, recent tools, scratchpad notes, timetables, flashcards, and custom workflows — stays solely in your browser's localStorage/IndexedDB. You can export or wipe it anytime in /workspace or /privacy.",
  },
  {
    q: "How is AI Studio handled?",
    a: "Because officeTools is hosted on zero-cost static edge infrastructure with zero hidden API keys, it never runs fake AI responses or uploads private documents silently. All tools shown here are genuinely working client-side utilities.",
  },
];

const QUICK_INTENTS = [
  { label: "Compress PDF", query: "pdf compress" },
  { label: "Screenshot", query: "screenshot" },
  { label: "CGPA", query: "cgpa" },
  { label: "Logic Gates", query: "logic gate" },
  { label: "Invoice", query: "invoice" },
  { label: "JSON → TS", query: "typescript" },
  { label: "Excel Cleaner", query: "excel clean" },
];

export function HomeClient() {
  const [previewTab, setPreviewTab] = useState<PreviewTab>("search");
  const [heroQuery, setHeroQuery] = useState("");
  const [discoverQuery, setDiscoverQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<CategoryId | "all">("all");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [showAllDiscover, setShowAllDiscover] = useState(false);

  const [droppedFile, setDroppedFile] = useState<{ file: File; name: string; size: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const heroInputRef = useRef<HTMLInputElement>(null);

  const { recentSlugs, favoriteSlugs, hydrated, toggleFavorite, isFavorite, clearRecent } =
    useToolPreferences();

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
        setPreviewTab("search");
        setTimeout(() => heroInputRef.current?.focus(), 0);
      }
    };
    window.addEventListener("keydown", onSlash);
    return () => window.removeEventListener("keydown", onSlash);
  }, []);

  const heroMatches = useMemo(() => {
    const q = heroQuery.trim().toLowerCase();
    if (!q) {
      return [
        "pdf-merge",
        "screenshot-studio",
        "cgpa-sgpa-calculator",
        "logic-gate-simulator",
        "invoice-generator",
        "json-to-typescript",
      ]
        .map((s) => getToolBySlug(s))
        .filter((t): t is NonNullable<typeof t> => Boolean(t));
    }
    return TOOLS.filter((t) => {
      const cat = getCategoryById(t.category);
      return `${t.name} ${t.description} ${t.subcategory} ${t.keywords.join(" ")} ${cat?.name || ""}`
        .toLowerCase()
        .includes(q);
    }).slice(0, 6);
  }, [heroQuery]);

  const discoverMatches = useMemo(() => {
    const q = discoverQuery.trim().toLowerCase();
    return TOOLS.filter((t) => {
      if (activeCategory !== "all" && t.category !== activeCategory) return false;
      if (!q) return true;
      const cat = getCategoryById(t.category);
      return `${t.name} ${t.description} ${t.subcategory} ${t.keywords.join(" ")} ${cat?.name || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [activeCategory, discoverQuery]);

  const fileMatches = useMemo(() => {
    if (!droppedFile) return [];
    return matchToolsForFile(droppedFile.name).slice(0, 6);
  }, [droppedFile]);

  const popularTools = useMemo(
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

  const studentTools = useMemo(() => getToolsByCategory("student-hub").slice(0, 4), []);
  const engineeringTools = useMemo(() => getToolsByCategory("engineering-lab").slice(0, 4), []);

  const handleDrop = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const f = files[0];
    setDroppedFile({ file: f, name: f.name, size: f.size });
    setPreviewTab("drop");
    void savePendingFile(f);
  };

  const visibleDiscover = showAllDiscover ? discoverMatches : discoverMatches.slice(0, 12);

  return (
    <div className="min-w-0">
      {/* =================================================================
          01. HERO — Editorial Precision + Live Interactive Workspace Preview
          ================================================================= */}
      <section className="hero-aura relative border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pt-20 lg:px-8">
          <div className="animate-fade-up mx-auto max-w-3xl text-center">
            <Link
              href="/smart-file"
              className="group mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/90 px-3.5 py-1 text-xs font-medium text-[var(--text-secondary)] shadow-xs backdrop-blur-sm transition-colors hover:border-teal-500/50 hover:text-[var(--text-primary)]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
              <span>New · Smart File Engine, Workflow Studio &amp; Screenshot Studio</span>
              <ArrowRight className="h-3 w-3 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5" />
            </Link>

            <h1 className="text-balance text-4xl font-semibold tracking-[-0.04em] text-[var(--text-primary)] sm:text-6xl lg:text-[4rem] lg:leading-[1.04]">
              Everything you need.
              <br />
              <span className="text-teal-700 dark:text-teal-400">One workspace.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {TOOLS.length} precision tools for documents, spreadsheets, design, engineering, and everyday work — running 100% locally in your browser.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#discover"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-zinc-900 px-6 text-sm font-medium text-white shadow-sm transition-all hover:bg-zinc-800 active:scale-[0.98] dark:bg-teal-500 dark:text-zinc-950 dark:hover:bg-teal-400"
              >
                Explore Tools
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href="/workspace"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 text-sm font-medium text-[var(--text-primary)] shadow-xs transition-all hover:bg-[var(--bg-subtle)] active:scale-[0.98]"
              >
                <LayoutDashboard className="h-4 w-4 text-[var(--text-muted)]" />
                Open Workspace
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] font-medium text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3 w-3 text-emerald-600 dark:text-emerald-400" /> Zero uploads
              </span>
              <span className="inline-flex items-center gap-1.5">
                <UserX className="h-3 w-3 text-teal-600 dark:text-teal-400" /> No sign-up
              </span>
              <span className="inline-flex items-center gap-1.5">
                <WifiOff className="h-3 w-3 text-sky-600 dark:text-sky-400" /> Works offline
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-3 w-3 text-amber-600 dark:text-amber-400" /> Free forever
              </span>
            </div>
          </div>

          {/* Interactive Product Preview Frame (real working search, drop router, recents) */}
          <div className="mx-auto mt-12 max-w-4xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-page)] shadow-[var(--shadow-elevated)]">
            {/* Desktop Window Chrome */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                <span className="ml-2 font-mono text-[11px] text-[var(--text-muted)]">
                  officeTools · interactive preview
                </span>
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-subtle)] p-0.5">
                {(
                  [
                    ["search", "Quick Search", Search],
                    ["drop", "Smart File Drop", UploadCloud],
                    ["recent", "Recent & Pins", Clock],
                  ] as const
                ).map(([id, label, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPreviewTab(id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                      previewTab === id
                        ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    <Icon className="h-3 w-3" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Preview Body */}
            <div className="p-4 sm:p-5">
              {previewTab === "search" && (
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input
                      ref={heroInputRef}
                      type="search"
                      value={heroQuery}
                      onChange={(e) => setHeroQuery(e.target.value)}
                      placeholder={`Try "compress pdf", "cgpa", "screenshot", or "logic gate"…`}
                      aria-label="Quick search tools inside preview"
                      className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-10 pr-16 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15 dark:focus:border-teal-400"
                    />
                    {heroQuery ? (
                      <button
                        type="button"
                        onClick={() => setHeroQuery("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        aria-label="Clear quick search"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                        /
                      </kbd>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_INTENTS.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => setHeroQuery(item.query)}
                        className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-teal-500/50 hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {heroMatches.length === 0 ? (
                      <p className="col-span-full py-6 text-center text-sm text-[var(--text-muted)]">
                        No matching tools found for &ldquo;{heroQuery}&rdquo;.
                      </p>
                    ) : (
                      heroMatches.map((tool) => {
                        const cat = getCategoryById(tool.category);
                        return (
                          <Link
                            key={tool.slug}
                            href={`/tools/${tool.slug}`}
                            className="group flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 transition-all hover:border-teal-600/40 hover:shadow-xs dark:hover:border-teal-400/40"
                          >
                            <span
                              className={cn(
                                "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                                cat?.iconBoxClass || "border-[var(--border-subtle)] bg-[var(--bg-subtle)]"
                              )}
                            >
                              <ToolIcon name={tool.icon} className="h-4 w-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="flex items-center justify-between gap-1 text-[13px] font-semibold text-[var(--text-primary)] group-hover:text-teal-700 dark:group-hover:text-teal-400">
                                <span className="truncate">{tool.name}</span>
                                <ArrowUpRight className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
                              </p>
                              <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                                {cat?.shortName} · {tool.subcategory}
                              </p>
                            </div>
                          </Link>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {previewTab === "drop" && (
                <div className="space-y-4">
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      handleDrop(e.dataTransfer.files);
                    }}
                    className={cn(
                      "flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-8 text-center transition-colors",
                      isDragging
                        ? "border-teal-500 bg-teal-50/70 dark:bg-teal-950/30"
                        : "border-[var(--border-strong)] bg-[var(--bg-surface)]"
                    )}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      onChange={(e) => handleDrop(e.target.files)}
                    />
                    <UploadCloud className="h-7 w-7 text-teal-600 dark:text-teal-400" />
                    <p className="mt-2.5 text-sm font-medium text-[var(--text-primary)]">
                      {droppedFile
                        ? `${droppedFile.name} (${formatBytes(droppedFile.size)})`
                        : "Drop any PDF, image, Excel, CSV, or audio file"}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      Stays 100% in browser memory. We identify the format and route you directly to matching tools.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-teal-500 dark:text-zinc-950 cursor-pointer"
                      >
                        Choose File
                      </button>
                      <Link
                        href="/smart-file"
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                      >
                        Full Smart File Engine →
                      </Link>
                    </div>
                  </div>

                  {droppedFile && fileMatches.length > 0 && (
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {fileMatches.map((tool) => (
                        <Link
                          key={tool.slug}
                          href={`/tools/${tool.slug}?handoff=1`}
                          className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium hover:border-teal-500/50"
                        >
                          <span className="truncate">{tool.name}</span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {previewTab === "recent" && (
                <div className="space-y-4">
                  {hydrated && (favoriteTools.length > 0 || recentTools.length > 0) ? (
                    <>
                      {favoriteTools.length > 0 && (
                        <div>
                          <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                            <Star className="h-3 w-3 text-amber-500" /> Pinned Favourites
                          </p>
                          <div className="grid gap-2 sm:grid-cols-2">
                            {favoriteTools.slice(0, 6).map((t) => (
                              <ToolCard
                                key={t.slug}
                                tool={t}
                                compact
                                isFavorite
                                onToggleFavorite={toggleFavorite}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                      {recentTools.length > 0 && (
                        <div>
                          <div className="mb-2 flex items-center justify-between">
                            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                              <Clock className="h-3 w-3 text-teal-600" /> Recently Used
                            </p>
                            <button
                              type="button"
                              onClick={clearRecent}
                              className="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              Clear
                            </button>
                          </div>
                          <div className="grid gap-2 sm:grid-cols-2">
                            {recentTools.slice(0, 6).map((t) => (
                              <ToolCard
                                key={t.slug}
                                tool={t}
                                compact
                                isFavorite={isFavorite(t.slug)}
                                onToggleFavorite={toggleFavorite}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-10 text-center">
                      <Clock className="h-6 w-6 text-[var(--text-muted)]" />
                      <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
                        Your personal workspace starts here
                      </p>
                      <p className="mt-1 max-w-md text-xs text-[var(--text-muted)]">
                        Tools you open or star automatically appear here and inside{" "}
                        <Link href="/workspace" className="font-medium text-teal-700 underline dark:text-teal-400">
                          My Workspace
                        </Link>
                        .
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          02. FLAGSHIP BENTO SHOWCASE (Linear / Apple / Raycast Rhythm)
          ================================================================= */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-700 dark:text-teal-400">
              Built like native software
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-3xl">
              Crafted for speed, clarity, and privacy
            </h2>
          </div>
          <Link
            href="/workspace"
            className="text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
          >
            Open My Workspace →
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {/* Smart File Engine — Wide 2-col Bento */}
          <Link href="/smart-file" className="bento-card group flex flex-col justify-between p-6 md:col-span-2">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-teal-200/80 bg-teal-50 text-teal-700 dark:border-teal-800/70 dark:bg-teal-950/50 dark:text-teal-400">
                  <Sparkles className="h-5 w-5" />
                </span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">SHA-256 · Magic Bytes</span>
              </div>
              <h3 className="mt-5 text-xl font-semibold tracking-tight text-[var(--text-primary)] group-hover:text-teal-700 dark:group-hover:text-teal-400">
                Smart File Engine
              </h3>
              <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[var(--text-secondary)]">
                Drop any document, image, or workbook. We verify its true binary signature, inspect dimensions/pages/sheets, and hand it straight into compatible tools in browser memory.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {["PDF", "PNG", "JPG", "WEBP", "XLSX", "CSV", "JSON", "MP3", "MP4", "ZIP"].map((ext) => (
                <span
                  key={ext}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--text-secondary)] transition-colors group-hover:border-teal-500/30"
                >
                  {ext}
                </span>
              ))}
            </div>
          </Link>

          {/* Screenshot Studio — Live Miniature Mockup Bento */}
          <Link href="/tools/screenshot-studio" className="bento-card group flex flex-col justify-between p-6">
            <div>
              <div className="mb-4 flex h-28 items-center justify-center rounded-xl bg-gradient-to-br from-teal-700 via-teal-800 to-slate-900 p-3 shadow-inner">
                <div className="w-full max-w-[180px] overflow-hidden rounded-lg border border-white/20 bg-zinc-900 shadow-lg transition-transform duration-300 group-hover:scale-[1.04]">
                  <div className="flex items-center gap-1 border-b border-white/10 bg-zinc-800/90 px-2 py-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  </div>
                  <div className="space-y-1.5 p-2.5">
                    <div className="h-1.5 w-3/4 rounded bg-teal-400/70" />
                    <div className="h-1.5 w-1/2 rounded bg-white/25" />
                    <div className="h-1.5 w-5/6 rounded bg-white/15" />
                  </div>
                </div>
              </div>
              <h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-teal-700 dark:group-hover:text-teal-400">
                Screenshot Studio
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Paste with Ctrl+V, add macOS frames &amp; gradients, export crisp 2× PNG.
              </p>
            </div>
          </Link>

          {/* Workflow Studio — Node Flow Bento */}
          <Link href="/workflows" className="bento-card group flex flex-col justify-between p-6">
            <div>
              <div className="mb-4 flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-5">
                {["Drop", "Clean", "Export"].map((step, i) => (
                  <React.Fragment key={step}>
                    <span className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-[10px] font-semibold text-[var(--text-primary)] shadow-xs">
                      {step}
                    </span>
                    {i < 2 && <ArrowRight className="h-3 w-3 shrink-0 text-teal-600 dark:text-teal-400" />}
                  </React.Fragment>
                ))}
              </div>
              <h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-teal-700 dark:group-hover:text-teal-400">
                Workflow Studio
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Chain real PDF, batch image, and Excel cleaning steps into reusable pipelines.
              </p>
            </div>
          </Link>

          {/* Zero-Upload Privacy — Wide 2-col Bento */}
          <Link href="/privacy" className="bento-card group flex flex-col justify-between p-6 md:col-span-2">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-md">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5" /> Verified On-Device
                </span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-[var(--text-primary)] group-hover:text-teal-700 dark:group-hover:text-teal-400">
                  Private by architecture, not just policy
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Disconnect from Wi-Fi and test it yourself. Every PDF merge, spreadsheet clean, and cryptographic hash executes solely inside your browser tab.
                </p>
              </div>
              <div className="shrink-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-6 py-4 text-center">
                <p className="font-mono text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                  0 KB
                </p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Uploaded to servers
                </p>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* =================================================================
          02B. SIX PRODUCT STUDIOS
          ================================================================= */}
      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              Six product studios
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Focused workspaces organizing all {TOOLS.length} tools by real workflows.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/assistant"
              className="hidden text-xs font-medium text-[var(--text-secondary)] hover:text-teal-700 sm:inline dark:hover:text-teal-400"
            >
              Task Assistant →
            </Link>
            <Link
              href="/studios"
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
            >
              View all studios <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCT_STUDIOS.map((studio) => {
            const count = studio.categoryIds.reduce((s, id) => s + getToolsByCategory(id).length, 0);
            return (
              <Link
                key={studio.id}
                href={`/studios#${studio.id}`}
                className="bento-card group flex items-start gap-3.5 p-4"
              >
                <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border", studio.accentClass)}>
                  <ToolIcon name={studio.icon} className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-semibold text-[var(--text-primary)] group-hover:text-teal-700 dark:group-hover:text-teal-400">
                      {studio.name}
                    </h3>
                    <span className="shrink-0 font-mono text-[10px] text-[var(--text-muted)]">{count}</span>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-xs text-[var(--text-secondary)]">{studio.tagline}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* =================================================================
          03. POPULAR TOOLS
          ================================================================= */}
      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              Popular tools
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Fast, zero-upload utilities used most across the workspace.
            </p>
          </div>
          <a
            href="#discover"
            className="hidden items-center gap-1 text-xs font-medium text-teal-700 hover:underline sm:inline-flex dark:text-teal-400"
          >
            Browse all {TOOLS.length} <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {popularTools.map((tool) => (
            <ToolCard
              key={tool.slug}
              tool={tool}
              isFavorite={isFavorite(tool.slug)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      </section>

      {/* =================================================================
          03. DISCOVER & FILTER (Grid / Compact List Toggle)
          ================================================================= */}
      <section
        id="discover"
        className="scroll-mt-16 border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] py-14"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                Discover tools
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Filter across {TOOLS.length} tools and {CATEGORIES.length} studios. Switch between grid and compact list.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="search"
                  value={discoverQuery}
                  onChange={(e) => {
                    setDiscoverQuery(e.target.value);
                    setShowAllDiscover(false);
                  }}
                  placeholder="Filter tools…"
                  aria-label="Filter discovery tools"
                  className="h-8 w-44 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] pl-8 pr-2.5 text-xs focus:border-teal-600 focus:outline-none sm:w-56"
                />
              </div>
              <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid view"
                  className={cn(
                    "rounded-md p-1.5 transition-colors cursor-pointer",
                    viewMode === "grid"
                      ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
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
                      ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                      : "text-[var(--text-muted)]"
                  )}
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Horizontal Category Filter Pills */}
          <div className="no-scrollbar mb-6 flex gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => {
                setActiveCategory("all");
                setShowAllDiscover(false);
              }}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                activeCategory === "all"
                  ? "border-zinc-900 bg-zinc-900 text-white dark:border-teal-500 dark:bg-teal-500 dark:text-zinc-950"
                  : "border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              All ({TOOLS.length})
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveCategory(cat.id);
                  setShowAllDiscover(false);
                }}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                  activeCategory === cat.id
                    ? "border-zinc-900 bg-zinc-900 text-white dark:border-teal-500 dark:bg-teal-500 dark:text-zinc-950"
                    : "border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                {cat.shortName} ({getToolsByCategory(cat.id).length})
              </button>
            ))}
          </div>

          {visibleDiscover.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-strong)] p-10 text-center text-sm text-[var(--text-muted)]">
              No tools match your filter. Try clearing the search box.
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {visibleDiscover.map((tool) => (
                <ToolCard
                  key={tool.slug}
                  tool={tool}
                  isFavorite={isFavorite(tool.slug)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {visibleDiscover.map((tool) => (
                <ToolCard
                  key={tool.slug}
                  tool={tool}
                  compact
                  isFavorite={isFavorite(tool.slug)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          )}

          {discoverMatches.length > 12 && (
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setShowAllDiscover((s) => !s)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-page)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                {showAllDiscover
                  ? "Show fewer tools"
                  : `Show all ${discoverMatches.length} matching tools`}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* =================================================================
          04. SMART FILE & WORKFLOW STUDIOS
          ================================================================= */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-4 lg:grid-cols-2">
          <Link
            href="/smart-file"
            className="card-elevate group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 hover:border-teal-600/40"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-800/70 dark:bg-teal-950/50 dark:text-teal-400">
                <Sparkles className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-[var(--text-primary)] group-hover:text-teal-700 dark:group-hover:text-teal-400">
                Smart File Engine
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                Drop any file to detect its true format via magic bytes, compute its SHA-256 checksum, inspect metadata, and hand it off seamlessly into compatible tools.
              </p>
            </div>
            <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400">
              Open Smart File Engine <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link
            href="/workflows"
            className="card-elevate group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 hover:border-teal-600/40"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800/70 dark:bg-indigo-950/50 dark:text-indigo-400">
                <Workflow className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-[var(--text-primary)] group-hover:text-teal-700 dark:group-hover:text-teal-400">
                Workflow Automation Studio
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                Chain real multi-step pipelines for PDFs (watermark, rotate, page numbers), images (resize, grayscale, compress → ZIP), and spreadsheets (trim, dedupe → XLSX).
              </p>
            </div>
            <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400">
              Open Workflow Studio <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        </div>
      </section>

      {/* =================================================================
          05. STUDENT HUB & ENGINEERING LAB
          ================================================================= */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] py-14">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
                <GraduationCap className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                Student Hub
              </h2>
              <Link
                href="/category/student-hub"
                className="text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
              >
                All 7 tools →
              </Link>
            </div>
            <div className="space-y-2">
              {studentTools.map((t) => (
                <ToolCard
                  key={t.slug}
                  tool={t}
                  compact
                  isFavorite={isFavorite(t.slug)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
                <Cpu className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                Engineering Lab
              </h2>
              <Link
                href="/category/engineering-lab"
                className="text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
              >
                All 7 tools →
              </Link>
            </div>
            <div className="space-y-2">
              {engineeringTools.map((t) => (
                <ToolCard
                  key={t.slug}
                  tool={t}
                  compact
                  isFavorite={isFavorite(t.slug)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          06. BUSINESS & DEVELOPER TOOLKIT STRIP
          ================================================================= */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Briefcase className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              Business &amp; Office Productivity
            </div>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              GST invoices, HR payslips, employee ID cards, Gantt timelines, meeting minutes (DOCX/PDF), and email templates.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/category/generators" className="rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--bg-subtle)]">
                Business &amp; QR
              </Link>
              <Link href="/category/hr-employee" className="rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--bg-subtle)]">
                HR &amp; Employees
              </Link>
              <Link href="/category/meetings-teams" className="rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--bg-subtle)]">
                Meetings &amp; Teams
              </Link>
              <Link href="/category/data-spreadsheets" className="rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--bg-subtle)]">
                Excel Studio
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Code2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Developer Toolkit
            </div>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              JSON formatter, JSON → TypeScript, live API Request Builder, Regex tester, JWT decoder, SQL formatter, and Screenshot Studio.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/tools/json-to-typescript" className="rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--bg-subtle)]">
                JSON → TS
              </Link>
              <Link href="/tools/api-request-builder" className="rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--bg-subtle)]">
                API Builder
              </Link>
              <Link href="/tools/screenshot-studio" className="rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--bg-subtle)]">
                Screenshot Studio
              </Link>
              <Link href="/category/developer" className="rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--bg-subtle)]">
                All 21 →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          07. PRIVACY & OFFLINE ARCHITECTURE STRIP
          ================================================================= */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] py-12">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
          {[
            { icon: Lock, title: "Zero Uploads", desc: "Files stay inside your browser tab memory." },
            { icon: UserX, title: "No Sign-Up", desc: "Open any tool and start immediately." },
            { icon: WifiOff, title: "Works Offline", desc: "Installable PWA ready for Airplane Mode." },
            { icon: Zap, title: "Free Forever", desc: "No ads, no paywalls, zero usage limits." },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] text-teal-700 dark:text-teal-400">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{item.title}</h3>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mx-auto mt-6 max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/privacy"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Inspect your browser storage on /privacy →
          </Link>
        </div>
      </section>

      {/* =================================================================
          08. FREQUENTLY ASKED QUESTIONS
          ================================================================= */}
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="mb-6 text-center text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
          Frequently asked questions
        </h2>
        <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          {FAQ_ITEMS.map((item) => (
            <details key={item.q} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-[var(--text-primary)]">
                <span>{item.q}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
