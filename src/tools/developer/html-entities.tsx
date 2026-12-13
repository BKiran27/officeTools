"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

const NAMED_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function encodeEntities(str: string, encodeAllNonAscii: boolean): string {
  return Array.from(str)
    .map((ch) => {
      if (NAMED_MAP[ch]) return NAMED_MAP[ch];
      const code = ch.codePointAt(0) || 0;
      if (encodeAllNonAscii && code > 127) return `&#${code};`;
      return ch;
    })
    .join("");
}

function decodeEntities(str: string): string {
  if (typeof document === "undefined") return str;
  const txt = document.createElement("textarea");
  txt.innerHTML = str;
  return txt.value;
}

export default function HtmlEntitiesTool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState('<div class="card">5 > 3 & "Privacy" © 2026</div>');
  const [nonAscii, setNonAscii] = useState(true);

  const output = useMemo(() => {
    if (!input) return "";
    return mode === "encode" ? encodeEntities(input, nonAscii) : decodeEntities(input);
  }, [input, mode, nonAscii]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Input"
        actions={<ResetButton onReset={() => setInput("")} disabled={!input} />}
      >
        <div className="space-y-4">
          <Tabs value={mode} onValueChange={(v) => setMode(v as "encode" | "decode")}>
            <TabsList>
              <TabsTrigger value="encode">Encode Entities</TabsTrigger>
              <TabsTrigger value="decode">Decode Entities</TabsTrigger>
            </TabsList>
          </Tabs>

          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste HTML or escaped text..."
            className="min-h-[240px] font-mono text-xs"
            aria-label="HTML entity input"
          />

          {mode === "encode" && (
            <Switch
              checked={nonAscii}
              onCheckedChange={setNonAscii}
              label="Encode non-ASCII symbols (e.g. ©, €, —)"
            />
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Output"
        actions={
          <div className="flex items-center gap-2">
            <CopyButton text={output} />
            <DownloadButton
              label="Download .txt"
              disabled={!output}
              onDownload={() => downloadText(output, `html-entities-${mode}.txt`)}
            />
          </div>
        }
      >
        <Textarea
          readOnly
          value={output}
          className="min-h-[340px] bg-zinc-50 font-mono text-xs dark:bg-zinc-950"
          aria-label="HTML entity output"
        />
      </ToolPanel>
    </ToolGrid>
  );
}
