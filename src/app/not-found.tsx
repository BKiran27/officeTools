import Link from "next/link";
import { SearchX, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-200 bg-white text-teal-700 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-teal-400">
        <SearchX className="h-8 w-8" />
      </div>
      <p className="font-mono text-sm font-semibold text-teal-700 dark:text-teal-400">404</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
        Tool or page not found
      </h1>
      <p className="mt-3 text-base text-zinc-600 dark:text-zinc-400">
        The link you followed may have moved, or the tool slug doesn&apos;t exist. Browse all 38
        client-side tools from the home directory.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-5 text-sm font-medium text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-zinc-950 dark:hover:bg-teal-400"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to officeTools</span>
        </Link>
      </div>
    </div>
  );
}
