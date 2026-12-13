"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { CopyButton } from "@/components/ui/action-buttons";

const TIP_PRESETS = [10, 15, 18, 20, 25];

export default function TipSplitterTool() {
  const [bill, setBill] = useState("84.50");
  const [taxPct, setTaxPct] = useState("0");
  const [tipPct, setTipPct] = useState(18);
  const [people, setPeople] = useState(3);
  const [roundUp, setRoundUp] = useState(false);

  const calc = useMemo(() => {
    const sub = Math.max(0, parseFloat(bill) || 0);
    const tax = sub * (Math.max(0, parseFloat(taxPct) || 0) / 100);
    const tip = sub * (Math.max(0, tipPct || 0) / 100);
    const rawTotal = sub + tax + tip;
    const count = Math.max(1, people || 1);
    const rawPerPerson = rawTotal / count;
    const perPerson = roundUp ? Math.ceil(rawPerPerson) : rawPerPerson;
    const finalTotal = roundUp ? perPerson * count : rawTotal;

    return { sub, tax, tip, finalTotal, perPerson, tipPerPerson: tip / count, count };
  }, [bill, taxPct, tipPct, people, roundUp]);

  const fmt = (n: number) => n.toFixed(2);
  const summary = `Bill: $${fmt(calc.sub)} | Tip (${tipPct}%): $${fmt(calc.tip)} | Total: $${fmt(calc.finalTotal)} | Split (${calc.count}): $${fmt(calc.perPerson)} per person`;

  return (
    <ToolGrid>
      <ToolPanel title="Bill & Tip Inputs" subtitle="Calculate fair shares instantly">
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="tip-bill" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Bill Subtotal
              </label>
              <Input
                id="tip-bill"
                type="number"
                min={0}
                step="0.01"
                value={bill}
                onChange={(e) => setBill(e.target.value)}
                className="font-mono text-base"
              />
            </div>
            <div>
              <label htmlFor="tip-tax" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Tax % (optional)
              </label>
              <Input
                id="tip-tax"
                type="number"
                min={0}
                step="0.5"
                value={taxPct}
                onChange={(e) => setTaxPct(e.target.value)}
                className="font-mono text-base"
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Tip Percentage ({tipPct}%)
            </span>
            <div className="flex flex-wrap gap-2">
              {TIP_PRESETS.map((p) => (
                <Button
                  key={p}
                  size="sm"
                  variant={tipPct === p ? "primary" : "outline"}
                  onClick={() => setTipPct(p)}
                >
                  {p}%
                </Button>
              ))}
              <Input
                type="number"
                min={0}
                max={100}
                value={tipPct}
                onChange={(e) => setTipPct(Math.max(0, parseFloat(e.target.value) || 0))}
                className="h-8 w-20 font-mono text-xs"
                aria-label="Custom tip percentage"
              />
            </div>
          </div>

          <div>
            <label htmlFor="tip-people" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Split Between (People)
            </label>
            <Input
              id="tip-people"
              type="number"
              min={1}
              max={100}
              value={people}
              onChange={(e) => setPeople(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="w-32 font-mono text-base"
            />
          </div>

          <Switch
            checked={roundUp}
            onCheckedChange={setRoundUp}
            label="Round up per-person share"
            description="Rounds each person's share up to the nearest whole unit"
          />
        </div>
      </ToolPanel>

      <ToolPanel
        title="Split Receipt Summary"
        actions={<CopyButton text={summary} label="Copy Summary" />}
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-5 dark:border-teal-800/70 dark:bg-teal-950/35">
            <p className="text-xs font-medium text-teal-800 dark:text-teal-300">
              Each Person Pays ({calc.count} {calc.count === 1 ? "person" : "people"})
            </p>
            <p className="mt-1 font-mono text-4xl font-bold text-teal-950 dark:text-teal-50">
              ${fmt(calc.perPerson)}
            </p>
          </div>

          <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 text-sm dark:divide-zinc-800 dark:border-zinc-800">
            <div className="flex justify-between px-4 py-3">
              <span className="text-zinc-600 dark:text-zinc-400">Subtotal</span>
              <span className="font-mono font-medium">${fmt(calc.sub)}</span>
            </div>
            {calc.tax > 0 && (
              <div className="flex justify-between px-4 py-3">
                <span className="text-zinc-600 dark:text-zinc-400">Tax ({taxPct}%)</span>
                <span className="font-mono font-medium">${fmt(calc.tax)}</span>
              </div>
            )}
            <div className="flex justify-between px-4 py-3">
              <span className="text-zinc-600 dark:text-zinc-400">Tip ({tipPct}%)</span>
              <span className="font-mono font-medium">${fmt(calc.tip)}</span>
            </div>
            <div className="flex justify-between px-4 py-3">
              <span className="text-zinc-600 dark:text-zinc-400">Tip per person</span>
              <span className="font-mono font-medium">${fmt(calc.tipPerPerson)}</span>
            </div>
            <div className="flex justify-between bg-zinc-50 px-4 py-3 font-semibold dark:bg-zinc-950">
              <span>Grand Total</span>
              <span className="font-mono">${fmt(calc.finalTotal)}</span>
            </div>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
