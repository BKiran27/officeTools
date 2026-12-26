"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, CalendarClock } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";

interface ExamItem {
  id: string;
  subject: string;
  date: string;
  syllabusPct: number;
  hoursNeeded: number;
}

const STORAGE_KEY = "officetools:exams";

function daysUntil(dateStr: string): number {
  const target = new Date(dateStr + "T00:00:00").getTime();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.ceil((target - today) / 86400000);
}

export default function ExamCountdownPlannerTool() {
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [subject, setSubject] = useState("");
  const [date, setDate] = useState(() => {
    const d = new Date(Date.now() + 14 * 86400000);
    return d.toISOString().slice(0, 10);
  });
  const [hoursNeeded, setHoursNeeded] = useState(20);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setExams(JSON.parse(saved));
      } else {
        setExams([
          {
            id: "demo-1",
            subject: "Operating Systems",
            date: new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
            syllabusPct: 55,
            hoursNeeded: 24,
          },
          {
            id: "demo-2",
            subject: "Computer Networks",
            date: new Date(Date.now() + 18 * 86400000).toISOString().slice(0, 10),
            syllabusPct: 35,
            hoursNeeded: 30,
          },
        ]);
      }
    } catch {
      // ignore
    }
  }, []);

  const persist = (next: ExamItem[]) => {
    setExams(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const addExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !date) return;
    persist([
      ...exams,
      { id: crypto.randomUUID(), subject: subject.trim(), date, syllabusPct: 0, hoursNeeded },
    ].sort((a, b) => a.date.localeCompare(b.date)));
    setSubject("");
  };

  return (
    <ToolGrid>
      <ToolPanel title="Add Exam" icon={<Plus className="h-4 w-4" />}>
        <form onSubmit={addExam} className="space-y-3">
          <label className="block text-xs text-zinc-600 dark:text-zinc-400">
            Subject Name
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Database Systems"
              className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs text-zinc-600 dark:text-zinc-400">
              Exam Date
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
            </label>
            <label className="block text-xs text-zinc-600 dark:text-zinc-400">
              Total Study Hours Needed
              <input
                type="number"
                min={1}
                value={hoursNeeded}
                onChange={(e) => setHoursNeeded(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm tabular-nums dark:border-zinc-700 dark:bg-zinc-900"
              />
            </label>
          </div>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3 py-2 text-sm font-medium text-white hover:bg-teal-800 dark:bg-teal-600"
          >
            <Plus className="h-4 w-4" /> Add Exam Countdown
          </button>
        </form>
      </ToolPanel>

      <ToolPanel title="Countdown & Daily Study Plan" icon={<CalendarClock className="h-4 w-4" />}>
        <div className="space-y-3">
          {exams.length === 0 ? (
            <p className="rounded-lg border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500">
              No exams added yet.
            </p>
          ) : (
            exams.map((exam) => {
              const days = daysUntil(exam.date);
              const remainingHours = exam.hoursNeeded * (1 - exam.syllabusPct / 100);
              const perDay = days > 0 ? remainingHours / days : remainingHours;
              return (
                <div
                  key={exam.id}
                  className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {exam.subject}
                      </h3>
                      <p className="text-xs text-zinc-500">{exam.date}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
                        {days < 0 ? "Completed" : days === 0 ? "Today!" : `${days}d left`}
                      </span>
                      <button
                        type="button"
                        onClick={() => persist(exams.filter((x) => x.id !== exam.id))}
                        className="rounded p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Remove exam"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="mb-1 flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
                      <span>Syllabus completed: {exam.syllabusPct}%</span>
                      <span className="font-medium text-teal-700 dark:text-teal-400">
                        ~{perDay.toFixed(1)} hrs/day left
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={exam.syllabusPct}
                      onChange={(e) =>
                        persist(
                          exams.map((x) =>
                            x.id === exam.id ? { ...x, syllabusPct: Number(e.target.value) } : x
                          )
                        )
                      }
                      className="w-full accent-teal-600"
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
