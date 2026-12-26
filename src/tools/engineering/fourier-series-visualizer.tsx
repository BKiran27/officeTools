"use client";

import React, { useMemo, useState } from "react";
import { Sigma } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { cn } from "@/lib/utils";

type WaveType = "square" | "sawtooth" | "triangle";

export default function FourierSeriesVisualizerTool() {
  const [wave, setWave] = useState<WaveType>("square");
  const [harmonics, setHarmonics] = useState(5);

  const { approxPoints, idealPoints } = useMemo(() => {
    const W = 500;
    const H = 200;
    const mid = H / 2;
    const amp = 68;
    const samples = 240;
    const approx: string[] = [];
    const ideal: string[] = [];

    for (let i = 0; i <= samples; i++) {
      const t = (i / samples) * Math.PI * 4;
      let sum = 0;
      for (let k = 1; k <= harmonics; k++) {
        if (wave === "square") {
          const n = 2 * k - 1;
          sum += (4 / (n * Math.PI)) * Math.sin(n * t);
        } else if (wave === "sawtooth") {
          sum += (2 / (k * Math.PI)) * Math.pow(-1, k + 1) * Math.sin(k * t);
        } else {
          const n = 2 * k - 1;
          sum += (8 / (Math.PI * Math.PI)) * (Math.pow(-1, k - 1) / (n * n)) * Math.sin(n * t);
        }
      }

      const norm = ((t % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const target =
        wave === "square"
          ? norm < Math.PI ? 1 : -1
          : wave === "sawtooth"
            ? norm / Math.PI - 1
            : norm < Math.PI / 2
              ? norm / (Math.PI / 2)
              : norm < (3 * Math.PI) / 2
                ? 2 - norm / (Math.PI / 2)
                : norm / (Math.PI / 2) - 4;

      const x = (i / samples) * W;
      approx.push(`${x.toFixed(1)},${(mid - sum * amp).toFixed(1)}`);
      ideal.push(`${x.toFixed(1)},${(mid - target * amp).toFixed(1)}`);
    }
    return { approxPoints: approx.join(" "), idealPoints: ideal.join(" ") };
  }, [harmonics, wave]);

  return (
    <ToolGrid>
      <ToolPanel title="Synthesis Controls" icon={<Sigma className="h-4 w-4" />}>
        <div className="space-y-5">
          <div>
            <p className="mb-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">Target Waveform</p>
            <div className="grid grid-cols-3 gap-2">
              {(["square", "sawtooth", "triangle"] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWave(w)}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-xs font-semibold capitalize",
                    wave === w
                      ? "border-orange-500 bg-orange-50 text-orange-800 dark:bg-orange-950/50 dark:text-orange-300"
                      : "border-zinc-200 text-zinc-600 dark:border-zinc-700"
                  )}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          <label className="block text-xs text-zinc-600 dark:text-zinc-400">
            <div className="mb-1 flex justify-between">
              <span>Number of Harmonics (N)</span>
              <span className="font-mono text-sm font-bold text-orange-600">{harmonics}</span>
            </div>
            <input
              type="range"
              min={1}
              max={25}
              value={harmonics}
              onChange={(e) => setHarmonics(Number(e.target.value))}
              className="w-full accent-orange-500"
            />
          </label>

          <div className="rounded-lg bg-zinc-50 p-3 text-xs text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
            {wave === "square" && "Square wave sums odd harmonics with amplitude 4/(nπ). Watch the Gibbs overshoot near jumps as N increases."}
            {wave === "sawtooth" && "Sawtooth wave sums both even and odd sine harmonics with alternating signs."}
            {wave === "triangle" && "Triangle wave converges rapidly because harmonic amplitudes decay as 1/n²."}
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Fourier Waveform Plot" icon={<Sigma className="h-4 w-4" />}>
        <div className="space-y-3">
          <svg viewBox="0 0 500 200" className="w-full rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/60">
            <line x1="0" y1="100" x2="500" y2="100" stroke="#94a3b8" strokeDasharray="4 4" />
            <polyline fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5 4" points={idealPoints} />
            <polyline fill="none" stroke="#ea580c" strokeWidth="2.5" points={approxPoints} />
          </svg>
          <div className="flex items-center justify-center gap-5 text-xs text-zinc-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-orange-600" /> Fourier Sum (N={harmonics})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t border-dashed border-zinc-400" /> Ideal Wave
            </span>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
