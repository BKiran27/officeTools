"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { DownloadButton } from "@/components/ui/action-buttons";
import { downloadCsvFile } from "@/lib/spreadsheet-utils";

const INITIAL = ["Mon", "Tue", "Wed", "Thu", "Fri"].map((day) => ({
  day,
  inTime: "09:00",
  outTime: "18:00",
  breakMins: 60,
}));

export default function WorkHoursCalculatorTool() {
  const [rows, setRows] = useState(INITIAL);
  const [hourlyRate, setHourlyRate] = useState(500);

  const calc = useMemo(() => {
    const computed = rows.map((r) => {
      const [ih, im] = r.inTime.split(":").map(Number);
      const [oh, om] = r.outTime.split(":").map(Number);
      const mins = Math.max(0, oh * 60 + om - (ih * 60 + im) - r.breakMins);
      return { ...r, hours: mins / 60 };
    });
    const totalHours = computed.reduce((s, r) => s + r.hours, 0);
    return { computed, totalHours, pay: totalHours * hourlyRate };
  }, [rows, hourlyRate]);

  return (
    <ToolGrid>
      <ToolPanel title="Weekly Timecard" subtitle="Track In/Out times & unpaid breaks">
        <div className="space-y-2.5 text-xs">
          {rows.map((r, i) => (
            <div key={r.day} className="grid grid-cols-[44px_1fr_1fr_72px] items-center gap-2">
              <span className="font-semibold">{r.day}</span>
              <Input type="time" value={r.inTime} onChange={(e) => setRows((p) => p.map((x, idx) => (idx === i ? { ...x, inTime: e.target.value } : x)))} className="font-mono" />
              <Input type="time" value={r.outTime} onChange={(e) => setRows((p) => p.map((x, idx) => (idx === i ? { ...x, outTime: e.target.value } : x)))} className="font-mono" />
              <Input type="number" min={0} value={r.breakMins} onChange={(e) => setRows((p) => p.map((x, idx) => (idx === i ? { ...x, breakMins: Number(e.target.value) || 0 } : x)))} className="font-mono" title="Break minutes" />
            </div>
          ))}
          <div className="pt-2"><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Hourly Rate (optional)</label><Input type="number" value={hourlyRate} onChange={(e) => setHourlyRate(Number(e.target.value) || 0)} className="font-mono" /></div>
        </div>
      </ToolPanel>

      <ToolPanel title="Weekly Summary" actions={<DownloadButton label="Export CSV" onDownload={() => downloadCsvFile([["Day", "In", "Out", "Break (m)", "Hours"], ...calc.computed.map((r) => [r.day, r.inTime, r.outTime, String(r.breakMins), r.hours.toFixed(2)])], "timesheet.csv")} />}>
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-900/60 dark:bg-teal-950/30"><p className="text-teal-800 dark:text-teal-300">Total Hours</p><p className="mt-1 font-mono text-2xl font-bold text-teal-950 dark:text-teal-100">{calc.totalHours.toFixed(2)} hrs</p></div>
            <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"><p className="text-zinc-500">Estimated Pay</p><p className="mt-1 font-mono text-2xl font-bold">{calc.pay.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p></div>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
