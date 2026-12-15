"use client";

import React, { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { HardDrive, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StorageInspectorPanel } from "@/components/storage-inspector";

export function StorageSettingsButton() {
  const [open, setOpen] = useState(false);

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
        <Dialog.Content className="fixed left-1/2 top-[12%] z-50 max-h-[80vh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-zinc-900">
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

          <Dialog.Description className="mt-3 mb-4 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            officeTools uses zero advertising or tracking cookies. Inspect or clear local preferences stored in your browser:
          </Dialog.Description>

          <StorageInspectorPanel compact />

          <div className="mt-3 flex justify-end">
            <Dialog.Close asChild>
              <Button size="sm">Done</Button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
