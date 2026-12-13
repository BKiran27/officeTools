"use client";

import React, { useState } from "react";
import { CheckSquare, Plus, Printer, Trash2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/action-buttons";

interface CheckItem {
  id: string;
  label: string;
  done: boolean;
}

export default function ChecklistGeneratorTool() {
  const [title, setTitle] = useState("Pre-Flight Release Checklist");
  const [newItem, setNewItem] = useState("");
  const [items, setItems] = useState<CheckItem[]>([
    { id: "1", label: "Verify all links and routes return 200", done: true },
    { id: "2", label: "Confirm zero console errors in dark & light modes", done: false },
    { id: "3", label: "Test mobile responsiveness at 375px width", done: false },
    { id: "4", label: "Run static export build and check sitemap.xml", done: false },
  ]);

  const addItem = () => {
    if (!newItem.trim()) return;
    setItems((prev) => [...prev, { id: String(Date.now()), label: newItem.trim(), done: false }]);
    setNewItem("");
  };

  const toggleItem = (id: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));
  };

  const markdownText = `# ${title}\n\n` + items.map((it) => `- [${it.done ? "x" : " "}] ${it.label}`).join("\n");

  const printChecklist = () => {
    const win = window.open("", "_blank", "width=760,height=900");
    if (!win) return;
    const rows = items
      .map(
        (it) =>
          `<li style="padding:10px 0;border-bottom:1px solid #e4e4e7;display:flex;align-items:center;gap:10px;"><span style="width:16px;height:16px;border:1.5px solid #18181b;display:inline-flex;align-items:center;justify-content:center;font-size:12px;">${it.done ? "✓" : ""}</span><span>${it.label.replace(/</g, "&lt;")}</span></li>`
      )
      .join("");
    win.document.write(`<!DOCTYPE html><html><head><title>${title}</title><style>body{font-family:system-ui,sans-serif;max-width:640px;margin:40px auto;padding:0 24px;color:#18181b}ul{list-style:none;padding:0}</style></head><body><h1>${title.replace(/</g, "&lt;")}</h1><ul>${rows}</ul></body></html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <ToolGrid>
      <ToolPanel title="Checklist Builder" subtitle="Interactive & printable">
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Checklist Title
            </label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div className="flex gap-2">
            <Input
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addItem()}
              placeholder="Add a checklist step and press Enter..."
            />
            <Button onClick={addItem}>
              <Plus className="h-4 w-4" />
              <span>Add</span>
            </Button>
          </div>

          <ul className="space-y-2">
            {items.map((it) => (
              <li
                key={it.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 px-3 py-2 dark:border-zinc-800"
              >
                <label className="flex flex-1 cursor-pointer items-center gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    checked={it.done}
                    onChange={() => toggleItem(it.id)}
                    className="h-4 w-4 accent-teal-700"
                  />
                  <span className={it.done ? "line-through opacity-60" : ""}>{it.label}</span>
                </label>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setItems((p) => p.filter((x) => x.id !== it.id))}
                  aria-label="Remove item"
                >
                  <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Printable Preview & Markdown"
        subtitle={`${items.filter((i) => i.done).length}/${items.length} completed`}
        actions={
          <div className="flex gap-2">
            <CopyButton text={markdownText} label="Copy Markdown" />
            <Button size="sm" onClick={printChecklist}>
              <Printer className="h-3.5 w-3.5" />
              <span>Print / PDF</span>
            </Button>
          </div>
        }
      >
        <div className="rounded-xl border border-zinc-200 bg-white p-6 text-zinc-900">
          <h3 className="flex items-center gap-2 border-b border-zinc-200 pb-3 text-lg font-bold">
            <CheckSquare className="h-5 w-5 text-teal-700" />
            <span>{title || "Checklist"}</span>
          </h3>
          <ul className="mt-3 divide-y divide-zinc-100 text-sm">
            {items.map((it) => (
              <li key={it.id} className="flex items-center gap-3 py-2.5">
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded border border-zinc-400 text-xs">
                  {it.done ? "✓" : ""}
                </span>
                <span className={it.done ? "text-zinc-400 line-through" : ""}>{it.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
