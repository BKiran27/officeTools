"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";

export default function DeadlineCalculatorTool() {
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [days, setDays] = useState(14);
  const [mode, setMode] = useState<"business" | "calendar">("business");
  const [dir, setDir] = useState<"add" | "sub">("add");

  const target = useMemo(() => {
    const cur = new Date(startDate + "T00:00:00");
    if (Number.isNaN(cur.getTime())) return null;
    const step = dir === "add" ? 1 : -1;
    let remaining = Math.max(0, days);
    if (mode === "calendar") {
      cur.setDate(cur.getDate() + step * remaining);
    } else {
      while (remaining > 0) {
        cur.setDate(cur.getDate() + step);
        const dow = cur.getDay();
        if (dow !== 0 && dow !== 6) remaining--;
      }
    }
    return cur.toLocaleDateString("en-IN", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });
  }, [startDate, days, mode, dir]);

  return (
    <ToolGrid>
      <ToolPanel title="Deadline Settings" subtitle="Add or subtract business or calendar days">
        <div className="grid gap-3 text-xs sm:grid-cols-2">
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Anchor Date</label><Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="font-mono" /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Days</label><Input type="number" min={0} value={days} onChange={(e) => setDays(Math.max(0, Number(e.target.value) || 0))} className="font-mono" /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Direction</label><Select value={dir} onChange={(e) => setDir(e.target.value as "add" | "sub")}><option value="add">Add Days (Forward)</option><option value="sub">Subtract Days (Backward)</option></Select></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Day Type</label><Select value={mode} onChange={(e) => setMode(e.target.value as "business" | "calendar")}><option value="business">Business Days (Skip Sat/Sun)</option><option value="calendar">Calendar Days</option></Select></div>
        </div>
      </ToolPanel>

      <ToolPanel title="Computed Deadline">
        <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-6 text-center dark:border-teal-900/60 dark:bg-teal-950/30">
          <p className="text-xs text-teal-800 dark:text-teal-300">Target Date</p>
          <p className="mt-2 font-mono text-xl font-bold text-teal-950 dark:text-teal-100">{target || "—"}</p>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
