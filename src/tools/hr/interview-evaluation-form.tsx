"use client";

import React, { useMemo, useState } from "react";
import { Printer } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/action-buttons";

export default function InterviewEvaluationFormTool() {
  const [candidate, setCandidate] = useState("Rohan Kulkarni");
  const [role, setRole] = useState("Frontend Engineer");
  const [scores, setScores] = useState([
    { label: "Technical Skills", weight: 40, score: 4 },
    { label: "Problem Solving", weight: 25, score: 4 },
    { label: "Communication", weight: 20, score: 5 },
    { label: "Culture & Ownership", weight: 15, score: 4 },
  ]);
  const [notes, setNotes] = useState("Strong practical architecture thinking and clear explanations.");

  const result = useMemo(() => {
    const totalW = Math.max(1, scores.reduce((a, b) => a + b.weight, 0));
    const weighted = scores.reduce((a, b) => a + b.score * b.weight, 0) / totalW;
    const rec = weighted >= 4.2 ? "Strong Hire" : weighted >= 3.5 ? "Hire" : weighted >= 2.8 ? "Maybe / Hold" : "No Hire";
    return { weighted, rec };
  }, [scores]);

  const md = `# Interview Scorecard — ${candidate} (${role})\n\n${scores.map((s) => `- ${s.label}: ${s.score}/5 (${s.weight}%)`).join("\n")}\n\n**Weighted Score:** ${result.weighted.toFixed(2)} / 5\n**Recommendation:** ${result.rec}\n\nNotes: ${notes}`;

  return (
    <ToolGrid>
      <ToolPanel title="Candidate & Competency Scores" subtitle="Weighted 1–5 interview scorecard">
        <div className="space-y-3 text-xs">
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Candidate Name</label><Input value={candidate} onChange={(e) => setCandidate(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Role</label><Input value={role} onChange={(e) => setRole(e.target.value)} /></div>
          </div>
          {scores.map((s, i) => (
            <div key={s.label} className="grid grid-cols-[1fr_70px_70px] items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 dark:border-zinc-800">
              <span className="font-medium">{s.label}</span>
              <span className="font-mono text-zinc-500">{s.weight}%</span>
              <Input type="number" min={1} max={5} value={s.score} onChange={(e) => setScores((p) => p.map((x, idx) => (idx === i ? { ...x, score: Math.max(1, Math.min(5, Number(e.target.value) || 1)) } : x)))} className="h-8 font-mono" />
            </div>
          ))}
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="min-h-[80px] text-xs" placeholder="Strengths, risks, follow-up questions..." />
        </div>
      </ToolPanel>

      <ToolPanel title="Evaluation Summary" actions={<><CopyButton text={md} /><Button size="sm" onClick={() => window.print()}><Printer className="h-3.5 w-3.5" /><span>Print</span></Button></>}>
        <div className="space-y-3 text-xs">
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 text-center dark:border-teal-900/60 dark:bg-teal-950/30">
            <p className="text-teal-800 dark:text-teal-300">Weighted Score</p>
            <p className="mt-1 font-mono text-3xl font-bold text-teal-950 dark:text-teal-100">{result.weighted.toFixed(2)} / 5</p>
            <p className="mt-1 inline-block rounded-full bg-white px-3 py-0.5 font-semibold text-teal-800 dark:bg-zinc-900 dark:text-teal-300">{result.rec}</p>
          </div>
          <pre className="whitespace-pre-wrap rounded-xl border border-zinc-200 bg-zinc-50 p-3 font-mono text-[11px] dark:border-zinc-800 dark:bg-zinc-950">{md}</pre>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
