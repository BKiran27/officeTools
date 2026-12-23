"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";

export default function AttendanceCalculatorTool() {
  const [totalDays, setTotalDays] = useState(22);
  const [present, setPresent] = useState(16);
  const [holidays, setHolidays] = useState(2);
  const [targetPct, setTargetPct] = useState(85);

  const stats = useMemo(() => {
    const effectiveTotal = Math.max(1, totalDays - holidays);
    const absent = Math.max(0, effectiveTotal - present);
    const currentPct = (present / effectiveTotal) * 100;
    const t = Math.min(99.9, Math.max(1, targetPct)) / 100;
    const daysNeeded = currentPct >= targetPct ? 0 : Math.ceil((t * effectiveTotal - present) / (1 - t));
    const canMiss = currentPct <= targetPct ? 0 : Math.floor((present - t * effectiveTotal) / t);
    return { effectiveTotal, absent, currentPct, daysNeeded, canMiss };
  }, [totalDays, present, holidays, targetPct]);

  return (
    <ToolGrid>
      <ToolPanel title="Attendance Inputs" subtitle="Track monthly/semester attendance & plan recovery">
        <div className="grid gap-3 text-xs sm:grid-cols-2">
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Total Days in Period</label><Input type="number" min={1} value={totalDays} onChange={(e) => setTotalDays(Math.max(1, Number(e.target.value) || 1))} className="font-mono" /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Public Holidays</label><Input type="number" min={0} value={holidays} onChange={(e) => setHolidays(Math.max(0, Number(e.target.value) || 0))} className="font-mono" /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Days Present</label><Input type="number" min={0} value={present} onChange={(e) => setPresent(Math.max(0, Number(e.target.value) || 0))} className="font-mono" /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Target Attendance (%)</label><Input type="number" min={1} max={99} value={targetPct} onChange={(e) => setTargetPct(Math.max(1, Math.min(99, Number(e.target.value) || 75)))} className="font-mono" /></div>
        </div>
      </ToolPanel>

      <ToolPanel title="Attendance Status & Planner">
        <div className="space-y-3 text-xs">
          <div className={`rounded-xl border p-4 ${stats.currentPct >= targetPct ? "border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200" : "border-amber-200 bg-amber-50/70 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"}`}>
            <p className="font-medium">Current Attendance</p>
            <p className="mt-1 font-mono text-3xl font-bold">{stats.currentPct.toFixed(1)}%</p>
            <p className="mt-1">Present: {present} / {stats.effectiveTotal} working days (Absent: {stats.absent})</p>
          </div>
          <div className="rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800">
            {stats.daysNeeded > 0 ? (
              <p>You need to attend <strong>{stats.daysNeeded} consecutive working day{stats.daysNeeded === 1 ? "" : "s"}</strong> to reach <strong>{targetPct}%</strong>.</p>
            ) : (
              <p>You are on track! You can take up to <strong>{stats.canMiss} day{stats.canMiss === 1 ? "" : "s"}</strong> off while staying at or above <strong>{targetPct}%</strong>.</p>
            )}
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
