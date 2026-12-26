"use client";

import React, { useMemo, useState } from "react";
import { FileCode } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";

const SAMPLE_JSON = `{
  "id": 101,
  "name": "officeTools",
  "active": true,
  "tags": ["privacy", "local", "fast"],
  "owner": {
    "username": "basava",
    "verified": true
  },
  "metrics": null
}`;

function capitalize(s: string): string {
  const clean = s.replace(/[^a-zA-Z0-9]/g, "");
  return clean ? clean[0].toUpperCase() + clean.slice(1) : "Item";
}

function generateTs(input: unknown, rootName: string, mode: "interface" | "type"): string {
  const blocks: string[] = [];

  function infer(val: unknown, name: string): string {
    if (val === null) return "null";
    if (Array.isArray(val)) {
      if (val.length === 0) return "unknown[]";
      const types = Array.from(new Set(val.map((item) => infer(item, name + "Item"))));
      return types.length === 1 ? `${types[0]}[]` : `(${types.join(" | ")})[]`;
    }
    const t = typeof val;
    if (t === "string" || t === "number" || t === "boolean") return t;
    if (t === "object") {
      const iface = capitalize(name);
      const entries = Object.entries(val as Record<string, unknown>);
      const lines = entries.map(([k, v]) => {
        const key = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
        return `  ${key}: ${infer(v, k)};`;
      });
      if (mode === "interface") {
        blocks.push(`export interface ${iface} {\n${lines.join("\n")}\n}`);
      } else {
        blocks.push(`export type ${iface} = {\n${lines.join("\n")}\n};`);
      }
      return iface;
    }
    return "unknown";
  }

  const root = infer(input, rootName || "Root");
  if (blocks.length === 0) return `export type ${capitalize(rootName || "Root")} = ${root};`;
  return blocks.reverse().join("\n\n");
}

export default function JsonToTypescriptTool() {
  const [json, setJson] = useState(SAMPLE_JSON);
  const [rootName, setRootName] = useState("RootObject");
  const [mode, setMode] = useState<"interface" | "type">("interface");

  const { output, error } = useMemo(() => {
    try {
      const parsed = JSON.parse(json);
      return { output: generateTs(parsed, rootName, mode), error: "" };
    } catch (e) {
      return { output: "", error: e instanceof Error ? e.message : "Invalid JSON" };
    }
  }, [json, mode, rootName]);

  const downloadTs = () => {
    if (!output) return;
    const blob = new Blob([output], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${rootName.toLowerCase() || "types"}.ts`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="JSON Input"
        icon={<FileCode className="h-4 w-4" />}
        actions={<ResetButton onReset={() => setJson("")} />}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={rootName}
              onChange={(e) => setRootName(e.target.value)}
              placeholder="Root name"
              className="flex-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-mono dark:border-zinc-700 dark:bg-zinc-900"
            />
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as "interface" | "type")}
              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="interface">interface</option>
              <option value="type">type</option>
            </select>
          </div>
          <textarea
            value={json}
            onChange={(e) => setJson(e.target.value)}
            rows={14}
            spellCheck={false}
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 p-3 font-mono text-xs focus:border-teal-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
          />
          {error && <p className="text-xs text-rose-600 dark:text-rose-400">JSON Error: {error}</p>}
        </div>
      </ToolPanel>

      <ToolPanel
        title="TypeScript Output"
        icon={<FileCode className="h-4 w-4" />}
        actions={
          <div className="flex items-center gap-2">
            <CopyButton text={output} />
            <DownloadButton onDownload={downloadTs} label=".ts" />
          </div>
        }
      >
        <pre className="min-h-[320px] overflow-auto rounded-lg border border-zinc-200 bg-zinc-950 p-4 font-mono text-xs text-emerald-300 dark:border-zinc-800">
          {output || "// Valid JSON will generate TypeScript definitions here"}
        </pre>
      </ToolPanel>
    </ToolGrid>
  );
}
