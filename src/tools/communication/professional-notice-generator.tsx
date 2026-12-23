"use client";

import React, { useState } from "react";
import { Printer } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/action-buttons";

export default function ProfessionalNoticeGeneratorTool() {
  const [org, setOrg] = useState("Northstar Systems Pvt. Ltd.");
  const [title, setTitle] = useState("Scheduled Office Maintenance Notice");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [body, setBody] = useState("Please be informed that electrical maintenance will take place on Sunday from 09:00 AM to 02:00 PM. Power backup will remain active for critical network racks.");
  const [authority, setAuthority] = useState("Admin & Facilities");

  const text = `${org.toUpperCase()}\nNOTICE — ${date}\n\n${title}\n\n${body}\n\nIssued by: ${authority}`;

  return (
    <ToolGrid>
      <ToolPanel title="Notice Details">
        <div className="space-y-3 text-xs">
          <Input value={org} onChange={(e) => setOrg(e.target.value)} placeholder="Organization Name" />
          <div className="grid grid-cols-2 gap-3">
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="font-mono" />
            <Input value={authority} onChange={(e) => setAuthority(e.target.value)} placeholder="Issuing Authority" />
          </div>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Notice Heading" />
          <Textarea value={body} onChange={(e) => setBody(e.target.value)} className="min-h-[110px]" />
        </div>
      </ToolPanel>
      <ToolPanel title="Printable Notice" actions={<><CopyButton text={text} /><Button size="sm" onClick={() => window.print()}><Printer className="h-3.5 w-3.5" /><span>Print</span></Button></>}>
        <div className="rounded-xl border-2 border-zinc-800 bg-white p-6 text-center text-xs text-zinc-900">
          <p className="text-sm font-bold uppercase tracking-wider">{org}</p>
          <p className="mt-1 inline-block rounded bg-teal-700 px-3 py-0.5 text-[11px] font-bold text-white">NOTICE</p>
          <p className="mt-1 font-mono text-[10px] text-zinc-500">Date: {date}</p>
          <h3 className="mt-4 text-base font-bold">{title}</h3>
          <p className="mt-3 whitespace-pre-wrap text-left leading-relaxed">{body}</p>
          <p className="mt-6 text-right font-semibold">{authority}</p>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
