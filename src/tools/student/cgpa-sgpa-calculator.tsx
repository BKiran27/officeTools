"use client";

import React, { useMemo, useState } from "react";
import { Plus, Trash2, GraduationCap, Target } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { cn } from "@/lib/utils";

interface SubjectRow {
  id: string;
  name: string;
  credits: number;
  gradePoint: number;
}

const DEFAULT_SUBJECTS: SubjectRow[] = [
  { id: "1", name: "Engineering Mathematics", credits: 4, gradePoint: 9 },
  { id: "2", name: "Data Structures", credits: 4, gradePoint: 10 },
  { id: "3", name: "Digital Electronics", credits: 3, gradePoint: 8 },
  { id: "4", name: "Programming Lab", credits: 2, gradePoint: 9 },
];

export default function CgpaSgpaCalculatorTool() {
  const { toast } = useToast();
  const [scale, setScale] = useState<10 | 4>(10);
  const [subjects, setSubjects] = useState<SubjectRow[]>(DEFAULT_SUBJECTS);
  const [prevCgpa, setPrevCgpa] = useState("8.2");
  const [prevCredits, setPrevCredits] = useState("44");
  const [targetCgpa, setTargetCgpa] = useState("8.5");
  const [remainingCredits, setRemainingCredits] = useState("40");

  const stats = useMemo(() => {
    const semCredits = subjects.reduce((s, r) => s + (Number(r.credits) || 0), 0);
    const semWeighted = subjects.reduce(
      (s, r) => s + (Number(r.credits) || 0) * Math.min(scale, Math.max(0, Number(r.gradePoint) || 0)),
      0
    );
    const sgpa = semCredits > 0 ? semWeighted / semCredits : 0;

    const pCr = Math.max(0, Number(prevCredits) || 0);
    const pCg = Math.min(scale, Math.max(0, Number(prevCgpa) || 0));
    const totalCr = pCr + semCredits;
    const cgpa = totalCr > 0 ? (pCr * pCg + semWeighted) / totalCr : sgpa;

    const remCr = Math.max(0, Number(remainingCredits) || 0);
    const tgt = Math.min(scale, Math.max(0, Number(targetCgpa) || 0));
    const neededAvg =
      remCr > 0 ? (tgt * (totalCr + remCr) - cgpa * totalCr) / remCr : 0;

    return { semCredits, sgpa, totalCr, cgpa, neededAvg };
  }, [prevCgpa, prevCredits, remainingCredits, scale, subjects, targetCgpa]);

  const addSubject = () => {
    setSubjects((prev) => [
      ...prev,
      { id: crypto.randomUUID(), name: `Subject ${prev.length + 1}`, credits: 3, gradePoint: scale === 10 ? 8 : 3.5 },
    ]);
  };

  const updateSubject = (id: string, patch: Partial<SubjectRow>) => {
    setSubjects((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const removeSubject = (id: string) => {
    setSubjects((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const handleExportCsv = () => {
    const lines = [
      "Subject,Credits,Grade Point,Weighted Points",
      ...subjects.map(
        (s) =>
          `"${s.name.replace(/"/g, '""')}",${s.credits},${s.gradePoint},${(s.credits * s.gradePoint).toFixed(2)}`
      ),
      `Total Credits,${stats.semCredits},SGPA,${stats.sgpa.toFixed(2)}`,
      `Cumulative Credits,${stats.totalCr},CGPA,${stats.cgpa.toFixed(2)}`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sgpa-cgpa-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "CSV report downloaded", variant: "success" });
  };

  const quickTargets = scale === 10 ? [7.5, 8.0, 8.5, 9.0] : [3.0, 3.3, 3.5, 3.8];

  return (
    <ToolGrid>
      <ToolPanel
        title="Current Semester Subjects"
        icon={<GraduationCap className="h-4 w-4" />}
        actions={
          <div className="flex items-center gap-1.5">
            {([10, 4] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setScale(s)}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-xs font-medium",
                  scale === s
                    ? "border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-500 dark:bg-teal-950/50 dark:text-teal-300"
                    : "border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
                )}
              >
                {s}-pt
              </button>
            ))}
          </div>
        }
      >
        <div className="space-y-3">
          <div className="space-y-2">
            {subjects.map((row) => (
              <div key={row.id} className="grid grid-cols-12 items-center gap-2">
                <input
                  type="text"
                  value={row.name}
                  onChange={(e) => updateSubject(row.id, { name: e.target.value })}
                  placeholder="Subject name"
                  className="col-span-6 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                />
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={row.credits}
                  onChange={(e) => updateSubject(row.id, { credits: Number(e.target.value) })}
                  aria-label="Credits"
                  title="Credits"
                  className="col-span-2 rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-sm tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
                />
                <input
                  type="number"
                  min={0}
                  max={scale}
                  step={0.1}
                  value={row.gradePoint}
                  onChange={(e) => updateSubject(row.id, { gradePoint: Number(e.target.value) })}
                  aria-label="Grade point"
                  title={`Grade point (0-${scale})`}
                  className="col-span-3 rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-sm tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
                />
                <button
                  type="button"
                  onClick={() => removeSubject(row.id)}
                  className="col-span-1 flex justify-center rounded-md p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                  aria-label="Remove subject"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={addSubject}
              className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-teal-400 bg-teal-50/50 px-3 py-1.5 text-xs font-medium text-teal-800 hover:bg-teal-50 dark:border-teal-700 dark:bg-teal-950/30 dark:text-teal-300"
            >
              <Plus className="h-3.5 w-3.5" /> Add subject
            </button>
            <ResetButton onReset={() => setSubjects(DEFAULT_SUBJECTS)} />
          </div>

          <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <p className="mb-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Previous Semesters (optional, for cumulative CGPA)
            </p>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs text-zinc-600 dark:text-zinc-400">
                Previous CGPA
                <input
                  type="number"
                  step="0.01"
                  value={prevCgpa}
                  onChange={(e) => setPrevCgpa(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
                />
              </label>
              <label className="text-xs text-zinc-600 dark:text-zinc-400">
                Completed Credits
                <input
                  type="number"
                  step="1"
                  value={prevCredits}
                  onChange={(e) => setPrevCredits(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
                />
              </label>
            </div>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Results & What-If Planner"
        icon={<Target className="h-4 w-4" />}
        actions={<DownloadButton onDownload={handleExportCsv} label="Export CSV" />}
      >
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/70 dark:bg-teal-950/40">
              <p className="text-xs font-medium text-teal-800 dark:text-teal-300">Current SGPA</p>
              <p className="mt-1 text-3xl font-bold tabular-nums text-teal-900 dark:text-teal-100">
                {stats.sgpa.toFixed(2)}
              </p>
              <p className="mt-1 text-xs text-teal-700/80 dark:text-teal-300/80">
                {stats.semCredits} credits · / {scale}.00
              </p>
            </div>
            <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-4 dark:border-violet-800/70 dark:bg-violet-950/40">
              <p className="text-xs font-medium text-violet-800 dark:text-violet-300">Cumulative CGPA</p>
              <p className="mt-1 text-3xl font-bold tabular-nums text-violet-900 dark:text-violet-100">
                {stats.cgpa.toFixed(2)}
              </p>
              <p className="mt-1 text-xs text-violet-700/80 dark:text-violet-300/80">
                {stats.totalCr} total credits
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
            <p className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Target CGPA What-If Analysis
            </p>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {quickTargets.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTargetCgpa(String(t))}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium",
                    Number(targetCgpa) === t
                      ? "border-teal-600 bg-teal-600 text-white"
                      : "border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300"
                  )}
                >
                  Target {t.toFixed(1)}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs text-zinc-600 dark:text-zinc-400">
                Target Final CGPA
                <input
                  type="number"
                  step="0.05"
                  max={scale}
                  value={targetCgpa}
                  onChange={(e) => setTargetCgpa(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
                />
              </label>
              <label className="text-xs text-zinc-600 dark:text-zinc-400">
                Remaining Credits
                <input
                  type="number"
                  step="1"
                  value={remainingCredits}
                  onChange={(e) => setRemainingCredits(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
                />
              </label>
            </div>
            <div className="mt-4 rounded-lg bg-zinc-50 p-3 text-sm dark:bg-zinc-950/60">
              {stats.neededAvg > scale ? (
                <p className="text-rose-700 dark:text-rose-400">
                  Required SGPA is <strong>{stats.neededAvg.toFixed(2)}</strong>, which exceeds the {scale}.0 scale. Try a slightly lower target or more remaining credits.
                </p>
              ) : stats.neededAvg <= 0 ? (
                <p className="text-emerald-700 dark:text-emerald-400">
                  You have already surpassed your target CGPA of {Number(targetCgpa).toFixed(2)}!
                </p>
              ) : (
                <p className="text-zinc-800 dark:text-zinc-200">
                  You need an average SGPA of{" "}
                  <strong className="text-teal-700 dark:text-teal-400">
                    {stats.neededAvg.toFixed(2)}
                  </strong>{" "}
                  across your remaining {remainingCredits} credits to finish at{" "}
                  <strong>{Number(targetCgpa).toFixed(2)}</strong>.
                </p>
              )}
            </div>
          </div>
          <p className="text-[11px] text-zinc-500">
            Note: Grading scales vary by university. Configure your exact credit weights and grade points above.
          </p>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
