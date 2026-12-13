"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

export default function AgeCalculatorTool() {
  const [dob, setDob] = useState("1998-05-14");
  const [asOf, setAsOf] = useState(() => new Date().toISOString().slice(0, 10));

  const result = useMemo(() => {
    const birth = new Date(`${dob}T00:00:00`);
    const target = new Date(`${asOf}T00:00:00`);
    if (Number.isNaN(birth.getTime()) || Number.isNaN(target.getTime()) || birth > target) {
      return null;
    }

    let years = target.getFullYear() - birth.getFullYear();
    let months = target.getMonth() - birth.getMonth();
    let days = target.getDate() - birth.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonthDays = new Date(target.getFullYear(), target.getMonth(), 0).getDate();
      days += prevMonthDays;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const totalDays = Math.floor((target.getTime() - birth.getTime()) / 86400000);
    const totalWeeks = Math.floor(totalDays / 7);
    const totalMonths = years * 12 + months;
    const birthWeekday = birth.toLocaleDateString(undefined, { weekday: "long" });

    let nextBday = new Date(target.getFullYear(), birth.getMonth(), birth.getDate());
    if (nextBday <= target) {
      nextBday = new Date(target.getFullYear() + 1, birth.getMonth(), birth.getDate());
    }
    const daysUntilNext = Math.ceil((nextBday.getTime() - target.getTime()) / 86400000);

    return {
      years,
      months,
      days,
      totalDays,
      totalWeeks,
      totalMonths,
      totalHours: totalDays * 24,
      birthWeekday,
      daysUntilNext,
    };
  }, [dob, asOf]);

  return (
    <ToolGrid>
      <ToolPanel title="Date of Birth & Target Date">
        <div className="space-y-4">
          <div>
            <label htmlFor="age-dob" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Date of Birth
            </label>
            <Input
              id="age-dob"
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="font-mono"
            />
          </div>
          <div>
            <label htmlFor="age-asof" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Calculate Age As Of
            </label>
            <Input
              id="age-asof"
              type="date"
              value={asOf}
              onChange={(e) => setAsOf(e.target.value)}
              className="font-mono"
            />
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Exact Age Breakdown"
        actions={
          result && (
            <CopyButton text={`${result.years} years, ${result.months} months, ${result.days} days`} />
          )
        }
      >
        {!result ? (
          <p className="text-sm text-rose-600">
            Select a Date of Birth earlier than or equal to the target date.
          </p>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/70 dark:bg-teal-950/35">
              <p className="text-xs font-medium text-teal-800 dark:text-teal-300">Exact Age</p>
              <p className="mt-1 text-2xl font-bold text-teal-950 dark:text-teal-50">
                {result.years} years, {result.months} months, {result.days} days
              </p>
              <p className="mt-1 text-xs text-teal-800/90 dark:text-teal-300">
                Born on a <strong>{result.birthWeekday}</strong> · Next birthday in{" "}
                <strong>{result.daysUntilNext} days</strong>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Total Months", val: result.totalMonths },
                { label: "Total Weeks", val: result.totalWeeks },
                { label: "Total Days", val: result.totalDays },
                { label: "Total Hours", val: result.totalHours },
              ].map((m) => (
                <div key={m.label} className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
                  <p className="text-xs text-zinc-500">{m.label}</p>
                  <p className="mt-1 font-mono text-lg font-bold">{m.val.toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
