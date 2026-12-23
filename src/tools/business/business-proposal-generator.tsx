"use client";

import React, { useState } from "react";
import { Printer } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton, DownloadButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

export default function BusinessProposalGeneratorTool() {
  const [title, setTitle] = useState("Website Redesign & Automation Proposal");
  const [client, setClient] = useState("Horizon Retail Pvt. Ltd.");
  const [sender, setSender] = useState("Northstar Digital");
  const [summary, setSummary] = useState("Modernize storefront UX, automate reporting spreadsheets, and improve page speed to 95+ Lighthouse.");
  const [scope, setScope] = useState("UI/UX architecture & responsive design\nFrontend development & QA\nTraining & launch handoff");
  const [timeline, setTimeline] = useState("4 weeks from kickoff");
  const [amount, setAmount] = useState(150000);
  const [taxMode, setTaxMode] = useState<"gst" | "none">("gst");

  const tax = taxMode === "gst" ? amount * 0.18 : 0;
  const total = amount + tax;

  const md = `# ${title}
**Prepared for:** ${client}  
**Prepared by:** ${sender}  
**Timeline:** ${timeline}

## Executive Summary
${summary}

## Scope & Deliverables
${scope.split("\n").filter(Boolean).map((l) => `- ${l}`).join("\n")}

## Investment Summary
- Project Fee: ₹${amount.toLocaleString("en-IN")}
${taxMode === "gst" ? `- GST (18%): ₹${Math.round(tax).toLocaleString("en-IN")}\n` : ""}**Total Estimate:** ₹${Math.round(total).toLocaleString("en-IN")}

*Valid for 30 days. 50% advance on kickoff, 50% on delivery.*`;

  return (
    <ToolGrid>
      <ToolPanel title="Proposal Builder" subtitle="Includes Indian INR formatting & optional 18% GST">
        <div className="space-y-3 text-xs">
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Proposal Title</label><Input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Client Name</label><Input value={client} onChange={(e) => setClient(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Your Company</label><Input value={sender} onChange={(e) => setSender(e.target.value)} /></div>
          </div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Executive Summary</label><Textarea value={summary} onChange={(e) => setSummary(e.target.value)} className="min-h-[64px]" /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Deliverables (one per line)</label><Textarea value={scope} onChange={(e) => setScope(e.target.value)} className="min-h-[70px]" /></div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Timeline</label><Input value={timeline} onChange={(e) => setTimeline(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Fee (₹)</label><Input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value) || 0)} className="font-mono" /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Tax</label><Select value={taxMode} onChange={(e) => setTaxMode(e.target.value as "gst" | "none")}><option value="gst">GST (18%)</option><option value="none">No Tax</option></Select></div>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Proposal Preview" actions={<><CopyButton text={md} /><DownloadButton label="Save .md" onDownload={() => downloadText(md, "business-proposal.md")} /><Button size="sm" onClick={() => window.print()}><Printer className="h-3.5 w-3.5" /><span>PDF</span></Button></>}>
        <pre className="whitespace-pre-wrap rounded-xl border border-zinc-200 bg-zinc-50 p-4 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950">{md}</pre>
      </ToolPanel>
    </ToolGrid>
  );
}
