"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

export default function TextCleanerTool() {
  const [input, setInput] = useState(
    "<p>Hello   world!  \n\n\n  “Smart quotes”  and   extra   spaces — cleaned locally. </p>"
  );
  const [stripHtml, setStripHtml] = useState(true);
  const [collapseSpaces, setCollapseSpaces] = useState(true);
  const [removeEmptyLines, setRemoveEmptyLines] = useState(true);
  const [normalizeQuotes, setNormalizeQuotes] = useState(true);
  const [stripPunctuation, setStripPunctuation] = useState(false);

  const output = useMemo(() => {
    let txt = input;
    if (stripHtml) txt = txt.replace(/<[^>]*>/g, "");
    if (normalizeQuotes) {
      txt = txt
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[\u2013\u2014]/g, "-");
    }
    if (stripPunctuation) {
      txt = txt.replace(/[^\w\s\n]/g, "");
    }
    if (collapseSpaces) {
      txt = txt
        .split(/\r?\n/)
        .map((line) => line.replace(/[ \t]+/g, " ").trim())
        .join("\n");
    }
    if (removeEmptyLines) {
      txt = txt
        .split(/\r?\n/)
        .filter((l) => l.trim().length > 0)
        .join("\n");
    }
    return txt;
  }, [input, stripHtml, collapseSpaces, removeEmptyLines, normalizeQuotes, stripPunctuation]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Messy Text & Cleanup Rules"
        actions={<ResetButton onReset={() => setInput("")} disabled={!input} />}
      >
        <div className="space-y-4">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[200px] text-sm"
            aria-label="Messy text input"
          />
          <div className="space-y-2.5 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
            <Switch checked={stripHtml} onCheckedChange={setStripHtml} label="Strip HTML tags" />
            <Switch checked={collapseSpaces} onCheckedChange={setCollapseSpaces} label="Collapse extra spaces & trim lines" />
            <Switch checked={removeEmptyLines} onCheckedChange={setRemoveEmptyLines} label="Remove blank lines" />
            <Switch checked={normalizeQuotes} onCheckedChange={setNormalizeQuotes} label="Convert smart quotes & dashes to ASCII" />
            <Switch checked={stripPunctuation} onCheckedChange={setStripPunctuation} label="Remove all punctuation" />
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Cleaned Text"
        subtitle={`${output.length} characters`}
        actions={
          <div className="flex gap-2">
            <CopyButton text={output} />
            <DownloadButton label=".txt" disabled={!output} onDownload={() => downloadText(output, "cleaned.txt")} />
          </div>
        }
      >
        <Textarea
          readOnly
          value={output}
          className="min-h-[380px] bg-zinc-50 text-sm dark:bg-zinc-950"
          aria-label="Cleaned text output"
        />
      </ToolPanel>
    </ToolGrid>
  );
}
