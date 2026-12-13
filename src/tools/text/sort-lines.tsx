"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Select, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

type SortMode = "az" | "za" | "numeric" | "length-asc" | "length-desc" | "reverse" | "shuffle";

export default function SortLinesTool() {
  const [input, setInput] = useState("10. Zebra\n2. Apple\n1. Mango\n20. Berry");
  const [mode, setMode] = useState<SortMode>("numeric");
  const [ignoreCase, setIgnoreCase] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const sorted = useMemo(() => {
    void shuffleSeed;
    let lines = input.split(/\r?\n/);
    if (removeEmpty) {
      lines = lines.filter((l) => l.trim().length > 0);
    }

    const collator = new Intl.Collator(undefined, {
      sensitivity: ignoreCase ? "base" : "variant",
      numeric: mode === "numeric",
    });

    const copy = [...lines];
    switch (mode) {
      case "az":
      case "numeric":
        copy.sort((a, b) => collator.compare(a, b));
        break;
      case "za":
        copy.sort((a, b) => collator.compare(b, a));
        break;
      case "length-asc":
        copy.sort((a, b) => a.length - b.length);
        break;
      case "length-desc":
        copy.sort((a, b) => b.length - a.length);
        break;
      case "reverse":
        copy.reverse();
        break;
      case "shuffle":
        for (let i = copy.length - 1; i > 0; i--) {
          const buf = new Uint32Array(1);
          crypto.getRandomValues(buf);
          const j = buf[0] % (i + 1);
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        break;
    }

    return { text: copy.join("\n"), count: copy.length };
  }, [input, mode, ignoreCase, removeEmpty, shuffleSeed]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Input & Sort Method"
        actions={<ResetButton onReset={() => setInput("")} disabled={!input} />}
      >
        <div className="space-y-4">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter lines to sort..."
            className="min-h-[250px] font-mono text-sm"
            aria-label="Lines to sort"
          />

          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1">
              <label htmlFor="sort-mode" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Sort Order
              </label>
              <Select
                id="sort-mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as SortMode)}
              >
                <option value="az">Alphabetical (A → Z)</option>
                <option value="za">Alphabetical (Z → A)</option>
                <option value="numeric">Natural Numeric (1, 2, 10)</option>
                <option value="length-asc">Shortest Line First</option>
                <option value="length-desc">Longest Line First</option>
                <option value="reverse">Reverse Order</option>
                <option value="shuffle">Random Shuffle</option>
              </Select>
            </div>
            {mode === "shuffle" && (
              <Button variant="outline" onClick={() => setShuffleSeed((s) => s + 1)}>
                Reshuffle
              </Button>
            )}
          </div>

          <div className="space-y-2.5 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
            <Switch checked={ignoreCase} onCheckedChange={setIgnoreCase} label="Ignore letter case" />
            <Switch checked={removeEmpty} onCheckedChange={setRemoveEmpty} label="Ignore empty lines" />
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Sorted Output"
        subtitle={`${sorted.count} line(s)`}
        actions={
          <div className="flex items-center gap-2">
            <CopyButton text={sorted.text} />
            <DownloadButton
              label="Download .txt"
              disabled={!sorted.text}
              onDownload={() => downloadText(sorted.text, "sorted-lines.txt")}
            />
          </div>
        }
      >
        <Textarea
          readOnly
          value={sorted.text}
          className="min-h-[380px] bg-zinc-50 font-mono text-sm dark:bg-zinc-950"
          aria-label="Sorted output"
        />
      </ToolPanel>
    </ToolGrid>
  );
}
