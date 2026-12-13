"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

export default function DiscountCalculatorTool() {
  const [price, setPrice] = useState("199.00");
  const [disc1, setDisc1] = useState("25");
  const [disc2, setDisc2] = useState("10");

  const calc = useMemo(() => {
    const p = Math.max(0, parseFloat(price) || 0);
    const d1 = Math.max(0, Math.min(100, parseFloat(disc1) || 0));
    const d2 = Math.max(0, Math.min(100, parseFloat(disc2) || 0));

    const afterFirst = p * (1 - d1 / 100);
    const finalPrice = afterFirst * (1 - d2 / 100);
    const saved = p - finalPrice;
    const effectivePct = p > 0 ? (saved / p) * 100 : 0;

    return { finalPrice, saved, effectivePct };
  }, [price, disc1, disc2]);

  return (
    <ToolGrid>
      <ToolPanel title="Original Price & Discounts">
        <div className="space-y-4">
          <div>
            <label htmlFor="disc-p" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Original Price
            </label>
            <Input id="disc-p" type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="font-mono text-base" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="disc-1" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Discount %
              </label>
              <Input id="disc-1" type="number" min={0} max={100} value={disc1} onChange={(e) => setDisc1(e.target.value)} className="font-mono text-base" />
            </div>
            <div>
              <label htmlFor="disc-2" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Extra Coupon % (optional)
              </label>
              <Input id="disc-2" type="number" min={0} max={100} value={disc2} onChange={(e) => setDisc2(e.target.value)} className="font-mono text-base" />
            </div>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Final Sale Price" actions={<CopyButton text={calc.finalPrice.toFixed(2)} />}>
        <div className="space-y-4">
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/70 dark:bg-teal-950/35">
            <p className="text-xs font-medium text-teal-800 dark:text-teal-300">Final Price</p>
            <p className="mt-1 font-mono text-3xl font-bold text-teal-950 dark:text-teal-50">
              {calc.finalPrice.toFixed(2)}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800">
              <p className="text-xs text-zinc-500">You Save</p>
              <p className="mt-1 font-mono text-lg font-bold text-emerald-600 dark:text-emerald-400">
                {calc.saved.toFixed(2)}
              </p>
            </div>
            <div className="rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800">
              <p className="text-xs text-zinc-500">Effective Discount</p>
              <p className="mt-1 font-mono text-lg font-bold">{calc.effectivePct.toFixed(2)}%</p>
            </div>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
