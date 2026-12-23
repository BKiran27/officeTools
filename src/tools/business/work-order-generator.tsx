"use client";

import React, { useState } from "react";
import { Printer } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/action-buttons";

export default function WorkOrderGeneratorTool() {
  const [woNo, setWoNo] = useState("WO-2026-041");
  const [vendor, setVendor] = useState("Apex Electrical Services");
  const [client, setClient] = useState("Northstar Systems");
  const [scope, setScope] = useState("Inspect & rewire floor-2 server rack power lines.\nProvide testing & safety certificate.");
  const [schedule, setSchedule] = useState("Start: 2026-12-26 | End: 2026-12-29");
  const [cost, setCost] = useState(45000);

  const text = `WORK ORDER #${woNo}\nIssued By: ${client}\nContractor: ${vendor}\nSchedule: ${schedule}\n\nScope of Work:\n${scope}\n\nAgreed Fee: ₹${cost.toLocaleString("en-IN")} (plus applicable GST)\nAuthorized Signatory: ____________________`;

  return (
    <ToolGrid>
      <ToolPanel title="Work Order Details" subtitle="Contractor & maintenance job authorizations">
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <Input value={woNo} onChange={(e) => setWoNo(e.target.value)} placeholder="WO Number" className="font-mono" />
            <Input type="number" value={cost} onChange={(e) => setCost(Number(e.target.value) || 0)} placeholder="Agreed Fee (₹)" className="font-mono" />
            <Input value={client} onChange={(e) => setClient(e.target.value)} placeholder="Issued By" />
            <Input value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="Contractor / Vendor" />
          </div>
          <Input value={schedule} onChange={(e) => setSchedule(e.target.value)} placeholder="Start / End Schedule" />
          <Textarea value={scope} onChange={(e) => setScope(e.target.value)} className="min-h-[96px]" placeholder="Scope of work..." />
        </div>
      </ToolPanel>

      <ToolPanel title="Work Order Preview" actions={<><CopyButton text={text} /><Button size="sm" onClick={() => window.print()}><Printer className="h-3.5 w-3.5" /><span>Print / PDF</span></Button></>}>
        <pre className="whitespace-pre-wrap rounded-xl border border-zinc-200 bg-white p-5 font-mono text-xs text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">{text}</pre>
      </ToolPanel>
    </ToolGrid>
  );
}
