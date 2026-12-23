"use client";

import React, { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DownloadButton } from "@/components/ui/action-buttons";
import { downloadBlob } from "@/lib/utils";

interface Task {
  id: string;
  name: string;
  start: string;
  end: string;
  progress: number;
}

export default function ProjectTimelineMakerTool() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: "1", name: "Discovery & Scope", start: "2026-12-01", end: "2026-12-06", progress: 100 },
    { id: "2", name: "UI/UX Wireframes", start: "2026-12-05", end: "2026-12-14", progress: 80 },
    { id: "3", name: "Development Sprint", start: "2026-12-12", end: "2026-12-26", progress: 45 },
    { id: "4", name: "QA & Launch", start: "2026-12-24", end: "2026-12-30", progress: 10 },
  ]);

  const ganttSvg = useMemo(() => {
    const times = tasks.flatMap((t) => [new Date(t.start).getTime(), new Date(t.end).getTime()]).filter((n) => !Number.isNaN(n));
    const minT = Math.min(...times, Date.now());
    const maxT = Math.max(...times, minT + 86400000);
    const span = Math.max(86400000, maxT - minT);
    const width = 620;
    const labelW = 165;
    const barAreaW = width - labelW - 24;
    const rowH = 38;
    const height = 44 + tasks.length * rowH;

    const rows = tasks
      .map((t, i) => {
        const s = new Date(t.start).getTime();
        const e = Math.max(s + 86400000, new Date(t.end).getTime());
        const x = labelW + ((s - minT) / span) * barAreaW;
        const w = Math.max(12, ((e - s) / span) * barAreaW);
        const y = 36 + i * rowH;
        const pw = (Math.min(100, Math.max(0, t.progress)) / 100) * w;
        return `<text x="12" y="${y + 18}" font-size="11" fill="#18181b" font-weight="600">${t.name.replace(/</g, "&lt;").slice(0, 22)}</text>
          <rect x="${x}" y="${y + 4}" width="${w}" height="20" rx="6" fill="#ccfbf1" stroke="#5eead4" />
          <rect x="${x}" y="${y + 4}" width="${pw}" height="20" rx="6" fill="#0f766e" />
          <text x="${x + w + 5}" y="${y + 18}" font-size="9" fill="#52525b">${t.progress}%</text>`;
      })
      .join("");

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" style="background:#fff;font-family:Inter,sans-serif">
      <text x="12" y="20" font-size="12" font-weight="700" fill="#0f766e">Project Gantt Timeline</text>
      <line x1="12" y1="28" x2="${width - 12}" y2="28" stroke="#e4e4e7"/>${rows}</svg>`;
  }, [tasks]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Timeline Tasks"
        actions={<Button size="sm" variant="outline" onClick={() => setTasks((p) => [...p, { id: String(Date.now()), name: "New Milestone", start: "2026-12-20", end: "2026-12-28", progress: 0 }])}><Plus className="h-3.5 w-3.5" /><span>Add Task</span></Button>}
      >
        <div className="space-y-2.5 text-xs">
          {tasks.map((t) => (
            <div key={t.id} className="grid grid-cols-[1fr_118px_118px_58px_auto] items-center gap-1.5">
              <Input value={t.name} onChange={(e) => setTasks((p) => p.map((x) => (x.id === t.id ? { ...x, name: e.target.value } : x)))} />
              <Input type="date" value={t.start} onChange={(e) => setTasks((p) => p.map((x) => (x.id === t.id ? { ...x, start: e.target.value } : x)))} className="font-mono text-[11px]" />
              <Input type="date" value={t.end} onChange={(e) => setTasks((p) => p.map((x) => (x.id === t.id ? { ...x, end: e.target.value } : x)))} className="font-mono text-[11px]" />
              <Input type="number" min={0} max={100} value={t.progress} onChange={(e) => setTasks((p) => p.map((x) => (x.id === t.id ? { ...x, progress: Number(e.target.value) || 0 } : x)))} className="font-mono text-[11px]" />
              <Button size="icon" variant="ghost" onClick={() => setTasks((p) => p.filter((x) => x.id !== t.id))}><Trash2 className="h-3.5 w-3.5 text-rose-500" /></Button>
            </div>
          ))}
        </div>
      </ToolPanel>

      <ToolPanel title="Gantt Visualization" actions={<DownloadButton label="Export SVG" onDownload={() => downloadBlob(new Blob([ganttSvg], { type: "image/svg+xml" }), "project-gantt.svg")} />}>
        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white p-2 dark:border-zinc-800" dangerouslySetInnerHTML={{ __html: ganttSvg }} />
      </ToolPanel>
    </ToolGrid>
  );
}
