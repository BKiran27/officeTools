"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyButton } from "@/components/ui/action-buttons";

export default function FdRdCalculatorTool() {
  const [mode, setMode] = useState<"fd" | "rd">("fd");
  const [amount, setAmount] = useState("100000");
  const [rate, setRate] = useState("7.25");
  const [months, setMonths] = useState("36");
  const [compFreq, setCompFreq] = useState("4");

  const calc = useMemo(() => {
    const p = Math.max(0, parseFloat(amount) || 0);
    const r = Math.max(0, parseFloat(rate) || 0) / 100;
    const m = Math.max(1, parseInt(months, 10) || 1);
    const n = parseInt(compFreq, 10) || 4;

    let invested = 0;
    let maturity = 0;
    if (mode === "fd") {
      invested = p;
      const years = m / 12;
      maturity = p * Math.pow(1 + r / n, n * years);
    } else {
      invested = p * m;
      const qRate = r / 4;
      for (let i = 1; i <= m; i++) {
        const remQuarters = (m - i + 1) / 3;
        maturity += p * Math.pow(1 + qRate, remQuarters);
      }
    }

    const interest = Math.max(0, maturity - invested);
    return { invested, interest, maturity };
  }, [mode, amount, rate, months, compFreq]);

  const fmt = (v: number) => v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <ToolGrid>
      <ToolPanel title="Deposit Parameters">
        <div className="space-y-4">
          <Tabs value={mode} onValueChange={(v) => setMode(v as "fd" | "rd")}>
            <TabsList>
              <TabsTrigger value="fd">Fixed Deposit (FD)</TabsTrigger>
              <TabsTrigger value="rd">Recurring Deposit (RD)</TabsTrigger>
            </TabsList>
          </Tabs>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              {mode === "fd" ? "Principal Deposit" : "Monthly Deposit"}
            </label>
            <Input type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} className="font-mono text-base" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Interest Rate (% p.a.)</label>
              <Input type="number" min={0} step="0.05" value={rate} onChange={(e) => setRate(e.target.value)} className="font-mono" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Tenure (Months)</label>
              <Input type="number" min={1} value={months} onChange={(e) => setMonths(e.target.value)} className="font-mono" />
            </div>
          </div>

          {mode === "fd" && (
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Compounding Frequency</label>
              <Select value={compFreq} onChange={(e) => setCompFreq(e.target.value)}>
                <option value="4">Quarterly (Standard Bank)</option>
                <option value="12">Monthly</option>
                <option value="2">Half-Yearly</option>
                <option value="1">Annually</option>
              </Select>
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel title="Maturity Summary" actions={<CopyButton text={calc.maturity.toFixed(2)} />}>
        <div className="space-y-4">
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/70 dark:bg-teal-950/35">
            <p className="text-xs font-medium text-teal-800 dark:text-teal-300">Maturity Amount</p>
            <p className="mt-1 font-mono text-3xl font-bold text-teal-950 dark:text-teal-50">
              {fmt(calc.maturity)}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800">
              <p className="text-xs text-zinc-500">Total Invested</p>
              <p className="mt-1 font-mono text-lg font-bold">{fmt(calc.invested)}</p>
            </div>
            <div className="rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800">
              <p className="text-xs text-zinc-500">Total Interest Earned</p>
              <p className="mt-1 font-mono text-lg font-bold text-emerald-600 dark:text-emerald-400">
                +{fmt(calc.interest)}
              </p>
            </div>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
