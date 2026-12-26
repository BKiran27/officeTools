"use client";

import React, { useEffect, useState } from "react";
import { CalendarDays, Printer } from "lucide-react";
import { ToolPanel } from "@/components/tool-layout";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SLOTS = ["09:00", "10:00", "11:15", "12:15", "14:00", "15:00"];
const STORAGE_KEY = "officetools:timetable";

const SAMPLE_GRID: Record<string, string> = {
  "Mon-09:00": "Maths",
  "Mon-10:00": "DSA",
  "Tue-09:00": "Physics",
  "Tue-11:15": "DBMS",
  "Wed-10:00": "OS",
  "Thu-14:00": "Lab",
  "Fri-09:00": "Networks",
  "Sat-10:00": "Seminar",
};

const COLORS = [
  "bg-teal-50 text-teal-900 border-teal-200 dark:bg-teal-950/50 dark:text-teal-200 dark:border-teal-800",
  "bg-sky-50 text-sky-900 border-sky-200 dark:bg-sky-950/50 dark:text-sky-200 dark:border-sky-800",
  "bg-violet-50 text-violet-900 border-violet-200 dark:bg-violet-950/50 dark:text-violet-200 dark:border-violet-800",
  "bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800",
  "bg-rose-50 text-rose-900 border-rose-200 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800",
  "bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800",
];

function colorFor(text: string): string {
  if (!text.trim()) return "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800";
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
  return COLORS[Math.abs(h) % COLORS.length];
}

export default function TimetableGeneratorTool() {
  const { toast } = useToast();
  const [grid, setGrid] = useState<Record<string, string>>(SAMPLE_GRID);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setGrid(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  const updateCell = (key: string, value: string) => {
    const next = { ...grid, [key]: value };
    setGrid(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const exportCsv = () => {
    const header = ["Time", ...DAYS].join(",");
    const rows = SLOTS.map((slot) =>
      [slot, ...DAYS.map((d) => `"${(grid[`${d}-${slot}`] || "").replace(/"/g, '""')}"`)].join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "weekly-timetable.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Timetable CSV exported", variant: "success" });
  };

  return (
    <ToolPanel
      title="Weekly Class Timetable (auto-saved locally)"
      icon={<CalendarDays className="h-4 w-4" />}
      actions={
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <ResetButton onReset={() => { setGrid({}); localStorage.removeItem(STORAGE_KEY); }} />
          <DownloadButton onDownload={exportCsv} label="CSV" />
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-600"
          >
            <Printer className="h-3.5 w-3.5" /> Print
          </button>
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-separate border-spacing-1.5 text-xs">
          <thead>
            <tr>
              <th className="w-20 rounded-lg bg-zinc-100 p-2 text-left font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                Time
              </th>
              {DAYS.map((day) => (
                <th
                  key={day}
                  className="rounded-lg bg-zinc-100 p-2 text-center font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                >
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SLOTS.map((slot) => (
              <tr key={slot}>
                <td className="rounded-lg bg-zinc-50 px-2 py-2 font-mono font-medium text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                  {slot}
                </td>
                {DAYS.map((day) => {
                  const key = `${day}-${slot}`;
                  const val = grid[key] || "";
                  return (
                    <td key={key}>
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => updateCell(key, e.target.value)}
                        placeholder="—"
                        className={`w-full rounded-lg border px-2 py-2.5 text-center font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500/40 ${colorFor(val)}`}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[11px] text-zinc-500">
        Click any cell to type a subject or lab. Same subject names automatically share the same colour.
      </p>
    </ToolPanel>
  );
}
