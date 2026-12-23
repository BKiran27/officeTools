"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { DownloadButton } from "@/components/ui/action-buttons";
import { downloadCsvFile } from "@/lib/spreadsheet-utils";

export default function DecisionMatrixTool() {
  const [criteria, setCriteria] = useState([
    { id: "c1", name: "Cost", weight: 30 },
    { id: "c2", name: "Ease of Use", weight: 35 },
    { id: "c3", name: "Scalability", weight: 35 },
  ]);
  const [options, setOptions] = useState([
    { id: "o1", name: "Option A", scores: { c1: 4, c2: 5, c3: 3 } as Record<string, number> },
    { id: "o2", name: "Option B", scores: { c1: 3, c2: 4, c3: 5 } as Record<string, number> },
    { id: "o3", name: "Option C", scores: { c1: 5, c2: 3, c3: 3 } as Record<string, number> },
  ]);

  const ranked = useMemo(() => {
    const totalW = Math.max(1, criteria.reduce((s, c) => s + c.weight, 0));
    return options
      .map((o) => ({
        ...o,
        total: criteria.reduce((s, c) => s + ((o.scores[c.id] || 0) * c.weight) / totalW, 0),
      }))
      .sort((a, b) => b.total - a.total);
  }, [criteria, options]);

  return (
    <ToolGrid>
      <ToolPanel title="Criteria Weights & Option Scores (1–5)" subtitle="Weighted multi-criteria decision analysis">
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-3 gap-2">
            {criteria.map((c) => (
              <div key={c.id} className="rounded-lg border border-zinc-200 p-2 dark:border-zinc-800">
                <Input value={c.name} onChange={(e) => setCriteria((p) => p.map((x) => (x.id === c.id ? { ...x, name: e.target.value } : x)))} className="mb-1 h-7 text-[11px]" />
                <Input type="number" min={1} max={100} value={c.weight} onChange={(e) => setCriteria((p) => p.map((x) => (x.id === c.id ? { ...x, weight: Number(e.target.value) || 0 } : x)))} className="h-7 font-mono text-[11px]" />
              </div>
            ))}
          </div>
          {options.map((o) => (
            <div key={o.id} className="grid grid-cols-[120px_1fr_1fr_1fr] items-center gap-2">
              <Input value={o.name} onChange={(e) => setOptions((p) => p.map((x) => (x.id === o.id ? { ...x, name: e.target.value } : x)))} className="h-8 text-xs font-medium" />
              {criteria.map((c) => (
                <Input key={c.id} type="number" min={1} max={5} value={o.scores[c.id] || 0} onChange={(e) => setOptions((p) => p.map((x) => (x.id === o.id ? { ...x, scores: { ...x.scores, [c.id]: Math.max(0, Math.min(5, Number(e.target.value) || 0)) } } : x)))} className="h-8 font-mono text-xs" />
              ))}
            </div>
          ))}
        </div>
      </ToolPanel>

      <ToolPanel title="Weighted Ranking" actions={<DownloadButton label="CSV" onDownload={() => downloadCsvFile([["Rank", "Option", "Weighted Score"], ...ranked.map((r, i) => [String(i + 1), r.name, r.total.toFixed(2)])], "decision-matrix.csv")} />}>
        <div className="space-y-2 text-xs">
          {ranked.map((r, i) => (
            <div key={r.id} className={`flex items-center justify-between rounded-xl border p-3.5 ${i === 0 ? "border-teal-300 bg-teal-50/70 dark:border-teal-800 dark:bg-teal-950/30" : "border-zinc-200 dark:border-zinc-800"}`}>
              <span className="font-semibold">#{i + 1} {r.name} {i === 0 && <span className="ml-1 rounded bg-teal-600 px-1.5 py-0.5 text-[10px] text-white">Winner</span>}</span>
              <span className="font-mono text-base font-bold">{r.total.toFixed(2)} / 5</span>
            </div>
          ))}
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
