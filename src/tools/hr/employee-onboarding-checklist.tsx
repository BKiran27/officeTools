"use client";

import React, { useEffect, useState } from "react";
import { CheckSquare } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { CopyButton, DownloadButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

const TEMPLATES: Record<string, string[]> = {
  engineering: [
    "Sign offer letter, NDA & collect ID / KYC documents",
    "Provision laptop, SSO, email & GitHub access",
    "Complete payroll bank / PF / tax declaration",
    "Set up local dev environment & run first PR",
    "Meet engineering buddy & review sprint board",
    "30-day check-in & probation goal alignment",
  ],
  sales: [
    "Sign employment & commission policy documents",
    "Provision CRM, email & dialer accounts",
    "Complete product & pricing deck walkthrough",
    "Shadow 3 live customer discovery calls",
    "Build initial target account list & cadence",
  ],
  general: [
    "Verify identity, address & bank account details",
    "Issue company email, workspace & ID badge",
    "Share employee handbook & leave policy",
    "Assign manager & Day-1 orientation buddy",
    "Set 30 / 60 / 90 day role expectations",
  ],
};

export default function EmployeeOnboardingChecklistTool() {
  const [role, setRole] = useState("engineering");
  const [employeeName, setEmployeeName] = useState("New Hire");
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setChecked({});
  }, [role]);

  const items = TEMPLATES[role] || TEMPLATES.general;
  const doneCount = items.filter((_, i) => checked[`${role}-${i}`]).length;
  const pct = Math.round((doneCount / items.length) * 100);

  const md = `# Onboarding Checklist — ${employeeName} (${role})\n\n${items
    .map((item, i) => `- [${checked[`${role}-${i}`] ? "x" : " "}] ${item}`)
    .join("\n")}`;

  return (
    <ToolGrid>
      <ToolPanel title="Onboarding Setup" subtitle="Role-based Day-1 to Day-30 tracker">
        <div className="space-y-4 text-xs">
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">New Hire Name</label><Input value={employeeName} onChange={(e) => setEmployeeName(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Role Template</label><Select value={role} onChange={(e) => setRole(e.target.value)}><option value="engineering">Engineering</option><option value="sales">Sales &amp; Growth</option><option value="general">General / Operations</option></Select></div>
          </div>
          <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
            <div className="mb-1.5 flex justify-between font-semibold"><span>Progress</span><span className="font-mono text-teal-600">{doneCount}/{items.length} ({pct}%)</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"><div className="h-full bg-teal-600 transition-all" style={{ width: `${pct}%` }} /></div>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Checklist Items" actions={<><CopyButton text={md} /><DownloadButton label="Save .md" onDownload={() => downloadText(md, "onboarding-checklist.md")} /></>}>
        <ul className="space-y-2 text-xs">
          {items.map((item, i) => {
            const key = `${role}-${i}`;
            const isDone = !!checked[key];
            return (
              <li key={key}>
                <label className={`flex items-center gap-2.5 rounded-lg border px-3 py-2.5 cursor-pointer transition-colors ${isDone ? "border-emerald-200 bg-emerald-50/50 text-zinc-500 line-through dark:border-emerald-900/50 dark:bg-emerald-950/20" : "border-zinc-200 hover:border-teal-500/40 dark:border-zinc-800"}`}>
                  <input type="checkbox" checked={isDone} onChange={(e) => setChecked((p) => ({ ...p, [key]: e.target.checked }))} className="accent-teal-600" />
                  <CheckSquare className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                  <span>{item}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </ToolPanel>
    </ToolGrid>
  );
}
