"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Textarea } from "@/components/ui/input";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

export default function WordCounterTool() {
  const [text, setText] = useState("");
  const [charLimit, setCharLimit] = useState<string>("280");

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const wordsList = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const words = wordsList.length;
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, "").length;
    const sentences = trimmed
      ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
      : 0;
    const paragraphs = trimmed
      ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
      : 0;
    const lines = text ? text.split(/\r?\n/).length : 0;
    const readingSec = Math.round((words / 220) * 60);
    const speakingSec = Math.round((words / 130) * 60);

    const freq = new Map<string, number>();
    for (const raw of wordsList) {
      const clean = raw.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, "");
      if (clean.length < 3) continue;
      freq.set(clean, (freq.get(clean) || 0) + 1);
    }
    const topWords = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    return {
      words,
      chars,
      charsNoSpaces,
      sentences,
      paragraphs,
      lines,
      readingSec,
      speakingSec,
      topWords,
    };
  }, [text]);

  const formatDuration = (sec: number) => {
    if (sec === 0) return "0s";
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return mins > 0 ? `${mins}m ${rem}s` : `${rem}s`;
  };

  const limitNum = parseInt(charLimit, 10) || 0;
  const pct = limitNum > 0 ? Math.min(100, Math.round((stats.chars / limitNum) * 100)) : 0;
  const overLimit = limitNum > 0 && stats.chars > limitNum;

  return (
    <ToolGrid>
      <ToolPanel
        title="Text Input"
        subtitle="Counts update live as you type"
        actions={
          <div className="flex items-center gap-2">
            <CopyButton text={text} />
            <DownloadButton label=".txt" disabled={!text} onDownload={() => downloadText(text, "text.txt")} />
            <ResetButton onReset={() => setText("")} disabled={!text} />
          </div>
        }
      >
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste or type your essay, article, social post, or notes here..."
          className="min-h-[340px] text-base leading-relaxed"
          aria-label="Text to count"
        />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label htmlFor="char-limit-target" className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Target Character Limit:
          </label>
          <Input
            id="char-limit-target"
            type="number"
            min={1}
            value={charLimit}
            onChange={(e) => setCharLimit(e.target.value)}
            className="h-8 w-28 font-mono text-xs"
          />
          {limitNum > 0 && (
            <div className="flex flex-1 items-center gap-2">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <div
                  className={`h-full transition-all ${overLimit ? "bg-rose-500" : "bg-teal-600 dark:bg-teal-400"}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className={`font-mono text-xs ${overLimit ? "font-semibold text-rose-600 dark:text-rose-400" : "text-zinc-500"}`}>
                {stats.chars}/{limitNum}
              </span>
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel title="Text Metrics" subtitle="Instant local analysis">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            { label: "Words", val: stats.words },
            { label: "Characters", val: stats.chars },
            { label: "No Spaces", val: stats.charsNoSpaces },
            { label: "Sentences", val: stats.sentences },
            { label: "Paragraphs", val: stats.paragraphs },
            { label: "Lines", val: stats.lines },
          ].map((m) => (
            <div
              key={m.label}
              className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60"
            >
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{m.label}</p>
              <p className="mt-1 font-mono text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                {m.val.toLocaleString()}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-teal-200/80 bg-teal-50/60 p-3.5 dark:border-teal-800/60 dark:bg-teal-950/30">
            <p className="text-xs font-medium text-teal-800 dark:text-teal-300">Reading Time (220 wpm)</p>
            <p className="mt-1 font-mono text-lg font-semibold text-teal-950 dark:text-teal-100">
              {formatDuration(stats.readingSec)}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
            <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Speaking Time (130 wpm)</p>
            <p className="mt-1 font-mono text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {formatDuration(stats.speakingSec)}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Top Keywords (3+ letters)
          </h3>
          {stats.topWords.length === 0 ? (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Type some text on the left to see keyword frequency.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {stats.topWords.map(([word, count]) => (
                <span
                  key={word}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <span className="font-medium text-zinc-800 dark:text-zinc-200">{word}</span>
                  <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                    {count}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
