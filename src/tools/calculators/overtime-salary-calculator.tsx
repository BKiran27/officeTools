"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

export default function OvertimeSalaryCalculatorTool() {
  const [hourlyRate, setHourlyRate] = useState("28");
  const [regularHours, setRegularHours] = useState("40");
  const [overtimeHours, setOvertimeHours] = useState("6");
  const [multiplier, setMultiplier] = useState("1.5");

  const calc = useMemo(() => {
    const rate = Math.max(0, parseFloat(hourlyRate) || 0);
    const reg = Math.max(0, parseFloat(regularHours) || 0);
    const ot = Math.max(0, parseFloat(overtimeHours) || 0);
    const mult = Math.max(1, parseFloat(multiplier) || 1.5);

    const regularPay = rate * reg;
    const overtimePay = rate * mult * ot;
    const weeklyTotal = regularPay + overtimePay;
    const monthlyEst = weeklyTotal * 4.333;
    const annualEst = weeklyTotal * 52;

    return { regularPay, overtimePay, weeklyTotal, monthlyEst, annualEst, otRate: rate * mult };
  }, [hourlyRate, regularHours, overtimeHours, multiplier]);

  const fmt = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <ToolGrid>
      <ToolPanel title="Hours & Pay Rate">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Base Hourly Rate</label>
            <Input type="number" min={0} step="0.5" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} className="font-mono" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Regular Hours / Week</label>
            <Input type="number" min={0} step="0.5" value={regularHours} onChange={(e) => setRegularHours(e.target.value)} className="font-mono" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Overtime Hours / Week</label>
            <Input type="number" min={0} step="0.5" value={overtimeHours} onChange={(e) => setOvertimeHours(e.target.value)} className="font-mono" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Overtime Multiplier</label>
            <Select value={multiplier} onChange={(e) => setMultiplier(e.target.value)}>
              <option value="1.25">1.25× (Quarter-time)</option>
              <option value="1.5">1.5× (Time and a half)</option>
              <option value="2">2.0× (Double time)</option>
            </Select>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Paycheck Breakdown" actions={<CopyButton text={fmt(calc.weeklyTotal)} />}>
        <div className="space-y-4">
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/70 dark:bg-teal-950/35">
            <p className="text-xs font-medium text-teal-800 dark:text-teal-300">Weekly Gross Pay</p>
            <p className="mt-1 font-mono text-3xl font-bold text-teal-950 dark:text-teal-50">
              {fmt(calc.weeklyTotal)}
            </p>
          </div>
          <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 text-sm dark:divide-zinc-800 dark:border-zinc-800">
            <div className="flex justify-between px-4 py-2.5">
              <span className="text-zinc-600 dark:text-zinc-400">Regular Pay</span>
              <span className="font-mono font-medium">{fmt(calc.regularPay)}</span>
            </div>
            <div className="flex justify-between px-4 py-2.5">
              <span className="text-zinc-600 dark:text-zinc-400">Overtime Pay (@ {fmt(calc.otRate)}/hr)</span>
              <span className="font-mono font-medium text-emerald-700 dark:text-emerald-400">{fmt(calc.overtimePay)}</span>
            </div>
            <div className="flex justify-between px-4 py-2.5">
              <span className="text-zinc-600 dark:text-zinc-400">Monthly Estimate (4.33 wks)</span>
              <span className="font-mono font-medium">{fmt(calc.monthlyEst)}</span>
            </div>
            <div className="flex justify-between px-4 py-2.5">
              <span className="text-zinc-600 dark:text-zinc-400">Annual Estimate (52 wks)</span>
              <span className="font-mono font-semibold">{fmt(calc.annualEst)}</span>
            </div>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
