"use client";

import React, { useMemo, useState } from "react";
import { Plus, Printer, Trash2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface LineItem {
  id: string;
  description: string;
  qty: number;
  price: number;
}

export default function InvoiceGeneratorTool() {
  const [fromName, setFromName] = useState("Acme Studio LLC");
  const [fromAddress, setFromAddress] = useState("120 Market St, Suite 400\nbilling@acmestudio.example");
  const [toName, setToName] = useState("Northstar Operations");
  const [toAddress, setToAddress] = useState("45 Harbour Rd\nap@northstar.example");
  const [invoiceNumber, setInvoiceNumber] = useState("INV-2026-001");
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState(() =>
    new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)
  );
  const [currency, setCurrency] = useState("$");
  const [taxRate, setTaxRate] = useState(10);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState("Thank you for your business. Payment due within 14 days.");
  const [items, setItems] = useState<LineItem[]>([
    { id: "1", description: "UI/UX Architecture & Design System", qty: 1, price: 1800 },
    { id: "2", description: "Frontend Implementation (hours)", qty: 12, price: 110 },
  ]);

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.qty * item.price, 0);
    const taxable = Math.max(0, subtotal - discount);
    const tax = taxable * (Math.max(0, taxRate) / 100);
    const grandTotal = taxable + tax;
    return { subtotal, tax, grandTotal };
  }, [items, taxRate, discount]);

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: String(Date.now()), description: "New service or product", qty: 1, price: 100 },
    ]);
  };

  const updateItem = (id: string, patch: Partial<LineItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const printInvoice = () => {
    const rowsHtml = items
      .map(
        (it) => `<tr>
          <td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;">${it.description.replace(/</g, "&lt;")}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;text-align:right;">${it.qty}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;text-align:right;">${currency}${it.price.toFixed(2)}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;text-align:right;font-weight:600;">${currency}${(it.qty * it.price).toFixed(2)}</td>
        </tr>`
      )
      .join("");

    const win = window.open("", "_blank", "width=900,height=1000");
    if (!win) return;
    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>${invoiceNumber}</title>
  <style>
    body { font-family: Inter, system-ui, sans-serif; color: #18181b; margin: 40px auto; max-width: 780px; padding: 0 24px; }
    .row { display: flex; justify-content: space-between; gap: 24px; }
    h1 { font-size: 28px; margin: 0; color: #0f766e; }
    table { width: 100%; border-collapse: collapse; margin-top: 28px; font-size: 14px; }
    th { text-align: left; padding: 10px 8px; border-bottom: 2px solid #18181b; font-size: 12px; text-transform: uppercase; color: #52525b; }
    .totals { margin-top: 24px; margin-left: auto; width: 280px; font-size: 14px; }
    .totals div { display: flex; justify-content: space-between; padding: 6px 0; }
    .grand { border-top: 2px solid #18181b; margin-top: 6px; padding-top: 10px; font-size: 18px; font-weight: 700; }
    pre { font-family: inherit; margin: 4px 0 0; white-space: pre-wrap; color: #52525b; font-size: 13px; }
  </style>
</head>
<body>
  <div class="row">
    <div>
      <strong style="font-size:18px;">${fromName.replace(/</g, "&lt;")}</strong>
      <pre>${fromAddress.replace(/</g, "&lt;")}</pre>
    </div>
    <div style="text-align:right;">
      <h1>INVOICE</h1>
      <div style="margin-top:6px;font-size:13px;color:#52525b;">#${invoiceNumber}</div>
      <div style="font-size:13px;color:#52525b;">Issued: ${issueDate} · Due: ${dueDate}</div>
    </div>
  </div>
  <div style="margin-top:28px;">
    <div style="font-size:11px;text-transform:uppercase;color:#71717a;font-weight:600;">Bill To</div>
    <strong style="font-size:15px;">${toName.replace(/</g, "&lt;")}</strong>
    <pre>${toAddress.replace(/</g, "&lt;")}</pre>
  </div>
  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th style="text-align:right;">Qty</th>
        <th style="text-align:right;">Rate</th>
        <th style="text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div class="totals">
    <div><span>Subtotal</span><span>${currency}${totals.subtotal.toFixed(2)}</span></div>
    ${discount > 0 ? `<div><span>Discount</span><span>-${currency}${discount.toFixed(2)}</span></div>` : ""}
    <div><span>Tax (${taxRate}%)</span><span>${currency}${totals.tax.toFixed(2)}</span></div>
    <div class="grand"><span>Total</span><span>${currency}${totals.grandTotal.toFixed(2)}</span></div>
  </div>
  ${notes ? `<div style="margin-top:36px;padding-top:16px;border-top:1px solid #e4e4e7;font-size:13px;color:#52525b;">${notes.replace(/</g, "&lt;")}</div>` : ""}
</body>
</html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <ToolGrid>
      <ToolPanel title="Invoice Details & Line Items" subtitle="Edit fields and print to PDF">
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Invoice #</label>
              <Input value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} className="font-mono text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Issue Date</label>
              <Input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className="font-mono text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Due Date</label>
              <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="font-mono text-xs" />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">From (Your Business)</label>
              <Input value={fromName} onChange={(e) => setFromName(e.target.value)} placeholder="Business Name" />
              <Textarea value={fromAddress} onChange={(e) => setFromAddress(e.target.value)} className="min-h-[68px] text-xs" />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">Bill To (Client)</label>
              <Input value={toName} onChange={(e) => setToName(e.target.value)} placeholder="Client Name" />
              <Textarea value={toAddress} onChange={(e) => setToAddress(e.target.value)} className="min-h-[68px] text-xs" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Line Items</span>
              <Button size="sm" variant="outline" onClick={addItem}>
                <Plus className="h-3.5 w-3.5" />
                <span>Add Item</span>
              </Button>
            </div>
            {items.map((it) => (
              <div key={it.id} className="grid grid-cols-[1fr_70px_90px_auto] items-center gap-2">
                <Input
                  value={it.description}
                  onChange={(e) => updateItem(it.id, { description: e.target.value })}
                  className="h-9 text-xs"
                  aria-label="Item description"
                />
                <Input
                  type="number"
                  min={1}
                  value={it.qty}
                  onChange={(e) => updateItem(it.id, { qty: Math.max(1, parseFloat(e.target.value) || 1) })}
                  className="h-9 font-mono text-xs"
                  aria-label="Quantity"
                />
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  value={it.price}
                  onChange={(e) => updateItem(it.id, { price: Math.max(0, parseFloat(e.target.value) || 0) })}
                  className="h-9 font-mono text-xs"
                  aria-label="Unit price"
                />
                <Button size="icon" variant="ghost" onClick={() => removeItem(it.id)} aria-label="Remove item">
                  <Trash2 className="h-4 w-4 text-rose-500" />
                </Button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Currency</label>
              <Select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                <option value="$">USD ($)</option>
                <option value="€">EUR (€)</option>
                <option value="£">GBP (£)</option>
                <option value="₹">INR (₹)</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Tax %</label>
              <Input
                type="number"
                min={0}
                value={taxRate}
                onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                className="font-mono text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Discount</label>
              <Input
                type="number"
                min={0}
                value={discount}
                onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                className="font-mono text-xs"
              />
            </div>
          </div>

          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="min-h-[60px] text-xs" placeholder="Payment terms or notes..." />
        </div>
      </ToolPanel>

      <ToolPanel
        title="Live Invoice Preview"
        actions={
          <Button size="sm" onClick={printInvoice}>
            <Printer className="h-3.5 w-3.5" />
            <span>Print / Save PDF</span>
          </Button>
        }
      >
        <div className="rounded-xl border border-zinc-200 bg-white p-6 text-zinc-900 shadow-xs">
          <div className="flex flex-wrap justify-between gap-4 border-b border-zinc-200 pb-4">
            <div>
              <p className="text-base font-bold">{fromName}</p>
              <p className="whitespace-pre-line text-xs text-zinc-500">{fromAddress}</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-extrabold tracking-tight text-teal-700">INVOICE</p>
              <p className="font-mono text-xs text-zinc-500">#{invoiceNumber}</p>
              <p className="text-xs text-zinc-500">Due: {dueDate}</p>
            </div>
          </div>

          <div className="mt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Bill To</p>
            <p className="text-sm font-semibold">{toName}</p>
            <p className="whitespace-pre-line text-xs text-zinc-500">{toAddress}</p>
          </div>

          <table className="mt-5 w-full text-xs">
            <thead>
              <tr className="border-b border-zinc-300 text-zinc-500">
                <th className="py-2 text-left">Item</th>
                <th className="py-2 text-right">Qty</th>
                <th className="py-2 text-right">Rate</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {items.map((it) => (
                <tr key={it.id}>
                  <td className="py-2">{it.description}</td>
                  <td className="py-2 text-right font-mono">{it.qty}</td>
                  <td className="py-2 text-right font-mono">{currency}{it.price.toFixed(2)}</td>
                  <td className="py-2 text-right font-mono font-semibold">
                    {currency}{(it.qty * it.price).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-5 ml-auto max-w-[230px] space-y-1 text-xs">
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal</span>
              <span className="font-mono">{currency}{totals.subtotal.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span className="font-mono">-{currency}{discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-zinc-600">
              <span>Tax ({taxRate}%)</span>
              <span className="font-mono">{currency}{totals.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-zinc-300 pt-2 text-base font-bold">
              <span>Total</span>
              <span className="font-mono">{currency}{totals.grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
