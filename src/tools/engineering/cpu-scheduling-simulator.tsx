"use client";

import React, { useMemo, useState } from "react";
import { Plus, Trash2, Cpu } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { cn } from "@/lib/utils";

type SchedulerAlgo = "FCFS" | "SJF" | "RR";

interface Process {
  id: string;
  name: string;
  arrival: number;
  burst: number;
}

interface GanttSlice {
  name: string;
  start: number;
  end: number;
  color: string;
}

const SLICE_COLORS = ["#0f766e", "#6366f1", "#ea580c", "#db2777", "#0284c7", "#65a30d"];

export default function CpuSchedulingSimulatorTool() {
  const [algo, setAlgo] = useState<SchedulerAlgo>("RR");
  const [quantum, setQuantum] = useState(2);
  const [procs, setProcs] = useState<Process[]>([
    { id: "1", name: "P1", arrival: 0, burst: 5 },
    { id: "2", name: "P2", arrival: 1, burst: 3 },
    { id: "3", name: "P3", arrival: 2, burst: 8 },
    { id: "4", name: "P4", arrival: 3, burst: 2 },
  ]);

  const result = useMemo(() => {
    const colorMap: Record<string, string> = {};
    procs.forEach((p, idx) => (colorMap[p.name] = SLICE_COLORS[idx % SLICE_COLORS.length]));

    const gantt: GanttSlice[] = [];
    const completion: Record<string, number> = {};
    const list = procs.map((p) => ({ ...p, rem: Math.max(1, p.burst) })).sort((a, b) => a.arrival - b.arrival);

    let time = 0;
    if (algo === "FCFS") {
      for (const p of list) {
        if (time < p.arrival) time = p.arrival;
        gantt.push({ name: p.name, start: time, end: time + p.rem, color: colorMap[p.name] });
        time += p.rem;
        completion[p.name] = time;
      }
    } else if (algo === "SJF") {
      const done = new Set<string>();
      while (done.size < list.length) {
        const ready = list.filter((p) => !done.has(p.id) && p.arrival <= time);
        if (ready.length === 0) {
          time = Math.min(...list.filter((p) => !done.has(p.id)).map((p) => p.arrival));
          continue;
        }
        ready.sort((a, b) => a.rem - b.rem);
        const p = ready[0];
        gantt.push({ name: p.name, start: time, end: time + p.rem, color: colorMap[p.name] });
        time += p.rem;
        completion[p.name] = time;
        done.add(p.id);
      }
    } else {
      const q = Math.max(1, quantum);
      const queue: typeof list = [];
      let idx = 0;
      while (idx < list.length || queue.length > 0) {
        while (idx < list.length && list[idx].arrival <= time) queue.push(list[idx++]);
        if (queue.length === 0) {
          time = list[idx].arrival;
          continue;
        }
        const p = queue.shift()!;
        const run = Math.min(q, p.rem);
        gantt.push({ name: p.name, start: time, end: time + run, color: colorMap[p.name] });
        time += run;
        p.rem -= run;
        while (idx < list.length && list[idx].arrival <= time) queue.push(list[idx++]);
        if (p.rem > 0) queue.push(p);
        else completion[p.name] = time;
      }
    }

    const metrics = list.map((p) => {
      const ct = completion[p.name] || 0;
      const tat = ct - p.arrival;
      const wt = tat - p.burst;
      return { name: p.name, arrival: p.arrival, burst: p.burst, ct, tat, wt };
    });
    const avgWT = metrics.length ? metrics.reduce((s, m) => s + m.wt, 0) / metrics.length : 0;
    const avgTAT = metrics.length ? metrics.reduce((s, m) => s + m.tat, 0) / metrics.length : 0;
    return { gantt, metrics, avgWT, avgTAT, totalTime: Math.max(1, time) };
  }, [algo, procs, quantum]);

  const addProc = () => {
    setProcs((prev) => [
      ...prev,
      { id: crypto.randomUUID(), name: `P${prev.length + 1}`, arrival: 0, burst: 4 },
    ]);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Processes & Algorithm"
        icon={<Cpu className="h-4 w-4" />}
        actions={
          <div className="flex gap-1">
            {(["FCFS", "SJF", "RR"] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAlgo(a)}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-xs font-semibold",
                  algo === a
                    ? "border-orange-500 bg-orange-50 text-orange-800 dark:bg-orange-950/50 dark:text-orange-300"
                    : "border-zinc-200 text-zinc-600 dark:border-zinc-700"
                )}
              >
                {a}
              </button>
            ))}
          </div>
        }
      >
        <div className="space-y-3">
          {algo === "RR" && (
            <label className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2 text-xs dark:bg-zinc-900">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Time Quantum</span>
              <input
                type="number"
                min={1}
                value={quantum}
                onChange={(e) => setQuantum(Math.max(1, Number(e.target.value)))}
                className="w-20 rounded border border-zinc-200 bg-white px-2 py-1 text-center font-mono dark:border-zinc-700 dark:bg-zinc-800"
              />
            </label>
          )}
          <div className="grid grid-cols-12 gap-2 text-[11px] font-medium text-zinc-500">
            <span className="col-span-4">Process</span>
            <span className="col-span-3">Arrival</span>
            <span className="col-span-3">Burst</span>
            <span className="col-span-2" />
          </div>
          {procs.map((p) => (
            <div key={p.id} className="grid grid-cols-12 items-center gap-2">
              <input
                type="text"
                value={p.name}
                onChange={(e) => setProcs((prev) => prev.map((x) => (x.id === p.id ? { ...x, name: e.target.value } : x)))}
                className="col-span-4 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm font-mono dark:border-zinc-700 dark:bg-zinc-900"
              />
              <input
                type="number"
                min={0}
                value={p.arrival}
                onChange={(e) => setProcs((prev) => prev.map((x) => (x.id === p.id ? { ...x, arrival: Math.max(0, Number(e.target.value)) } : x)))}
                className="col-span-3 rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-sm tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
              />
              <input
                type="number"
                min={1}
                value={p.burst}
                onChange={(e) => setProcs((prev) => prev.map((x) => (x.id === p.id ? { ...x, burst: Math.max(1, Number(e.target.value)) } : x)))}
                className="col-span-3 rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-sm tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
              />
              <button
                type="button"
                onClick={() => setProcs((prev) => (prev.length > 1 ? prev.filter((x) => x.id !== p.id) : prev))}
                className="col-span-2 flex justify-center rounded p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
                aria-label="Remove process"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addProc}
            className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-orange-400 px-3 py-1.5 text-xs font-medium text-orange-700 dark:text-orange-300"
          >
            <Plus className="h-3.5 w-3.5" /> Add process
          </button>
        </div>
      </ToolPanel>

      <ToolPanel title="Gantt Chart & Metrics" icon={<Cpu className="h-4 w-4" />}>
        <div className="space-y-4">
          <div className="flex h-14 w-full overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700">
            {result.gantt.map((s, idx) => {
              const widthPct = ((s.end - s.start) / result.totalTime) * 100;
              return (
                <div
                  key={idx}
                  style={{ width: `${widthPct}%`, backgroundColor: s.color }}
                  title={`${s.name}: ${s.start} → ${s.end}`}
                  className="flex flex-col items-center justify-center border-r border-white/25 text-[11px] font-bold text-white"
                >
                  <span className="truncate">{s.name}</span>
                  <span className="font-mono text-[9px] font-normal opacity-90">{s.end}</span>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3 dark:border-teal-800/60 dark:bg-teal-950/30">
              <p className="text-xs text-teal-800 dark:text-teal-300">Avg Waiting Time</p>
              <p className="mt-1 font-mono text-2xl font-bold text-teal-950 dark:text-teal-100">
                {result.avgWT.toFixed(2)}
              </p>
            </div>
            <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-3 dark:border-orange-800/60 dark:bg-orange-950/30">
              <p className="text-xs text-orange-800 dark:text-orange-300">Avg Turnaround Time</p>
              <p className="mt-1 font-mono text-2xl font-bold text-orange-950 dark:text-orange-100">
                {result.avgTAT.toFixed(2)}
              </p>
            </div>
          </div>

          <table className="w-full rounded-lg border border-zinc-200 text-xs font-mono dark:border-zinc-800">
            <thead className="bg-zinc-100 dark:bg-zinc-800">
              <tr>
                <th className="p-2 text-left">Proc</th>
                <th className="p-2 text-right">CT</th>
                <th className="p-2 text-right">TAT</th>
                <th className="p-2 text-right">WT</th>
              </tr>
            </thead>
            <tbody>
              {result.metrics.map((m) => (
                <tr key={m.name} className="border-t border-zinc-200 dark:border-zinc-800">
                  <td className="p-2 font-semibold">{m.name}</td>
                  <td className="p-2 text-right">{m.ct}</td>
                  <td className="p-2 text-right">{m.tat}</td>
                  <td className="p-2 text-right">{m.wt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
