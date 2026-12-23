"use client";

import React, { useMemo, useState } from "react";
import { Plus, Printer, Trash2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function PurchaseRequisitionGeneratorTool() {
  const [prNo, setPrNo] = useState("PR-2026-014");
  const [requester, setRequester] = useState("Kabir Rao");
  const [dept, setDept] = useState("IT & Engineering");
  const [neededBy, setNeededBy] = useState("2026-12-30");
  const [items, setItems] = useState([
    { id: "1", name: "27-inch 4K Monitor", qty: 2, estPrice: 24000 },
    { id: "2", name: "USB-C Docking Station", qty: 2, estPrice: 6500 },
  ]);

  const total = useMemo(() => items.reduce((s, i) => s + i.qty * i.estPrice, 0), [items]);

  return (
    <ToolGrid>
      <ToolPanel title="Internal Purchase Requisition" subtitle="Draft & print approval-ready PR forms">
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">PR Number</label><Input value={prNo} onChange={(e) => setPrNo(e.target.value)} className="font-mono" /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Required By</label><Input type="date" value={neededBy} onChange={(e) => setNeededBy(e.target.value)} className="font-mono" /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Requested By</label><Input value={requester} onChange={(e) => setRequester(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Department</label><Input value={dept} onChange={(e) => setDept(e.target.value)} /></div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between"><span className="font-semibold uppercase text-zinc-500">Items</span><Button size="sm" variant="outline" onClick={() => setItems((p) => [...p, { id: String(Date.now()), name: "Item", qty: 1, estPrice: 1000 }])}><Plus className="h-3.5 w-3.5" /><span>Add Item</span></Button></div>
            {items.map((it) => (
              <div key={it.id} className="grid grid-cols-[1fr_64px_92px_auto] items-center gap-2">
                <Input value={it.name} onChange={(e) => setItems((p) => p.map((x) => (x.id === it.id ? { ...x, name: e.target.value } : x)))} />
                <Input type="number" min={1} value={it.qty} onChange={(e) => setItems((p) => p.map((x) => (x.id === it.id ? { ...x, qty: Number(e.target.value) || 1 } : x)))} className="font-mono" />
                <Input type="number" min={0} value={it.estPrice} onChange={(e) => setItems((p) => p.map((x) => (x.id === it.id ? { ...x, estPrice: Number(e.target.value) || 0 } : x)))} className="font-mono" />
                <Button size="icon" variant="ghost" onClick={() => setItems((p) => p.filter((x) => x.id !== it.id))}><Trash2 className="h-3.5 w-3.5 text-rose-500" /></Button>
              </div>
            ))}
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="PR Preview" actions={<Button size="sm" onClick={() => window.print()}><Printer className="h-3.5 w-3.5" /><span>Print / PDF</span></Button>}>
        <div className="rounded-xl border border-zinc-200 bg-white p-5 text-xs text-zinc-900">
          <div className="flex justify-between border-b-2 border-teal-700 pb-3">
            <div><p className="text-base font-bold text-teal-700">PURCHASE REQUISITION</p><p className="font-mono text-zinc-500">#{prNo}</p></div>
            <div className="text-right"><p><strong>Dept:</strong> {dept}</p><p><strong>By:</strong> {requester}</p><p><strong>Need by:</strong> {neededBy}</p></div>
          </div>
          <table className="mt-4 w-full">
            <thead className="border-b border-zinc-200 text-zinc-500"><tr><th className="py-1.5 text-left">Item</th><th className="py-1.5 text-right">Qty</th><th className="py-1.5 text-right">Est. Rate</th><th className="py-1.5 text-right">Est. Total</th></tr></thead>
            <tbody className="divide-y divide-zinc-100 font-mono">
              {items.map((it) => <tr key={it.id}><td className="py-1.5 font-sans">{it.name}</td><td className="py-1.5 text-right">{it.qty}</td><td className="py-1.5 text-right">₹{it.estPrice.toLocaleString("en-IN")}</td><td className="py-1.5 text-right font-semibold">₹{(it.qty * it.estPrice).toLocaleString("en-IN")}</td></tr>)}
            </tbody>
          </table>
          <div className="mt-4 flex justify-between rounded-lg bg-teal-50 px-3 py-2 text-sm font-bold text-teal-900">
            <span>Estimated Total</span><span className="font-mono">₹{total.toLocaleString("en-IN")}</span>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-8 border-t border-zinc-200 pt-4 text-[11px] text-zinc-500">
            <div>Requester Signature: __________________</div>
            <div className="text-right">Approver Signature: __________________</div>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
