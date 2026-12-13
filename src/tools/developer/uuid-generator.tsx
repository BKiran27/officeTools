"use client";

import React, { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { CopyButton, DownloadButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

function generateUuidV4(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function generateUuidV7(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const ts = BigInt(Date.now());
  bytes[0] = Number((ts >> 40n) & 0xffn);
  bytes[1] = Number((ts >> 32n) & 0xffn);
  bytes[2] = Number((ts >> 24n) & 0xffn);
  bytes[3] = Number((ts >> 16n) & 0xffn);
  bytes[4] = Number((ts >> 8n) & 0xffn);
  bytes[5] = Number(ts & 0xffn);
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export default function UuidGeneratorTool() {
  const [version, setVersion] = useState<"v4" | "v7">("v4");
  const [count, setCount] = useState(10);
  const [uppercase, setUppercase] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [braces, setBraces] = useState(false);
  const [list, setList] = useState<string[]>([]);

  const regenerate = React.useCallback(() => {
    const safeCount = Math.max(1, Math.min(1000, count || 1));
    const items: string[] = [];
    for (let i = 0; i < safeCount; i++) {
      let id = version === "v7" ? generateUuidV7() : generateUuidV4();
      if (!hyphens) id = id.replace(/-/g, "");
      if (uppercase) id = id.toUpperCase();
      if (braces) id = `{${id}}`;
      items.push(id);
    }
    setList(items);
  }, [version, count, uppercase, hyphens, braces]);

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  const textOutput = list.join("\n");

  return (
    <ToolGrid>
      <ToolPanel title="UUID Settings" subtitle="Generated via Web Crypto API">
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="uuid-ver" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                UUID Version
              </label>
              <Select
                id="uuid-ver"
                value={version}
                onChange={(e) => setVersion(e.target.value as "v4" | "v7")}
              >
                <option value="v4">UUID v4 (Random)</option>
                <option value="v7">UUID v7 (Timestamp-ordered)</option>
              </Select>
            </div>
            <div>
              <label htmlFor="uuid-count" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Quantity (1–1000)
              </label>
              <Input
                id="uuid-count"
                type="number"
                min={1}
                max={1000}
                value={count}
                onChange={(e) => setCount(Math.max(1, Math.min(1000, parseInt(e.target.value, 10) || 1)))}
                className="font-mono"
              />
            </div>
          </div>

          <div className="space-y-2.5 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
            <Switch checked={uppercase} onCheckedChange={setUppercase} label="Uppercase letters" />
            <Switch checked={hyphens} onCheckedChange={setHyphens} label="Include hyphens" />
            <Switch checked={braces} onCheckedChange={setBraces} label="Wrap in braces {}" />
          </div>

          <Button onClick={regenerate}>
            <RefreshCw className="h-4 w-4" />
            <span>Generate New Batch</span>
          </Button>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Generated UUIDs"
        subtitle={`${list.length} identifier(s)`}
        actions={
          <div className="flex items-center gap-2">
            <CopyButton text={textOutput} label="Copy All" />
            <DownloadButton
              label=".txt"
              onDownload={() => downloadText(textOutput, "uuids.txt")}
            />
            <DownloadButton
              label=".json"
              onDownload={() =>
                downloadText(JSON.stringify(list, null, 2), "uuids.json", "application/json")
              }
            />
          </div>
        }
      >
        <Textarea
          readOnly
          value={textOutput}
          className="min-h-[340px] bg-zinc-50 font-mono text-xs leading-relaxed dark:bg-zinc-950"
          aria-label="Generated UUIDs"
        />
      </ToolPanel>
    </ToolGrid>
  );
}
