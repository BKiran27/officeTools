"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { DownloadButton } from "@/components/ui/action-buttons";
import { downloadCsvFile } from "@/lib/spreadsheet-utils";

export default function LeaveManagementCalculatorTool() {
  const [rows, setRows] = useState([
    { type: "Casual Leave (CL)", entitlement: 12, carry: 0, taken: 4 },
    { type: "Sick Leave (SL)", entitlement: 8, carry: 2, taken: 2 },
    { type: "Earned / Privilege (EL)", entitlement: 15, carry: 10, taken: 6 },
  ]);

  const summary = useMemo(() => {
    const computed = rows.map((r) => ({
      ...r,
      total: r.entitlement + r.carry,
      remaining: r.entitlement + r.carry - r.taken,
    }));
    return {
      computed,
      totalEntitled: computed.reduce((s, r) => s + r.total, 0),
      totalTaken: computed.reduce((s, r) => s + r.taken, 0),
      totalRemaining: computed.reduce((s, r) => s + r.remaining, 0),
    };
  }, [rows]);

  const update = (i: number, field: "entitlement" | "carry" | "taken", val: number) => {
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, [field]: Math.max(0, val) } : r)));
  };

  return (
    <ToolGrid>
      <ToolPanel title="Leave Policy & Usage" subtitle="Configure CL, SL, and Earned Leave balances">
        <div className="space-y-3 text-xs">
          {rows.map((r, i) => (
            <div key={r.type} className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
              <p className="mb-2 font-semibold text-zinc-900 dark:text-zinc-100">{r.type}</p>
              <div className="grid grid-cols-3 gap-2">
                <div><label className="mb-0.5 block text-[10px] text-zinc-500">Annual Quota</label><Input type="number" value={r.entitlement} onChange={(e) => update(i, "entitlement", Number(e.target.value) || 0)} className="h-8 font-mono" /></div>
                <div><label className="mb-0.5 block text-[10px] text-zinc-500">Carry Forward</label><Input type="number" value={r.carry} onChange={(e) => update(i, "carry", Number(e.target.value) || 0)} className="h-8 font-mono" /></div>
                <div><label className="mb-0.5 block text-[10px] text-zinc-500">Taken</label><Input type="number" value={r.taken} onChange={(e) => update(i, "taken", Number(e.target.value) || 0)} className="h-8 font-mono" /></div>
              </div>
            </div>
          ))}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Leave Balance Summary"
        actions={
          <DownloadButton
            label="Export CSV"
            onDownload={() =>
              downloadCsvFile(
                [["Leave Type", "Annual", "Carry Forward", "Total", "Taken", "Remaining"], ...summary.computed.map((r) => [r.type, String(r.entitlement), String(r.carry), String(r.total), String(r.taken), String(r.remaining)])],
                "leave-balance.csv"
              )
            }
          />
        }
      >
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"><p className="text-[10px] text-zinc-500">Total Available</p><p className="font-mono text-lg font-bold">{summary.totalEntitled}</p></div>
            <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"><p className="text-[10px] text-zinc-500">Total Taken</p><p className="font-mono text-lg font-bold text-amber-600">{summary.totalTaken}</p></div>
            <div className="rounded-lg border border-teal-200 bg-teal-50/70 p-3 dark:border-teal-900/60 dark:bg-teal-950/30"><p className="text-[10px] text-teal-800 dark:text-teal-300">Remaining</p><p className="font-mono text-lg font-bold text-teal-900 dark:text-teal-100">{summary.totalRemaining}</p></div>
          </div>
          <table className="w-full text-xs">
            <thead className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800">
              <tr><th className="py-2 text-left">Type</th><th className="py-2 text-right">Total</th><th className="py-2 text-right">Taken</th><th className="py-2 text-right">Balance</th></tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 font-mono dark:divide-zinc-800">
              {summary.computed.map((r) => (
                <tr key={r.type}>
                  <td className="py-2 font-sans font-medium">{r.type}</td>
                  <td className="py-2 text-right">{r.total}</td>
                  <td className="py-2 text-right">{r.taken}</td>
                  <td className={`py-2 text-right font-bold ${r.remaining < 0 ? "text-rose-600" : "text-emerald-600"}`}>{r.remaining}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
