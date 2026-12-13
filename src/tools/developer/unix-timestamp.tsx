"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/action-buttons";

export default function UnixTimestampTool() {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [tsInput, setTsInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [dateInput, setDateInput] = useState(() => new Date().toISOString().slice(0, 16));

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const parsedFromTs = useMemo(() => {
    const raw = Number(tsInput.trim());
    if (!tsInput.trim() || Number.isNaN(raw)) return null;
    const isMs = Math.abs(raw) > 1e11;
    const d = new Date(isMs ? raw : raw * 1000);
    if (Number.isNaN(d.getTime())) return null;
    return {
      unit: isMs ? "Milliseconds" : "Seconds",
      iso: d.toISOString(),
      utc: d.toUTCString(),
      local: d.toLocaleString(),
      seconds: Math.floor(d.getTime() / 1000),
      ms: d.getTime(),
    };
  }, [tsInput]);

  const parsedFromDate = useMemo(() => {
    const d = new Date(dateInput);
    if (Number.isNaN(d.getTime())) return null;
    return {
      seconds: Math.floor(d.getTime() / 1000),
      ms: d.getTime(),
      iso: d.toISOString(),
    };
  }, [dateInput]);

  return (
    <ToolGrid>
      <ToolPanel title="Epoch → Human Date" subtitle="Auto-detects seconds vs milliseconds">
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 dark:border-teal-800/70 dark:bg-teal-950/35">
            <div>
              <p className="text-xs text-teal-800 dark:text-teal-300">Current Unix Epoch (seconds)</p>
              <p className="font-mono text-xl font-bold text-teal-950 dark:text-teal-50">
                {Math.floor(nowMs / 1000)}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setTsInput(String(Math.floor(Date.now() / 1000)))}
              >
                Use Now
              </Button>
              <CopyButton text={String(Math.floor(nowMs / 1000))} />
            </div>
          </div>

          <div>
            <label htmlFor="unix-in" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Unix Timestamp
            </label>
            <Input
              id="unix-in"
              value={tsInput}
              onChange={(e) => setTsInput(e.target.value)}
              placeholder="e.g. 1765600000"
              className="font-mono"
            />
          </div>

          {parsedFromTs ? (
            <div className="space-y-2 rounded-xl border border-zinc-200 p-4 text-xs dark:border-zinc-800">
              <p className="text-zinc-500">Detected unit: {parsedFromTs.unit}</p>
              {[
                { label: "ISO 8601", val: parsedFromTs.iso },
                { label: "UTC", val: parsedFromTs.utc },
                { label: "Local", val: parsedFromTs.local },
              ].map((r) => (
                <div key={r.label} className="flex items-center justify-between gap-2 rounded-lg bg-zinc-50 px-3 py-2 dark:bg-zinc-950">
                  <div>
                    <span className="font-semibold text-zinc-500">{r.label}: </span>
                    <span className="font-mono text-zinc-900 dark:text-zinc-100">{r.val}</span>
                  </div>
                  <CopyButton text={r.val} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-rose-600">Enter a valid numeric Unix timestamp.</p>
          )}
        </div>
      </ToolPanel>

      <ToolPanel title="Human Date → Epoch" subtitle="Pick any local date & time">
        <div className="space-y-4">
          <div>
            <label htmlFor="dt-in" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Date &amp; Time (Local)
            </label>
            <Input
              id="dt-in"
              type="datetime-local"
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              className="font-mono"
            />
          </div>

          {parsedFromDate && (
            <div className="space-y-2.5">
              {[
                { label: "Unix Seconds", val: String(parsedFromDate.seconds) },
                { label: "Milliseconds", val: String(parsedFromDate.ms) },
                { label: "ISO 8601 UTC", val: parsedFromDate.iso },
              ].map((r) => (
                <div
                  key={r.label}
                  className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div>
                    <p className="text-xs text-zinc-500">{r.label}</p>
                    <p className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {r.val}
                    </p>
                  </div>
                  <CopyButton text={r.val} />
                </div>
              ))}
            </div>
          )}
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
