import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-zinc-200/80 dark:bg-zinc-800/80",
        className
      )}
    />
  );
}

export function ToolPanelSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <Skeleton className="mb-4 h-5 w-32" />
        <Skeleton className="mb-3 h-40 w-full" />
        <Skeleton className="h-10 w-36" />
      </div>
      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <Skeleton className="mb-4 h-5 w-32" />
        <Skeleton className="h-56 w-full" />
      </div>
    </div>
  );
}
