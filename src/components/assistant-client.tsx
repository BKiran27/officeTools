"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, ShieldCheck, Info, Search, Workflow } from "lucide-react";
import { getCategoryById, getToolBySlug, TOOLS } from "@/lib/tools-registry";
import { ToolIcon } from "@/components/tool-icon";

interface Playbook {
  id: string;
  title: string;
  triggers: string[];
  summary: string;
  steps: { slug: string; why: string }[];
  workflowLink?: string;
}

const PLAYBOOKS: Playbook[] = [
  {
    id: "online-application",
    title: "Prepare documents for an online application",
    triggers: ["application", "exam", "form", "passport", "upload", "100kb", "200kb", "signature", "portal"],
    summary: "Resize photos & signatures to portal rules, redact sensitive IDs if needed, compress PDFs, and verify everything stays private.",
    steps: [
      { slug: "exam-photo-resizer", why: "Fit exact passport/exam photo pixel & KB limits." },
      { slug: "id-masker", why: "Safely mask sensitive digits on Aadhaar/PAN copies." },
      { slug: "images-to-pdf", why: "Combine scanned pages into one clean PDF." },
      { slug: "pdf-compress", why: "Reduce final PDF size under the upload limit." },
    ],
    workflowLink: "/workflows",
  },
  {
    id: "pdf-polish",
    title: "Reduce PDF size, watermark & send cleanly",
    triggers: ["pdf", "compress", "reduce", "size", "merge", "split", "watermark", "sign", "contract"],
    summary: "Assemble, optimize, label, and sign PDF documents directly in browser RAM with zero server upload.",
    steps: [
      { slug: "pdf-merge", why: "Combine separate PDFs into a single ordered file." },
      { slug: "pdf-compress", why: "Shrink PDF file weight for email or portals." },
      { slug: "pdf-page-numbers", why: "Add consistent page numbers across all pages." },
      { slug: "pdf-watermark", why: "Stamp CONFIDENTIAL or DRAFT if needed." },
      { slug: "pdf-sign", why: "Apply your signature locally before sharing." },
    ],
    workflowLink: "/workflows",
  },
  {
    id: "excel-clean",
    title: "Clean, compare & visualize a messy spreadsheet",
    triggers: ["excel", "csv", "sheet", "spreadsheet", "clean", "duplicate", "compare", "chart", "pivot", "formula"],
    summary: "Remove blanks & duplicates, spot differences between two workbooks, and generate formulas or SVG charts.",
    steps: [
      { slug: "excel-data-cleaner", why: "Trim spaces, drop blanks, remove duplicates & standardize case." },
      { slug: "excel-comparison-tool", why: "Diff two workbooks row-by-row and highlight modified cells." },
      { slug: "csv-data-visualizer", why: "Plot instant SVG bar/line/pie charts from clean data." },
      { slug: "excel-formula-generator", why: "Build XLOOKUP, SUMIFS, IF, or date formulas fast." },
    ],
    workflowLink: "/workflows",
  },
  {
    id: "business-billing",
    title: "Quote, bill with GST & follow up with a client",
    triggers: ["invoice", "gst", "quote", "quotation", "bill", "client", "business", "payment", "receipt", "proposal"],
    summary: "Generate clean GST-ready documents with local saved business profiles and send a clear follow-up note.",
    steps: [
      { slug: "quotation-generator", why: "Send a professional estimate before starting work." },
      { slug: "invoice-generator", why: "Create a GST invoice with logo, HSN/SAC & CGST/SGST/IGST." },
      { slug: "receipt-voucher-generator", why: "Issue payment receipts or HRA rent vouchers." },
      { slug: "follow-up-email-generator", why: "Draft a polite payment or status follow-up email." },
    ],
  },
  {
    id: "student-exam",
    title: "Plan exams, track syllabus & compute CGPA",
    triggers: ["student", "exam", "cgpa", "sgpa", "gpa", "marks", "study", "flashcard", "timetable", "college", "assignment"],
    summary: "Calculate target SGPA/marks, organize your weekly timetable, review flashcards, and print assignment covers.",
    steps: [
      { slug: "cgpa-sgpa-calculator", why: "Calculate SGPA/CGPA and run target what-if analysis." },
      { slug: "marks-needed-calculator", why: "Find exact final exam marks needed for your target grade." },
      { slug: "exam-countdown-planner", why: "Track days remaining and daily study hours per subject." },
      { slug: "flashcards-study-tool", why: "Revise with keyboard-driven local study decks." },
    ],
  },
  {
    id: "dev-api",
    title: "Debug an API response & generate TypeScript types",
    triggers: ["api", "json", "typescript", "ts", "regex", "jwt", "http", "developer", "code", "debug", "sql"],
    summary: "Call CORS-enabled endpoints directly from the browser, inspect payloads, and generate strict TypeScript interfaces.",
    steps: [
      { slug: "api-request-builder", why: "Send GET/POST/PUT/DELETE requests and inspect latency." },
      { slug: "json-formatter", why: "Validate, prettify, and explore nested JSON trees." },
      { slug: "json-to-typescript", why: "Generate strict nested interface/type definitions." },
      { slug: "jwt-decoder", why: "Inspect JWT headers and payload claims locally." },
    ],
  },
  {
    id: "screenshot-share",
    title: "Turn a raw screenshot into a shareable mockup",
    triggers: ["screenshot", "mockup", "twitter", "x post", "gradient", "share", "image", "exif", "privacy"],
    summary: "Strip hidden camera/GPS metadata, add clean gradients and macOS window frames, and export a crisp 2× PNG.",
    steps: [
      { slug: "exif-viewer-remover", why: "Remove hidden EXIF/GPS metadata before publishing." },
      { slug: "screenshot-studio", why: "Paste (Ctrl+V), frame with macOS chrome & export 2× PNG." },
      { slug: "image-compress", why: "Optimize PNG/JPG/WebP to load fast anywhere." },
    ],
  },
];

