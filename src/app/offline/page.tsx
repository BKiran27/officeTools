import type { Metadata } from "next";
import Link from "next/link";
import { WifiOff, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Offline Mode",
  description: "You are currently offline. Cached officeTools pages continue to work locally.",
};

export default function OfflinePage() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-300">
        <WifiOff className="h-8 w-8" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
        You&apos;re currently offline
      </h1>
      <p className="mt-3 text-base text-zinc-600 dark:text-zinc-400">
        This page hasn&apos;t been cached on your device yet, but any tools you&apos;ve previously
        opened—and the home directory—work offline with zero internet connection.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-5 text-sm font-medium text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-zinc-950 dark:hover:bg-teal-400"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Go to cached tools</span>
        </Link>
      </div>
    </div>
  );
}
