"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Sparkles, Workflow, LayoutDashboard, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export function MobileBottomNav() {
  const pathname = usePathname();
  const clean = (pathname || "/").replace(/\/$/, "") || "/";

  const openSearch = () => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }));
  };

  const items = [
    { href: "/", label: "Home", icon: Home },
    { href: "/smart-file", label: "Smart File", icon: Sparkles },
    { href: "/workflows", label: "Workflows", icon: Workflow },
    { href: "/workspace", label: "Workspace", icon: LayoutDashboard },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="no-print fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-zinc-200/90 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] pt-1.5 backdrop-blur-md lg:hidden dark:border-white/[0.08] dark:bg-zinc-950/95"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.href === "/" ? clean === "/" : clean.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px] font-medium transition-colors",
              active ? "text-teal-700 dark:text-teal-400" : "text-zinc-500 dark:text-zinc-400"
            )}
          >
            <Icon className="h-4.5 w-4.5" />
            <span>{item.label}</span>
          </Link>
        );
      })}
      <button
        type="button"
        onClick={openSearch}
        className="flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px] font-medium text-zinc-500 dark:text-zinc-400 cursor-pointer"
      >
        <Search className="h-4.5 w-4.5" />
        <span>Search</span>
      </button>
    </nav>
  );
}
