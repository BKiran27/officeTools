"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select, Textarea } from "@/components/ui/input";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

const SAMPLE_SRT = `1
00:00:01,000 --> 00:00:04,200
Welcome to officeTools.

2
00:00:04,800 --> 00:00:08,500
Everything is processed locally in your browser.`;

function timeToMs(str: string): number {
  const clean = str.trim().replace(",", ".");
  const parts = clean.split(":");
  if (parts.length === 3) {
    const [h, m, s] = parts;
    return Math.round((Number(h) * 3600 + Number(m) * 60 + Number(s)) * 1000);
  }
  if (parts.length === 2) {
    const [m, s] = parts;
    return Math.round((Number(m) * 60 + Number(s)) * 1000);
  }
  return 0;
}

function msToTime(ms: number, sep: "," | "."): string {
  const safe = Math.max(0, Math.round(ms));
  const h = Math.floor(safe / 3600000);
  const m = Math.floor((safe % 3600000) / 60000);
  const s = Math.floor((safe % 60000) / 1000);
  const rem = safe % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}${sep}${String(rem).padStart(3, "0")}`;
}

export default function SubtitleConverterTool() {
  const [input, setInput] = useState(SAMPLE_SRT);
  const [target, setTarget] = useState<"vtt" | "srt" | "txt">("vtt");
  const [shiftMs, setShiftMs] = useState(0);

  const output = useMemo(() => {
    const clean = input.replace(/\r\n/g, "\n").replace(/^WEBVTT[^\n]*\n+/i, "").trim();
    if (!clean) return "";

    const blocks = clean.split(/\n{2,}/);
    const cues: { start: number; end: number; lines: string[] }[] = [];

    for (const block of blocks) {
      const lines = block.split("\n");
      const tsIdx = lines.findIndex((l) => l.includes("-->"));
      if (tsIdx === -1) continue;
      const [sStr, eStr] = lines[tsIdx].split("-->");
      const start = timeToMs(sStr) + shiftMs;
      const end = timeToMs(eStr.split(" ")[0]) + shiftMs;
      const textLines = lines.slice(tsIdx + 1);
      cues.push({ start, end, lines: textLines });
    }

    if (target === "txt") {
      return cues.map((c) => c.lines.join(" ")).join("\n");
    }
    if (target === "vtt") {
      const body = cues
        .map((c) => `${msToTime(c.start, ".")} --> ${msToTime(c.end, ".")}\n${c.lines.join("\n")}`)
        .join("\n\n");
      return `WEBVTT\n\n${body}`;
    }
    return cues
      .map(
        (c, i) =>
          `${i + 1}\n${msToTime(c.start, ",") } --> ${msToTime(c.end, ",")}\n${c.lines.join("\n")}`
      )
      .join("\n\n");
  }, [input, target, shiftMs]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Subtitle Input (.srt / .vtt)"
        actions={<ResetButton onReset={() => setInput("")} disabled={!input} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept=".srt,.vtt,.txt"
            onFilesSelected={async (files) => setInput(await files[0].text())}
            label="Drop a .srt or .vtt subtitle file"
            className="[&_label]:py-4"
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="sub-tgt" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Convert To
              </label>
              <Select id="sub-tgt" value={target} onChange={(e) => setTarget(e.target.value as typeof target)}>
                <option value="vtt">WebVTT (.vtt)</option>
                <option value="srt">SubRip (.srt)</option>
                <option value="txt">Plain Transcript (.txt)</option>
              </Select>
            </div>
            <div>
              <label htmlFor="sub-shift" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Shift Timing (ms)
              </label>
              <Input
                id="sub-shift"
                type="number"
                step="100"
                value={shiftMs}
                onChange={(e) => setShiftMs(parseInt(e.target.value, 10) || 0)}
                className="font-mono"
              />
            </div>
          </div>

          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[210px] font-mono text-xs"
            aria-label="Subtitle input"
          />
        </div>
      </ToolPanel>

      <ToolPanel
        title="Converted Subtitle Output"
        actions={
          <div className="flex items-center gap-2">
            <CopyButton text={output} />
            <DownloadButton
              label={`Download .${target}`}
              disabled={!output}
              onDownload={() => downloadText(output, `subtitles.${target}`)}
            />
          </div>
        }
      >
        <Textarea
          readOnly
          value={output}
          className="min-h-[380px] bg-zinc-50 font-mono text-xs dark:bg-zinc-950"
          aria-label="Converted subtitles"
        />
      </ToolPanel>
    </ToolGrid>
  );
}
