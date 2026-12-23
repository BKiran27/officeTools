"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type Col = "To Do" | "In Progress" | "Review" | "Done";
const COLS: Col[] = ["To Do", "In Progress", "Review", "Done"];
interface Card { id: string; title: string; assignee: string; col: Col; }
const KEY = "officetools:kanban";

export default function TeamTaskPlannerTool() {
  const [cards, setCards] = useState<Card[]>([
    { id: "1", title: "Draft Q1 OKRs", assignee: "Priya", col: "To Do" },
    { id: "2", title: "Clean sales Excel export", assignee: "Aarav", col: "In Progress" },
    { id: "3", title: "Verify invoice template", assignee: "Meera", col: "Review" },
    { id: "4", title: "Deploy Cloudflare Pages", assignee: "Kiran", col: "Done" },
  ]);
  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("");

  useEffect(() => {
    try { const s = localStorage.getItem(KEY); if (s) setCards(JSON.parse(s) as Card[]); } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(cards)); } catch { /* ignore */ }
  }, [cards]);

  const add = () => {
    if (!title.trim()) return;
    setCards((p) => [...p, { id: String(Date.now()), title: title.trim(), assignee: assignee.trim() || "Team", col: "To Do" }]);
    setTitle("");
    setAssignee("");
  };

  return (
    <ToolPanel title="Local Kanban Task Board" subtitle="Saved in browser localStorage — zero server uploads">
      <div className="mb-4 flex flex-wrap gap-2">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New task title..." className="flex-1 min-w-[180px] text-xs" />
        <Input value={assignee} onChange={(e) => setAssignee(e.target.value)} placeholder="Assignee" className="w-36 text-xs" />
        <Button size="sm" onClick={add}><Plus className="h-3.5 w-3.5" /><span>Add Task</span></Button>
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        {COLS.map((col) => (
          <div key={col} className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
            <p className="mb-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              {col} <span className="ml-1 font-mono text-zinc-400">({cards.filter((c) => c.col === col).length})</span>
            </p>
            <div className="space-y-2">
              {cards.filter((c) => c.col === col).map((c) => (
                <div key={c.id} className="rounded-lg border border-zinc-200 bg-white p-2.5 text-xs shadow-xs dark:border-zinc-800 dark:bg-zinc-950">
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">{c.title}</p>
                  <p className="mt-0.5 text-[10px] text-zinc-500">{c.assignee}</p>
                  <div className="mt-2 flex items-center gap-1">
                    <Select value={c.col} onChange={(e) => setCards((p) => p.map((x) => (x.id === c.id ? { ...x, col: e.target.value as Col } : x)))} className="h-7 flex-1 text-[10px]">
                      {COLS.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                    </Select>
                    <Button size="icon" variant="ghost" onClick={() => setCards((p) => p.filter((x) => x.id !== c.id))} className="h-7 w-7"><Trash2 className="h-3 w-3 text-rose-500" /></Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </ToolPanel>
  );
}
