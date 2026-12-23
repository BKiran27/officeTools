"use client";

import React, { useMemo, useState } from "react";
import { Printer } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/action-buttons";

export default function PerformanceAppraisalFormTool() {
  const [employee, setEmployee] = useState("Ananya Sharma");
  const [period, setPeriod] = useState("FY 2026–27 Annual Review");
  const [goals, setGoals] = useState([
    { name: "Delivery & Quality", self: 4, manager: 4, weight: 40 },
    { name: "Collaboration", self: 5, manager: 4, weight: 30 },
    { name: "Initiative & Growth", self: 4, manager: 5, weight: 30 },
  ]);
  const [devPlan, setDevPlan] = useState("Lead one cross-team architecture initiative and mentor 2 junior engineers.");

  const totals = useMemo(() => {
    const w = Math.max(1, goals.reduce((a, b) => a + b.weight, 0));
    const selfScore = goals.reduce((a, b) => a + b.self * b.weight, 0) / w;
    const mgrScore = goals.reduce((a, b) => a + b.manager * b.weight, 0) / w;
    const band = mgrScore >= 4.5 ? "Exceeds Expectations" : mgrScore >= 3.5 ? "Meets & Exceeds" : mgrScore >= 2.8 ? "Meets Expectations" : "Needs Improvement";
    return { selfScore, mgrScore, band };
  }, [goals]);

  const md = `# Appraisal — ${employee}\n**Cycle:** ${period}\n\n${goals.map((g) => `- ${g.name} (${g.weight}%): Self ${g.self}/5 | Manager ${g.manager}/5`).join("\n")}\n\n**Final Manager Rating:** ${totals.mgrScore.toFixed(2)}/5 (${totals.band})\n**Development Plan:** ${devPlan}`;

  return (
    <ToolGrid>
      <ToolPanel title="Appraisal Inputs" subtitle="Self vs Manager weighted ratings">
        <div className="space-y-3 text-xs">
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Employee Name</label><Input value={employee} onChange={(e) => setEmployee(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Review Cycle</label><Input value={period} onChange={(e) => setPeriod(e.target.value)} /></div>
          </div>
          {goals.map((g, i) => (
            <div key={g.name} className="grid grid-cols-[1fr_64px_64px] items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 dark:border-zinc-800">
              <span className="font-medium">{g.name} ({g.weight}%)</span>
              <Input type="number" min={1} max={5} value={g.self} onChange={(e) => setGoals((p) => p.map((x, idx) => (idx === i ? { ...x, self: Number(e.target.value) || 1 } : x)))} aria-label="Self score" className="h-8 font-mono" />
              <Input type="number" min={1} max={5} value={g.manager} onChange={(e) => setGoals((p) => p.map((x, idx) => (idx === i ? { ...x, manager: Number(e.target.value) || 1 } : x)))} aria-label="Manager score" className="h-8 font-mono" />
            </div>
          ))}
          <Textarea value={devPlan} onChange={(e) => setDevPlan(e.target.value)} className="min-h-[80px] text-xs" placeholder="Growth & training plan..." />
        </div>
      </ToolPanel>

      <ToolPanel title="Appraisal Summary" actions={<><CopyButton text={md} /><Button size="sm" onClick={() => window.print()}><Printer className="h-3.5 w-3.5" /><span>Print</span></Button></>}>
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800"><p className="text-zinc-500">Self Rating</p><p className="mt-1 font-mono text-xl font-bold">{totals.selfScore.toFixed(2)}/5</p></div>
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3 dark:border-teal-900/60 dark:bg-teal-950/30"><p className="text-teal-800 dark:text-teal-300">Manager Rating</p><p className="mt-1 font-mono text-xl font-bold text-teal-950 dark:text-teal-100">{totals.mgrScore.toFixed(2)}/5</p></div>
          </div>
          <p className="rounded-lg bg-zinc-100 px-3 py-2 text-center font-semibold dark:bg-zinc-900">{totals.band}</p>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