const EXAMPLE_PROMPTS = [
  "I want to prepare documents for an online application",
  "Reduce PDF size, add page numbers, and sign it",
  "Clean a messy Excel spreadsheet and plot a chart",
  "Create a GST invoice and send a follow-up email",
  "Calculate my CGPA and plan upcoming exams",
  "Inspect an API JSON response and generate TypeScript",
];

export function AssistantClient() {
  const [prompt, setPrompt] = useState("");

  const { matchedPlaybook, keywordTools } = useMemo(() => {
    const q = prompt.trim().toLowerCase();
    if (!q) return { matchedPlaybook: PLAYBOOKS[0], keywordTools: [] };

    let best: Playbook | null = null;
    let bestScore = 0;
    for (const pb of PLAYBOOKS) {
      const score = pb.triggers.reduce((acc, kw) => (q.includes(kw) ? acc + 1 : acc), 0);
      if (score > bestScore) {
        bestScore = score;
        best = pb;
      }
    }

    const STOP_WORDS = new Set(["the", "and", "for", "with", "want", "that", "this", "from", "into", "your", "have", "make", "need", "some", "clean", "send", "plot", "turn", "add", "get", "how", "can"]);
    const words = q
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
    const tools = words.length
      ? TOOLS.map((t) => {
          const hay = `${t.name} ${t.description} ${t.subcategory} ${t.keywords.join(" ")}`.toLowerCase();
          const score = words.reduce((acc, w) => (hay.includes(w) ? acc + 1 : acc), 0);
          return { t, score };
        })
          .filter((x) => x.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 6)
          .map((x) => x.t)
      : [];

    return { matchedPlaybook: best, keywordTools: tools };
  }, [prompt]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 border-b border-[var(--border-subtle)] pb-7">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          Local Rule-Based Engine · Zero Uploads · No External AI
        </div>
        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl">
          Task &amp; Workflow Assistant
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[var(--text-secondary)]">
          Describe what you want to accomplish. Our local matcher recommends a real step-by-step sequence of officeTools utilities — without sending a single word to any external server.
        </p>
      </div>

      {/* Prompt Input */}
      <div className="bento-card p-5 sm:p-6">
        <label htmlFor="task-prompt" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          What are you trying to get done?
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            id="task-prompt"
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., I want to prepare documents for an online application…"
            className="h-12 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] pl-10 pr-4 text-sm text-[var(--text-primary)] focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {EXAMPLE_PROMPTS.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setPrompt(ex)}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-teal-500/50 hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {/* Recommended Workflow */}
      {matchedPlaybook && (
        <section className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                <Sparkles className="h-3 w-3" /> Recommended Workflow
              </span>
              <h2 className="mt-1 text-xl font-semibold text-[var(--text-primary)]">
                {matchedPlaybook.title}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {matchedPlaybook.summary}
              </p>
            </div>
            {matchedPlaybook.workflowLink && (
              <Link
                href={matchedPlaybook.workflowLink}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-teal-500 dark:text-zinc-950"
              >
                <Workflow className="h-3.5 w-3.5" />
                Open Pipeline Studio
              </Link>
            )}
          </div>

          <ol className="mt-5 grid gap-3 sm:grid-cols-2">
            {matchedPlaybook.steps.map((step, idx) => {
              const tool = getToolBySlug(step.slug);
              if (!tool) return null;
              return (
                <li key={step.slug}>
                  <Link
                    href={`/tools/${tool.slug}`}
                    className="group flex h-full items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 transition-all hover:border-teal-600/40 hover:bg-[var(--bg-surface)]"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-50 font-mono text-xs font-bold text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center justify-between gap-2 text-sm font-semibold text-[var(--text-primary)] group-hover:text-teal-700 dark:group-hover:text-teal-400">
                        <span className="truncate">{tool.name}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{step.why}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {/* Additional direct tool matches */}
      {prompt.trim() && keywordTools.length > 0 && (
        <section className="mt-6">
          <h3 className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Matching Individual Tools
          </h3>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {keywordTools.map((tool) => {
              const cat = getCategoryById(tool.category);
              return (
                <Link
                  key={tool.slug}
                  href={`/tools/${tool.slug}`}
                  className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 transition-colors hover:border-teal-600/40"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)]">
                    <ToolIcon name={tool.icon} className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[var(--text-primary)]">{tool.name}</p>
                    <p className="truncate text-[11px] text-[var(--text-muted)]">{cat?.shortName}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Honest AI Privacy Notice */}
      <div className="mt-8 flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
        <div>
          <strong className="font-semibold text-[var(--text-primary)]">Privacy transparency:</strong>{" "}
          This assistant runs a deterministic local keyword-and-workflow engine right in your browser. It does <strong>not</strong> call external LLM APIs, does <strong>not</strong> send your prompt or files anywhere, and requires zero API keys. Cloud-hosted generative AI features (like chat-with-PDF) are intentionally excluded on free static hosting to protect your privacy.
        </div>
      </div>
    </div>
  );
}
