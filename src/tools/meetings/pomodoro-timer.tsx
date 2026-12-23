"use client";

import React, { useEffect, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { ToolPanel } from "@/components/tool-layout";
import { Button } from "@/components/ui/button";

const MODES = [
  { id: "focus", label: "Focus (25m)", secs: 25 * 60 },
  { id: "short", label: "Short Break (5m)", secs: 5 * 60 },
  { id: "long", label: "Long Break (15m)", secs: 15 * 60 },
] as const;

export default function PomodoroTimerTool() {
  const [modeId, setModeId] = useState<(typeof MODES)[number]["id"]>("focus");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (modeId === "focus") setSessions((s) => s + 1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, modeId]);

  const switchMode = (id: (typeof MODES)[number]["id"], secs: number) => {
    setRunning(false);
    setModeId(id);
    setSecondsLeft(secs);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <ToolPanel title="Pomodoro Focus Timer" subtitle="Deep-work sprints with break intervals — runs offline">
      <div className="mx-auto max-w-md space-y-6 py-4 text-center">
        <div className="flex justify-center gap-2">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => switchMode(m.id, m.secs)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                modeId === m.id
                  ? "border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-200"
                  : "border-zinc-200 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-zinc-50 py-10 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="font-mono text-6xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {mins}:{secs}
          </p>
          <p className="mt-2 text-xs text-zinc-500">Completed focus sessions today: <strong>{sessions}</strong></p>
        </div>

        <div className="flex justify-center gap-3">
          <Button onClick={() => setRunning((r) => !r)} size="lg">
            {running ? <><Pause className="h-4 w-4" /><span>Pause</span></> : <><Play className="h-4 w-4" /><span>Start</span></>}
          </Button>
          <Button variant="outline" size="lg" onClick={() => { setRunning(false); setSecondsLeft(MODES.find((m) => m.id === modeId)!.secs); }}>
            <RotateCcw className="h-4 w-4" /><span>Reset</span>
          </Button>
        </div>
      </div>
    </ToolPanel>
  );
}
