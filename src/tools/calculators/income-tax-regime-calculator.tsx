"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

function computeSlabTax(taxable: number, slabs: [number, number][]): number {
  let prev = 0;
  let tax = 0;
  for (const [limit, rate] of slabs) {
    if (taxable <= prev) break;
    const chunk = Math.min(taxable, limit) - prev;
    tax += chunk * rate;
    prev = limit;
  }
  return tax;
}

export default function IncomeTaxRegimeCalculatorTool() {
  const [grossIncome, setGrossIncome] = useState("1500000");
  const [deduction80c, setDeduction80c] = useState("150000");
  const [deduction80d, setDeduction80d] = useState("25000");
  const [hraOrOther, setHraOrOther] = useState("120000");

  const result = useMemo(() => {
    const gross = Math.max(0, parseFloat(grossIncome) || 0);
    const d80c = Math.min(150000, Math.max(0, parseFloat(deduction80c) || 0));
    const d80d = Math.max(0, parseFloat(deduction80d) || 0);
    const other = Math.max(0, parseFloat(hraOrOther) || 0);

    // New Regime (Standard deduction 75,000; 4-lakh progressive slabs + 87A rebate up to 12L taxable)
    const newTaxable = Math.max(0, gross - 75000);
    let newBase = computeSlabTax(newTaxable, [
      [400000, 0],
      [800000, 0.05],
      [1200000, 0.1],
      [1600000, 0.15],
      [2000000, 0.2],
      [2400000, 0.25],
      [Infinity, 0.3],
    ]);
    if (newTaxable <= 1200000) newBase = 0;
    const newTotal = newBase * 1.04;

    // Old Regime (Standard deduction 50,000 + 80C + 80D + HRA/other; 87A rebate up to 5L)
    const oldTaxable = Math.max(0, gross - 50000 - d80c - d80d - other);
    let oldBase = computeSlabTax(oldTaxable, [
      [250000, 0],
      [500000, 0.05],
      [1000000, 0.2],
      [Infinity, 0.3],
    ]);
    if (oldTaxable <= 500000) oldBase = 0;
    const oldTotal = oldBase * 1.04;

    const better = newTotal <= oldTotal ? "New Regime" : "Old Regime";
    const savings = Math.abs(newTotal - oldTotal);

    return { newTaxable, newTotal, oldTaxable, oldTotal, better, savings };
  }, [grossIncome, deduction80c, deduction80d, hraOrOther]);

  const fmt = (n: number) => Math.round(n).toLocaleString("en-IN");

  return (
    <ToolGrid>
      <ToolPanel title="Annual Income & Deductions (INR)">
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Gross Annual Salary / Income (₹)
            </label>
            <Input type="number" min={0} step="10000" value={grossIncome} onChange={(e) => setGrossIncome(e.target.value)} className="font-mono text-base" />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                80C (max ₹1.5L)
              </label>
              <Input type="number" min={0} max={150000} value={deduction80c} onChange={(e) => setDeduction80c(e.target.value)} className="font-mono text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                80D Health Ins.
              </label>
              <Input type="number" min={0} value={deduction80d} onChange={(e) => setDeduction80d(e.target.value)} className="font-mono text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                HRA / NPS / Other
              </label>
              <Input type="number" min={0} value={hraOrOther} onChange={(e) => setHraOrOther(e.target.value)} className="font-mono text-xs" />
            </div>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Includes ₹75,000 standard deduction for New Regime, ₹50,000 for Old Regime, and 4% Health &amp; Education Cess.
          </p>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Old vs New Regime Comparison"
        actions={<CopyButton text={`Recommended: ${result.better} (Saves ₹${fmt(result.savings)})`} />}
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/70 dark:bg-teal-950/35">
            <p className="text-xs font-medium text-teal-800 dark:text-teal-300">Recommended Option</p>
            <p className="mt-1 text-2xl font-bold text-teal-950 dark:text-teal-50">
              {result.better} saves ₹{fmt(result.savings)}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">New Regime</p>
              <p className="mt-1 font-mono text-2xl font-bold">₹{fmt(result.newTotal)}</p>
              <p className="mt-1 text-xs text-zinc-500">Taxable: ₹{fmt(result.newTaxable)}</p>
            </div>
            <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Old Regime</p>
              <p className="mt-1 font-mono text-2xl font-bold">₹{fmt(result.oldTotal)}</p>
              <p className="mt-1 text-xs text-zinc-500">Taxable: ₹{fmt(result.oldTaxable)}</p>
            </div>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
