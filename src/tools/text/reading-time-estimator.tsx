"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Select, Textarea } from "@/components/ui/input";
import { CopyButton, ResetButton } from "@/components/ui/action-buttons";

function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return matches ? Math.max(1, matches.length) : 1;
}

export default function ReadingTimeEstimatorTool() {
  const [text, setText] = useState(
    "Great software respects your time and your privacy. When tools run locally in your browser, you never wait for slow uploads or worry about where your confidential documents are stored."
  );
  const [readingWpm, setReadingWpm] = useState(220);
  const [speakingWpm, setSpeakingWpm] = useState(130);

  const metrics = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;
    const sentences = trimmed
      ? Math.max(1, trimmed.split(/[.!?]+/).filter((s) => s.trim()).length)
      : 0;
    const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);

    const readSeconds = Math.round((wordCount / readingWpm) * 60);
    const speakSeconds = Math.round((wordCount / speakingWpm) * 60);

    let flesch = 0;
    let level = "—";
    if (wordCount > 0 && sentences > 0) {
      flesch = Math.round(
        206.835 - 1.015 * (wordCount / sentences) - 84.6 * (syllables / wordCount)
      );
      flesch = Math.max(0, Math.min(100, flesch));
      if (flesch >= 80) level = "Easy / Conversational";
      else if (flesch >= 60) level = "Standard / Clear";
      else if (flesch >= 40) level = "College / Technical";
      else level = "Dense / Academic";
    }

    return { wordCount, sentences, readSeconds, speakSeconds, flesch, level };
  }, [text, readingWpm, speakingWpm]);

  const fmt = (sec: number) => {
    if (sec === 0) return "0 sec";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m === 0 ? `${s} sec` : `${m} min ${s} sec`;
  };

  const summaryText = `Words: ${metrics.wordCount}\nReading time (${readingWpm} WPM): ${fmt(metrics.readSeconds)}\nSpeaking time (${speakingWpm} WPM): ${fmt(metrics.speakSeconds)}\nReadability: ${metrics.flesch}/100 (${metrics.level})`;

  return (
    <ToolGrid>
      <ToolPanel
        title="Article or Speech Draft"
        actions={<ResetButton onReset={() => setText("")} disabled={!text} />}
      >
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="read-wpm" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Reading Pace
              </label>
              <Select
                id="read-wpm"
                value={readingWpm}
                onChange={(e) => setReadingWpm(Number(e.target.value))}
              >
                <option value={150}>Careful (150 WPM)</option>
                <option value={220}>Average Adult (220 WPM)</option>
                <option value={280}>Fast Reader (280 WPM)</option>
              </Select>
            </div>
            <div>
              <label htmlFor="speak-wpm" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Speaking Pace
              </label>
              <Select
                id="speak-wpm"
                value={speakingWpm}
                onChange={(e) => setSpeakingWpm(Number(e.target.value))}
              >
                <option value={110}>Slow / Keynote (110 WPM)</option>
                <option value={130}>Conversational (130 WPM)</option>
                <option value={160}>Brisk Presentation (160 WPM)</option>
              </Select>
            </div>
          </div>

          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your blog post, newsletter, or presentation script..."
            className="min-h-[280px] text-base leading-relaxed"
            aria-label="Draft text"
          />
        </div>
      </ToolPanel>

      <ToolPanel
        title="Time & Readability Estimates"
        actions={<CopyButton text={summaryText} label="Copy Summary" />}
      >
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/70 dark:bg-teal-950/40">
              <p className="text-xs font-medium text-teal-800 dark:text-teal-300">
                Estimated Reading Time
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-teal-950 dark:text-teal-50">
                {fmt(metrics.readSeconds)}
              </p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
              <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Estimated Speaking Time
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                {fmt(metrics.speakSeconds)}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Flesch Reading Ease
              </span>
              <span className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {metrics.flesch} / 100
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <div
                className="h-full bg-teal-600 transition-all dark:bg-teal-400"
                style={{ width: `${metrics.flesch}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
              Readability profile: <strong>{metrics.level}</strong>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
              <p className="text-xs text-zinc-500">Words</p>
              <p className="mt-1 font-mono text-lg font-semibold">{metrics.wordCount}</p>
            </div>
            <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
              <p className="text-xs text-zinc-500">Sentences</p>
              <p className="mt-1 font-mono text-lg font-semibold">{metrics.sentences}</p>
            </div>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
