"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

export default function ThreeDPrintCalculatorTool() {
  const [weightGrams, setWeightGrams] = useState("85");
  const [spoolPrice, setSpoolPrice] = useState("22");
  const [printHours, setPrintHours] = useState("4.5");
  const [powerWatts, setPowerWatts] = useState("150");
  const [kwhRate, setKwhRate] = useState("0.15");
  const [markupPct, setMarkupPct] = useState("40");

  const calc = useMemo(() => {
    const g = Math.max(0, parseFloat(weightGrams) || 0);
    const spool = Math.max(0, parseFloat(spoolPrice) || 0);
    const hrs = Math.max(0, parseFloat(printHours) || 0);
    const watts = Math.max(0, parseFloat(powerWatts) || 0);
    const kwh = Math.max(0, parseFloat(kwhRate) || 0);
    const markup = Math.max(0, parseFloat(markupPct) || 0);

    const materialCost = (g / 1000) * spool;
    const electricityCost = (watts / 1000) * hrs * kwh;
    const baseCost = materialCost + electricityCost;
    const sellPrice = baseCost * (1 + markup / 100);
    const profit = sellPrice - baseCost;

    return { materialCost, electricityCost, baseCost, sellPrice, profit };
  }, [weightGrams, spoolPrice, printHours, powerWatts, kwhRate, markupPct]);

  return (
    <ToolGrid>
      <ToolPanel title="Filament, Power & Markup">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Filament Used (g)</label>
            <Input type="number" min={0} value={weightGrams} onChange={(e) => setWeightGrams(e.target.value)} className="font-mono" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Spool Price (per 1 kg)</label>
            <Input type="number" min={0} step="0.5" value={spoolPrice} onChange={(e) => setSpoolPrice(e.target.value)} className="font-mono" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Print Time (hours)</label>
            <Input type="number" min={0} step="0.5" value={printHours} onChange={(e) => setPrintHours(e.target.value)} className="font-mono" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Printer Power (Watts)</label>
            <Input type="number" min={0} value={powerWatts} onChange={(e) => setPowerWatts(e.target.value)} className="font-mono" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Electricity ($ / kWh)</label>
            <Input type="number" min={0} step="0.01" value={kwhRate} onChange={(e) => setKwhRate(e.target.value)} className="font-mono" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Markup (%)</label>
            <Input type="number" min={0} value={markupPct} onChange={(e) => setMarkupPct(e.target.value)} className="font-mono" />
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Print Cost & Suggested Quote" actions={<CopyButton text={`$${calc.sellPrice.toFixed(2)}`} />}>
        <div className="space-y-4">
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/70 dark:bg-teal-950/35">
            <p className="text-xs font-medium text-teal-800 dark:text-teal-300">Suggested Quote Price</p>
            <p className="mt-1 font-mono text-3xl font-bold text-teal-950 dark:text-teal-50">
              ${calc.sellPrice.toFixed(2)}
            </p>
          </div>
          <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 text-sm dark:divide-zinc-800 dark:border-zinc-800">
            <div className="flex justify-between px-4 py-2.5">
              <span className="text-zinc-600 dark:text-zinc-400">Filament Material Cost</span>
              <span className="font-mono">${calc.materialCost.toFixed(2)}</span>
            </div>
            <div className="flex justify-between px-4 py-2.5">
              <span className="text-zinc-600 dark:text-zinc-400">Electricity Cost</span>
              <span className="font-mono">${calc.electricityCost.toFixed(2)}</span>
            </div>
            <div className="flex justify-between px-4 py-2.5">
              <span className="text-zinc-600 dark:text-zinc-400">Base Production Cost</span>
              <span className="font-mono font-medium">${calc.baseCost.toFixed(2)}</span>
            </div>
            <div className="flex justify-between px-4 py-2.5">
              <span className="text-zinc-600 dark:text-zinc-400">Markup Margin</span>
              <span className="font-mono text-emerald-700 dark:text-emerald-400">+${calc.profit.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
