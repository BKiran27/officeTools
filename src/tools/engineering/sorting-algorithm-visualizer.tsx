"use client";

import React, { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, Activity } from "lucide-react";
import { ToolPanel } from "@/components/tool-layout";
import { cn } from "@/lib/utils";

type Algo = "bubble" | "selection" | "insertion" | "quick";

interface StepFrame {
  arr: number[];
  compare: number[];
  comparisons: number;
  swaps: number;
}

function recordSort(algo: Algo, input: number[]): StepFrame[] {
  const arr = [...input];
  const frames: StepFrame[] = [];
  let comparisons = 0;
  let swaps = 0;
  const push = (compare: number[] = []) =>
    frames.push({ arr: [...arr], compare, comparisons, swaps });

  push();
  if (algo === "bubble") {
    for (let i = 0; i < arr.length; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        comparisons++;
        push([j, j + 1]);
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          swaps++;
          push([j, j + 1]);
        }
      }
    }
  } else if (algo === "selection") {
    for (let i = 0; i < arr.length; i++) {
      let min = i;
      for (let j = i + 1; j < arr.length; j++) {
        comparisons++;
        push([min, j]);
        if (arr[j] < arr[min]) min = j;
      }
      if (min !== i) {
        [arr[i], arr[min]] = [arr[min], arr[i]];
        swaps++;
        push([i, min]);
      }
    }
  } else if (algo === "insertion") {
    for (let i = 1; i < arr.length; i++) {
      const key = arr[i];
      let j = i - 1;
      while (j >= 0 && (++comparisons, arr[j] > key)) {
        arr[j + 1] = arr[j];
        swaps++;
        push([j, j + 1]);
        j--;
      }
      arr[j + 1] = key;
      push([j + 1]);
    }
  } else {
    const quick = (lo: number, hi: number) => {
      if (lo >= hi) return;
      const pivot = arr[hi];
      let i = lo;
      for (let j = lo; j < hi; j++) {
        comparisons++;
        push([j, hi]);
        if (arr[j] < pivot) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          swaps++;
          push([i, j]);
          i++;
        }
      }
      [arr[i], arr[hi]] = [arr[hi], arr[i]];
      swaps++;
      push([i, hi]);
      quick(lo, i - 1);
      quick(i + 1, hi);
    };
    quick(0, arr.length - 1);
  }
  push();
  return frames;
}

function makeArray(n = 24): number[] {
  return Array.from({ length: n }, () => Math.floor(Math.random() * 88) + 10);
}

export default function SortingAlgorithmVisualizerTool() {
  const [algo, setAlgo] = useState<Algo>("quick");
  const [frames, setFrames] = useState<StepFrame[]>(() => recordSort("quick", makeArray()));
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(60);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!playing) return;
    timerRef.current = setInterval(() => {
      setStep((s) => {
        if (s + 1 >= frames.length) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, Math.max(15, 220 - speed * 2));
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [playing, speed, frames.length]);

  const regenerate = (nextAlgo: Algo = algo) => {
    setPlaying(false);
    setAlgo(nextAlgo);
    setFrames(recordSort(nextAlgo, makeArray()));
    setStep(0);
  };

  const frame = frames[step] || frames[0];

  return (
    <ToolPanel title="Interactive Sorting Visualizer" icon={<Activity className="h-4 w-4" />}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(["bubble", "selection", "insertion", "quick"] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => regenerate(a)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-semibold capitalize",
                  algo === a
                    ? "border-orange-500 bg-orange-50 text-orange-800 dark:bg-orange-950/50 dark:text-orange-300"
                    : "border-zinc-200 text-zinc-600 dark:border-zinc-700"
                )}
              >
                {a} sort
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 text-xs text-zinc-500">
              Speed
              <input
                type="range"
                min={10}
                max={100}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-20 accent-orange-500"
              />
            </label>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-600"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? "Pause" : "Play"}
            </button>
            <button
              type="button"
              onClick={() => regenerate(algo)}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Shuffle
            </button>
          </div>
        </div>

        <div className="flex h-64 items-end justify-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
          {frame.arr.map((val, idx) => {
            const highlighted = frame.compare.includes(idx);
            return (
              <div
                key={idx}
                style={{ height: `${val}%` }}
                className={cn(
                  "flex-1 rounded-t-sm transition-all duration-75",
                  highlighted
                    ? "bg-orange-500"
                    : step === frames.length - 1
                      ? "bg-emerald-500"
                      : "bg-teal-600/85 dark:bg-teal-500/80"
                )}
                title={String(val)}
              />
            );
          })}
        </div>

        <div className="flex flex-wrap justify-between gap-2 text-xs font-mono text-zinc-600 dark:text-zinc-400">
          <span>Step: {step + 1} / {frames.length}</span>
          <span>Comparisons: {frame.comparisons}</span>
          <span>Swaps/Writes: {frame.swaps}</span>
        </div>
      </div>
    </ToolPanel>
  );
}
