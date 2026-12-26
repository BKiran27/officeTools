"use client";

import React, { useMemo, useState } from "react";
import { Grid2X2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { CopyButton, ResetButton } from "@/components/ui/action-buttons";
import { cn } from "@/lib/utils";

const VARS_MAP: Record<2 | 3 | 4, string[]> = {
  2: ["A", "B"],
  3: ["A", "B", "C"],
  4: ["A", "B", "C", "D"],
};

function simplifySop(numVars: 2 | 3 | 4, minterms: number[]): string {
  const vars = VARS_MAP[numVars];
  if (minterms.length === 0) return "0";
  if (minterms.length === 1 << numVars) return "1";

  // Quine-McCluskey prime implicant extraction
  const toBits = (n: number) => n.toString(2).padStart(numVars, "0");
  let groups = new Set<string>(minterms.map(toBits));
  const primes = new Set<string>();

  while (groups.size > 0) {
    const arr = Array.from(groups);
    const used = new Set<string>();
    const next = new Set<string>();
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) {
        let diffs = 0;
        let pos = -1;
        for (let k = 0; k < numVars; k++) {
          if (arr[i][k] !== arr[j][k]) {
            diffs++;
            pos = k;
          }
        }
        if (diffs === 1) {
          used.add(arr[i]);
          used.add(arr[j]);
          next.add(arr[i].slice(0, pos) + "-" + arr[i].slice(pos + 1));
        }
      }
    }
    arr.forEach((term) => {
      if (!used.has(term)) primes.add(term);
    });
    groups = next;
  }

  const covers = (implicant: string, m: number) => {
    const b = toBits(m);
    for (let k = 0; k < numVars; k++) {
      if (implicant[k] !== "-" && implicant[k] !== b[k]) return false;
    }
    return true;
  };

  // Greedy set cover for minimal SOP
  const primeArr = Array.from(primes);
  const uncovered = new Set(minterms);
  const chosen: string[] = [];

  while (uncovered.size > 0) {
    let best = "";
    let bestCount = -1;
    for (const p of primeArr) {
      let c = 0;
      uncovered.forEach((m) => { if (covers(p, m)) c++; });
      if (c > bestCount) { bestCount = c; best = p; }
    }
    if (!best || bestCount === 0) break;
    chosen.push(best);
    uncovered.forEach((m) => { if (covers(best, m)) uncovered.delete(m); });
  }

  return chosen
    .map((term) =>
      term
        .split("")
        .map((ch, idx) => (ch === "1" ? vars[idx] : ch === "0" ? `${vars[idx]}'` : ""))
        .join("") || "1"
    )
    .join(" + ");
}

const GRAY2 = ["0", "1"];
const GRAY4 = ["00", "01", "11", "10"];

export default function KmapBooleanSolverTool() {
  const [vars, setVars] = useState<2 | 3 | 4>(3);
  const [ones, setOnes] = useState<Set<number>>(new Set([0, 2, 5, 7]));

  const rowLabels = vars === 2 ? GRAY2 : vars === 3 ? GRAY2 : GRAY4;
  const colLabels = vars === 2 ? GRAY2 : GRAY4;

  const sop = useMemo(() => simplifySop(vars, Array.from(ones)), [vars, ones]);
  const sortedMinterms = useMemo(() => Array.from(ones).sort((a, b) => a - b), [ones]);

  const toggle = (m: number) => {
    setOnes((prev) => {
      const next = new Set(prev);
      if (next.has(m)) next.delete(m);
      else next.add(m);
      return next;
    });
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Interactive Karnaugh Map"
        icon={<Grid2X2 className="h-4 w-4" />}
        actions={
          <div className="flex items-center gap-1.5">
            {([2, 3, 4] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  setVars(v);
                  setOnes(new Set());
                }}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-xs font-medium",
                  vars === v
                    ? "border-orange-500 bg-orange-50 text-orange-800 dark:bg-orange-950/50 dark:text-orange-300"
                    : "border-zinc-200 text-zinc-600 dark:border-zinc-700"
                )}
              >
                {v}-var
              </button>
            ))}
            <ResetButton onReset={() => setOnes(new Set())} />
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="mx-auto border-separate border-spacing-1.5 text-center text-xs">
            <thead>
              <tr>
                <th className="p-2 font-mono text-[11px] text-zinc-500">
                  {vars === 2 ? "A \\ B" : vars === 3 ? "A \\ BC" : "AB \\ CD"}
                </th>
                {colLabels.map((c) => (
                  <th key={c} className="p-2 font-mono font-semibold text-zinc-600 dark:text-zinc-300">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rowLabels.map((r) => (
                <tr key={r}>
                  <td className="p-2 font-mono font-semibold text-zinc-600 dark:text-zinc-300">{r}</td>
                  {colLabels.map((c) => {
                    const m = parseInt(r + c, 2);
                    const active = ones.has(m);
                    return (
                      <td key={c}>
                        <button
                          type="button"
                          onClick={() => toggle(m)}
                          className={cn(
                            "flex h-14 w-16 flex-col items-center justify-center rounded-xl border font-mono transition-colors",
                            active
                              ? "border-orange-500 bg-orange-500 text-white shadow-xs"
                              : "border-zinc-200 bg-white text-zinc-700 hover:border-orange-300 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                          )}
                        >
                          <span className="text-lg font-bold">{active ? "1" : "0"}</span>
                          <span className={cn("text-[9px]", active ? "text-orange-100" : "text-zinc-400")}>
                            m{m}
                          </span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-center text-xs text-zinc-500">
          Click cells to toggle minterms (0 ↔ 1). Solved using Quine-McCluskey minimization.
        </p>
      </ToolPanel>

      <ToolPanel
        title="Simplified Boolean Expression"
        icon={<Grid2X2 className="h-4 w-4" />}
        actions={<CopyButton text={`F = ${sop}`} label="Copy SOP" />}
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-5 dark:border-orange-800/60 dark:bg-orange-950/30">
            <p className="text-xs font-medium text-orange-800 dark:text-orange-300">
              Minimal Sum of Products (SOP)
            </p>
            <p className="mt-2 break-words font-mono text-2xl font-bold text-orange-950 dark:text-orange-100">
              F = {sop}
            </p>
          </div>
          <div className="rounded-lg border border-zinc-200 p-3 text-xs dark:border-zinc-800">
            <p className="font-medium text-zinc-600 dark:text-zinc-400">Active Minterms</p>
            <p className="mt-1 font-mono text-zinc-900 dark:text-zinc-100">
              Σm({sortedMinterms.join(", ") || "none"})
            </p>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
