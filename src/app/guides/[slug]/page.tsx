import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { GUIDES, getGuideBySlug } from "@/lib/guides";
import { getToolBySlug } from "@/lib/tools-registry";
import { ToolIcon } from "@/components/tool-icon";

interface GuidePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: GuidePageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.summary,
  };
}

export default async function GuideDetailPage({ params }: GuidePageProps) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const related = guide.relatedTools
    .map((s) => getToolBySlug(s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
        <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link href="/guides" className="hover:text-zinc-900 dark:hover:text-zinc-100">
          Guides
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="truncate font-medium text-zinc-900 dark:text-zinc-100">{guide.category}</span>
      </nav>

      <header className="mb-8 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="mb-2 flex items-center gap-3 text-xs font-medium text-teal-700 dark:text-teal-400">
          <span>{guide.category}</span>
          <span>•</span>
          <span>{guide.readTime}</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
          {guide.title}
        </h1>
        <p className="mt-2 text-base text-zinc-600 dark:text-zinc-400">{guide.summary}</p>
      </header>

      <article className="space-y-8 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
        {guide.sections.map((sec) => (
          <section key={sec.heading}>
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">{sec.heading}</h2>
            <div className="mt-2.5 space-y-3">
              {sec.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </article>

      {related.length > 0 && (
        <section className="mt-10 rounded-xl border border-zinc-200 bg-zinc-50/70 p-5 dark:border-zinc-800 dark:bg-zinc-900/60">
          <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Tools mentioned in this guide
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {related.map((tool) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-800 transition-colors hover:border-teal-600/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:text-teal-400"
              >
                <ToolIcon name={tool.icon} className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                <span>{tool.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
