import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Sparkles, WifiOff, UserX } from "lucide-react";
import { TOOLS, CATEGORIES } from "@/lib/tools-registry";

export const metadata: Metadata = {
  title: "About officeTools",
  description:
    "About officeTools: why we built a fast, privacy-first suite of browser-only office utilities with zero uploads and zero sign-ups.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          About officeTools
        </h1>
        <p className="mt-2 text-base text-zinc-600 dark:text-zinc-400">
          {TOOLS.length} everyday office utilities across {CATEGORIES.length} categories—built to run
          inside your browser tab without uploading a single byte.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 mb-8">
        {[
          {
            icon: ShieldCheck,
            title: "Privacy by architecture",
            desc: "We cannot read your PDFs, photos, spreadsheets, or keys because they never leave your device.",
          },
          {
            icon: UserX,
            title: "No accounts, no paywalls",
            desc: "Every tool opens instantly with zero sign-up walls, zero watermarks, and zero daily limits.",
          },
          {
            icon: WifiOff,
            title: "Offline PWA support",
            desc: "Install officeTools on desktop or mobile and keep working even on a flight or poor Wi-Fi.",
          },
          {
            icon: Sparkles,
            title: "Keyboard-first speed",
            desc: "Jump between all tools with Cmd/Ctrl+K, focus search with /, or inspect shortcuts with ?.",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <Icon className="mb-2.5 h-5 w-5 text-teal-700 dark:text-teal-400" />
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{card.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">{card.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="space-y-4 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
        <p>
          Most online document and image converters ask you to upload confidential files—tax forms,
          contracts, passport scans, or customer CSVs—to unknown remote servers just to merge two
          PDFs or shrink a photo to 50 KB.
        </p>
        <p>
          <strong>officeTools</strong> reverses that model. Modern browsers already ship fast Canvas,
          Web Crypto, Web Audio, and JavaScript engines right on your phone or laptop. We put those
          capabilities behind one calm, consistent interface.
        </p>
      </div>

      <div className="mt-10 flex flex-wrap gap-4 border-t border-zinc-200 pt-6 text-sm dark:border-zinc-800">
        <Link href="/how-we-build-tools" className="font-medium text-teal-700 hover:underline dark:text-teal-400">
          How we build tools →
        </Link>
        <Link href="/privacy" className="font-medium text-teal-700 hover:underline dark:text-teal-400">
          Privacy Policy →
        </Link>
      </div>
    </div>
  );
}
