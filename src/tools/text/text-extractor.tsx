"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Select, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

type ExtractKind = "emails" | "urls" | "phones" | "ips";

const PATTERNS: Record<ExtractKind, RegExp> = {
  emails: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
  urls: /https?:\/\/[^\s<>"')]+/gi,
  phones: /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}/g,
  ips: /\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b/g,
};

export default function TextExtractorTool() {
  const [input, setInput] = useState(
    "Reach out to team@officetools.app or billing@example.org.\nDocs: https://officetools.app/privacy and https://github.com/BKiran27/officeTools\nServer IP: 192.168.1.10 · Support: +1 (555) 234-5678"
  );
  const [kind, setKind] = useState<ExtractKind>("emails");
  const [dedupe, setDedupe] = useState(true);

  const items = useMemo(() => {
    const matches = input.match(PATTERNS[kind]) || [];
    return dedupe ? Array.from(new Set(matches)) : matches;
  }, [input, kind, dedupe]);

  const output = items.join("\n");

  return (
    <ToolGrid>
      <ToolPanel
        title="Source Text & Target Type"
        actions={<ResetButton onReset={() => setInput("")} disabled={!input} />}
      >
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="ext-kind" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Extract
              </label>
              <Select id="ext-kind" value={kind} onChange={(e) => setKind(e.target.value as ExtractKind)}>
                <option value="emails">Email Addresses</option>
                <option value="urls">URLs / Links</option>
                <option value="phones">Phone Numbers</option>
                <option value="ips">IPv4 Addresses</option>
              </Select>
            </div>
            <div className="flex items-end pb-1">
              <Switch checked={dedupe} onCheckedChange={setDedupe} label="Remove duplicates" />
            </div>
          </div>

          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste emails, logs, HTML, or raw text..."
            className="min-h-[280px] font-mono text-xs"
            aria-label="Raw text to scan"
          />
        </div>
      </ToolPanel>

      <ToolPanel
        title="Extracted Results"
        subtitle={`${items.length} item(s) found`}
        actions={
          <div className="flex items-center gap-2">
            <CopyButton text={output} />
            <DownloadButton
              label="Download .csv"
              disabled={items.length === 0}
              onDownload={() => downloadText(`${kind}\n${output}`, `extracted-${kind}.csv`, "text/csv")}
            />
          </div>
        }
      >
        <Textarea
          readOnly
          value={output}
          placeholder="No matches found..."
          className="min-h-[340px] bg-zinc-50 font-mono text-xs dark:bg-zinc-950"
          aria-label="Extracted results"
        />
      </ToolPanel>
    </ToolGrid>
  );
}
