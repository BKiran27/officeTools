"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

export default function RemoveDuplicateLinesTool() {
  const [input, setInput] = useState("apple\nbanana\napple\norange\nBanana\n\norange");
  const [caseSensitive, setCaseSensitive] = useState(true);
  const [trimLines, setTrimLines] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);

  const result = useMemo(() => {
    if (!input) return { output: "", originalCount: 0, uniqueCount: 0, removedCount: 0 };
    const lines = input.split(/\r?\n/);
    const seen = new Set<string>();
    const kept: string[] = [];

    for (const raw of lines) {
      const processed = trimLines ? raw.trim() : raw;
      if (removeEmpty && processed === "") continue;
      const key = caseSensitive ? processed : processed.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        kept.push(processed);
      }
    }

    return {
      output: kept.join("\n"),
      originalCount: lines.length,
      uniqueCount: kept.length,
      removedCount: lines.length - kept.length,
    };
  }, [input, caseSensitive, trimLines, removeEmpty]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Input Lines & Options"
        subtitle={`${result.originalCount} line(s)`}
        actions={<ResetButton onReset={() => setInput("")} disabled={!input} />}
      >
        <div className="space-y-4">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste one item per line..."
            className="min-h-[260px] font-mono text-sm"
            aria-label="Input lines"
          />
          <div className="space-y-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
            <Switch
              checked={caseSensitive}
              onCheckedChange={setCaseSensitive}
              label="Case-sensitive matching"
              description="Treat 'Apple' and 'apple' as different lines"
            />
            <Switch
              checked={trimLines}
              onCheckedChange={setTrimLines}
              label="Trim leading/trailing spaces"
            />
            <Switch
              checked={removeEmpty}
              onCheckedChange={setRemoveEmpty}
              label="Remove empty lines"
            />
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Unique Lines Output"
        subtitle={`${result.uniqueCount} kept · ${result.removedCount} removed`}
        actions={
          <div className="flex items-center gap-2">
            <CopyButton text={result.output} />
            <DownloadButton
              label="Download .txt"
              disabled={!result.output}
              onDownload={() => downloadText(result.output, "unique-lines.txt")}
            />
          </div>
        }
      >
        <Textarea
          readOnly
          value={result.output}
          placeholder="Deduplicated lines appear here..."
          className="min-h-[380px] bg-zinc-50 font-mono text-sm dark:bg-zinc-950"
          aria-label="Unique lines output"
        />
      </ToolPanel>
    </ToolGrid>
  );
}
