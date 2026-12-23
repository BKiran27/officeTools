"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

export default function NoticePeriodCalculatorTool() {
  const [resignDate, setResignDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [noticeDays, setNoticeDays] = useState(60);
  const [buyoutDays, setBuyoutDays] = useState(0);
  const [dailyRate, setDailyRate] = useState(2500);

  const calc = useMemo(() => {
    const start = new Date(resignDate + "T00:00:00");
    const effectiveDays = Math.max(0, noticeDays - buyoutDays);
    const lwd = new Date(start.getTime() + effectiveDays * 86400000);
    const formattedLwd = Number.isNaN(lwd.getTime())
      ? "—"
      : lwd.toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short", year: "numeric" });
    return {
      effectiveDays,
      formattedLwd,
      buyoutAmount: Math.max(0, buyoutDays) * Math.max(0, dailyRate),
    };
  }, [resignDate, noticeDays, buyoutDays, dailyRate]);

  const text = `Resignation Date: ${resignDate}\nNotice Served: ${calc.effectiveDays} days (Buyout: ${buyoutDays} days)\nLast Working Day: ${calc.formattedLwd}\nEst. Buyout Recovery: ₹${calc.buyoutAmount.toLocaleString("en-IN")}`;

  return (
    <ToolGrid>
      <ToolPanel title="Notice Period Details" subtitle="Calculate Last Working Day & notice buyout cost">
        <div className="grid gap-3 text-xs sm:grid-cols-2">
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Resignation Date</label><Input type="date" value={resignDate} onChange={(e) => setResignDate(e.target.value)} className="font-mono" /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Policy Notice Period</label><Select value={String(noticeDays)} onChange={(e) => setNoticeDays(Number(e.target.value))}><option value="15">15 Days</option><option value="30">30 Days (1 Month)</option><option value="45">45 Days</option><option value="60">60 Days (2 Months)</option><option value="90">90 Days (3 Months)</option></Select></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Buyout / Adjusted Days</label><Input type="number" min={0} value={buyoutDays} onChange={(e) => setBuyoutDays(Math.max(0, Number(e.target.value) || 0))} className="font-mono" /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Daily Basic Pay Rate (₹)</label><Input type="number" min={0} value={dailyRate} onChange={(e) => setDailyRate(Math.max(0, Number(e.target.value) || 0))} className="font-mono" /></div>
        </div>
      </ToolPanel>

      <ToolPanel title="Exit Timeline" actions={<CopyButton text={text} />}>
        <div className="space-y-3 text-xs">
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-900/60 dark:bg-teal-950/30">
            <p className="text-teal-800 dark:text-teal-300">Estimated Last Working Day (LWD)</p>
            <p className="mt-1 font-mono text-2xl font-bold text-teal-950 dark:text-teal-100">{calc.formattedLwd}</p>
            <p className="mt-1 text-teal-700 dark:text-teal-400">Serving {calc.effectiveDays} calendar days from resignation.</p>
          </div>
          <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
            <p className="text-zinc-500">Estimated Notice Buyout Amount</p>
            <p className="mt-0.5 font-mono text-lg font-bold">₹{calc.buyoutAmount.toLocaleString("en-IN")}</p>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
