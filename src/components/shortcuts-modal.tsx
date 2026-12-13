"use client";

import React, { useEffect } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Keyboard, X } from "lucide-react";

interface ShortcutsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SHORTCUTS = [
  { keys: ["Ctrl / ⌘", "K"], desc: "Open universal Command Palette" },
  { keys: ["?"], desc: "Open or close keyboard shortcuts" },
  { keys: ["↑", "↓"], desc: "Navigate search results in Command Palette" },
  { keys: ["↵"], desc: "Open selected tool" },
  { keys: ["Ctrl / ⌘", "Enter"], desc: "Run primary action (e.g. Merge / Split / Compress)" },
  { keys: ["Esc"], desc: "Close active dialog or menu" },
];

export function ShortcutsModal({ open, onOpenChange }: ShortcutsModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;
      if (isEditing) return;

      if (e.key === "?" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-xs" />
        <Dialog.Content className="fixed left-1/2 top-[16%] z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-zinc-900">
          <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-white/10">
            <Dialog.Title className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              <Keyboard className="h-4 w-4 text-teal-700 dark:text-teal-400" />
              <span>Keyboard Shortcuts</span>
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close shortcuts"
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">
            Keyboard shortcuts available across officeTools.
          </Dialog.Description>

          <ul className="mt-4 space-y-2.5">
            {SHORTCUTS.map((item) => (
              <li key={item.desc} className="flex items-center justify-between gap-4 text-xs">
                <span className="text-zinc-600 dark:text-zinc-300">{item.desc}</span>
                <div className="flex shrink-0 items-center gap-1">
                  {item.keys.map((k) => (
                    <kbd
                      key={k}
                      className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-800 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-200"
                    >
                      {k}
                    </kbd>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
