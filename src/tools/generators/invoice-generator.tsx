"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { BookmarkCheck, ImagePlus, Plus, Printer, RotateCcw, Trash2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers/toast-provider";
import {
  clearBusinessProfile,
  loadBusinessProfile,
  saveBusinessProfile,
} from "@/lib/business-profile";

interface LineItem {
  id: string;
  description: string;
  hsn?: string;
  qty: number;
  price: number;
}

type TaxMode = "standard" | "gst-intra" | "gst-inter";

function formatMoney(amount: number, currency: string, indianFormat: boolean): string {
  const formatted = amount.toLocaleString(indianFormat ? "en-IN" : "en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${currency}${formatted}`;
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export default function InvoiceGeneratorTool() {
  const { toast } = useToast();
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [docTitle, setDocTitle] = useState("INVOICE");
  const [fromName, setFromName] = useState("Acme Studio LLC");
  const [fromTaxId, setFromTaxId] = useState("");
  const [fromAddress, setFromAddress] = useState("120 Market St, Suite 400\nbilling@acmestudio.example");
  const [toName, setToName] = useState("Northstar Operations");
  const [toTaxId, setToTaxId] = useState("");
  const [toAddress, setToAddress] = useState("45 Harbour Rd\nap@northstar.example");
  const [invoiceNumber, setInvoiceNumber] = useState("INV-2026-001");
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState(() =>
    new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)
  );
  const [currency, setCurrency] = useState("$");
  const [indianFormat, setIndianFormat] = useState(false);
  const [taxMode, setTaxMode] = useState<TaxMode>("standard");
  const [taxRate, setTaxRate] = useState(18);
  const [discount, setDiscount] = useState(0);
  const [logoDataUrl, setLogoDataUrl] = useState<string>("");
  const [hasSavedProfile, setHasSavedProfile] = useState(false);
  const [notes, setNotes] = useState("Thank you for your business. Payment due within 14 days.");
  const [items, setItems] = useState<LineItem[]>([
    { id: "1", description: "UI/UX Architecture & Design System", hsn: "998314", qty: 1, price: 1800 },
    { id: "2", description: "Frontend Implementation (hours)", hsn: "998314", qty: 12, price: 110 },
  ]);

  useEffect(() => {
    const profile = loadBusinessProfile();
    if (profile) {
      setHasSavedProfile(true);
    }
  }, []);

  const handleLoadProfile = () => {
    const profile = loadBusinessProfile();
    if (!profile) {
      toast({ title: "No saved Business Profile found", variant: "info" });
      return;
    }
    setFromName(profile.name);
    setFromTaxId(profile.taxId);
    setFromAddress(profile.address);
    setCurrency(profile.currency);
    setIndianFormat(profile.currency === "₹");
    if (profile.notes) setNotes(profile.notes);
    if (profile.logoDataUrl) setLogoDataUrl(profile.logoDataUrl);
    toast({ title: "Loaded saved Business Profile", variant: "success" });
  };

  const handleSaveProfile = () => {
    saveBusinessProfile({
      name: fromName,
      taxId: fromTaxId,
      address: fromAddress,
      currency,
      notes,
      logoDataUrl: logoDataUrl || undefined,
    });
    setHasSavedProfile(true);
    toast({ title: "Business Profile saved to this browser", variant: "success" });
  };

  const handleClearProfile = () => {
    clearBusinessProfile();
    setHasSavedProfile(false);
    setLogoDataUrl("");
    toast({ title: "Saved Business Profile cleared", variant: "info" });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.qty * item.price, 0);
    const taxable = Math.max(0, subtotal - discount);
    const tax = taxable * (Math.max(0, taxRate) / 100);
    const grandTotal = taxable + tax;
    return { subtotal, taxable, tax, grandTotal };
  }, [items, taxRate, discount]);

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: String(Date.now()), description: "New service or product", hsn: "", qty: 1, price: 100 },
    ]);
  };

  const updateItem = (id: string, patch: Partial<LineItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const fmt = (n: number) => formatMoney(n, currency, indianFormat);

  const printInvoice = () => {
    const showHsn = taxMode !== "standard";
    const rowsHtml = items
      .map(
        (it) => `<tr>
          <td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;">${escapeHtml(it.description)}</td>
          ${showHsn ? `<td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;font-family:monospace;">${escapeHtml(it.hsn || "—")}</td>` : ""}
          <td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;text-align:right;">${it.qty}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;text-align:right;">${fmt(it.price)}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;text-align:right;font-weight:600;">${fmt(it.qty * it.price)}</td>
        </tr>`
      )
      .join("");

    const taxBreakdownHtml =
      taxMode === "gst-intra"
        ? `<div><span>CGST (${(taxRate / 2).toFixed(1)}%)</span><span>${fmt(totals.tax / 2)}</span></div>
           <div><span>SGST (${(taxRate / 2).toFixed(1)}%)</span><span>${fmt(totals.tax / 2)}</span></div>`
        : taxMode === "gst-inter"
          ? `<div><span>IGST (${taxRate}%)</span><span>${fmt(totals.tax)}</span></div>`
          : `<div><span>Tax (${taxRate}%)</span><span>${fmt(totals.tax)}</span></div>`;

    const win = window.open("", "_blank", "width=900,height=1000");
    if (!win) return;
    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>${escapeHtml(invoiceNumber)}</title>
  <style>
    body { font-family: Inter, system-ui, sans-serif; color: #18181b; margin: 40px auto; max-width: 780px; padding: 0 24px; }
    .row { display: flex; justify-content: space-between; gap: 24px; align-items: flex-start; }
    h1 { font-size: 28px; margin: 0; color: #0f766e; }
    table { width: 100%; border-collapse: collapse; margin-top: 28px; font-size: 14px; }
    th { text-align: left; padding: 10px 8px; border-bottom: 2px solid #18181b; font-size: 12px; text-transform: uppercase; color: #52525b; }
    .totals { margin-top: 24px; margin-left: auto; width: 300px; font-size: 14px; }
    .totals div { display: flex; justify-content: space-between; padding: 6px 0; }
    .grand { border-top: 2px solid #18181b; margin-top: 6px; padding-top: 10px; font-size: 18px; font-weight: 700; }
    pre { font-family: inherit; margin: 4px 0 0; white-space: pre-wrap; color: #52525b; font-size: 13px; }
  </style>
</head>
<body>
  <div class="row">
    <div>
      ${logoDataUrl ? `<img src="${logoDataUrl}" alt="Logo" style="max-height:56px;margin-bottom:8px;display:block;" />` : ""}
      <strong style="font-size:18px;">${escapeHtml(fromName)}</strong>
      ${fromTaxId ? `<div style="font-size:12px;color:#52525b;margin-top:2px;">Tax ID / GSTIN: ${escapeHtml(fromTaxId)}</div>` : ""}
      <pre>${escapeHtml(fromAddress)}</pre>
    </div>
    <div style="text-align:right;">
      <h1>${escapeHtml(docTitle)}</h1>
      <div style="margin-top:6px;font-size:13px;color:#52525b;">#${escapeHtml(invoiceNumber)}</div>
      <div style="font-size:13px;color:#52525b;">Issued: ${escapeHtml(issueDate)} · Due: ${escapeHtml(dueDate)}</div>
    </div>
  </div>
  <div style="margin-top:28px;">
    <div style="font-size:11px;text-transform:uppercase;color:#71717a;font-weight:600;">Bill To</div>
    <strong style="font-size:15px;">${escapeHtml(toName)}</strong>
    ${toTaxId ? `<div style="font-size:12px;color:#52525b;margin-top:2px;">Tax ID / GSTIN: ${escapeHtml(toTaxId)}</div>` : ""}
    <pre>${escapeHtml(toAddress)}</pre>
  </div>
  <table>
    <thead>
      <tr>
        <th>Description</th>
        ${showHsn ? `<th>HSN/SAC</th>` : ""}
        <th style="text-align:right;">Qty</th>
        <th style="text-align:right;">Rate</th>
        <th style="text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div class="totals">
    <div><span>Subtotal</span><span>${fmt(totals.subtotal)}</span></div>
    ${discount > 0 ? `<div><span>Discount</span><span>-${fmt(discount)}</span></div>` : ""}
    ${taxBreakdownHtml}
    <div class="grand"><span>Total</span><span>${fmt(totals.grandTotal)}</span></div>
  </div>
  ${notes ? `<div style="margin-top:36px;padding-top:16px;border-top:1px solid #e4e4e7;font-size:13px;color:#52525b;">${escapeHtml(notes)}</div>` : ""}
</body>
</html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Invoice Details & Line Items"
        subtitle="Standard & India GST modes · Saved locally"
        actions={
          <div className="flex flex-wrap items-center gap-1.5">
            {hasSavedProfile && (
              <Button size="sm" variant="outline" onClick={handleLoadProfile}>
                Load Profile
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={handleSaveProfile}>
              <BookmarkCheck className="h-3.5 w-3.5" />
              <span>Save Profile</span>
            </Button>
            {hasSavedProfile && (
              <Button size="sm" variant="ghost" onClick={handleClearProfile} title="Clear saved profile">
                <RotateCcw className="h-3.5 w-3.5 text-zinc-500" />
              </Button>
            )}
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Title</label>
              <Select value={docTitle} onChange={(e) => setDocTitle(e.target.value)}>
                <option value="INVOICE">Tax Invoice</option>
                <option value="PROFORMA INVOICE">Proforma Invoice</option>
                <option value="BILL OF SUPPLY">Bill of Supply</option>
                <option value="TIMESHEET INVOICE">Timesheet Invoice</option>
              </Select>
            </div>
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

          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-900/50">
            <input ref={logoInputRef} type="file" accept="image/*" className="sr-only" onChange={handleLogoUpload} />
            <Button size="sm" variant="outline" onClick={() => logoInputRef.current?.click()}>
              <ImagePlus className="h-3.5 w-3.5" />
              <span>{logoDataUrl ? "Change Logo" : "Add Business Logo"}</span>
            </Button>
            {logoDataUrl && (
              <Button size="sm" variant="ghost" onClick={() => setLogoDataUrl("")}>
                Remove Logo
              </Button>
            )}
            <label className="ml-auto inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={indianFormat}
                onChange={(e) => setIndianFormat(e.target.checked)}
                className="accent-teal-600"
              />
              <span>Indian lakh/crore format</span>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">From (Your Business)</label>
              <Input value={fromName} onChange={(e) => setFromName(e.target.value)} placeholder="Business Name" />
              <Input
                value={fromTaxId}
                onChange={(e) => setFromTaxId(e.target.value)}
                placeholder="GSTIN / VAT / Tax ID (optional)"
                className="font-mono text-xs"
              />
              <Textarea value={fromAddress} onChange={(e) => setFromAddress(e.target.value)} className="min-h-[60px] text-xs" />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">Bill To (Client)</label>
              <Input value={toName} onChange={(e) => setToName(e.target.value)} placeholder="Client Name" />
              <Input
                value={toTaxId}
                onChange={(e) => setToTaxId(e.target.value)}
                placeholder="Client GSTIN / Tax ID (optional)"
                className="font-mono text-xs"
              />
              <Textarea value={toAddress} onChange={(e) => setToAddress(e.target.value)} className="min-h-[60px] text-xs" />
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
              <div
                key={it.id}
                className={`grid items-center gap-2 ${
                  taxMode !== "standard" ? "grid-cols-[1fr_80px_64px_84px_auto]" : "grid-cols-[1fr_70px_90px_auto]"
                }`}
              >
                <Input
                  value={it.description}
                  onChange={(e) => updateItem(it.id, { description: e.target.value })}
                  className="h-9 text-xs"
                  aria-label="Item description"
                />
                {taxMode !== "standard" && (
                  <Input
                    value={it.hsn || ""}
                    onChange={(e) => updateItem(it.id, { hsn: e.target.value })}
                    placeholder="HSN"
                    className="h-9 font-mono text-xs"
                    aria-label="HSN or SAC code"
                  />
                )}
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

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Currency</label>
              <Select
                value={currency}
                onChange={(e) => {
                  const c = e.target.value;
                  setCurrency(c);
                  if (c === "₹") setIndianFormat(true);
                }}
              >
                <option value="$">USD ($)</option>
                <option value="₹">INR (₹)</option>
                <option value="€">EUR (€)</option>
                <option value="£">GBP (£)</option>
                <option value="AED ">AED</option>
                <option value="S$">SGD (S$)</option>
                <option value="A$">AUD (A$)</option>
                <option value="C$">CAD (C$)</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Tax Mode</label>
              <Select value={taxMode} onChange={(e) => setTaxMode(e.target.value as TaxMode)}>
                <option value="standard">Standard Tax</option>
                <option value="gst-intra">India CGST + SGST</option>
                <option value="gst-inter">India IGST</option>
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

          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="min-h-[60px] text-xs" placeholder="Payment terms, UPI ID, or bank notes..." />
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
              {logoDataUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={logoDataUrl} alt="Business logo" className="mb-2 max-h-12 w-auto object-contain" />
              )}
              <p className="text-base font-bold">{fromName}</p>
              {fromTaxId && <p className="font-mono text-[11px] text-zinc-500">Tax ID / GSTIN: {fromTaxId}</p>}
              <p className="whitespace-pre-line text-xs text-zinc-500">{fromAddress}</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-extrabold tracking-tight text-teal-700">{docTitle}</p>
              <p className="font-mono text-xs text-zinc-500">#{invoiceNumber}</p>
              <p className="text-xs text-zinc-500">Issued: {issueDate} · Due: {dueDate}</p>
            </div>
          </div>

          <div className="mt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Bill To</p>
            <p className="text-sm font-semibold">{toName}</p>
            {toTaxId && <p className="font-mono text-[11px] text-zinc-500">Tax ID / GSTIN: {toTaxId}</p>}
            <p className="whitespace-pre-line text-xs text-zinc-500">{toAddress}</p>
          </div>

          <table className="mt-5 w-full text-xs">
            <thead>
              <tr className="border-b border-zinc-300 text-zinc-500">
                <th className="py-2 text-left">Item</th>
                {taxMode !== "standard" && <th className="py-2 text-left">HSN/SAC</th>}
                <th className="py-2 text-right">Qty</th>
                <th className="py-2 text-right">Rate</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {items.map((it) => (
                <tr key={it.id}>
                  <td className="py-2">{it.description}</td>
                  {taxMode !== "standard" && <td className="py-2 font-mono text-zinc-500">{it.hsn || "—"}</td>}
                  <td className="py-2 text-right font-mono">{it.qty}</td>
                  <td className="py-2 text-right font-mono">{fmt(it.price)}</td>
                  <td className="py-2 text-right font-mono font-semibold">{fmt(it.qty * it.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-5 ml-auto max-w-[250px] space-y-1 text-xs">
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal</span>
              <span className="font-mono">{fmt(totals.subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span className="font-mono">-{fmt(discount)}</span>
              </div>
            )}
            {taxMode === "gst-intra" ? (
              <>
                <div className="flex justify-between text-zinc-600">
                  <span>CGST ({(taxRate / 2).toFixed(1)}%)</span>
                  <span className="font-mono">{fmt(totals.tax / 2)}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>SGST ({(taxRate / 2).toFixed(1)}%)</span>
                  <span className="font-mono">{fmt(totals.tax / 2)}</span>
                </div>
              </>
            ) : (
              <div className="flex justify-between text-zinc-600">
                <span>{taxMode === "gst-inter" ? `IGST (${taxRate}%)` : `Tax (${taxRate}%)`}</span>
                <span className="font-mono">{fmt(totals.tax)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-zinc-300 pt-2 text-base font-bold">
              <span>Total</span>
              <span className="font-mono">{fmt(totals.grandTotal)}</span>
            </div>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
