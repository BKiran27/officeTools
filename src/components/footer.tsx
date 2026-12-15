import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { CATEGORIES } from "@/lib/tools-registry";
import { SITE_CONFIG } from "@/lib/site";
import { StorageSettingsButton } from "@/components/storage-settings-button";

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white dark:bg-teal-500 dark:text-zinc-950">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                  <rect x="3" y="3" width="7.5" height="7.5" rx="2" fill="currentColor" />
                  <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" fill="currentColor" fillOpacity="0.65" />
                  <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" fill="currentColor" fillOpacity="0.65" />
                  <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" fill="currentColor" />
                </svg>
              </span>
              <span className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                office<span className="text-teal-700 dark:text-teal-400">Tools</span>
              </span>
            </Link>
            <p className="mt-3 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
              Fast, free office and productivity utilities engineered to run entirely inside your browser.
              No servers, no sign-ups, no ads.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-teal-200 bg-teal-50/70 px-3 py-2 text-xs font-medium text-teal-900 dark:border-teal-800/70 dark:bg-teal-950/40 dark:text-teal-300">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Privacy guarantee: No file or text ever leaves your device.</span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Categories</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/category/${cat.id}`}
                    className="text-zinc-600 transition-colors hover:text-teal-700 dark:text-zinc-400 dark:hover:text-teal-400"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Resources &amp; Legal</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/about"
                  className="text-zinc-600 transition-colors hover:text-teal-700 dark:text-zinc-400 dark:hover:text-teal-400"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/guides"
                  className="text-zinc-600 transition-colors hover:text-teal-700 dark:text-zinc-400 dark:hover:text-teal-400"
                >
                  Guides
                </Link>
              </li>
              <li>
                <Link
                  href="/how-we-build-tools"
                  className="text-zinc-600 transition-colors hover:text-teal-700 dark:text-zinc-400 dark:hover:text-teal-400"
                >
                  How we build tools
                </Link>
              </li>
              <li>
                <Link
                  href="/editorial-policy"
                  className="text-zinc-600 transition-colors hover:text-teal-700 dark:text-zinc-400 dark:hover:text-teal-400"
                >
                  Editorial policy
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-zinc-600 transition-colors hover:text-teal-700 dark:text-zinc-400 dark:hover:text-teal-400"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-zinc-600 transition-colors hover:text-teal-700 dark:text-zinc-400 dark:hover:text-teal-400"
                >
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-zinc-600 transition-colors hover:text-teal-700 dark:text-zinc-400 dark:hover:text-teal-400"
                >
                  Contact &amp; Feedback
                </Link>
              </li>
              <li>
                <StorageSettingsButton />
              </li>
              <li>
                <Link
                  href="/offline"
                  className="text-zinc-600 transition-colors hover:text-teal-700 dark:text-zinc-400 dark:hover:text-teal-400"
                >
                  Offline Support
                </Link>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zinc-600 transition-colors hover:text-teal-700 dark:text-zinc-400 dark:hover:text-teal-400"
                >
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-zinc-200 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center dark:border-zinc-800 dark:text-zinc-400">
          <p>© {new Date().getFullYear()} officeTools. Free tools that run in your browser. No sign-up.</p>
          <p>Press ⌘K / Ctrl+K anywhere to search tools.</p>
        </div>
      </div>
    </footer>
  );
}
