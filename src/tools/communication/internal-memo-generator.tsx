"use client";

import React, { useState } from "react";
import { Printer } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/action-buttons";

export default function InternalMemoGeneratorTool() {
  const [to, setTo] = useState("All Department Heads");
  const [from, setFrom] = useState("Operations Office");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [subject, setSubject] = useState("Updated Security & Expense Submission Process");
  const [body, setBody] = useState("Beginning next Monday, please submit monthly expense reports as XLSX exports directly to Finance by the 28th of each month.");

  const memo = `INTERNAL MEMORANDUM\n\nTO:      ${to}\nFROM:    ${from}\nDATE:    ${date}\nSUBJECT: ${subject}\n\n${body}`;

  return (
    <ToolGrid>
      <ToolPanel title="Memo Header & Content">
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <Input value={to} onChange={(e) => setTo(e.target.value)} placeholder="TO" />
            <Input value={from} onChange={(e) => setFrom(e.target.value)} placeholder="FROM" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="font-mono" />
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="SUBJECT" />
          </div>
          <Textarea value={body} onChange={(e) => setBody(e.target.value)} className="min-h-[120px]" />
        </div>
      </ToolPanel>
      <ToolPanel title="Memo Preview" actions={<><CopyButton text={memo} /><Button size="sm" onClick={() => window.print()}><Printer className="h-3.5 w-3.5" /><span>Print</span></Button></>}>
        <div className="rounded-xl border border-zinc-200 bg-white p-6 text-xs text-zinc-900">
          <p className="border-b-2 border-teal-700 pb-2 text-lg font-bold tracking-tight text-teal-700">INTERNAL MEMORANDUM</p>
          <div className="mt-3 space-y-1 font-mono text-[11px]">
            <div><strong>TO:</strong> {to}</div>
            <div><strong>FROM:</strong> {from}</div>
            <div><strong>DATE:</strong> {date}</div>
            <div><strong>SUBJECT:</strong> {subject}</div>
          </div>
          <p className="mt-4 whitespace-pre-wrap border-t border-zinc-200 pt-4 leading-relaxed">{body}</p>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
