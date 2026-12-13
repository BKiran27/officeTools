"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { ResetButton } from "@/components/ui/action-buttons";

interface DiffRow {
  type: "same" | "add" | "del";
  text: string;
}

function computeLineDiff(aLines: string[], bLines: string[], ignoreCase: boolean, ignoreSpace: boolean): DiffRow[] {
  const norm = (s: string) => {
    let v = ignoreSpace ? s.trim() : s;
    if (ignoreCase) v = v.toLowerCase();
    return v;
  };

  const m = aLines.length;
  const n = bLines.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (norm(aLines[i]) === norm(bLines[j])) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const out: DiffRow[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (norm(aLines[i]) === norm(bLines[j])) {
      out.push({ type: "same", text: bLines[j] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      out.push({ type: "del", text: aLines[i] });
      i++;
    } else {
      out.push({ type: "add", text: bLines[j] });
      j++;
    }
  }
  while (i < m) out.push({ type: "del", text: aLines[i++] });
  while (j < n) out.push({ type: "add", text: bLines[j++] });
  return out;
}

export default function TextDiffTool() {
  const [original, setOriginal] = useState("Line 1: Keep this\nLine 2: Old phrasing\nLine 3: Unchanged");
  const [modified, setModified] = useState("Line 1: Keep this\nLine 2: Updated phrasing\nLine 3: Unchanged\nLine 4: Newly added");
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [ignoreSpace, setIgnoreSpace] = useState(false);

  const diffRows = useMemo(
    () =>
      computeLineDiff(
        original.split(/\r?\n/),
        modified.split(/\r?\n/),
        ignoreCase,
        ignoreSpace
      ),
    [original, modified, ignoreCase, ignoreSpace]
  );

  const added = diffRows.filter((r) => r.type === "add").length;
  const removed = diffRows.filter((r) => r.type === "del").length;

  return (
    <div className="space-y-6">
      <ToolGrid>
        <ToolPanel
          title="Original Text"
          actions={<ResetButton onReset={() => setOriginal("")} disabled={!original} />}
        >
          <Textarea
            value={original}
            onChange={(e) => setOriginal(e.target.value)}
            className="min-h-[200px] font-mono text-xs leading-relaxed"
            aria-label="Original text"
          />
        </ToolPanel>

        <ToolPanel
          title="Modified Text"
          actions={<ResetButton onReset={() => setModified("")} disabled={!modified} />}
        >
          <Textarea
            value={modified}
            onChange={(e) => setModified(e.target.value)}
            className="min-h-[200px] font-mono text-xs leading-relaxed"
            aria-label="Modified text"
          />
        </ToolPanel>
      </ToolGrid>

      <ToolPanel
        title="Diff Comparison"
        subtitle={`+${added} added · -${removed} removed`}
        actions={
          <div className="flex flex-wrap items-center gap-4">
            <Switch checked={ignoreSpace} onCheckedChange={setIgnoreSpace} label="Trim whitespace" />
            <Switch checked={ignoreCase} onCheckedChange={setIgnoreCase} label="Ignore case" />
          </div>
        }
      >
        <div className="max-h-[380px] overflow-auto rounded-lg border border-zinc-200 bg-zinc-50 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950">
          {diffRows.map((row, idx) => (
            <div
              key={idx}
              className={`flex gap-3 px-3 py-1.5 ${
                row.type === "add"
                  ? "bg-emerald-500/15 text-emerald-900 dark:text-emerald-200"
                  : row.type === "del"
                    ? "bg-rose-500/15 text-rose-900 dark:text-rose-200"
                    : "text-zinc-700 dark:text-zinc-300"
              }`}
            >
              <span className="w-4 shrink-0 select-none font-bold">
                {row.type === "add" ? "+" : row.type === "del" ? "-" : " "}
              </span>
              <span className="whitespace-pre-wrap break-all">{row.text || " "}</span>
            </div>
          ))}
        </div>
      </ToolPanel>
    </div>
  );
}
