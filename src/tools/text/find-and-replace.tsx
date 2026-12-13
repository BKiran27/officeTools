"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export default function FindAndReplaceTool() {
  const [source, setSource] = useState(
    "Hello team,\nPlease review the Q3 draft report.\nDraft notes are attached to the draft email."
  );
  const [findStr, setFindStr] = useState("draft");
  const [replaceStr, setReplaceStr] = useState("final");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [useRegex, setUseRegex] = useState(false);

  const computed = useMemo(() => {
    if (!findStr) {
      return { output: source, matchCount: 0, error: null as string | null };
    }

    try {
      let pattern = useRegex ? findStr : escapeRegExp(findStr);
      if (wholeWord) {
        pattern = `\\b(?:${pattern})\\b`;
      }
      const flags = caseSensitive ? "g" : "gi";
      const regex = new RegExp(pattern, flags);
      const matches = source.match(regex);
      const output = source.replace(regex, replaceStr);
      return {
        output,
        matchCount: matches ? matches.length : 0,
        error: null as string | null,
      };
    } catch (err) {
      return {
        output: source,
        matchCount: 0,
        error: err instanceof Error ? err.message : "Invalid regular expression",
      };
    }
  }, [source, findStr, replaceStr, caseSensitive, wholeWord, useRegex]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Source & Search Rules"
        actions={<ResetButton onReset={() => { setSource(""); setFindStr(""); setReplaceStr(""); }} />}
      >
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="find-str" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Find
              </label>
              <Input
                id="find-str"
                value={findStr}
                onChange={(e) => setFindStr(e.target.value)}
                placeholder="Search pattern..."
                className="font-mono"
              />
            </div>
            <div>
              <label htmlFor="replace-str" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Replace With
              </label>
              <Input
                id="replace-str"
                value={replaceStr}
                onChange={(e) => setReplaceStr(e.target.value)}
                placeholder="Replacement text..."
                className="font-mono"
              />
            </div>
          </div>

          <div className="space-y-2.5 rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800">
            <Switch checked={caseSensitive} onCheckedChange={setCaseSensitive} label="Case-sensitive" />
            <Switch checked={wholeWord} onCheckedChange={setWholeWord} label="Match whole words only" />
            <Switch checked={useRegex} onCheckedChange={setUseRegex} label="Use Regular Expression (RegEx)" />
          </div>

          {computed.error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
              {computed.error}
            </div>
          )}

          <Textarea
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="Paste source text here..."
            className="min-h-[210px] font-mono text-sm"
            aria-label="Source text"
          />
        </div>
      </ToolPanel>

      <ToolPanel
        title="Replaced Output"
        subtitle={`${computed.matchCount} match${computed.matchCount === 1 ? "" : "es"} replaced`}
        actions={
          <div className="flex items-center gap-2">
            <CopyButton text={computed.output} />
            <DownloadButton
              label="Download .txt"
              disabled={!computed.output}
              onDownload={() => downloadText(computed.output, "replaced.txt")}
            />
          </div>
        }
      >
        <Textarea
          readOnly
          value={computed.output}
          className="min-h-[410px] bg-zinc-50 font-mono text-sm dark:bg-zinc-950"
          aria-label="Replaced output"
        />
      </ToolPanel>
    </ToolGrid>
  );
}
