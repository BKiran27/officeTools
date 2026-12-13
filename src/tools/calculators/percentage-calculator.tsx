"use client";

import React, { useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

export default function PercentageCalculatorTool() {
  const [p1, setP1] = useState("15");
  const [v1, setV1] = useState("240");

  const [x2, setX2] = useState("45");
  const [y2, setY2] = useState("180");

  const [from3, setFrom3] = useState("120");
  const [to3, setTo3] = useState("150");

  const r1 = ((parseFloat(p1) || 0) / 100) * (parseFloat(v1) || 0);
  const r2 = (parseFloat(y2) || 0) !== 0 ? ((parseFloat(x2) || 0) / parseFloat(y2)) * 100 : 0;
  const f3 = parseFloat(from3) || 0;
  const t3 = parseFloat(to3) || 0;
  const r3 = f3 !== 0 ? ((t3 - f3) / Math.abs(f3)) * 100 : 0;

  return (
    <ToolGrid>
      <ToolPanel title="Three Quick Percentage Modes" subtitle="Edit any number to compute live">
        <div className="space-y-5">
          {/* Mode 1 */}
          <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              1. Percentage of a number
            </p>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span>What is</span>
              <Input
                type="number"
                value={p1}
                onChange={(e) => setP1(e.target.value)}
                className="h-9 w-24 font-mono"
                aria-label="Percentage value"
              />
              <span>% of</span>
              <Input
                type="number"
                value={v1}
                onChange={(e) => setV1(e.target.value)}
                className="h-9 w-28 font-mono"
                aria-label="Base number"
              />
              <span>?</span>
            </div>
          </div>

          {/* Mode 2 */}
          <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              2. Find the percentage share
            </p>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Input
                type="number"
                value={x2}
                onChange={(e) => setX2(e.target.value)}
                className="h-9 w-24 font-mono"
                aria-label="Part value"
              />
              <span>is what % of</span>
              <Input
                type="number"
                value={y2}
                onChange={(e) => setY2(e.target.value)}
                className="h-9 w-28 font-mono"
                aria-label="Total value"
              />
              <span>?</span>
            </div>
          </div>

          {/* Mode 3 */}
          <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              3. Percentage change (increase / decrease)
            </p>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span>From</span>
              <Input
                type="number"
                value={from3}
                onChange={(e) => setFrom3(e.target.value)}
                className="h-9 w-24 font-mono"
                aria-label="Original value"
              />
              <span>to</span>
              <Input
                type="number"
                value={to3}
                onChange={(e) => setTo3(e.target.value)}
                className="h-9 w-28 font-mono"
                aria-label="New value"
              />
            </div>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Results & Step-by-Step Math" subtitle="Click Copy on any result">
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
            <div>
              <p className="text-xs text-zinc-500">
                {p1 || 0}% of {v1 || 0}
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-teal-700 dark:text-teal-400">
                {parseFloat(r1.toFixed(6))}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                Formula: ({p1 || 0} / 100) × {v1 || 0}
              </p>
            </div>
            <CopyButton text={String(parseFloat(r1.toFixed(6)))} />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
            <div>
              <p className="text-xs text-zinc-500">
                {x2 || 0} out of {y2 || 0}
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-teal-700 dark:text-teal-400">
                {parseFloat(r2.toFixed(4))}%
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                Formula: ({x2 || 0} / {y2 || 0}) × 100
              </p>
            </div>
            <CopyButton text={`${parseFloat(r2.toFixed(4))}%`} />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
            <div>
              <p className="text-xs text-zinc-500">
                Change from {from3 || 0} to {to3 || 0}
              </p>
              <p
                className={`mt-1 font-mono text-2xl font-bold ${
                  r3 >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                }`}
              >
                {r3 >= 0 ? "+" : ""}
                {parseFloat(r3.toFixed(4))}%
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                Difference: {parseFloat((t3 - f3).toFixed(4))}
              </p>
            </div>
            <CopyButton text={`${r3 >= 0 ? "+" : ""}${parseFloat(r3.toFixed(4))}%`} />
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
