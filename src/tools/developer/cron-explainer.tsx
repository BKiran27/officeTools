"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/action-buttons";

const PRESETS = [
  { label: "Every 5 min", expr: "*/5 * * * *" },
  { label: "Hourly", expr: "0 * * * *" },
  { label: "Daily 9:00 AM", expr: "0 9 * * *" },
  { label: "Weekdays 8:30 AM", expr: "30 8 * * 1-5" },
  { label: "Monthly 1st", expr: "0 0 1 * *" },
];

function matchesField(val: number, expr: string): boolean {
  if (expr === "*") return true;
  return expr.split(",").some((part) => {
    if (part.startsWith("*/")) {
      const step = parseInt(part.slice(2), 10);
      return step > 0 && val % step === 0;
    }
    if (part.includes("-")) {
      const [a, b] = part.split("-").map(Number);
      return val >= a && val <= b;
    }
    return Number(part) === val;
  });
}

function describeField(expr: string, unit: string): string {
  if (expr === "*") return `every ${unit}`;
  if (expr.startsWith("*/")) return `every ${expr.slice(2)} ${unit}(s)`;
  return `${unit} ${expr}`;
}

export default function CronExplainerTool() {
  const [expr, setExpr] = useState("30 8 * * 1-5");

  const parsed = useMemo(() => {
    const parts = expr.trim().split(/\s+/);
    if (parts.length !== 5) {
      return {
        error: "Enter a standard 5-field cron expression (min hour day month weekday).",
        summary: "",
        nextRuns: [] as string[],
      };
    }
    const [min, hour, dom, mon, dow] = parts;
    const summary = `Runs at ${describeField(min, "minute")}, ${describeField(hour, "hour")}, on ${describeField(dom, "day")}, in ${describeField(mon, "month")}, on ${describeField(dow, "weekday")}.`;

    const nextRuns: string[] = [];
    const cur = new Date();
    cur.setSeconds(0, 0);
    cur.setMinutes(cur.getMinutes() + 1);

    let guard = 0;
    while (nextRuns.length < 6 && guard < 60 * 24 * 60) {
      if (
        matchesField(cur.getMinutes(), min) &&
        matchesField(cur.getHours(), hour) &&
        matchesField(cur.getDate(), dom) &&
        matchesField(cur.getMonth() + 1, mon) &&
        matchesField(cur.getDay(), dow)
      ) {
        nextRuns.push(cur.toLocaleString());
      }
      cur.setMinutes(cur.getMinutes() + 1);
      guard++;
    }

    return { error: null as string | null, summary, nextRuns };
  }, [expr]);

  return (
    <ToolGrid>
      <ToolPanel title="Cron Expression (5-Field)">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <Button key={p.label} size="sm" variant="outline" onClick={() => setExpr(p.expr)}>
                {p.label}
              </Button>
            ))}
          </div>

          <div>
            <label htmlFor="cron-in" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Expression (minute · hour · day · month · weekday)
            </label>
            <Input
              id="cron-in"
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              className="h-12 font-mono text-lg"
            />
          </div>

          <div className="grid grid-cols-5 gap-2 text-center text-[11px] text-zinc-500">
            {["Minute (0-59)", "Hour (0-23)", "Day (1-31)", "Month (1-12)", "Weekday (0-6)"].map((lbl) => (
              <div key={lbl} className="rounded-lg border border-zinc-200 p-2 dark:border-zinc-800">
                {lbl}
              </div>
            ))}
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Schedule Explanation & Next Runs" actions={<CopyButton text={expr} />}>
        {parsed.error ? (
          <p className="text-sm text-rose-600">{parsed.error}</p>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 text-sm font-medium text-teal-950 dark:border-teal-800/70 dark:bg-teal-950/35 dark:text-teal-50">
              {parsed.summary}
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Next 6 Scheduled Executions (Local Time)
              </p>
              <ul className="space-y-1.5 font-mono text-xs">
                {parsed.nextRuns.map((r, i) => (
                  <li key={i} className="rounded-lg border border-zinc-200 px-3 py-2 dark:border-zinc-800">
                    {i + 1}. {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
