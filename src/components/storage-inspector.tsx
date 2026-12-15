"use client";

import React, { useCallback, useEffect, useState } from "react";
import { HardDrive, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers/toast-provider";
import { clearPendingFiles, getPendingFileSize } from "@/lib/file-handoff";
import { formatBytes } from "@/lib/utils";

export const LOCAL_STORAGE_ITEMS = [
  { key: "officetools:favorites", label: "Pinned favourite tools" },
  { key: "officetools:recent", label: "Recently used tools history" },
  { key: "officetools:notepad", label: "Online Notepad saved drafts" },
  { key: "officetools:business-profile", label: "Saved Business Profile (logo & details)" },
  { key: "officetools:split-mode", label: "Workspace split layout preference" },
  { key: "officetools:theme", label: "Theme preference (System / Light / Dark)" },
];

export function StorageInspectorPanel({ compact = false }: { compact?: boolean }) {
  const [sizes, setSizes] = useState<Record<string, number>>({});
  const [handoffBytes, setHandoffBytes] = useState<number>(0);
  const { toast } = useToast();

  const refreshSizes = useCallback(async () => {
    if (typeof window === "undefined") return;
    const next: Record<string, number> = {};
    LOCAL_STORAGE_ITEMS.forEach(({ key }) => {
      const val = localStorage.getItem(key);
      next[key] = val ? val.length : 0;
    });
    setSizes(next);
    const bytes = await getPendingFileSize();
    setHandoffBytes(bytes);
  }, []);

  useEffect(() => {
    void refreshSizes();
  }, [refreshSizes]);

  const clearKey = (key: string, label: string) => {
    localStorage.removeItem(key);
    void refreshSizes();
    toast({ title: `Cleared ${label}`, variant: "info" });
  };

  const clearHandoff = async () => {
    await clearPendingFiles();
    await refreshSizes();
    toast({ title: "Cleared pending dropped file", variant: "info" });
  };

  const clearAll = async () => {
    LOCAL_STORAGE_ITEMS.forEach(({ key }) => localStorage.removeItem(key));
    await clearPendingFiles();
    await refreshSizes();
    toast({ title: "All local officeTools browser data cleared", variant: "success" });
  };

  const totalChars = Object.values(sizes).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-3">
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            <HardDrive className="h-4 w-4 text-teal-700 dark:text-teal-400" />
            <span>Live Browser Storage Inspector</span>
          </div>
          <span className="font-mono text-xs text-zinc-500">
            {totalChars > 0 || handoffBytes > 0
              ? `${formatBytes(totalChars * 2 + handoffBytes)} used locally`
              : "0 B stored"}
          </span>
        </div>
      )}

      <ul className="space-y-2">
        {LOCAL_STORAGE_ITEMS.map((item) => {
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
                aria-label={`Clear ${item.label}`}
              >
                <Trash2 className="h-3.5 w-3.5 text-rose-500" />
              </Button>
            </li>
          );
        })}

        <li className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-800">
          <div>
            <p className="font-medium text-zinc-900 dark:text-zinc-100">
              Pending file handoff box (IndexedDB)
            </p>
            <p className="font-mono text-[11px] text-zinc-500">
              {handoffBytes > 0 ? formatBytes(handoffBytes) : "Empty"}
            </p>
          </div>
          <Button
            size="sm"
            variant="ghost"
            disabled={handoffBytes === 0}
            onClick={() => void clearHandoff()}
            aria-label="Clear pending file handoff"
          >
            <Trash2 className="h-3.5 w-3.5 text-rose-500" />
          </Button>
        </li>
      </ul>

      <div className="flex justify-end pt-1">
        <Button variant="outline" size="sm" onClick={() => void clearAll()}>
          Clear All Local Data
        </Button>
      </div>
    </div>
  );
}
