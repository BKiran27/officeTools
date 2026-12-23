"use client";

import React, { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton, DownloadButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

export default function MeetingAgendaGeneratorTool() {
  const [title, setTitle] = useState("Q1 Product Planning Sync");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState("10:00");
  const [objective, setObjective] = useState("Align on roadmap priorities and assign owners.");
  const [items, setItems] = useState([
    { id: "1", topic: "Welcome & Q4 Metrics Recap", owner: "Priya", mins: 10 },
    { id: "2", topic: "Q1 Roadmap & Key Milestones", owner: "Aarav", mins: 25 },
    { id: "3", topic: "Open Risks & Action Items", owner: "All", mins: 15 },
  ]);

  const timeline = useMemo(() => {
    const [hh, mm] = startTime.split(":").map((n) => Number(n) || 0);
    let total = hh * 60 + mm;
    return items.map((it) => {
      const s = `${String(Math.floor(total / 60) % 24).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
      total += Math.max(1, it.mins);
      const e = `${String(Math.floor(total / 60) % 24).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
      return { ...it, slot: `${s}–${e}` };
    });
  }, [items, startTime]);

  const totalMins = items.reduce((s, it) => s + Math.max(1, it.mins), 0);
  const md = `# ${title}\n**Date:** ${date} | **Start:** ${startTime} (${totalMins} min)\n**Objective:** ${objective}\n\n| Time | Topic | Owner | Duration |\n| --- | --- | --- | --- |\n${timeline.map((t) => `| ${t.slot} | ${t.topic} | ${t.owner} | ${t.mins} min |`).join("\n")}`;

  return (
    <ToolGrid>
      <ToolPanel
        title="Agenda Details"
        subtitle="Auto-calculates cumulative meeting time slots"
        actions={<Button size="sm" variant="outline" onClick={() => setItems((p) => [...p, { id: String(Date.now()), topic: "New Topic", owner: "TBD", mins: 10 }])}><Plus className="h-3.5 w-3.5" /><span>Add Item</span></Button>}
      >
        <div className="space-y-3 text-xs">
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Meeting Title</label><Input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Date</label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="font-mono" /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Start Time</label><Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="font-mono" /></div>
          </div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Objective</label><Input value={objective} onChange={(e) => setObjective(e.target.value)} /></div>
          <div className="space-y-2">
            {items.map((it) => (
              <div key={it.id} className="grid grid-cols-[1fr_90px_64px_auto] items-center gap-2">
                <Input value={it.topic} onChange={(e) => setItems((p) => p.map((x) => (x.id === it.id ? { ...x, topic: e.target.value } : x)))} />
                <Input value={it.owner} onChange={(e) => setItems((p) => p.map((x) => (x.id === it.id ? { ...x, owner: e.target.value } : x)))} />
                <Input type="number" min={1} value={it.mins} onChange={(e) => setItems((p) => p.map((x) => (x.id === it.id ? { ...x, mins: Number(e.target.value) || 5 } : x)))} className="font-mono" />
                <Button size="icon" variant="ghost" onClick={() => setItems((p) => p.filter((x) => x.id !== it.id))}><Trash2 className="h-3.5 w-3.5 text-rose-500" /></Button>
              </div>
            ))}
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title={`Formatted Agenda (${totalMins} min)`} actions={<><CopyButton text={md} /><DownloadButton label="Save .md" onDownload={() => downloadText(md, "meeting-agenda.md")} /></>}>
        <pre className="whitespace-pre-wrap rounded-xl border border-zinc-200 bg-zinc-50 p-4 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950">{md}</pre>
      </ToolPanel>
    </ToolGrid>
  );
}
