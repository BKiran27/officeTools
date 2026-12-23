"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { DownloadButton } from "@/components/ui/action-buttons";
import { downloadCsvFile } from "@/lib/spreadsheet-utils";

export default function BudgetPlannerTool() {
  const [income, setIncome] = useState(250000);
  const [items, setItems] = useState([
    { id: "1", cat: "Payroll & Contractors", planned: 120000, actual: 118000 },
    { id: "2", cat: "Rent & Utilities", planned: 35000, actual: 36500 },
    { id: "3", cat: "Software & Cloud", planned: 18000, actual: 15200 },
    { id: "4", cat: "Marketing", planned: 25000, actual: 28000 },
  ]);

  const calc = useMemo(() => {
    const planned = items.reduce((s, i) => s + i.planned, 0);
    const actual = items.reduce((s, i) => s + i.actual, 0);
    const surplus = income - actual;
    return { planned, actual, surplus, savingsRate: income > 0 ? (surplus / income) * 100 : 0 };
  }, [income, items]);

  return (
    <ToolGrid>
      <ToolPanel title="Monthly Budget Inputs" subtitle="Planned vs Actual variance tracker">
        <div className="space-y-3 text-xs">
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Monthly Revenue / Income (₹)</label><Input type="number" value={income} onChange={(e) => setIncome(Number(e.target.value) || 0)} className="font-mono" /></div>
          {items.map((it) => (
            <div key={it.id} className="grid grid-cols-[1fr_96px_96px] items-center gap-2">
              <span className="font-medium">{it.cat}</span>
              <Input type="number" value={it.planned} onChange={(e) => setItems((p) => p.map((x) => (x.id === it.id ? { ...x, planned: Number(e.target.value) || 0 } : x)))} className="h-8 font-mono" title="Planned" />
              <Input type="number" value={it.actual} onChange={(e) => setItems((p) => p.map((x) => (x.id === it.id ? { ...x, actual: Number(e.target.value) || 0 } : x)))} className="h-8 font-mono" title="Actual" />
            </div>
          ))}
        </div>
      </ToolPanel>

      <ToolPanel title="Budget Variance Summary" actions={<DownloadButton label="CSV" onDownload={() => downloadCsvFile([["Category", "Planned", "Actual", "Variance"], ...items.map((i) => [i.cat, String(i.planned), String(i.actual), String(i.planned - i.actual)])], "budget-plan.csv")} />}>
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-zinc-200 p-2.5 dark:border-zinc-800"><p className="text-[10px] text-zinc-500">Planned Spend</p><p className="font-mono font-bold">₹{calc.planned.toLocaleString("en-IN")}</p></div>
            <div className="rounded-lg border border-zinc-200 p-2.5 dark:border-zinc-800"><p className="text-[10px] text-zinc-500">Actual Spend</p><p className="font-mono font-bold">₹{calc.actual.toLocaleString("en-IN")}</p></div>
            <div className={`rounded-lg border p-2.5 ${calc.surplus >= 0 ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/30" : "border-rose-200 bg-rose-50/70 dark:border-rose-900/60 dark:bg-rose-950/30"}`}>
              <p className="text-[10px]">Net Surplus</p><p className="font-mono font-bold">₹{calc.surplus.toLocaleString("en-IN")} ({calc.savingsRate.toFixed(1)}%)</p>
            </div>
          </div>
          <table className="w-full text-xs">
            <thead className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800">
              <tr><th className="py-1.5 text-left">Category</th><th className="py-1.5 text-right">Planned</th><th className="py-1.5 text-right">Actual</th><th className="py-1.5 text-right">Variance</th></tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 font-mono dark:divide-zinc-800">
              {items.map((it) => {
                const v = it.planned - it.actual;
                return <tr key={it.id}><td className="py-1.5 font-sans">{it.cat}</td><td className="py-1.5 text-right">₹{it.planned.toLocaleString("en-IN")}</td><td className="py-1.5 text-right">₹{it.actual.toLocaleString("en-IN")}</td><td className={`py-1.5 text-right font-bold ${v < 0 ? "text-rose-600" : "text-emerald-600"}`}>{v >= 0 ? "+" : ""}₹{v.toLocaleString("en-IN")}</td></tr>;
              })}
            </tbody>
          </table>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
