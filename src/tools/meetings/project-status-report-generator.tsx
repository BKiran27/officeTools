"use client";

import React, { useState } from "react";
import { Printer } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/action-buttons";

export default function ProjectStatusReportGeneratorTool() {
  const [project, setProject] = useState("OfficeTools v2 Expansion");
  const [period, setPeriod] = useState("Week of Dec 23, 2026");
  const [rag, setRag] = useState<"Green" | "Amber" | "Red">("Green");
  const [done, setDone] = useState("Shipped Excel & Spreadsheet Studio (14 tools).\nDeployed HR & Payroll suite.");
  const [next, setNext] = useState("Complete Meeting & Team tools QA.\nVerify production Cloudflare Pages build.");
  const [risks, setRisks] = useState("None critical — monitor mobile table scrolling.");

  const report = `# Status Report: ${project}
**Reporting Period:** ${period}
**Health:** ${rag === "Green" ? "🟢 GREEN (On Track)" : rag === "Amber" ? "🟡 AMBER (At Risk)" : "🔴 RED (Blocked)"}

## Completed This Period
${done.split("\n").filter(Boolean).map((l) => `- ${l}`).join("\n")}

## Planned Next Period
${next.split("\n").filter(Boolean).map((l) => `- ${l}`).join("\n")}

## Risks & Blockers
${risks.split("\n").filter(Boolean).map((l) => `- ${l}`).join("\n")}`;

  return (
    <ToolGrid>
      <ToolPanel title="Status Report Inputs" subtitle="RAG weekly/monthly executive update">
        <div className="space-y-3 text-xs">
          <div className="grid gap-3 sm:grid-cols-3">
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Project</label><Input value={project} onChange={(e) => setProject(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Period</label><Input value={period} onChange={(e) => setPeriod(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Health (RAG)</label><Select value={rag} onChange={(e) => setRag(e.target.value as "Green" | "Amber" | "Red")}><option value="Green">Green — On Track</option><option value="Amber">Amber — At Risk</option><option value="Red">Red — Blocked</option></Select></div>
          </div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Accomplishments</label><Textarea value={done} onChange={(e) => setDone(e.target.value)} className="min-h-[70px]" /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Upcoming Next</label><Textarea value={next} onChange={(e) => setNext(e.target.value)} className="min-h-[70px]" /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Risks / Blockers</label><Textarea value={risks} onChange={(e) => setRisks(e.target.value)} className="min-h-[56px]" /></div>
        </div>
      </ToolPanel>

      <ToolPanel title="Executive Summary" actions={<><CopyButton text={report} /><Button size="sm" onClick={() => window.print()}><Printer className="h-3.5 w-3.5" /><span>Print</span></Button></>}>
        <pre className="whitespace-pre-wrap rounded-xl border border-zinc-200 bg-zinc-50 p-4 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950">{report}</pre>
      </ToolPanel>
    </ToolGrid>
  );
}
