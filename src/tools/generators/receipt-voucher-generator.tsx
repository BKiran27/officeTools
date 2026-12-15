"use client";

import React, { useState } from "react";
import { Printer } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type VoucherType = "payment-receipt" | "rent-receipt" | "credit-note" | "debit-note";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export default function ReceiptVoucherGeneratorTool() {
  const [type, setType] = useState<VoucherType>("rent-receipt");
  const [voucherNo, setVoucherNo] = useState("REC-2026-01");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [issuerName, setIssuerName] = useState("Ramesh Verma (Landlord / Payee)");
  const [issuerPan, setIssuerPan] = useState("ABCDE1234F");
  const [payerName, setPayerName] = useState("Priya Nair (Tenant / Payer)");
  const [currency, setCurrency] = useState("₹");
  const [amount, setAmount] = useState(25000);
  const [paymentMode, setPaymentMode] = useState("Bank Transfer / UPI");
  const [periodOrRef, setPeriodOrRef] = useState("April 2026 – June 2026 (3 Months @ ₹25,000/mo)");
  const [address, setAddress] = useState("Flat 402, Green Park Residency, Bengaluru 560001");

  const headingMap: Record<VoucherType, string> = {
    "payment-receipt": "PAYMENT RECEIPT",
    "rent-receipt": "RENT RECEIPT (HRA)",
    "credit-note": "CREDIT NOTE",
    "debit-note": "DEBIT NOTE",
  };

  const printVoucher = () => {
    const win = window.open("", "_blank", "width=760,height=680");
    if (!win) return;
    win.document.write(`<!DOCTYPE html>
<html><head><title>${esc(voucherNo)}</title>
<style>
  body { font-family: Inter, system-ui, sans-serif; color: #18181b; margin: 40px auto; max-width: 720px; padding: 0 24px; }
  .box { border: 1.5px solid #d4d4d8; border-radius: 12px; padding: 28px; }
  .top { display: flex; justify-content: space-between; border-bottom: 2px solid #0f766e; padding-bottom: 14px; }
  h1 { margin: 0; font-size: 22px; color: #0f766e; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 20px; font-size: 13px; }
  .amt { margin-top: 22px; padding: 14px; background: #f0fdfa; border: 1px solid #99f6e4; border-radius: 8px; display: flex; justify-content: space-between; font-size: 16px; font-weight: 700; }
</style></head>
<body>
  <div class="box">
    <div class="top">
      <div><h1>${headingMap[type]}</h1><div style="font-size:12px;color:#52525b;margin-top:4px;">#${esc(voucherNo)}</div></div>
      <div style="text-align:right;font-size:13px;"><strong>Date:</strong> ${esc(date)}<br/><strong>Mode:</strong> ${esc(paymentMode)}</div>
    </div>
    <p style="margin-top:20px;font-size:14px;line-height:1.6;">
      Received with thanks from <strong>${esc(payerName)}</strong> the sum of <strong>${esc(currency)}${amount.toLocaleString()}</strong> toward <strong>${esc(periodOrRef)}</strong>.
    </p>
    <div class="grid">
      <div><strong>Property / Particulars</strong><br/><span style="color:#52525b;">${esc(address)}</span></div>
      <div><strong>Payee / Authorised Signatory</strong><br/><span>${esc(issuerName)}</span>${issuerPan ? `<br/><span style="font-family:monospace;font-size:12px;color:#52525b;">PAN/ID: ${esc(issuerPan)}</span>` : ""}</div>
    </div>
    <div class="amt"><span>Total Amount</span><span>${esc(currency)}${amount.toLocaleString()}</span></div>
  </div>
</body></html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <ToolGrid>
      <ToolPanel title="Receipt & Voucher Details" subtitle="HRA Rent Receipts · Payment Receipts · Credit/Debit Notes">
        <div className="space-y-3 text-xs">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Document Type</label>
              <Select value={type} onChange={(e) => setType(e.target.value as VoucherType)}>
                <option value="rent-receipt">Rent Receipt (HRA)</option>
                <option value="payment-receipt">Payment Receipt</option>
                <option value="credit-note">Credit Note</option>
                <option value="debit-note">Debit Note</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Voucher #</label>
              <Input value={voucherNo} onChange={(e) => setVoucherNo(e.target.value)} className="font-mono" />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Date</label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="font-mono" />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Received From (Payer / Tenant)</label>
              <Input value={payerName} onChange={(e) => setPayerName(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Issued By (Payee / Landlord)</label>
              <Input value={issuerName} onChange={(e) => setIssuerName(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Currency</label>
              <Select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                <option value="₹">INR (₹)</option>
                <option value="$">USD ($)</option>
                <option value="€">EUR (€)</option>
                <option value="£">GBP (£)</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Amount</label>
              <Input type="number" min={0} value={amount} onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))} className="font-mono" />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Landlord PAN / Tax ID (optional)</label>
              <Input value={issuerPan} onChange={(e) => setIssuerPan(e.target.value)} className="font-mono" />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Payment Method</label>
              <Input value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Period / Invoice Reference</label>
            <Input value={periodOrRef} onChange={(e) => setPeriodOrRef(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Address / Particulars</label>
            <Textarea value={address} onChange={(e) => setAddress(e.target.value)} className="min-h-[60px]" />
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Live Voucher Preview"
        actions={
          <Button size="sm" onClick={printVoucher}>
            <Printer className="h-3.5 w-3.5" />
            <span>Print / Save PDF</span>
          </Button>
        }
      >
        <div className="rounded-xl border border-zinc-200 bg-white p-6 text-zinc-900 shadow-xs">
          <div className="flex items-start justify-between border-b-2 border-teal-700 pb-3">
            <div>
              <p className="text-lg font-bold text-teal-700">{headingMap[type]}</p>
              <p className="font-mono text-xs text-zinc-500">#{voucherNo}</p>
            </div>
            <div className="text-right text-xs text-zinc-600">
              <p><strong>Date:</strong> {date}</p>
              <p><strong>Mode:</strong> {paymentMode}</p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed">
            Received from <strong>{payerName}</strong> the sum of{" "}
            <strong className="font-mono">
              {currency}
              {amount.toLocaleString()}
            </strong>{" "}
            for <strong>{periodOrRef}</strong>.
          </p>

          <div className="mt-5 grid gap-4 border-t border-zinc-200 pt-4 text-xs sm:grid-cols-2">
            <div>
              <p className="font-semibold text-zinc-500">Particulars / Address</p>
              <p className="mt-1 text-zinc-800">{address}</p>
            </div>
            <div>
              <p className="font-semibold text-zinc-500">Authorised Payee</p>
              <p className="mt-1 font-medium text-zinc-900">{issuerName}</p>
              {issuerPan && <p className="font-mono text-[11px] text-zinc-500">PAN/ID: {issuerPan}</p>}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-bold text-teal-900">
            <span>Total</span>
            <span className="font-mono">
              {currency}
              {amount.toLocaleString()}
            </span>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
