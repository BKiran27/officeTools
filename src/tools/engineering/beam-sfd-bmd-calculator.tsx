"use client";

import React, { useMemo, useState } from "react";
import { Activity } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { cn } from "@/lib/utils";

type BeamType = "simply-supported" | "cantilever";

export default function BeamSfdBmdCalculatorTool() {
  const [beamType, setBeamType] = useState<BeamType>("simply-supported");
  const [length, setLength] = useState(6);
  const [pointLoad, setPointLoad] = useState(20);
  const [udl, setUdl] = useState(5);

  const data = useMemo(() => {
    const L = Math.max(0.5, length);
    const P = Math.max(0, pointLoad);
    const w = Math.max(0, udl);
    const steps = 60;
    const xs: number[] = [];
    const V: number[] = [];
    const M: number[] = [];

    let ra = 0;
    let rb = 0;
    if (beamType === "simply-supported") {
      ra = P / 2 + (w * L) / 2;
      rb = ra;
      for (let i = 0; i <= steps; i++) {
        const x = (L * i) / steps;
        xs.push(x);
        const shear = ra - w * x - (x >= L / 2 ? P : 0);
        const moment = ra * x - (w * x * x) / 2 - (x > L / 2 ? P * (x - L / 2) : 0);
        V.push(shear);
        M.push(moment);
      }
    } else {
      ra = P + w * L;
      for (let i = 0; i <= steps; i++) {
        const x = (L * i) / steps;
        xs.push(x);
        const shear = P + w * (L - x);
        const moment = -(P * (L - x) + (w * (L - x) * (L - x)) / 2);
        V.push(shear);
        M.push(moment);
      }
    }

    const maxAbsV = Math.max(1, ...V.map(Math.abs));
    const maxAbsM = Math.max(1, ...M.map(Math.abs));
    const maxMoment = Math.max(...M.map(Math.abs));
    return { xs, V, M, ra, rb, maxAbsV, maxAbsM, maxMoment };
  }, [beamType, length, pointLoad, udl]);

  const toPolyline = (vals: number[], maxAbs: number) => {
    const W = 360;
    const H = 100;
    const mid = H / 2;
    return vals
      .map((v, i) => {
        const x = (i / (vals.length - 1)) * W;
        const y = mid - (v / maxAbs) * (mid - 10);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  };

  return (
    <ToolGrid>
      <ToolPanel title="Beam Parameters" icon={<Activity className="h-4 w-4" />}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["simply-supported", "Simply Supported"],
                ["cantilever", "Cantilever (Free Tip)"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setBeamType(id)}
                className={cn(
                  "rounded-lg border px-3 py-2 text-xs font-medium",
                  beamType === id
                    ? "border-orange-500 bg-orange-50 text-orange-800 dark:bg-orange-950/50 dark:text-orange-300"
                    : "border-zinc-200 text-zinc-600 dark:border-zinc-700"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="block text-xs text-zinc-600 dark:text-zinc-400">
            Span Length L (m): <strong className="font-mono">{length} m</strong>
            <input
              type="range"
              min={1}
              max={20}
              step={0.5}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              className="mt-1 w-full accent-orange-500"
            />
          </label>
          <label className="block text-xs text-zinc-600 dark:text-zinc-400">
            Point Load P (kN) {beamType === "simply-supported" ? "at Mid-span" : "at Free End"}:{" "}
            <strong className="font-mono">{pointLoad} kN</strong>
            <input
              type="range"
              min={0}
              max={100}
              value={pointLoad}
              onChange={(e) => setPointLoad(Number(e.target.value))}
              className="mt-1 w-full accent-orange-500"
            />
          </label>
          <label className="block text-xs text-zinc-600 dark:text-zinc-400">
            Uniform Distributed Load w (kN/m): <strong className="font-mono">{udl} kN/m</strong>
            <input
              type="range"
              min={0}
              max={40}
              value={udl}
              onChange={(e) => setUdl(Number(e.target.value))}
              className="mt-1 w-full accent-orange-500"
            />
          </label>

          <div className="grid grid-cols-3 gap-2 pt-2 text-center text-xs">
            <div className="rounded-lg border border-zinc-200 p-2.5 dark:border-zinc-800">
              <p className="text-zinc-500">Reaction R_A</p>
              <p className="mt-0.5 font-mono font-bold">{data.ra.toFixed(1)} kN</p>
            </div>
            <div className="rounded-lg border border-zinc-200 p-2.5 dark:border-zinc-800">
              <p className="text-zinc-500">{beamType === "simply-supported" ? "Reaction R_B" : "Max Shear"}</p>
              <p className="mt-0.5 font-mono font-bold">
                {(beamType === "simply-supported" ? data.rb : data.maxAbsV).toFixed(1)} kN
              </p>
            </div>
            <div className="rounded-lg border border-orange-200 bg-orange-50/70 p-2.5 dark:border-orange-800/60 dark:bg-orange-950/30">
              <p className="text-orange-800 dark:text-orange-300">|M_max|</p>
              <p className="mt-0.5 font-mono font-bold text-orange-950 dark:text-orange-100">
                {data.maxMoment.toFixed(1)} kN·m
              </p>
            </div>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="SFD & BMD Diagrams" icon={<Activity className="h-4 w-4" />}>
        <div className="space-y-5">
          <div>
            <p className="mb-1 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Shear Force Diagram (SFD) — kN
            </p>
            <svg viewBox="0 0 360 100" className="w-full rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/60">
              <line x1="0" y1="50" x2="360" y2="50" stroke="#94a3b8" strokeDasharray="4 3" />
              <polyline fill="none" stroke="#0f766e" strokeWidth="2.5" points={toPolyline(data.V, data.maxAbsV)} />
            </svg>
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Bending Moment Diagram (BMD) — kN·m
            </p>
            <svg viewBox="0 0 360 100" className="w-full rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/60">
              <line x1="0" y1="50" x2="360" y2="50" stroke="#94a3b8" strokeDasharray="4 3" />
              <polyline fill="none" stroke="#ea580c" strokeWidth="2.5" points={toPolyline(data.M, data.maxAbsM)} />
            </svg>
          </div>
          <p className="text-[11px] text-zinc-500">
            Educational calculation using Euler-Bernoulli static equilibrium equations.
          </p>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
