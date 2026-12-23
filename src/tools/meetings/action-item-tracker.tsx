"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DownloadButton } from "@/components/ui/action-buttons";
import { downloadCsvFile } from "@/lib/spreadsheet-utils";

interface Item {
  id: string;
  task: string;
  owner: string;
  due: string;
  status: "Open" | "In Progress" | "Done";
}

const KEY = "officetools:action-items";

export default function ActionItemTrackerTool() {
  const [items, setItems] = useState<Item[]>([
    { id: "1", task: "Finalize Q1 hiring plan", owner: "Priya", due: "2026-12-28", status: "In Progress" },
    { id: "2", task: "Send client proposal PDF", owner: "Aarav", due: "2026-12-25", status: "Open" },
  ]);
  const [task, setTask] = useState("");
  const [owner, setOwner] = useState("");
  const [due, setDue] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setItems(JSON.parse(saved) as Item[]);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* ignore */ }
  }, [items]);

  const addItem = () => {
    if (!task.trim()) return;
    setItems((p) => [...p, { id: String(Date.now()), task: task.trim(), owner: owner.trim() || "Unassigned", due: due || "TBD", status: "Open" }]);
    setTask("");
    setOwner("");
    setDue("");
  };

  return (
    <ToolGrid>
      <ToolPanel title="Add Action Item" subtitle="Saved locally in your browser">
        <div className="space-y-3 text-xs">
          <Input value={task} onChange={(e) => setTask(e.target.value)} placeholder="Action item description..." />
          <div className="grid grid-cols-2 gap-3">
            <Input value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="Owner" />
            <Input type="date" value={due} onChange={(e) => setDue(e.target.value)} className="font-mono" />
          </div>
          <Button onClick={addItem} className="w-full"><Plus className="h-4 w-4" /><span>Add Action Item</span></Button>
        </div>
      </ToolPanel>

      <ToolPanel title={`Tracked Actions (${items.length})`} actions={<DownloadButton label="Export CSV" onDownload={() => downloadCsvFile([["Task", "Owner", "Due", "Status"], ...items.map((i) => [i.task, i.owner, i.due, i.status])], "action-items.csv")} />}>
        <div className="space-y-2 text-xs">
          {items.map((it) => (
            <div key={it.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-200 px-3 py-2 dark:border-zinc-800">
              <div className="min-w-0 flex-1">
                <p className={`font-medium ${it.status === "Done" ? "line-through text-zinc-400" : ""}`}>{it.task}</p>
                <p className="text-[11px] text-zinc-500">{it.owner} · Due {it.due}</p>
              </div>
              <Select value={it.status} onChange={(e) => setItems((p) => p.map((x) => (x.id === it.id ? { ...x, status: e.target.value as Item["status"] } : x)))} className="h-8 w-28 text-[11px]">
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Done</option>
              </Select>
              <Button size="icon" variant="ghost" onClick={() => setItems((p) => p.filter((x) => x.id !== it.id))}><Trash2 className="h-3.5 w-3.5 text-rose-500" /></Button>
            </div>
          ))}
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
