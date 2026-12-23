"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DownloadButton } from "@/components/ui/action-buttons";
import { downloadCsvFile, exportWorkbookXlsx } from "@/lib/spreadsheet-utils";

interface Expense {
  id: string;
  date: string;
  category: string;
  vendor: string;
  amount: number;
  gstPct: number;
}

const KEY = "officetools:expenses";

export default function ExpenseTrackerTool() {
  const [expenses, setExpenses] = useState<Expense[]>([
    { id: "1", date: "2026-12-10", category: "Software", vendor: "Cloud Host", amount: 2400, gstPct: 18 },
    { id: "2", date: "2026-12-15", category: "Office", vendor: "Stationery Mart", amount: 1800, gstPct: 12 },
  ]);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [category, setCategory] = useState("Operations");
  const [vendor, setVendor] = useState("");
  const [amount, setAmount] = useState(0);
  const [gstPct, setGstPct] = useState(18);

  useEffect(() => {
    try { const s = localStorage.getItem(KEY); if (s) setExpenses(JSON.parse(s) as Expense[]); } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(expenses)); } catch { /* ignore */ }
  }, [expenses]);

  const totals = useMemo(() => {
    const base = expenses.reduce((s, e) => s + e.amount, 0);
    const gst = expenses.reduce((s, e) => s + e.amount * (e.gstPct / 100), 0);
    return { base, gst, grand: base + gst };
  }, [expenses]);

  const add = () => {
    if (!vendor.trim() || amount <= 0) return;
    setExpenses((p) => [{ id: String(Date.now()), date, category, vendor: vendor.trim(), amount, gstPct }, ...p]);
    setVendor("");
    setAmount(0);
  };

  const rows = [
    ["Date", "Category", "Vendor", "Amount (INR)", "GST %", "Total (INR)"],
    ...expenses.map((e) => [e.date, e.category, e.vendor, e.amount.toFixed(2), String(e.gstPct), (e.amount * (1 + e.gstPct / 100)).toFixed(2)]),
  ];

  return (
    <ToolGrid>
      <ToolPanel title="Log Business Expense" subtitle="Saved locally in browser storage with GST tracking">
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="font-mono" />
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>Operations</option><option>Software</option><option>Travel</option><option>Office</option><option>Marketing</option><option>Payroll</option>
            </Select>
          </div>
          <Input value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="Vendor / description" />
          <div className="grid grid-cols-2 gap-3">
            <Input type="number" min={0} value={amount || ""} onChange={(e) => setAmount(Number(e.target.value) || 0)} placeholder="Base amount (₹)" className="font-mono" />
            <Select value={String(gstPct)} onChange={(e) => setGstPct(Number(e.target.value))}>
              <option value="0">0% GST</option><option value="5">5% GST</option><option value="12">12% GST</option><option value="18">18% GST</option><option value="28">28% GST</option>
            </Select>
          </div>
          <Button onClick={add} className="w-full"><Plus className="h-4 w-4" /><span>Add Expense</span></Button>
        </div>
      </ToolPanel>

      <ToolPanel title="Expense Ledger" actions={<><DownloadButton label="CSV" onDownload={() => downloadCsvFile(rows, "expense-ledger.csv")} /><DownloadButton label="XLSX" onDownload={() => void exportWorkbookXlsx({ Expenses: rows }, "expense-ledger.xlsx")} /></>}>
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-zinc-200 p-2.5 dark:border-zinc-800"><p className="text-[10px] text-zinc-500">Base</p><p className="font-mono font-bold">₹{totals.base.toLocaleString("en-IN")}</p></div>
            <div className="rounded-lg border border-zinc-200 p-2.5 dark:border-zinc-800"><p className="text-[10px] text-zinc-500">GST Input</p><p className="font-mono font-bold">₹{Math.round(totals.gst).toLocaleString("en-IN")}</p></div>
            <div className="rounded-lg border border-teal-200 bg-teal-50/70 p-2.5 dark:border-teal-900/60 dark:bg-teal-950/30"><p className="text-[10px] text-teal-800 dark:text-teal-300">Total</p><p className="font-mono font-bold text-teal-950 dark:text-teal-100">₹{Math.round(totals.grand).toLocaleString("en-IN")}</p></div>
          </div>
          <div className="max-h-[280px] space-y-1.5 overflow-y-auto">
            {expenses.map((e) => (
              <div key={e.id} className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2 dark:border-zinc-800">
                <div><p className="font-medium">{e.vendor}</p><p className="text-[10px] text-zinc-500">{e.date} · {e.category} · {e.gstPct}% GST</p></div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold">₹{Math.round(e.amount * (1 + e.gstPct / 100)).toLocaleString("en-IN")}</span>
                  <Button size="icon" variant="ghost" onClick={() => setExpenses((p) => p.filter((x) => x.id !== e.id))} className="h-7 w-7"><Trash2 className="h-3.5 w-3.5 text-rose-500" /></Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
