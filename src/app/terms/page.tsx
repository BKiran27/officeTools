import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms of use for officeTools free browser-based productivity utilities.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Terms of Use
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Simple, plain-language terms for using officeTools.
        </p>
      </div>

      <article className="space-y-6 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
        <section>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">1. Free personal and commercial use</h2>
          <p className="mt-2">
            officeTools is provided free of charge for both personal and commercial work. No account,
            subscription, or attribution is required to process your own documents, images, text, or data.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">2. Your content remains yours</h2>
          <p className="mt-2">
            Because all processing runs locally in your browser, we never claim any rights, license, or
            ownership over files or outputs you generate with these tools.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">3. No warranty</h2>
          <p className="mt-2">
            officeTools is provided &ldquo;as is&rdquo; without warranties of any kind. While we test every
            utility carefully, always verify critical financial calculations, cryptographic hashes, or
            important document exports before relying on them for legal or production decisions.
          </p>
        </section>
      </article>

      <div className="mt-10 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <Link href="/" className="text-sm font-medium text-teal-700 hover:underline dark:text-teal-400">
          ← Back to all tools
        </Link>
      </div>
    </div>
  );
}
