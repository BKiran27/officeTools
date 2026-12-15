"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

export default function ProfitMarginBreakevenCalculatorTool() {
  const [costPrice, setCostPrice] = useState(400);
  const [sellingPrice, setSellingPrice] = useState(650);
  const [fixedCosts, setFixedCosts] = useState(50000);
  const [investmentCost, setInvestmentCost] = useState(100000);
  const [finalValue, setFinalValue] = useState(145000);
  const [years, setYears] = useState(3);

  const metrics = useMemo(() => {
    const unitProfit = sellingPrice - costPrice;
    const marginPct = sellingPrice > 0 ? (unitProfit / sellingPrice) * 100 : 0;
    const markupPct = costPrice > 0 ? (unitProfit / costPrice) * 100 : 0;
    const breakEvenUnits = unitProfit > 0 ? Math.ceil(fixedCosts / unitProfit) : null;
    const breakEvenRevenue = breakEvenUnits !== null ? breakEvenUnits * sellingPrice : null;

    const netGain = finalValue - investmentCost;
    const roiPct = investmentCost > 0 ? (netGain / investmentCost) * 100 : 0;
    const cagrPct =
      investmentCost > 0 && finalValue > 0 && years > 0
        ? (Math.pow(finalValue / investmentCost, 1 / years) - 1) * 100
        : 0;

    return { unitProfit, marginPct, markupPct, breakEvenUnits, breakEvenRevenue, netGain, roiPct, cagrPct };
  }, [costPrice, sellingPrice, fixedCosts, investmentCost, finalValue, years]);

  const summary = `Unit Profit: ${metrics.unitProfit.toFixed(2)}\nGross Margin: ${metrics.marginPct.toFixed(2)}%\nMarkup: ${metrics.markupPct.toFixed(2)}%\nBreak-Even Units: ${metrics.breakEvenUnits ?? "N/A"}\nROI: ${metrics.roiPct.toFixed(2)}% | CAGR: ${metrics.cagrPct.toFixed(2)}%`;

  return (
    <ToolGrid>
      <ToolPanel title="Unit Economics, Fixed Costs & ROI" subtitle="Compute margin vs markup, break-even volume, and CAGR">
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Unit Cost</label>
              <Input type="number" min={0} value={costPrice} onChange={(e) => setCostPrice(Math.max(0, Number(e.target.value) || 0))} className="font-mono text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Selling Price</label>
              <Input type="number" min={0} value={sellingPrice} onChange={(e) => setSellingPrice(Math.max(0, Number(e.target.value) || 0))} className="font-mono text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Fixed Overhead</label>
              <Input type="number" min={0} value={fixedCosts} onChange={(e) => setFixedCosts(Math.max(0, Number(e.target.value) || 0))} className="font-mono text-xs" />
            </div>
          </div>

          <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">ROI &amp; CAGR</p>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Initial Capital</label>
                <Input type="number" min={0} value={investmentCost} onChange={(e) => setInvestmentCost(Math.max(0, Number(e.target.value) || 0))} className="font-mono text-xs" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Final Value</label>
                <Input type="number" min={0} value={finalValue} onChange={(e) => setFinalValue(Math.max(0, Number(e.target.value) || 0))} className="font-mono text-xs" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Period (Years)</label>
                <Input type="number" min={0.1} step="0.5" value={years} onChange={(e) => setYears(Math.max(0.1, Number(e.target.value) || 1))} className="font-mono text-xs" />
              </div>
            </div>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Business Metrics" actions={<CopyButton text={summary} />}>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3 dark:border-teal-900/60 dark:bg-teal-950/30">
            <p className="text-teal-800 dark:text-teal-300">Gross Profit Margin</p>
            <p className="mt-1 font-mono text-xl font-bold text-teal-900 dark:text-teal-100">
              {metrics.marginPct.toFixed(2)}%
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
            <p className="text-zinc-500">Cost Markup</p>
            <p className="mt-1 font-mono text-xl font-bold">{metrics.markupPct.toFixed(2)}%</p>
          </div>
          <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
            <p className="text-zinc-500">Break-Even Volume</p>
            <p className="mt-1 font-mono text-lg font-bold">
              {metrics.breakEvenUnits !== null ? `${metrics.breakEvenUnits.toLocaleString()} units` : "No profit/unit"}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
            <p className="text-zinc-500">Break-Even Revenue</p>
            <p className="mt-1 font-mono text-lg font-bold">
              {metrics.breakEvenRevenue !== null ? metrics.breakEvenRevenue.toLocaleString() : "—"}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
            <p className="text-zinc-500">Total ROI</p>
            <p className="mt-1 font-mono text-lg font-bold text-emerald-700 dark:text-emerald-400">
              {metrics.roiPct.toFixed(2)}%
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
            <p className="text-zinc-500">Annualized CAGR</p>
            <p className="mt-1 font-mono text-lg font-bold text-emerald-700 dark:text-emerald-400">
              {metrics.cagrPct.toFixed(2)}%
            </p>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
