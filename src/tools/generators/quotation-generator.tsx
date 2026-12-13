"use client";

import React, { useMemo, useState } from "react";
import { Plus, Printer, Trash2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface DocItem {
  id: string;
  name: string;
  qty: number;
  rate: number;
}

export default function QuotationGeneratorTool() {
  const [docType, setDocType] = useState<"QUOTATION" | "PURCHASE ORDER" | "PAYMENT RECEIPT">("QUOTATION");
  const [docNo, setDocNo] = useState("QTN-2026-042");
  const [company, setCompany] = useState("Summit Supply Co.");
  const [recipient, setRecipient] = useState("Horizon Retail Group");
  const [validUntil, setValidUntil] = useState(() =>
    new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  );
  const [currency, setCurrency] = useState("$");
  const [taxPct, setTaxPct] = useState(12);
  const [terms, setTerms] = useState("Valid for 30 days. 50% advance on order confirmation.");
  const [items, setItems] = useState<DocItem[]>([
    { id: "1", name: "Ergonomic Office Chair (Model E4)", qty: 10, rate: 240 },
    { id: "2", name: "Standing Desk Frame", qty: 5, rate: 380 },
  ]);

  const totals = useMemo(() => {
    const subtotal = items.reduce((s, it) => s + it.qty * it.rate, 0);
    const tax = subtotal * (Math.max(0, taxPct) / 100);
    return { subtotal, tax, total: subtotal + tax };
  }, [items, taxPct]);

  const printDoc = () => {
    const rows = items
      .map(
        (it) =>
          `<tr><td style="padding:8px;border-bottom:1px solid #e4e4e7;">${it.name.replace(/</g, "&lt;")}</td><td style="padding:8px;border-bottom:1px solid #e4e4e7;text-align:right;">${it.qty}</td><td style="padding:8px;border-bottom:1px solid #e4e4e7;text-align:right;">${currency}${it.rate.toFixed(2)}</td><td style="padding:8px;border-bottom:1px solid #e4e4e7;text-align:right;font-weight:600;">${currency}${(it.qty * it.rate).toFixed(2)}</td></tr>`
      )
      .join("");
    const win = window.open("", "_blank", "width=880,height=960");
    if (!win) return;
    win.document.write(`<!DOCTYPE html><html><head><title>${docType} ${docNo}</title><style>body{font-family:system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 24px;color:#18181b}table{width:100%;border-collapse:collapse;margin-top:24px}th{text-align:left;padding:8px;border-bottom:2px solid #18181b;font-size:12px;text-transform:uppercase}</style></head><body><div style="display:flex;justify-content:space-between;"><div><strong>${company.replace(/</g, "&lt;")}</strong><p style="color:#52525b;font-size:13px;">To: ${recipient.replace(/</g, "&lt;")}</p></div><div style="text-align:right;"><h1 style="margin:0;color:#0f766e;">${docType}</h1><p style="font-size:13px;color:#52525b;">#${docNo} · Date: ${validUntil}</p></div></div><table><thead><tr><th>Item</th><th style="text-align:right;">Qty</th><th style="text-align:right;">Unit</th><th style="text-align:right;">Total</th></tr></thead><tbody>${rows}</tbody></table><div style="margin-top:20px;margin-left:auto;width:240px;font-size:14px;"><div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Subtotal</span><span>${currency}${totals.subtotal.toFixed(2)}</span></div><div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Tax (${taxPct}%)</span><span>${currency}${totals.tax.toFixed(2)}</span></div><div style="display:flex;justify-content:space-between;padding:8px 0;border-top:2px solid #18181b;font-weight:700;font-size:16px;"><span>Total</span><span>${currency}${totals.total.toFixed(2)}</span></div></div><p style="margin-top:28px;font-size:13px;color:#52525b;">${terms.replace(/</g, "&lt;")}</p></body></html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <ToolGrid>
      <ToolPanel title="Document Details" subtitle="Quotation, Purchase Order, or Receipt">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Document Type</label>
              <Select value={docType} onChange={(e) => setDocType(e.target.value as typeof docType)}>
                <option value="QUOTATION">Quotation / Estimate</option>
                <option value="PURCHASE ORDER">Purchase Order (PO)</option>
                <option value="PAYMENT RECEIPT">Payment Receipt</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Reference #</label>
              <Input value={docNo} onChange={(e) => setDocNo(e.target.value)} className="font-mono text-xs" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="From Company" />
            <Input value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="To Client / Vendor" />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase text-zinc-500">Items</span>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setItems((prev) => [...prev, { id: String(Date.now()), name: "Item", qty: 1, rate: 50 }])
                }
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Row</span>
              </Button>
            </div>
            {items.map((it) => (
              <div key={it.id} className="grid grid-cols-[1fr_65px_85px_auto] gap-2">
                <Input
                  value={it.name}
                  onChange={(e) =>
                    setItems((p) => p.map((x) => (x.id === it.id ? { ...x, name: e.target.value } : x)))
                  }
                  className="h-9 text-xs"
                />
                <Input
                  type="number"
                  min={1}
                  value={it.qty}
                  onChange={(e) =>
                    setItems((p) => p.map((x) => (x.id === it.id ? { ...x, qty: parseFloat(e.target.value) || 1 } : x)))
                  }
                  className="h-9 font-mono text-xs"
                />
                <Input
                  type="number"
                  min={0}
                  value={it.rate}
                  onChange={(e) =>
                    setItems((p) => p.map((x) => (x.id === it.id ? { ...x, rate: parseFloat(e.target.value) || 0 } : x)))
                  }
                  className="h-9 font-mono text-xs"
                />
                <Button size="icon" variant="ghost" onClick={() => setItems((p) => p.filter((x) => x.id !== it.id))}>
                  <Trash2 className="h-4 w-4 text-rose-500" />
                </Button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Select value={currency} onChange={(e) => setCurrency(e.target.value)}>
              <option value="$">USD ($)</option>
              <option value="€">EUR (€)</option>
              <option value="₹">INR (₹)</option>
            </Select>
            <Input type="number" min={0} value={taxPct} onChange={(e) => setTaxPct(parseFloat(e.target.value) || 0)} className="font-mono text-xs" />
            <Input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className="font-mono text-xs" />
          </div>

          <Textarea value={terms} onChange={(e) => setTerms(e.target.value)} className="min-h-[60px] text-xs" />
        </div>
      </ToolPanel>

      <ToolPanel
        title="Document Preview"
        actions={
          <Button size="sm" onClick={printDoc}>
            <Printer className="h-3.5 w-3.5" />
            <span>Print / Save PDF</span>
          </Button>
        }
      >
        <div className="rounded-xl border border-zinc-200 bg-white p-6 text-zinc-900">
          <div className="flex justify-between border-b border-zinc-200 pb-4">
            <div>
              <p className="font-bold">{company}</p>
              <p className="text-xs text-zinc-500">To: {recipient}</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-extrabold text-teal-700">{docType}</p>
              <p className="font-mono text-xs text-zinc-500">#{docNo}</p>
            </div>
          </div>

          <table className="mt-4 w-full text-xs">
            <thead>
              <tr className="border-b border-zinc-300 text-zinc-500">
                <th className="py-2 text-left">Item</th>
                <th className="py-2 text-right">Qty</th>
                <th className="py-2 text-right">Rate</th>
                <th className="py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {items.map((it) => (
                <tr key={it.id}>
                  <td className="py-2">{it.name}</td>
                  <td className="py-2 text-right font-mono">{it.qty}</td>
                  <td className="py-2 text-right font-mono">{currency}{it.rate.toFixed(2)}</td>
                  <td className="py-2 text-right font-mono font-semibold">{currency}{(it.qty * it.rate).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 ml-auto max-w-[200px] space-y-1 text-xs">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-mono">{currency}{totals.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax ({taxPct}%)</span>
              <span className="font-mono">{currency}{totals.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-zinc-300 pt-1.5 text-sm font-bold">
              <span>Total</span>
              <span className="font-mono">{currency}{totals.total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
