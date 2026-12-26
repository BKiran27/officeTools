"use client";

import React, { useState } from "react";
import { Zap } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { cn } from "@/lib/utils";

const BAND_COLORS = [
  { name: "Black", hex: "#18181b", digit: 0, mult: 1, tol: "" },
  { name: "Brown", hex: "#78350f", digit: 1, mult: 10, tol: "±1%" },
  { name: "Red", hex: "#dc2626", digit: 2, mult: 100, tol: "±2%" },
  { name: "Orange", hex: "#ea580c", digit: 3, mult: 1000, tol: "" },
  { name: "Yellow", hex: "#eab308", digit: 4, mult: 10000, tol: "" },
  { name: "Green", hex: "#16a34a", digit: 5, mult: 100000, tol: "±0.5%" },
  { name: "Blue", hex: "#2563eb", digit: 6, mult: 1000000, tol: "±0.25%" },
  { name: "Violet", hex: "#7c3aed", digit: 7, mult: 10000000, tol: "±0.1%" },
  { name: "Gray", hex: "#6b7280", digit: 8, mult: 100000000, tol: "±0.05%" },
  { name: "White", hex: "#f8fafc", digit: 9, mult: 1000000000, tol: "" },
];

const TOL_COLORS = [
  { name: "Gold", hex: "#d97706", tol: "±5%" },
  { name: "Silver", hex: "#94a3b8", tol: "±10%" },
  { name: "Brown", hex: "#78350f", tol: "±1%" },
  { name: "Red", hex: "#dc2626", tol: "±2%" },
  { name: "Green", hex: "#16a34a", tol: "±0.5%" },
];

function formatOhms(ohms: number): string {
  if (ohms >= 1e9) return `${(ohms / 1e9).toFixed(2).replace(/\.00$/, "")} GΩ`;
  if (ohms >= 1e6) return `${(ohms / 1e6).toFixed(2).replace(/\.00$/, "")} MΩ`;
  if (ohms >= 1e3) return `${(ohms / 1e3).toFixed(2).replace(/\.00$/, "")} kΩ`;
  return `${ohms} Ω`;
}

export default function ResistorColorCodeTool() {
  const [bands, setBands] = useState<4 | 5>(4);
  const [d1, setD1] = useState(1); // Brown
  const [d2, setD2] = useState(0); // Black
  const [d3, setD3] = useState(0); // Black
  const [multIdx, setMultIdx] = useState(2); // Red = 100
  const [tolIdx, setTolIdx] = useState(0); // Gold = ±5%

  const sig = bands === 4 ? d1 * 10 + d2 : d1 * 100 + d2 * 10 + d3;
  const ohms = sig * BAND_COLORS[multIdx].mult;
  const tol = TOL_COLORS[tolIdx].tol;

  const bandHexes =
    bands === 4
      ? [BAND_COLORS[d1].hex, BAND_COLORS[d2].hex, BAND_COLORS[multIdx].hex, TOL_COLORS[tolIdx].hex]
      : [
          BAND_COLORS[d1].hex,
          BAND_COLORS[d2].hex,
          BAND_COLORS[d3].hex,
          BAND_COLORS[multIdx].hex,
          TOL_COLORS[tolIdx].hex,
        ];

  return (
    <ToolGrid>
      <ToolPanel
        title="Color Bands"
        icon={<Zap className="h-4 w-4" />}
        actions={
          <div className="flex gap-1.5">
            {([4, 5] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBands(b)}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-xs font-medium",
                  bands === b
                    ? "border-orange-500 bg-orange-50 text-orange-800 dark:bg-orange-950/50 dark:text-orange-300"
                    : "border-zinc-200 text-zinc-600 dark:border-zinc-700"
                )}
              >
                {b}-band
              </button>
            ))}
          </div>
        }
      >
        <div className="space-y-3">
          {[
            { label: "Band 1 (1st Digit)", val: d1, set: setD1, list: BAND_COLORS },
            { label: "Band 2 (2nd Digit)", val: d2, set: setD2, list: BAND_COLORS },
            ...(bands === 5
              ? [{ label: "Band 3 (3rd Digit)", val: d3, set: setD3, list: BAND_COLORS }]
              : []),
            { label: "Multiplier", val: multIdx, set: setMultIdx, list: BAND_COLORS },
          ].map((row) => (
            <label key={row.label} className="block text-xs text-zinc-600 dark:text-zinc-400">
              {row.label}
              <select
                value={row.val}
                onChange={(e) => row.set(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              >
                {row.list.map((c, idx) => (
                  <option key={c.name} value={idx}>
                    {c.name} ({row.label === "Multiplier" ? `×${c.mult.toLocaleString()}` : c.digit})
                  </option>
                ))}
              </select>
            </label>
          ))}
          <label className="block text-xs text-zinc-600 dark:text-zinc-400">
            Tolerance
            <select
              value={tolIdx}
              onChange={(e) => setTolIdx(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              {TOL_COLORS.map((c, idx) => (
                <option key={c.name} value={idx}>
                  {c.name} ({c.tol})
                </option>
              ))}
            </select>
          </label>
        </div>
      </ToolPanel>

      <ToolPanel title="Resistor Value & Diagram" icon={<Zap className="h-4 w-4" />}>
        <div className="space-y-5">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-950/60">
            <svg viewBox="0 0 380 120" className="mx-auto w-full max-w-[380px]">
              <line x1="10" y1="60" x2="80" y2="60" stroke="#94a3b8" strokeWidth="8" />
              <line x1="300" y1="60" x2="370" y2="60" stroke="#94a3b8" strokeWidth="8" />
              <rect x="80" y="25" width="220" height="70" rx="22" fill="#e7cfa0" stroke="#b59457" strokeWidth="2.5" />
              {bandHexes.map((hex, i) => {
                const isLast = i === bandHexes.length - 1;
                const x = isLast ? 268 : 112 + i * 32;
                return <rect key={i} x={x} y="25" width="14" height="70" fill={hex} />;
              })}
            </svg>
          </div>

          <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-5 text-center dark:border-orange-800/60 dark:bg-orange-950/30">
            <p className="text-xs font-medium text-orange-800 dark:text-orange-300">Resistance</p>
            <p className="mt-1 font-mono text-4xl font-bold text-orange-950 dark:text-orange-100">
              {formatOhms(ohms)} {tol}
            </p>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              Exact: {ohms.toLocaleString()} Ω
            </p>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
