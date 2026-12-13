"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyButton } from "@/components/ui/action-buttons";

const RATES = [5, 10, 12, 18, 20, 28];

export default function GstVatCalculatorTool() {
  const [mode, setMode] = useState<"exclusive" | "inclusive">("exclusive");
  const [amount, setAmount] = useState("1000");
  const [taxRate, setTaxRate] = useState(18);
  const [discountPct, setDiscountPct] = useState("0");

  const calc = useMemo(() => {
    const raw = Math.max(0, parseFloat(amount) || 0);
    const discRate = Math.max(0, Math.min(100, parseFloat(discountPct) || 0)) / 100;
    const afterDiscount = raw * (1 - discRate);
    const r = Math.max(0, taxRate || 0) / 100;

    let net = 0;
    let tax = 0;
    let total = 0;
    if (mode === "exclusive") {
      net = afterDiscount;
      tax = net * r;
      total = net + tax;
    } else {
      total = afterDiscount;
      net = total / (1 + r);
      tax = total - net;
    }

    return { net, tax, halfTax: tax / 2, total, discountAmt: raw - afterDiscount };
  }, [mode, amount, taxRate, discountPct]);

  const fmt = (n: number) => n.toFixed(2);
  const copyText = `Net: ${fmt(calc.net)} | Tax (${taxRate}%): ${fmt(calc.tax)} | Total: ${fmt(calc.total)}`;

  return (
    <ToolGrid>
      <ToolPanel title="Tax & Discount Inputs" subtitle="GST / VAT inclusive or exclusive">
        <div className="space-y-4">
          <Tabs value={mode} onValueChange={(v) => setMode(v as "exclusive" | "inclusive")}>
            <TabsList>
              <TabsTrigger value="exclusive">Add Tax (Exclusive)</TabsTrigger>
              <TabsTrigger value="inclusive">Remove Tax (Inclusive)</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="gst-amt" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                {mode === "exclusive" ? "Base Amount" : "Tax-Inclusive Total"}
              </label>
              <Input
                id="gst-amt"
                type="number"
                min={0}
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="font-mono text-base"
              />
            </div>
            <div>
              <label htmlFor="gst-disc" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Discount % (optional)
              </label>
              <Input
                id="gst-disc"
                type="number"
                min={0}
                max={100}
                value={discountPct}
                onChange={(e) => setDiscountPct(e.target.value)}
                className="font-mono text-base"
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Tax Rate ({taxRate}%)
            </span>
            <div className="flex flex-wrap gap-2">
              {RATES.map((r) => (
                <Button
                  key={r}
                  size="sm"
                  variant={taxRate === r ? "primary" : "outline"}
                  onClick={() => setTaxRate(r)}
                >
                  {r}%
                </Button>
              ))}
              <Input
                type="number"
                min={0}
                max={100}
                step="0.5"
                value={taxRate}
                onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                className="h-8 w-20 font-mono text-xs"
                aria-label="Custom tax rate"
              />
            </div>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Tax Breakdown" actions={<CopyButton text={copyText} label="Copy Summary" />}>
        <div className="space-y-4">
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/70 dark:bg-teal-950/35">
            <p className="text-xs font-medium text-teal-800 dark:text-teal-300">Grand Total</p>
            <p className="mt-1 font-mono text-3xl font-bold text-teal-950 dark:text-teal-50">
              {fmt(calc.total)}
            </p>
          </div>

          <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 text-sm dark:divide-zinc-800 dark:border-zinc-800">
            {calc.discountAmt > 0 && (
              <div className="flex justify-between px-4 py-3">
                <span className="text-zinc-600 dark:text-zinc-400">Discount ({discountPct}%)</span>
                <span className="font-mono font-medium text-emerald-600">-{fmt(calc.discountAmt)}</span>
              </div>
            )}
            <div className="flex justify-between px-4 py-3">
              <span className="text-zinc-600 dark:text-zinc-400">Pre-Tax Net Amount</span>
              <span className="font-mono font-medium">{fmt(calc.net)}</span>
            </div>
            <div className="flex justify-between px-4 py-3">
              <span className="text-zinc-600 dark:text-zinc-400">Total Tax ({taxRate}%)</span>
              <span className="font-mono font-medium">{fmt(calc.tax)}</span>
            </div>
            <div className="flex justify-between px-4 py-3 text-xs text-zinc-500">
              <span>Half Split (CGST / SGST @ {taxRate / 2}% each)</span>
              <span className="font-mono">{fmt(calc.halfTax)} + {fmt(calc.halfTax)}</span>
            </div>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
