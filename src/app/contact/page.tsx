import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Github, MessageSquare } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact & Feedback",
  description: "Report bugs, request new browser tools, or get in touch with the officeTools team.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Contact &amp; Feedback
        </h1>
        <p className="mt-2 text-base text-zinc-600 dark:text-zinc-400">
          Have a tool request, bug report, or accessibility suggestion? Reach out below.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <a
          href={`mailto:${SITE_CONFIG.email}`}
          className="rounded-xl border border-zinc-200 bg-white p-6 transition-all hover:border-teal-600/50 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          <Mail className="mb-3 h-6 w-6 text-teal-700 dark:text-teal-400" />
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Email</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Send feedback or privacy questions directly.
          </p>
          <p className="mt-3 font-mono text-xs font-medium text-teal-700 dark:text-teal-400">
            {SITE_CONFIG.email}
          </p>
        </a>

        <a
          href={SITE_CONFIG.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl border border-zinc-200 bg-white p-6 transition-all hover:border-teal-600/50 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          <Github className="mb-3 h-6 w-6 text-teal-700 dark:text-teal-400" />
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">GitHub Issues</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Request a new client-side tool or report an edge case.
          </p>
          <p className="mt-3 font-mono text-xs font-medium text-teal-700 dark:text-teal-400">
            Open repository →
          </p>
        </a>
      </div>

      <div className="mt-8 rounded-xl border border-zinc-200 bg-zinc-50 p-5 dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="flex items-start gap-3">
          <MessageSquare className="mt-0.5 h-5 w-5 text-teal-700 dark:text-teal-400" />
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Note on zero-server contact
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Because officeTools is a static, privacy-first application with no backend database, we do
              not run an embedded tracking form. Email or GitHub keeps your communication direct.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <Link href="/" className="text-sm font-medium text-teal-700 hover:underline dark:text-teal-400">
          ← Back to all tools
        </Link>
      </div>
    </div>
  );
}
