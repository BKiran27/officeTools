import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, ArrowRight } from "lucide-react";
import { GUIDES } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Guides & Walkthroughs",
  description:
    "Practical guides on PDF compression, exam photo sizes, metadata privacy, JSON syntax, financial calculators, and offline spreadsheets.",
};

export default function GuidesIndexPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Guides &amp; Walkthroughs
        </h1>
        <p className="mt-2 text-base text-zinc-600 dark:text-zinc-400">
          Short, practical explanations with worked examples—and the tools to apply them locally.
        </p>
      </div>

      <div className="space-y-4">
        {GUIDES.map((guide) => (
          <Link
            key={guide.slug}
            href={`/guides/${guide.slug}`}
            className="group block rounded-xl border border-zinc-200 bg-white p-5 transition-all hover:border-teal-600/40 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="font-medium text-teal-700 dark:text-teal-400">{guide.category}</span>
              <span>{guide.readTime}</span>
            </div>
            <h2 className="mt-1.5 flex items-center gap-2 text-lg font-semibold text-zinc-900 group-hover:text-teal-700 dark:text-zinc-100 dark:group-hover:text-teal-400">
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>{guide.title}</span>
            </h2>
            <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">{guide.summary}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400">
              Read guide <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
