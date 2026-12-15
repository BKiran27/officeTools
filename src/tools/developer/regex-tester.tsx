"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton, ResetButton } from "@/components/ui/action-buttons";

const PRESETS = [
  { label: "Email", pattern: "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}", flags: "g" },
  { label: "URL", pattern: "https?:\\/\\/[^\\s/$.?#].[^\\s]*", flags: "gi" },
  { label: "ISO Date", pattern: "\\b(\\d{4})-(\\d{2})-(\\d{2})\\b", flags: "g" },
  { label: "HEX Color", pattern: "#(?:[0-9a-fA-F]{3}){1,2}\\b", flags: "g" },
];

export default function RegexTesterTool() {
  const [pattern, setPattern] = useState("\\b(\\w+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})\\b");
  const [flags, setFlags] = useState("g");
  const [testText, setTestText] = useState(
    "Contact support@officetools.app or billing@example.org for team updates.\nInvalid: user@.com"
  );

  const toggleFlag = (f: string) => {
    setFlags((prev) => (prev.includes(f) ? prev.replace(f, "") : prev + f));
  };

  const analysis = useMemo(() => {
    if (!pattern) {
      return { error: null as string | null, matches: [] as RegExpExecArray[], segments: [{ text: testText, match: false }] };
    }

    try {
      const safeFlags = flags.includes("g") ? flags : `${flags}g`;
      const regex = new RegExp(pattern, safeFlags);
      const matches: RegExpExecArray[] = [];
      let m: RegExpExecArray | null;
      let guard = 0;

      while ((m = regex.exec(testText)) !== null && guard < 500) {
        matches.push(m);
        if (m[0] === "") regex.lastIndex += 1;
        guard += 1;
        if (!flags.includes("g")) break;
      }

      const segments: { text: string; match: boolean }[] = [];
      let cursor = 0;
      for (const hit of matches) {
        const start = hit.index;
        const end = start + hit[0].length;
        if (start > cursor) segments.push({ text: testText.slice(cursor, start), match: false });
        if (end > start) segments.push({ text: testText.slice(start, end), match: true });
        cursor = end;
      }
      if (cursor < testText.length) segments.push({ text: testText.slice(cursor), match: false });

      return { error: null, matches, segments };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : "Invalid regular expression",
        matches: [],
        segments: [{ text: testText, match: false }],
      };
    }
  }, [pattern, flags, testText]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Pattern & Test String"
        actions={<ResetButton onReset={() => { setPattern(""); setTestText(""); }} />}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <Button
                key={p.label}
                size="sm"
                variant="outline"
                onClick={() => {
                  setPattern(p.pattern);
                  setFlags(p.flags);
                }}
              >
                {p.label}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-[1fr_auto] gap-2">
            <div>
              <label htmlFor="regex-pat" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Regular Expression
              </label>
              <Input
                id="regex-pat"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder="Enter regex pattern..."
                className="font-mono text-sm"
              />
            </div>
            <div>
              <span className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Flags
              </span>
              <div className="flex h-10 items-center gap-1 rounded-lg border border-zinc-200 px-1.5 dark:border-zinc-800">
                {["g", "i", "m", "s"].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => toggleFlag(f)}
                    className={`h-7 w-7 rounded font-mono text-xs font-semibold cursor-pointer ${
                      flags.includes(f)
                        ? "bg-teal-700 text-white dark:bg-teal-500 dark:text-zinc-950"
                        : "text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {analysis.error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 font-mono text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
              {analysis.error}
            </div>
          )}

          <div>
            <label htmlFor="regex-test-str" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Test Input
            </label>
            <Textarea
              id="regex-test-str"
              value={testText}
              onChange={(e) => setTestText(e.target.value)}
              className="min-h-[220px] font-mono text-xs leading-relaxed"
            />
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Live Matches & Capture Groups"
        subtitle={`${analysis.matches.length} match(es)`}
        actions={<CopyButton text={`/${pattern}/${flags}`} label="Copy Regex" />}
      >
        <div className="space-y-4">
          <div className="min-h-[150px] whitespace-pre-wrap break-words rounded-lg border border-zinc-200 bg-zinc-50 p-4 font-mono text-xs leading-relaxed dark:border-zinc-800 dark:bg-zinc-950">
            {analysis.segments.map((seg, idx) =>
              seg.match ? (
                <mark
                  key={idx}
                  className="rounded bg-teal-200/90 px-0.5 text-teal-950 dark:bg-teal-500/35 dark:text-teal-100"
                >
                  {seg.text}
                </mark>
              ) : (
                <span key={idx}>{seg.text}</span>
              )
            )}
          </div>

          <div className="max-h-[240px] overflow-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
            {analysis.matches.length === 0 ? (
              <p className="p-6 text-center text-xs text-zinc-500">No matches found.</p>
            ) : (
              <table className="w-full text-left font-mono text-xs">
                <thead className="sticky top-0 bg-zinc-50 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                  <tr>
                    <th className="border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">#</th>
                    <th className="border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">Match</th>
                    <th className="border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">Index</th>
                    <th className="border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">Groups</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {analysis.matches.map((m, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2 text-zinc-500">{idx + 1}</td>
                      <td className="px-3 py-2 font-semibold text-teal-700 dark:text-teal-400">
                        {m[0]}
                      </td>
                      <td className="px-3 py-2 text-zinc-500">{m.index}</td>
                      <td className="px-3 py-2 text-zinc-600 dark:text-zinc-300">
                        {m.length > 1 ? m.slice(1).map((g, gi) => `$${gi + 1}=${g ?? ""}`).join(", ") : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <details className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 text-xs dark:border-zinc-800 dark:bg-zinc-950/60">
            <summary className="cursor-pointer font-semibold text-zinc-800 dark:text-zinc-200">
              Regex Cheat Sheet
            </summary>
            <div className="mt-2.5 grid grid-cols-2 gap-1.5 font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
              <span><code>\d</code> Digit (0–9)</span>
              <span><code>\w</code> Word char</span>
              <span><code>\s</code> Whitespace</span>
              <span><code>.</code> Any char</span>
              <span><code>^ / $</code> Start / End</span>
              <span><code>\b</code> Word boundary</span>
              <span><code>+ / * / ?</code> 1+ / 0+ / 0-1</span>
              <span><code>{`{m,n}`}</code> Between m &amp; n</span>
              <span><code>(abc)</code> Capture group</span>
              <span><code>(?:abc)</code> Non-capturing</span>
            </div>
          </details>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
