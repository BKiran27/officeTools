import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Editorial Policy",
  description:
    "How officeTools writes, verifies, and maintains accurate calculators, converters, guides, and privacy-first browser utilities.",
};

export default function EditorialPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Editorial Policy
        </h1>
        <p className="mt-2 text-base text-zinc-600 dark:text-zinc-400">
          How we design, verify, and keep formulas, tools, and guides accurate.
        </p>
      </div>

      <article className="space-y-6 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
        <section>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            1. Transparent formulas &amp; worked math
          </h2>
          <p className="mt-2">
            Every financial, tax, shipping, and unit calculator shows the exact step-by-step inputs,
            rates, and formulas used rather than hiding calculations behind black boxes.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            2. Honest privacy disclosures
          </h2>
          <p className="mt-2">
            Every tool on officeTools runs strictly on the client side. Where a browser API delegates to
            an operating system service (for instance, OS voices in Text-to-Speech or browser Speech
            Recognition in Dictation), we document how that API operates clearly.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            3. Independent utility—no sponsored rankings
          </h2>
          <p className="mt-2">
            &ldquo;Our picks&rdquo; and category highlights are curated purely by everyday usefulness,
            speed, and reliability. There are no paid placements, affiliate inserts, or ads.
          </p>
        </section>
      </article>

      <div className="mt-10 flex gap-4 border-t border-zinc-200 pt-6 text-sm dark:border-zinc-800">
        <Link href="/about" className="font-medium text-teal-700 hover:underline dark:text-teal-400">
          About officeTools →
        </Link>
        <Link href="/how-we-build-tools" className="font-medium text-teal-700 hover:underline dark:text-teal-400">
          How we build tools →
        </Link>
      </div>
    </div>
  );
}
