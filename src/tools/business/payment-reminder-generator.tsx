"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

export default function PaymentReminderGeneratorTool() {
  const [tone, setTone] = useState<"friendly" | "firm" | "final">("friendly");
  const [client, setClient] = useState("Priya / Horizon Retail");
  const [invoiceNo, setInvoiceNo] = useState("INV-2026-084");
  const [amount, setAmount] = useState("₹48,500");
  const [dueDate, setDueDate] = useState("2026-12-15");
  const [sender, setSender] = useState("Aarav Mehta");

  const message = useMemo(() => {
    if (tone === "friendly") {
      return `Subject: Friendly reminder: Invoice ${invoiceNo} (${amount})\n\nHi ${client},\n\nHope you're doing well! This is a quick reminder that invoice ${invoiceNo} for ${amount} was due on ${dueDate}. Please let us know if you need the PDF resent or have any questions.\n\nBest regards,\n${sender}`;
    }
    if (tone === "firm") {
      return `Subject: Overdue Invoice ${invoiceNo} — Payment Follow-up\n\nHi ${client},\n\nOur records show invoice ${invoiceNo} for ${amount} (due ${dueDate}) remains unpaid. Could you please share the expected payment date or remittance confirmation?\n\nThank you,\n${sender}`;
    }
    return `Subject: URGENT — Final Payment Notice for Invoice ${invoiceNo}\n\nDear ${client},\n\nInvoice ${invoiceNo} totaling ${amount}, due ${dueDate}, is now significantly overdue. Please arrange immediate settlement within 48 hours to avoid pausing services or escalating the account.\n\nRegards,\n${sender}`;
  }, [tone, client, invoiceNo, amount, dueDate, sender]);

  return (
    <ToolGrid>
      <ToolPanel title="Invoice & Reminder Tone" subtitle="Friendly → Firm → Final overdue notices">
        <div className="grid gap-3 text-xs sm:grid-cols-2">
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Reminder Tone</label><Select value={tone} onChange={(e) => setTone(e.target.value as "friendly" | "firm" | "final")}><option value="friendly">Friendly Nudge</option><option value="firm">Firm Follow-up</option><option value="final">Final Urgent Notice</option></Select></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Invoice #</label><Input value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} className="font-mono" /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Client Name</label><Input value={client} onChange={(e) => setClient(e.target.value)} /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Amount Due</label><Input value={amount} onChange={(e) => setAmount(e.target.value)} className="font-mono" /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Due Date</label><Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="font-mono" /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Your Name</label><Input value={sender} onChange={(e) => setSender(e.target.value)} /></div>
        </div>
      </ToolPanel>

      <ToolPanel title="Ready-to-Send Email / Message" actions={<CopyButton text={message} />}>
        <pre className="whitespace-pre-wrap rounded-xl border border-zinc-200 bg-zinc-50 p-4 font-sans text-xs leading-relaxed dark:border-zinc-800 dark:bg-zinc-950">{message}</pre>
      </ToolPanel>
    </ToolGrid>
  );
}
