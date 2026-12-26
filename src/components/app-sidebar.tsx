"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Sparkles,
  Workflow,
  LayoutDashboard,
  BookOpen,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { CATEGORIES, getToolsByCategory } from "@/lib/tools-registry";
import { ToolIcon } from "@/components/tool-icon";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { cn } from "@/lib/utils";

const PRIMARY_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/smart-file", label: "Smart File Engine", icon: Sparkles },
  { href: "/workflows", label: "Workflow Studio", icon: Workflow },
  { href: "/workspace", label: "My Workspace", icon: LayoutDashboard },
  { href: "/guides", label: "Guides", icon: BookOpen },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar, density, toggleDensity } = useWorkspace();

  const isActive = (href: string) => {
    const clean = (pathname || "/").replace(/\/$/, "") || "/";
    if (href === "/") return clean === "/";
    return clean === href || clean.startsWith(`${href}/`);
  };

  return (
    <aside
      aria-label="Workspace sidebar"
      className={cn(
        "no-print sticky top-16 hidden h-[calc(100vh-4rem)] shrink-0 flex-col border-r border-zinc-200/80 bg-white/80 transition-[width] duration-200 lg:flex dark:border-white/[0.08] dark:bg-zinc-950/75",
        sidebarCollapsed ? "w-16" : "w-60"
      )}
    >
      <div className="flex flex-1 flex-col overflow-y-auto px-2.5 py-3">
        {/* Collapse Toggle */}
        <div className={cn("mb-2 flex items-center", sidebarCollapsed ? "justify-center" : "justify-between px-2")}>
          {!sidebarCollapsed && (
            <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
              Workspace
            </span>
          )}
          <button
            type="button"
            onClick={toggleSidebar}
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
          >
            {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        {/* Core App Routes */}
        <nav className="space-y-0.5">
          {PRIMARY_LINKS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={sidebarCollapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors",
                  sidebarCollapsed && "justify-center px-0",
                  active
                    ? "bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300"
                    : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
                )}
              >
                <Icon className={cn("h-4 w-4 shrink-0", active && "text-teal-600 dark:text-teal-400")} />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Categories */}
        <div className="mt-5">
          {!sidebarCollapsed && (
            <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
              Studios &amp; Categories
            </p>
          )}
          <nav className="space-y-0.5">
            {CATEGORIES.map((cat) => {
              const href = `/category/${cat.id}`;
              const active = isActive(href);
              const count = getToolsByCategory(cat.id).length;
              return (
                <Link
                  key={cat.id}
                  href={href}
                  title={sidebarCollapsed ? `${cat.name} (${count})` : undefined}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors",
                    sidebarCollapsed && "justify-center px-0 py-2",
                    active
                      ? "bg-zinc-100 font-semibold text-teal-700 dark:bg-zinc-900 dark:text-teal-400"
                      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <ToolIcon name={cat.icon} className="h-3.5 w-3.5 shrink-0" />
                    {!sidebarCollapsed && <span className="truncate">{cat.name}</span>}
                  </span>
                  {!sidebarCollapsed && (
                    <span className="font-mono text-[10px] text-zinc-400">{count}</span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="border-t border-zinc-200/80 p-2.5 space-y-1 dark:border-white/[0.08]">
        <button
          type="button"
          onClick={toggleDensity}
          title={`Switch to ${density === "comfortable" ? "compact" : "comfortable"} density`}
          className={cn(
            "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100 cursor-pointer",
            sidebarCollapsed && "justify-center px-0"
          )}
        >
          <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
          {!sidebarCollapsed && (
            <span className="capitalize">Density: {density}</span>
          )}
        </button>

        <Link
          href="/privacy"
          title={sidebarCollapsed ? "Privacy & Storage" : undefined}
          className={cn(
            "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100",
            sidebarCollapsed && "justify-center px-0"
          )}
        >
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          {!sidebarCollapsed && <span>Local Privacy</span>}
        </Link>
      </div>
    </aside>
  );
}
