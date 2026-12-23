"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { DownloadButton } from "@/components/ui/action-buttons";
import { downloadCsvFile, exportWorkbookXlsx } from "@/lib/spreadsheet-utils";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

export default function CashFlowPlannerTool() {
  const [opening, setOpening] = useState(500000);
  const [data, setData] = useState(MONTHS.map((m) => ({ month: m, inflow: 220000, outflow: 185000 })));

  const ledger = useMemo(() => {
    let bal = opening;
    return data.map((d) => {
      const start = bal;
      const net = d.inflow - d.outflow;
      bal = start + net;
      return { ...d, start, net, end: bal };
    });
  }, [opening, data]);

  const rows = [
    ["Month", "Opening Balance", "Cash In", "Cash Out", "Net Flow", "Closing Balance"],
    ...ledger.map((l) => [l.month, String(l.start), String(l.inflow), String(l.outflow), String(l.net), String(l.end)]),
  ];

  return (
    <ToolGrid>
      <ToolPanel title="Cash Flow Assumptions" subtitle="6-month rolling cash runway forecast">
        <div className="space-y-2.5 text-xs">
          <div className="mb-2"><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Opening Bank Balance (₹)</label><Input type="number" value={opening} onChange={(e) => setOpening(Number(e.target.value) || 0)} className="font-mono" /></div>
          {data.map((d, i) => (
            <div key={d.month} className="grid grid-cols-[44px_1fr_1fr] items-center gap-2">
              <span className="font-semibold">{d.month}</span>
              <Input type="number" value={d.inflow} onChange={(e) => setData((p) => p.map((x, idx) => (idx === i ? { ...x, inflow: Number(e.target.value) || 0 } : x)))} className="h-8 font-mono" title="Cash Inflow" />
              <Input type="number" value={d.outflow} onChange={(e) => setData((p) => p.map((x, idx) => (idx === i ? { ...x, outflow: Number(e.target.value) || 0 } : x)))} className="h-8 font-mono" title="Cash Outflow" />
            </div>
          ))}
        </div>
      </ToolPanel>

      <ToolPanel title="Projected Cash Runway" actions={<><DownloadButton label="CSV" onDownload={() => downloadCsvFile(rows, "cash-flow.csv")} /><DownloadButton label="XLSX" onDownload={() => void exportWorkbookXlsx({ CashFlow: rows }, "cash-flow.xlsx")} /></>}>
        <table className="w-full text-xs">
          <thead className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800">
            <tr><th className="py-2 text-left">Month</th><th className="py-2 text-right">Net</th><th className="py-2 text-right">Closing</th></tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 font-mono dark:divide-zinc-800">
            {ledger.map((l) => (
              <tr key={l.month}>
                <td className="py-2 font-sans font-medium">{l.month}</td>
                <td className={`py-2 text-right ${l.net < 0 ? "text-rose-600" : "text-emerald-600"}`}>{l.net >= 0 ? "+" : ""}₹{l.net.toLocaleString("en-IN")}</td>
                <td className={`py-2 text-right font-bold ${l.end < 0 ? "text-rose-600" : ""}`}>₹{l.end.toLocaleString("en-IN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ToolPanel>
    </ToolGrid>
  );
}
