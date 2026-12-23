"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Textarea } from "@/components/ui/input";

export default function WorkingDaysCalculatorTool() {
  const [start, setStart] = useState("2026-12-01");
  const [end, setEnd] = useState("2026-12-31");
  const [hoursPerDay, setHoursPerDay] = useState(8);
  const [holidaysText, setHolidaysText] = useState("2026-12-25");

  const stats = useMemo(() => {
    const s = new Date(start + "T00:00:00");
    const e = new Date(end + "T00:00:00");
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e < s) return null;
    const holidaySet = new Set(holidaysText.split(/[\n,;]/).map((x) => x.trim()).filter(Boolean));
    let total = 0;
    let weekends = 0;
    let holidays = 0;
    let working = 0;
    const cur = new Date(s);
    while (cur <= e && total < 4000) {
      total++;
      const dow = cur.getDay();
      const iso = cur.toISOString().slice(0, 10);
      if (dow === 0 || dow === 6) weekends++;
      else if (holidaySet.has(iso)) holidays++;
      else working++;
      cur.setDate(cur.getDate() + 1);
    }
    return { total, weekends, holidays, working, billableHours: working * hoursPerDay };
  }, [start, end, hoursPerDay, holidaysText]);

  return (
    <ToolGrid>
      <ToolPanel title="Date Range & Holidays" subtitle="Exclude Sat/Sun weekends & custom holiday dates">
        <div className="space-y-3 text-xs">
          <div className="grid gap-3 sm:grid-cols-3">
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Start Date</label><Input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="font-mono" /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">End Date</label><Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="font-mono" /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Hours / Day</label><Input type="number" min={1} max={24} value={hoursPerDay} onChange={(e) => setHoursPerDay(Number(e.target.value) || 8)} className="font-mono" /></div>
          </div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Custom Holidays (YYYY-MM-DD, one per line)</label><Textarea value={holidaysText} onChange={(e) => setHolidaysText(e.target.value)} className="min-h-[80px] font-mono text-xs" /></div>
        </div>
      </ToolPanel>

      <ToolPanel title="Business Days Breakdown">
        {stats && (
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="col-span-2 rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-900/60 dark:bg-teal-950/30">
              <p className="text-teal-800 dark:text-teal-300">Net Working Days</p>
              <p className="mt-1 font-mono text-3xl font-bold text-teal-950 dark:text-teal-100">{stats.working}</p>
              <p className="mt-1 text-teal-700 dark:text-teal-400">{stats.billableHours} billable hours (@ {hoursPerDay}h/day)</p>
            </div>
            <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"><p className="text-zinc-500">Calendar Days</p><p className="font-mono text-lg font-bold">{stats.total}</p></div>
            <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"><p className="text-zinc-500">Weekends / Holidays</p><p className="font-mono text-lg font-bold">{stats.weekends} / {stats.holidays}</p></div>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
