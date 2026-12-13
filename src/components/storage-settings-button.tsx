"use client";

import React, { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { HardDrive, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers/toast-provider";

const STORAGE_KEYS = [
  { key: "officetools:favorites", label: "Pinned favourite tools" },
  { key: "officetools:recent", label: "Recently used tools history" },
  { key: "officetools:notepad", label: "Online Notepad saved draft" },
  { key: "officetools:theme", label: "Theme preference (System / Light / Dark)" },
];

export function StorageSettingsButton() {
  const [open, setOpen] = useState(false);
  const [sizes, setSizes] = useState<Record<string, number>>({});
  const { toast } = useToast();

  const refreshSizes = () => {
    if (typeof window === "undefined") return;
    const next: Record<string, number> = {};
    STORAGE_KEYS.forEach(({ key }) => {
      const val = localStorage.getItem(key);
      next[key] = val ? val.length : 0;
    });
    setSizes(next);
  };

  useEffect(() => {
    if (open) refreshSizes();
  }, [open]);

  const clearKey = (key: string, label: string) => {
    localStorage.removeItem(key);
    refreshSizes();
    toast({ title: `Cleared ${label}`, variant: "info" });
  };

  const clearAll = () => {
    STORAGE_KEYS.forEach(({ key }) => localStorage.removeItem(key));
    refreshSizes();
    toast({ title: "All local officeTools preferences cleared", variant: "success" });
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className="text-left text-zinc-600 transition-colors hover:text-teal-700 dark:text-zinc-400 dark:hover:text-teal-400 cursor-pointer"
        >
          Storage &amp; cookie settings
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-xs" />
        <Dialog.Content className="fixed left-1/2 top-[16%] z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-zinc-900">
          <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-white/10">
            <Dialog.Title className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              <HardDrive className="h-4 w-4 text-teal-700 dark:text-teal-400" />
              <span>Browser Storage &amp; Privacy</span>
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close storage settings"
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <Dialog.Description className="mt-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            officeTools uses zero advertising or tracking cookies. Only the local preferences below
            are saved inside your browser&apos;s <code>localStorage</code>:
          </Dialog.Description>

          <ul className="mt-4 space-y-2">
            {STORAGE_KEYS.map((item) => {
              const len = sizes[item.key] || 0;
              return (
                <li
                  key={item.key}
                  className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-800"
                >
                  <div>
                    <p className="font-medium text-zinc-900 dark:text-zinc-100">{item.label}</p>
                    <p className="font-mono text-[11px] text-zinc-500">
                      {len > 0 ? `${len} chars stored` : "Empty"}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={len === 0}
                    onClick={() => clearKey(item.key, item.label)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                  </Button>
                </li>
              );
            })}
          </ul>

          <div className="mt-5 flex justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-white/10">
            <Button variant="outline" size="sm" onClick={clearAll}>
              Clear All Local Data
            </Button>
            <Dialog.Close asChild>
              <Button size="sm">Done</Button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
