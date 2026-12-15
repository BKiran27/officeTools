import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Cpu, HardDrive, EyeOff } from "lucide-react";
import { StorageInspectorPanel } from "@/components/storage-inspector";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How officeTools protects your privacy: 100% client-side execution with zero file uploads, zero cookies, and zero tracking.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800 dark:border-teal-800/70 dark:bg-teal-950/60 dark:text-teal-300">
          <ShieldCheck className="h-4 w-4" />
          <span>Privacy-first architecture</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Privacy Policy
        </h1>
        <p className="mt-2 text-base text-zinc-600 dark:text-zinc-400">
          The short version: we never see, receive, or store your files or text.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 mb-10">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <Cpu className="mb-2 h-5 w-5 text-teal-700 dark:text-teal-400" />
          <h2 className="text-sm font-semibold">Local Processing</h2>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            PDFs, images, spreadsheets, and text are processed solely in your browser memory.
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <HardDrive className="mb-2 h-5 w-5 text-teal-700 dark:text-teal-400" />
          <h2 className="text-sm font-semibold">Browser Storage Only</h2>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            Theme, pinned tools, and recent history live only in your localStorage.
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <EyeOff className="mb-2 h-5 w-5 text-teal-700 dark:text-teal-400" />
          <h2 className="text-sm font-semibold">Zero Trackers</h2>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            No advertising pixels, no behavioral analytics, and no account profiling.
          </p>
        </div>
      </div>

      <article className="space-y-6 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
        <section>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            1. Files and text never leave your device
          </h2>
          <p className="mt-2">
            Every utility on officeTools runs entirely on the client side using standard browser APIs
            (such as HTML5 Canvas, Web Crypto API, FileReader, and WebAssembly/JavaScript libraries).
            When you drop a PDF, image, Excel sheet, or text snippet into any tool, zero bytes of
            that content are uploaded to our servers or any third-party service.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            2. Local preferences
          </h2>
          <p className="mt-2">
            To make the site faster to use, officeTools stores three lightweight preferences inside your
            browser&apos;s <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-sm dark:bg-zinc-800">localStorage</code>:
            your chosen light/dark theme, your pinned favorite tools, and your recently opened tool slugs.
            You can clear these at any time in your browser settings or via the &ldquo;Clear history&rdquo; control on the home page.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            3. Offline Service Worker cache
          </h2>
          <p className="mt-2">
            When installed as a Progressive Web App (PWA) or visited in a modern browser, a service worker
            caches static application assets (HTML, scripts, stylesheets, and the local PDF.js worker)
            locally on your device so tools continue working without an internet connection.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            4. Verifying it yourself
          </h2>
          <p className="mt-2">
            You can verify our zero-upload guarantee anytime: open your browser&apos;s Network tab in
            DevTools, or switch your device to Airplane Mode and run any tool. Everything continues
            working cleanly.
          </p>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/80">
          <h2 className="mb-1 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            5. Manage Your Local Browser Data
          </h2>
          <p className="mb-4 text-xs text-zinc-600 dark:text-zinc-400">
            Inspect exact usage on this device and erase individual items or reset everything in one click.
          </p>
          <StorageInspectorPanel />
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
