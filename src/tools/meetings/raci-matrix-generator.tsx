"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton, DownloadButton } from "@/components/ui/action-buttons";
import { downloadCsvFile } from "@/lib/spreadsheet-utils";

const ROLES = ["PM", "Tech Lead", "Designer", "QA", "Stakeholder"];
const CYCLE = ["R", "A", "C", "I", ""] as const;
type RaciVal = (typeof CYCLE)[number];

const BADGE_STYLE: Record<RaciVal, string> = {
  R: "bg-teal-100 text-teal-900 border-teal-300 dark:bg-teal-950 dark:text-teal-200 dark:border-teal-700",
  A: "bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-950 dark:text-rose-200 dark:border-rose-700",
  C: "bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-700",
  I: "bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950 dark:text-sky-200 dark:border-sky-700",
  "": "bg-zinc-50 text-zinc-400 border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800",
};

export default function RaciMatrixGeneratorTool() {
  const [tasks, setTasks] = useState([
    { id: "1", name: "Requirements Gathering", map: { PM: "A", "Tech Lead": "C", Designer: "C", QA: "I", Stakeholder: "R" } as Record<string, RaciVal> },
    { id: "2", name: "UI/UX Design", map: { PM: "A", "Tech Lead": "C", Designer: "R", QA: "I", Stakeholder: "I" } as Record<string, RaciVal> },
    { id: "3", name: "Development & Release", map: { PM: "I", "Tech Lead": "A", Designer: "C", QA: "R", Stakeholder: "I" } as Record<string, RaciVal> },
  ]);

  const cycle = (taskId: string, role: string) => {
    setTasks((p) =>
      p.map((t) => {
        if (t.id !== taskId) return t;
        const curr = t.map[role] || "";
        const next = CYCLE[(CYCLE.indexOf(curr) + 1) % CYCLE.length];
        return { ...t, map: { ...t.map, [role]: next } };
      })
    );
  };

  const md = `| Task | ${ROLES.join(" | ")} |\n| --- | ${ROLES.map(() => "---").join(" | ")} |\n${tasks.map((t) => `| ${t.name} | ${ROLES.map((r) => t.map[r] || "—").join(" | ")} |`).join("\n")}`;

  return (
    <ToolPanel
      title="RACI Responsibility Matrix"
      subtitle="Click any cell to cycle: R (Responsible) → A (Accountable) → C (Consulted) → I (Informed)"
      actions={
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="outline" onClick={() => setTasks((p) => [...p, { id: String(Date.now()), name: "New Deliverable", map: {} }])}><Plus className="h-3.5 w-3.5" /><span>Add Task</span></Button>
          <CopyButton text={md} />
          <DownloadButton label="CSV" onDownload={() => downloadCsvFile([["Task", ...ROLES], ...tasks.map((t) => [t.name, ...ROLES.map((r) => t.map[r] || "")])], "raci-matrix.csv")} />
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="border-b border-zinc-200 dark:border-zinc-800">
            <tr>
              <th className="py-2 pr-3 text-left">Task / Deliverable</th>
              {ROLES.map((r) => <th key={r} className="px-2 py-2 text-center">{r}</th>)}
              <th className="px-2 py-2 text-left">Check</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {tasks.map((t) => {
              const aCount = ROLES.filter((r) => t.map[r] === "A").length;
              const rCount = ROLES.filter((r) => t.map[r] === "R").length;
              const warn = aCount !== 1 || rCount < 1;
              return (
                <tr key={t.id}>
                  <td className="py-2 pr-3"><Input value={t.name} onChange={(e) => setTasks((p) => p.map((x) => (x.id === t.id ? { ...x, name: e.target.value } : x)))} className="h-8 text-xs" /></td>
                  {ROLES.map((r) => {
                    const val = t.map[r] || "";
                    return (
                      <td key={r} className="px-1.5 py-2 text-center">
                        <button type="button" onClick={() => cycle(t.id, r)} className={`h-8 w-10 rounded-lg border font-mono font-bold cursor-pointer ${BADGE_STYLE[val]}`}>
                          {val || "·"}
                        </button>
                      </td>
                    );
                  })}
                  <td className={`whitespace-nowrap px-2 py-2 text-[11px] font-medium ${warn ? "text-amber-600" : "text-emerald-600"}`}>
                    {aCount !== 1 ? `Need 1 A (has ${aCount})` : rCount < 1 ? "Need ≥1 R" : "OK"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </ToolPanel>
  );
}
