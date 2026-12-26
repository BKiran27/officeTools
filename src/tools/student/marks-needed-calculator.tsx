"use client";

import React, { useMemo, useState } from "react";
import { Calculator, Target } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { ResetButton } from "@/components/ui/action-buttons";

export default function MarksNeededCalculatorTool() {
  const [internalScored, setInternalScored] = useState(32);
  const [internalMax, setInternalMax] = useState(40);
  const [internalWeight, setInternalWeight] = useState(40);
  const [externalMax, setExternalMax] = useState(100);
  const [externalWeight, setExternalWeight] = useState(60);
  const [targetPercent, setTargetPercent] = useState(75);
  const [minExternalPassPercent, setMinExternalPassPercent] = useState(35);

  const result = useMemo(() => {
    const intPct = internalMax > 0 ? internalScored / internalMax : 0;
    const weightedInternal = intPct * internalWeight;
    const neededWeightedExternal = targetPercent - weightedInternal;
    const neededExternalPercent =
      externalWeight > 0 ? (neededWeightedExternal / externalWeight) * 100 : 0;
    const neededExternalMarks = (neededExternalPercent / 100) * externalMax;
    const minPassMarks = (minExternalPassPercent / 100) * externalMax;
    const achievableMax = weightedInternal + externalWeight;

    return {
      intPct: intPct * 100,
      weightedInternal,
      neededExternalMarks,
      neededExternalPercent,
      minPassMarks,
      achievableMax,
      impossible: neededExternalMarks > externalMax,
      alreadyHit: neededExternalMarks <= 0,
    };
  }, [
    externalMax,
    externalWeight,
    internalMax,
    internalScored,
    internalWeight,
    minExternalPassPercent,
    targetPercent,
  ]);

  const handleReset = () => {
    setInternalScored(32);
    setInternalMax(40);
    setInternalWeight(40);
    setExternalMax(100);
    setExternalWeight(60);
    setTargetPercent(75);
    setMinExternalPassPercent(35);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Exam Weightage & Internal Score"
        icon={<Calculator className="h-4 w-4" />}
        actions={<ResetButton onReset={handleReset} />}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <label className="text-xs text-zinc-600 dark:text-zinc-400">
              Internal Scored
              <input
                type="number"
                value={internalScored}
                onChange={(e) => setInternalScored(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
              />
            </label>
            <label className="text-xs text-zinc-600 dark:text-zinc-400">
              Internal Max
              <input
                type="number"
                value={internalMax}
                onChange={(e) => setInternalMax(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
              />
            </label>
            <label className="text-xs text-zinc-600 dark:text-zinc-400">
              Internal Weight %
              <input
                type="number"
                value={internalWeight}
                onChange={(e) => {
                  const w = Number(e.target.value);
                  setInternalWeight(w);
                  setExternalWeight(Math.max(0, 100 - w));
                }}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="text-xs text-zinc-600 dark:text-zinc-400">
              Final Exam Max
              <input
                type="number"
                value={externalMax}
                onChange={(e) => setExternalMax(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
              />
            </label>
            <label className="text-xs text-zinc-600 dark:text-zinc-400">
              Final Weight %
              <input
                type="number"
                value={externalWeight}
                onChange={(e) => setExternalWeight(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
              />
            </label>
            <label className="text-xs text-zinc-600 dark:text-zinc-400">
              Min Pass % (Final)
              <input
                type="number"
                value={minExternalPassPercent}
                onChange={(e) => setMinExternalPassPercent(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
              />
            </label>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
              <span>Target Overall Grade</span>
              <span className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                {targetPercent}%
              </span>
            </div>
            <input
              type="range"
              min={35}
              max={100}
              value={targetPercent}
              onChange={(e) => setTargetPercent(Number(e.target.value))}
              className="w-full accent-teal-600"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[40, 50, 60, 70, 75, 80, 90].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setTargetPercent(p)}
                  className="rounded-full border border-zinc-200 px-2.5 py-0.5 text-xs hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                >
                  {p}%
                </button>
              ))}
            </div>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Required Final Exam Score" icon={<Target className="h-4 w-4" />}>
        <div className="space-y-4">
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-5 dark:border-teal-800/70 dark:bg-teal-950/40">
            <p className="text-xs font-medium text-teal-800 dark:text-teal-300">
              To achieve {targetPercent}% overall
            </p>
            <p className="mt-2 text-4xl font-bold tabular-nums text-teal-950 dark:text-teal-50">
              {result.impossible
                ? "Unreachable"
                : result.alreadyHit
                  ? "0"
                  : `${Math.ceil(Math.max(result.neededExternalMarks, result.minPassMarks))} / ${externalMax}`}
            </p>
            <p className="mt-1.5 text-sm text-teal-800/90 dark:text-teal-200/90">
              {result.impossible
                ? `Maximum achievable overall score is ${result.achievableMax.toFixed(1)}%.`
                : result.alreadyHit
                  ? `You still need at least ${Math.ceil(result.minPassMarks)}/${externalMax} (${minExternalPassPercent}%) to satisfy the minimum final exam pass rule.`
                  : `Exact raw target: ${result.neededExternalMarks.toFixed(1)} (${result.neededExternalPercent.toFixed(1)}% in final exam).`}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
              <p className="text-xs text-zinc-500">Internal Contribution</p>
              <p className="mt-1 font-semibold tabular-nums">
                {result.weightedInternal.toFixed(1)} / {internalWeight}%
              </p>
              <p className="text-[11px] text-zinc-500">({result.intPct.toFixed(1)}% scored)</p>
            </div>
            <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
              <p className="text-xs text-zinc-500">Best Possible Total</p>
              <p className="mt-1 font-semibold tabular-nums">
                {result.achievableMax.toFixed(1)}%
              </p>
              <p className="text-[11px] text-zinc-500">if you score {externalMax}/{externalMax}</p>
            </div>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
