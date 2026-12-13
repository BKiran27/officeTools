"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyButton } from "@/components/ui/action-buttons";

function countBusinessDays(start: Date, end: Date): number {
  const s = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const e = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  if (s > e) return countBusinessDays(end, start);

  let count = 0;
  const cur = new Date(s);
  while (cur < e) {
    const day = cur.getDay();
    if (day !== 0 && day !== 6) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

function exactYmdDiff(start: Date, end: Date) {
  let a = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  let b = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  if (a > b) [a, b] = [b, a];

  let years = b.getFullYear() - a.getFullYear();
  let months = b.getMonth() - a.getMonth();
  let days = b.getDate() - a.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthEnd = new Date(b.getFullYear(), b.getMonth(), 0);
    days += prevMonthEnd.getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return { years, months, days };
}

export default function DateDifferenceCalculatorTool() {
  const [startDate, setStartDate] = useState("2026-01-01");
  const [endDate, setEndDate] = useState("2026-12-31");

  const [baseDate, setBaseDate] = useState("2026-06-01");
  const [offsetOp, setOffsetOp] = useState<"add" | "sub">("add");
  const [offsetDays, setOffsetDays] = useState(30);

  const diff = useMemo(() => {
    const d1 = new Date(`${startDate}T00:00:00`);
    const d2 = new Date(`${endDate}T00:00:00`);
    if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return null;

    const totalMs = Math.abs(d2.getTime() - d1.getTime());
    const totalDays = Math.round(totalMs / 86400000);
    const weeks = Math.floor(totalDays / 7);
    const remDays = totalDays % 7;
    const businessDays = countBusinessDays(d1, d2);
    const ymd = exactYmdDiff(d1, d2);

    return { totalDays, weeks, remDays, businessDays, ymd, hours: totalDays * 24 };
  }, [startDate, endDate]);

  const targetDate = useMemo(() => {
    const d = new Date(`${baseDate}T00:00:00`);
    if (Number.isNaN(d.getTime())) return "";
    const delta = offsetOp === "add" ? offsetDays : -offsetDays;
    d.setDate(d.getDate() + delta);
    return d.toLocaleDateString(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }, [baseDate, offsetOp, offsetDays]);

  return (
    <ToolGrid>
      <ToolPanel title="Date Inputs" subtitle="Between two dates or add/subtract days">
        <Tabs defaultValue="diff">
          <TabsList>
            <TabsTrigger value="diff">Date Difference</TabsTrigger>
            <TabsTrigger value="offset">Add / Subtract Days</TabsTrigger>
          </TabsList>

          <TabsContent value="diff" className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="date-start" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Start Date
                </label>
                <Input
                  id="date-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="font-mono"
                />
              </div>
              <div>
                <label htmlFor="date-end" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  End Date
                </label>
                <Input
                  id="date-end"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="font-mono"
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="offset" className="space-y-4">
            <div>
              <label htmlFor="date-base" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Starting Date
              </label>
              <Input
                id="date-base"
                type="date"
                value={baseDate}
                onChange={(e) => setBaseDate(e.target.value)}
                className="font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Select value={offsetOp} onChange={(e) => setOffsetOp(e.target.value as "add" | "sub")}>
                <option value="add">Add (+)</option>
                <option value="sub">Subtract (-)</option>
              </Select>
              <Input
                type="number"
                min={0}
                value={offsetDays}
                onChange={(e) => setOffsetDays(parseInt(e.target.value, 10) || 0)}
                className="font-mono"
                aria-label="Number of days"
              />
            </div>

            {targetDate && (
              <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/70 dark:bg-teal-950/35">
                <div>
                  <p className="text-xs text-teal-800 dark:text-teal-300">Resulting Date</p>
                  <p className="mt-1 text-base font-semibold text-teal-950 dark:text-teal-50">
                    {targetDate}
                  </p>
                </div>
                <CopyButton text={targetDate} />
              </div>
            )}
          </TabsContent>
        </Tabs>
      </ToolPanel>

      <ToolPanel
        title="Duration Breakdown"
        subtitle="Calendar & business day summary"
        actions={diff && <CopyButton text={`${diff.totalDays} days (${diff.businessDays} business days)`} />}
      >
        {!diff ? (
          <p className="text-sm text-zinc-500">Pick valid start and end dates.</p>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/70 dark:bg-teal-950/35">
              <p className="text-xs font-medium text-teal-800 dark:text-teal-300">Exact Calendar Span</p>
              <p className="mt-1 text-2xl font-bold text-teal-950 dark:text-teal-50">
                {diff.ymd.years}y {diff.ymd.months}m {diff.ymd.days}d
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800">
                <p className="text-xs text-zinc-500">Total Days</p>
                <p className="mt-1 font-mono text-xl font-bold">{diff.totalDays.toLocaleString()}</p>
              </div>
              <div className="rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800">
                <p className="text-xs text-zinc-500">Business Weekdays</p>
                <p className="mt-1 font-mono text-xl font-bold">{diff.businessDays.toLocaleString()}</p>
              </div>
              <div className="rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800">
                <p className="text-xs text-zinc-500">Weeks + Days</p>
                <p className="mt-1 font-mono text-xl font-bold">
                  {diff.weeks}w {diff.remDays}d
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800">
                <p className="text-xs text-zinc-500">Total Hours</p>
                <p className="mt-1 font-mono text-xl font-bold">{diff.hours.toLocaleString()}</p>
              </div>
            </div>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
