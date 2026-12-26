"use client";

import React, { useState } from "react";
import { Cpu } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { cn } from "@/lib/utils";

type GateType = "AND" | "OR" | "NOT" | "NAND" | "NOR" | "XOR" | "XNOR";

const GATES: GateType[] = ["AND", "OR", "NOT", "NAND", "NOR", "XOR", "XNOR"];

function evalGate(gate: GateType, a: boolean, b: boolean): boolean {
  switch (gate) {
    case "AND": return a && b;
    case "OR": return a || b;
    case "NOT": return !a;
    case "NAND": return !(a && b);
    case "NOR": return !(a || b);
    case "XOR": return a !== b;
    case "XNOR": return a === b;
  }
}

const EXPRESSIONS: Record<GateType, string> = {
  AND: "Y = A · B",
  OR: "Y = A + B",
  NOT: "Y = Ā",
  NAND: "Y = (A · B)′",
  NOR: "Y = (A + B)′",
  XOR: "Y = A ⊕ B",
  XNOR: "Y = (A ⊕ B)′",
};

export default function LogicGateSimulatorTool() {
  const [gate, setGate] = useState<GateType>("AND");
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);

  const out = evalGate(gate, a, b);
  const isUnary = gate === "NOT";

  const truthRows = isUnary
    ? [{ a: false, b: false, y: evalGate(gate, false, false) }, { a: true, b: false, y: evalGate(gate, true, false) }]
    : [
        { a: false, b: false, y: evalGate(gate, false, false) },
        { a: false, b: true, y: evalGate(gate, false, true) },
        { a: true, b: false, y: evalGate(gate, true, false) },
        { a: true, b: true, y: evalGate(gate, true, true) },
      ];

  return (
    <ToolGrid>
      <ToolPanel title="Gate & Inputs" icon={<Cpu className="h-4 w-4" />}>
        <div className="space-y-5">
          <div>
            <p className="mb-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">Select Logic Gate</p>
            <div className="flex flex-wrap gap-1.5">
              {GATES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGate(g)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
                    gate === g
                      ? "border-orange-500 bg-orange-50 text-orange-800 dark:bg-orange-950/50 dark:text-orange-300"
                      : "border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400"
                  )}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setA(!a)}
              className={cn(
                "flex-1 rounded-xl border p-4 text-center transition-colors",
                a
                  ? "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                  : "border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
              )}
            >
              <span className="block text-xs font-medium">Input A</span>
              <span className="mt-1 block font-mono text-2xl font-bold">{a ? "1" : "0"}</span>
            </button>
            {!isUnary && (
              <button
                type="button"
                onClick={() => setB(!b)}
                className={cn(
                  "flex-1 rounded-xl border p-4 text-center transition-colors",
                  b
                    ? "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                    : "border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
                )}
              >
                <span className="block text-xs font-medium">Input B</span>
                <span className="mt-1 block font-mono text-2xl font-bold">{b ? "1" : "0"}</span>
              </button>
            )}
          </div>

          {/* Interactive SVG Diagram */}
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
            <svg viewBox="0 0 360 130" className="mx-auto h-32 w-full max-w-[360px]">
              {/* Wires */}
              {isUnary ? (
                <line x1="20" y1="65" x2="130" y2="65" stroke={a ? "#10b981" : "#94a3b8"} strokeWidth="4" />
              ) : (
                <>
                  <line x1="20" y1="45" x2="130" y2="45" stroke={a ? "#10b981" : "#94a3b8"} strokeWidth="4" />
                  <line x1="20" y1="85" x2="130" y2="85" stroke={b ? "#10b981" : "#94a3b8"} strokeWidth="4" />
                </>
              )}
              <line x1="230" y1="65" x2="340" y2="65" stroke={out ? "#10b981" : "#94a3b8"} strokeWidth="4" />
              {/* Gate Body */}
              <rect x="130" y="25" width="100" height="80" rx="14" fill="#18181b" stroke="#f97316" strokeWidth="2.5" />
              <text x="180" y="62" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="700">
                {gate}
              </text>
              <text x="180" y="84" textAnchor="middle" fill="#a1a1aa" fontSize="11">
                {EXPRESSIONS[gate]}
              </text>
              {/* Node Indicators */}
              <circle cx="20" cy={isUnary ? 65 : 45} r="8" fill={a ? "#10b981" : "#64748b"} />
              {!isUnary && <circle cx="20" cy="85" r="8" fill={b ? "#10b981" : "#64748b"} />}
              <circle cx="340" cy="65" r="10" fill={out ? "#10b981" : "#64748b"} />
              <text x="340" y="69" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">
                {out ? "1" : "0"}
              </text>
            </svg>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Output & Truth Table" icon={<Cpu className="h-4 w-4" />}>
        <div className="space-y-4">
          <div className="rounded-xl border border-zinc-200 p-4 text-center dark:border-zinc-800">
            <p className="text-xs font-medium text-zinc-500">Boolean Expression</p>
            <p className="mt-1 font-mono text-xl font-bold text-zinc-900 dark:text-zinc-50">
              {EXPRESSIONS[gate]}
            </p>
            <p className="mt-2 text-sm">
              Current Output Y ={" "}
              <span
                className={cn(
                  "rounded-md px-2 py-0.5 font-mono font-bold",
                  out
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                )}
              >
                {out ? "1 (HIGH)" : "0 (LOW)"}
              </span>
            </p>
          </div>

          <table className="w-full overflow-hidden rounded-xl border border-zinc-200 text-sm dark:border-zinc-800">
            <thead className="bg-zinc-100 text-xs font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              <tr>
                <th className="p-2.5 text-center">A</th>
                {!isUnary && <th className="p-2.5 text-center">B</th>}
                <th className="p-2.5 text-center">Output Y</th>
              </tr>
            </thead>
            <tbody>
              {truthRows.map((row, idx) => {
                const active = row.a === a && (isUnary || row.b === b);
                return (
                  <tr
                    key={idx}
                    className={cn(
                      "border-t border-zinc-200 font-mono dark:border-zinc-800",
                      active && "bg-orange-50/80 font-bold text-orange-900 dark:bg-orange-950/40 dark:text-orange-200"
                    )}
                  >
                    <td className="p-2.5 text-center">{row.a ? 1 : 0}</td>
                    {!isUnary && <td className="p-2.5 text-center">{row.b ? 1 : 0}</td>}
                    <td className="p-2.5 text-center">{row.y ? 1 : 0}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
