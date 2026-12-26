"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Flame, Check } from "lucide-react";
import { ToolPanel } from "@/components/tool-layout";
import { cn } from "@/lib/utils";

interface Habit {
  id: string;
  name: string;
  days: Record<string, boolean>;
}

const STORAGE_KEY = "officetools:habits";

function last14Days(): string[] {
  const arr: string[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    arr.push(d.toISOString().slice(0, 10));
  }
  return arr;
}

function calcStreak(days: Record<string, boolean>): number {
  let count = 0;
  for (let i = 0; i < 60; i++) {
    const key = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    if (days[key]) count++;
    else if (i > 0) break;
  }
  return count;
}

export default function HabitStreakTrackerTool() {
  const dates = last14Days();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [newName, setNewName] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setHabits(JSON.parse(saved));
      } else {
        setHabits([
          { id: "h1", name: "Study 2 hours", days: { [dates[13]]: true, [dates[12]]: true, [dates[11]]: true } },
          { id: "h2", name: "Solve 3 DSA problems", days: { [dates[13]]: true, [dates[12]]: true } },
          { id: "h3", name: "Revise lecture notes", days: { [dates[13]]: false, [dates[12]]: true } },
        ]);
      }
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persist = (next: Habit[]) => {
    setHabits(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const addHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    persist([...habits, { id: crypto.randomUUID(), name: newName.trim(), days: {} }]);
    setNewName("");
  };

  const toggleDay = (habitId: string, day: string) => {
    persist(
      habits.map((h) =>
        h.id === habitId ? { ...h, days: { ...h.days, [day]: !h.days[day] } } : h
      )
    );
  };

  return (
    <ToolPanel title="14-Day Study & Habit Streak Tracker" icon={<Flame className="h-4 w-4" />}>
      <div className="space-y-4">
        <form onSubmit={addHabit} className="flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New habit (e.g., Read 20 pages)"
            className="flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 dark:bg-teal-600"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-separate border-spacing-y-2 text-xs">
            <thead>
              <tr>
                <th className="px-2 text-left font-semibold text-zinc-600 dark:text-zinc-400">Habit</th>
                {dates.map((d) => (
                  <th key={d} className="w-8 text-center font-mono text-[10px] font-medium text-zinc-500">
                    {d.slice(8)}
                  </th>
                ))}
                <th className="px-2 text-right font-semibold text-zinc-600 dark:text-zinc-400">Streak</th>
                <th className="w-8" />
              </tr>
            </thead>
            <tbody>
              {habits.map((h) => {
                const streak = calcStreak(h.days);
                return (
                  <tr key={h.id} className="rounded-lg bg-zinc-50 dark:bg-zinc-900/70">
                    <td className="rounded-l-lg px-3 py-2.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {h.name}
                    </td>
                    {dates.map((d) => {
                      const done = Boolean(h.days[d]);
                      return (
                        <td key={d} className="text-center">
                          <button
                            type="button"
                            onClick={() => toggleDay(h.id, d)}
                            aria-label={`${h.name} on ${d}`}
                            className={cn(
                              "mx-auto flex h-6 w-6 items-center justify-center rounded-md border transition-colors",
                              done
                                ? "border-emerald-600 bg-emerald-500 text-white"
                                : "border-zinc-300 bg-white hover:border-teal-400 dark:border-zinc-700 dark:bg-zinc-800"
                            )}
                          >
                            {done && <Check className="h-3.5 w-3.5" />}
                          </button>
                        </td>
                      );
                    })}
                    <td className="px-2 text-right font-mono font-semibold text-amber-700 dark:text-amber-400">
                      {streak}d
                    </td>
                    <td className="rounded-r-lg pr-2 text-right">
                      <button
                        type="button"
                        onClick={() => persist(habits.filter((x) => x.id !== h.id))}
                        className="rounded p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Delete ${h.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-zinc-500">All habit progress is stored privately in your browser&apos;s localStorage.</p>
      </div>
    </ToolPanel>
  );
}
