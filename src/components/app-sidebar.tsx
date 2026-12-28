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
  Compass,
  Layers,
  Wand2,
} from "lucide-react";
import { CategoryId, getCategoryById, getToolsByCategory } from "@/lib/tools-registry";
import { ToolIcon } from "@/components/tool-icon";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { cn } from "@/lib/utils";

interface NavSection {
  label: string;
  items: { href: string; label: string; icon: string; isLucide?: React.ComponentType<{ className?: string }>; count?: number }[];
}

function buildCategoryItems(ids: CategoryId[]) {
  return ids
    .map((id) => getCategoryById(id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
    .map((cat) => ({
      href: `/category/${cat.id}`,
      label: cat.name,
      icon: cat.icon,
      count: getToolsByCategory(cat.id).length,
    }));
}

export function AppSidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar, density, toggleDensity } = useWorkspace();

  const sections: NavSection[] = [
    {
      label: "Home",
      items: [
        { href: "/", label: "Overview", icon: "Home", isLucide: Home },
        { href: "/studios", label: "Product Studios", icon: "Layers", isLucide: Layers },
        { href: "/#discover", label: "Discover", icon: "Compass", isLucide: Compass },
        { href: "/guides", label: "Guides", icon: "BookOpen", isLucide: BookOpen },
      ],
    },
    {
      label: "Workspace",
      items: [
        { href: "/workspace", label: "My Workspace", icon: "LayoutDashboard", isLucide: LayoutDashboard },
        { href: "/smart-file", label: "Smart File Engine", icon: "Sparkles", isLucide: Sparkles },
        { href: "/workflows", label: "Saved Workflows", icon: "Workflow", isLucide: Workflow },
        { href: "/assistant", label: "Task Assistant", icon: "Wand2", isLucide: Wand2 },
      ],
    },
    {
      label: "Create",
      items: buildCategoryItems(["documents", "images", "audio-video", "text-writing"]),
    },
    {
      label: "Productivity",
      items: buildCategoryItems(["student-hub", "generators", "hr-employee", "meetings-teams", "communication"]),
    },
    {
      label: "Develop",
      items: buildCategoryItems(["developer", "engineering-lab", "data-spreadsheets", "calculators-converters"]),
    },
  ];

  const isActive = (href: string) => {
    if (href.startsWith("/#")) return false;
    const clean = (pathname || "/").replace(/\/$/, "") || "/";
    if (href === "/") return clean === "/";
    return clean === href || clean.startsWith(`${href}/`);
  };

  return (
    <aside
      aria-label="Workspace sidebar"
      className={cn(
        "no-print sticky top-14 hidden h-[calc(100vh-3.5rem)] shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-page)] transition-[width] duration-200 ease-out lg:flex",
        sidebarCollapsed ? "w-15" : "w-60"
      )}
    >
      <div className="flex flex-1 flex-col overflow-y-auto px-2.5 py-3">
        {/* Collapse toggle row */}
        <div
          className={cn(
            "mb-2 flex items-center",
            sidebarCollapsed ? "justify-center" : "justify-between px-2"
          )}
        >
          {!sidebarCollapsed && (
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              Navigation
            </span>
          )}
          <button
            type="button"
            onClick={toggleSidebar}
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="rounded-md p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {sidebarCollapsed ? <PanelLeftOpen className="h-3.5 w-3.5" /> : <PanelLeftClose className="h-3.5 w-3.5" />}
          </button>
        </div>

        <nav className="space-y-4">
          {sections.map((section) => (
            <div key={section.label}>
              {!sidebarCollapsed && (
                <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                  {section.label}
                </p>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const active = isActive(item.href);
                  const LucideIcon = item.isLucide;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={sidebarCollapsed ? item.label : undefined}
                      className={cn(
                        "group relative flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[12.5px] transition-colors",
                        sidebarCollapsed && "justify-center px-0 py-2",
                        active
                          ? "bg-[var(--bg-surface)] font-medium text-teal-800 shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-1 ring-[var(--border-subtle)] dark:text-teal-300"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      {active && !sidebarCollapsed && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r-full bg-teal-600 dark:bg-teal-400"
                        />
                      )}
                      <span className="flex min-w-0 items-center gap-2.5 pl-0.5">
                        {LucideIcon ? (
                          <LucideIcon
                            className={cn(
                              "h-3.5 w-3.5 shrink-0 transition-colors",
                              active
                                ? "text-teal-600 dark:text-teal-400"
                                : "text-[var(--text-muted)] group-hover:text-[var(--text-primary)]"
                            )}
                          />
                        ) : (
                          <ToolIcon
                            name={item.icon}
                            className={cn(
                              "h-3.5 w-3.5 shrink-0 transition-colors",
                              active
                                ? "text-teal-600 dark:text-teal-400"
                                : "text-[var(--text-muted)] group-hover:text-[var(--text-primary)]"
                            )}
                          />
                        )}
                        {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                      </span>
                      {!sidebarCollapsed && typeof item.count === "number" && (
                        <span className="font-mono text-[10px] tabular-nums text-[var(--text-muted)]">
                          {item.count}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Footer utility rail */}
      <div className="space-y-0.5 border-t border-[var(--border-subtle)] p-2.5">
        <button
          type="button"
          onClick={toggleDensity}
          title={`Switch to ${density === "comfortable" ? "compact" : "comfortable"} density`}
          className={cn(
            "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer",
            sidebarCollapsed && "justify-center px-0"
          )}
        >
          <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
          {!sidebarCollapsed && <span className="capitalize">Density: {density}</span>}
        </button>

        <Link
          href="/privacy"
          title={sidebarCollapsed ? "Local Privacy & Storage" : undefined}
          className={cn(
            "flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]",
            sidebarCollapsed && "justify-center px-0"
          )}
        >
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          {!sidebarCollapsed && <span>Zero-Upload Privacy</span>}
        </Link>
      </div>
    </aside>
  );
}
