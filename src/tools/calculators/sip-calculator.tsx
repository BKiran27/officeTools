"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DownloadButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

export default function SipCalculatorTool() {
  const [mode, setMode] = useState<"sip" | "lumpsum">("sip");
  const [amount, setAmount] = useState(500);
  const [rate, setRate] = useState(12);
  const [years, setYears] = useState(15);

  const calc = useMemo(() => {
    const p = Math.max(0, amount || 0);
    const annualR = Math.max(0, rate || 0) / 100;
    const y = Math.max(1, Math.min(50, Math.round(years || 1)));
    const monthlyR = annualR / 12;

    const yearlyRows: { year: number; invested: number; returns: number; total: number }[] = [];

    for (let yr = 1; yr <= y; yr++) {
      const n = yr * 12;
      let invested = 0;
      let total = 0;
      if (mode === "sip") {
        invested = p * n;
        total =
          monthlyR === 0
            ? invested
            : p * (((Math.pow(1 + monthlyR, n) - 1) / monthlyR) * (1 + monthlyR));
      } else {
        invested = p;
        total = p * Math.pow(1 + annualR, yr);
      }
      yearlyRows.push({
        year: yr,
        invested,
        returns: Math.max(0, total - invested),
        total,
      });
    }

    const final = yearlyRows[yearlyRows.length - 1] || { invested: 0, returns: 0, total: 0 };
    const investedPct = final.total > 0 ? Math.round((final.invested / final.total) * 100) : 100;

    return { ...final, investedPct, yearlyRows };
  }, [mode, amount, rate, years]);

  const fmt = (n: number) =>
    n.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 });

  const exportCsv = () => {
    const lines = ["Year,Invested,Estimated Returns,Total Value"];
    calc.yearlyRows.forEach((r) =>
      lines.push(`${r.year},${r.invested.toFixed(2)},${r.returns.toFixed(2)},${r.total.toFixed(2)}`)
    );
    downloadText(lines.join("\n"), `${mode}-projection.csv`, "text/csv;charset=utf-8");
  };

  return (
    <ToolGrid>
      <ToolPanel title="Investment Inputs" subtitle="SIP or one-time compound growth">
        <div className="space-y-4">
          <Tabs value={mode} onValueChange={(v) => setMode(v as "sip" | "lumpsum")}>
            <TabsList>
              <TabsTrigger value="sip">Monthly SIP</TabsTrigger>
              <TabsTrigger value="lumpsum">One-Time Lumpsum</TabsTrigger>
            </TabsList>
          </Tabs>

          <div>
            <label htmlFor="sip-amt" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              {mode === "sip" ? "Monthly Investment" : "Lumpsum Investment"}
            </label>
            <Input
              id="sip-amt"
              type="number"
              min={0}
              value={amount}
              onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
              className="font-mono text-base"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="sip-rate" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Expected Return (% p.a.)
              </label>
              <Input
                id="sip-rate"
                type="number"
                min={0}
                max={60}
                step="0.5"
                value={rate}
                onChange={(e) => setRate(parseFloat(e.target.value) || 0)}
                className="font-mono text-base"
              />
            </div>
            <div>
              <label htmlFor="sip-yrs" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Horizon (Years)
              </label>
              <Input
                id="sip-yrs"
                type="number"
                min={1}
                max={50}
                value={years}
                onChange={(e) => setYears(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="font-mono text-base"
              />
            </div>
          </div>

          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/70 dark:bg-teal-950/35">
            <p className="text-xs font-medium text-teal-800 dark:text-teal-300">Projected Maturity Value</p>
            <p className="mt-1 font-mono text-3xl font-bold text-teal-950 dark:text-teal-50">
              {fmt(calc.total)}
            </p>
            <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-emerald-500/85">
              <div className="bg-zinc-700 dark:bg-zinc-300" style={{ width: `${calc.investedPct}%` }} />
            </div>
            <div className="mt-2 flex justify-between text-xs">
              <span>Invested: {fmt(calc.invested)} ({calc.investedPct}%)</span>
              <span className="text-emerald-700 dark:text-emerald-400">
                Gain: {fmt(calc.returns)} ({100 - calc.investedPct}%)
              </span>
            </div>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Year-by-Year Growth"
        subtitle={`${years} years projection`}
        actions={<DownloadButton label="Export CSV" onDownload={exportCsv} />}
      >
        <div className="max-h-[400px] overflow-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-right font-mono text-xs">
            <thead className="sticky top-0 bg-zinc-50 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
              <tr>
                <th className="border-b border-zinc-200 px-3 py-2 text-left dark:border-zinc-800">Year</th>
                <th className="border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">Invested</th>
                <th className="border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">Returns</th>
                <th className="border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {calc.yearlyRows.map((row) => (
                <tr key={row.year}>
                  <td className="px-3 py-2 text-left text-zinc-500">{row.year}</td>
                  <td className="px-3 py-2">{fmt(row.invested)}</td>
                  <td className="px-3 py-2 text-emerald-700 dark:text-emerald-400">
                    +{fmt(row.returns)}
                  </td>
                  <td className="px-3 py-2 font-semibold">{fmt(row.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
