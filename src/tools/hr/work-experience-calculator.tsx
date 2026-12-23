"use client";

import React, { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/action-buttons";

interface Role {
  id: string;
  company: string;
  start: string;
  end: string;
}

export default function WorkExperienceCalculatorTool() {
  const [roles, setRoles] = useState<Role[]>([
    { id: "1", company: "Acme Tech", start: "2020-07-01", end: "2023-03-15" },
    { id: "2", company: "Northstar Systems", start: "2023-04-01", end: new Date().toISOString().slice(0, 10) },
  ]);

  const total = useMemo(() => {
    let totalDays = 0;
    for (const r of roles) {
      const s = new Date(r.start).getTime();
      const e = new Date(r.end).getTime();
      if (!Number.isNaN(s) && !Number.isNaN(e) && e >= s) {
        totalDays += Math.floor((e - s) / 86400000);
      }
    }
    const years = Math.floor(totalDays / 365.25);
    const months = Math.floor((totalDays - years * 365.25) / 30.4375);
    const days = Math.max(0, Math.round(totalDays - years * 365.25 - months * 30.4375));
    return { years, months, days, totalDays };
  }, [roles]);

  const summary = `${total.years} years, ${total.months} months, ${total.days} days (${total.totalDays.toLocaleString()} days total)`;

  return (
    <ToolGrid>
      <ToolPanel
        title="Employment History"
        actions={<Button size="sm" variant="outline" onClick={() => setRoles((p) => [...p, { id: String(Date.now()), company: "New Role", start: "2024-01-01", end: new Date().toISOString().slice(0, 10) }])}><Plus className="h-3.5 w-3.5" /><span>Add Role</span></Button>}
      >
        <div className="space-y-2.5 text-xs">
          {roles.map((r) => (
            <div key={r.id} className="grid grid-cols-[1fr_130px_130px_auto] items-center gap-2">
              <Input value={r.company} onChange={(e) => setRoles((p) => p.map((x) => (x.id === r.id ? { ...x, company: e.target.value } : x)))} />
              <Input type="date" value={r.start} onChange={(e) => setRoles((p) => p.map((x) => (x.id === r.id ? { ...x, start: e.target.value } : x)))} className="font-mono" />
              <Input type="date" value={r.end} onChange={(e) => setRoles((p) => p.map((x) => (x.id === r.id ? { ...x, end: e.target.value } : x)))} className="font-mono" />
              <Button size="icon" variant="ghost" onClick={() => setRoles((p) => p.filter((x) => x.id !== r.id))}><Trash2 className="h-3.5 w-3.5 text-rose-500" /></Button>
            </div>
          ))}
        </div>
      </ToolPanel>

      <ToolPanel title="Total Experience" actions={<CopyButton text={summary} />}>
        <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-5 text-center dark:border-teal-900/60 dark:bg-teal-950/30">
          <p className="text-xs text-teal-800 dark:text-teal-300">Combined Work Experience</p>
          <p className="mt-1 font-mono text-2xl font-bold text-teal-950 dark:text-teal-100">
            {total.years}y {total.months}m {total.days}d
          </p>
          <p className="mt-1 text-xs text-teal-700 dark:text-teal-400">{total.totalDays.toLocaleString()} calendar days</p>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
