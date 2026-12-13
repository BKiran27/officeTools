import type { Metadata } from "next";
import Link from "next/link";
import { Cpu, Layers, Lock, Zap } from "lucide-react";

export const metadata: Metadata = {
  title: "How We Build Tools",
  description:
    "How officeTools runs PDF, image, audio, spreadsheet, and crypto tools 100% locally in your browser.",
};

export default function HowWeBuildToolsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          How we build tools
        </h1>
        <p className="mt-2 text-base text-zinc-600 dark:text-zinc-400">
          A transparent look at the browser APIs and lazy-loaded libraries powering officeTools.
        </p>
      </div>

      <div className="space-y-8 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
        <section className="flex items-start gap-4">
          <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-400">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              1. Pure static export — zero backend file endpoints
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              officeTools compiles to static HTML, CSS, and JavaScript. There is no upload API, no
              database storing user files, and no server-side worker processing your documents.
            </p>
          </div>
        </section>

        <section className="flex items-start gap-4">
          <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-400">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              2. Lazy-loaded engines only where needed
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Heavy libraries like <code>pdf-lib</code>, <code>pdfjs-dist</code> (with its
              self-hosted worker), <code>xlsx</code>, <code>papaparse</code>, <code>exifr</code>, and{" "}
              <code>qrcode</code> are dynamically imported only on the tool pages that require them,
              keeping initial page loads lightweight and snappy.
            </p>
          </div>
        </section>

        <section className="flex items-start gap-4">
          <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-400">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              3. Native Web Platform security
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Passwords, UUIDs, and SHA/HMAC hashes use <code>window.crypto</code> and{" "}
              <code>SubtleCrypto</code>. Image compression, cropping, EXIF stripping, and video frame
              capture run on HTML5 Canvas. Audio trimming and WAV conversion run on{" "}
              <code>OfflineAudioContext</code>.
            </p>
          </div>
        </section>

        <section className="flex items-start gap-4">
          <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-400">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              4. One shared design &amp; verification standard
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Every tool shares one keyboard-accessible template, clear empty/loading/error states,
              and WCAG 2.1 AA contrast across System, Light, and Dark modes.
            </p>
          </div>
        </section>
      </div>

      <div className="mt-10 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <Link href="/" className="text-sm font-medium text-teal-700 hover:underline dark:text-teal-400">
          ← Browse all tools
        </Link>
      </div>
    </div>
  );
}
