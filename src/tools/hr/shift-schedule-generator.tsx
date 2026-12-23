"use client";

import React, { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DownloadButton } from "@/components/ui/action-buttons";
import { downloadCsvFile } from "@/lib/spreadsheet-utils";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SHIFTS = ["Morning (9–5)", "Evening (2–10)", "Night (10–6)", "OFF"];

export default function ShiftScheduleGeneratorTool() {
  const [namesText, setNamesText] = useState("Aarav\nPriya\nKabir\nMeera\nRohan");
  const [rotationOffset, setRotationOffset] = useState(0);

  const schedule = useMemo(() => {
    const emps = namesText.split("\n").map((s) => s.trim()).filter(Boolean);
    return emps.map((name, ei) => ({
      name,
      shifts: DAYS.map((_, di) => SHIFTS[(ei + di + rotationOffset) % SHIFTS.length]),
    }));
  }, [namesText, rotationOffset]);

  return (
    <ToolGrid>
      <ToolPanel title="Employee Roster" subtitle="Generate fair rotating weekly shifts locally">
        <div className="space-y-3 text-xs">
          <label className="block font-medium text-zinc-600 dark:text-zinc-400">One employee name per line</label>
          <Textarea value={namesText} onChange={(e) => setNamesText(e.target.value)} className="min-h-[160px] text-xs" />
          <Button variant="outline" onClick={() => setRotationOffset((o) => o + 1)} className="w-full">
            <RefreshCw className="h-3.5 w-3.5" /><span>Rotate Next Week&apos;s Shifts</span>
          </Button>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Weekly Shift Matrix"
        actions={
          <DownloadButton
            label="Export CSV"
            onDownload={() =>
              downloadCsvFile([["Employee", ...DAYS], ...schedule.map((s) => [s.name, ...s.shifts])], "weekly-shift-schedule.csv")
            }
          />
        }
      >
        <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-[11px]">
            <thead className="bg-zinc-50 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
              <tr>
                <th className="px-2.5 py-2 text-left">Employee</th>
                {DAYS.map((d) => <th key={d} className="px-2 py-2 text-left">{d}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {schedule.map((row) => (
                <tr key={row.name}>
                  <td className="px-2.5 py-2 font-semibold">{row.name}</td>
                  {row.shifts.map((sh, i) => (
                    <td key={i} className={`whitespace-nowrap px-2 py-2 ${sh === "OFF" ? "text-zinc-400" : "text-teal-700 dark:text-teal-300 font-medium"}`}>
                      {sh.split(" ")[0]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
