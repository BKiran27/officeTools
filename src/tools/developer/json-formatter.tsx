"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, AlertCircle, ChevronRight, ChevronDown } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

const SAMPLE_JSON = `{
  "product": "officeTools",
  "privacy": "client-side-only",
  "version": 1,
  "features": ["offline", "zero-uploads", "accessible"],
  "limits": { "ads": 0, "signupRequired": false }
}`;

function sortKeysDeep(val: unknown): unknown {
  if (Array.isArray(val)) return val.map(sortKeysDeep);
  if (val !== null && typeof val === "object") {
    return Object.keys(val as Record<string, unknown>)
      .sort()
      .reduce<Record<string, unknown>>((acc, k) => {
        acc[k] = sortKeysDeep((val as Record<string, unknown>)[k]);
        return acc;
      }, {});
  }
  return val;
}

function JsonTreeNode({ label, value, depth = 0 }: { label?: string; value: unknown; depth?: number }) {
  const [open, setOpen] = useState(depth < 2);
  const isObj = value !== null && typeof value === "object";

  if (!isObj) {
    const colorClass =
      typeof value === "string"
        ? "text-emerald-700 dark:text-emerald-400"
        : typeof value === "number"
          ? "text-violet-700 dark:text-violet-400"
          : typeof value === "boolean"
            ? "text-amber-700 dark:text-amber-400"
            : "text-zinc-500";
    return (
      <div className="py-0.5 pl-4 font-mono text-xs">
        {label !== undefined && (
          <span className="text-zinc-700 dark:text-zinc-300">&quot;{label}&quot;: </span>
        )}
        <span className={colorClass}>{JSON.stringify(value)}</span>
      </div>
    );
  }

  const entries = Array.isArray(value)
    ? value.map((v, i) => [String(i), v] as const)
    : Object.entries(value as Record<string, unknown>);
  const brackets = Array.isArray(value) ? ["[", "]"] : ["{", "}"];

  return (
    <div className="py-0.5 pl-3 font-mono text-xs">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1 rounded px-1 py-0.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
      >
        {open ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        {label !== undefined && (
          <span className="text-zinc-800 dark:text-zinc-200">&quot;{label}&quot;: </span>
        )}
        <span className="text-zinc-500">
          {brackets[0]}
          {!open && ` ${entries.length} items ${brackets[1]}`}
        </span>
      </button>
      {open && (
        <div className="ml-2 border-l border-zinc-200 pl-2 dark:border-zinc-800">
          {entries.map(([k, v]) => (
            <JsonTreeNode
              key={k}
              label={Array.isArray(value) ? undefined : k}
              value={v}
              depth={depth + 1}
            />
          ))}
          <div className="pl-3 text-zinc-500">{brackets[1]}</div>
        </div>
      )}
    </div>
  );
}

export default function JsonFormatterTool() {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [indent, setIndent] = useState<"2" | "4" | "tab" | "0">("2");
  const [sortKeys, setSortKeys] = useState(false);

  const parsed = useMemo(() => {
    if (!input.trim()) {
      return { valid: false, empty: true, error: null as string | null, data: null as unknown, formatted: "" };
    }
    try {
      const raw = JSON.parse(input);
      const data = sortKeys ? sortKeysDeep(raw) : raw;
      const space = indent === "tab" ? "\t" : indent === "0" ? undefined : Number(indent);
      const formatted = JSON.stringify(data, null, space);
      return { valid: true, empty: false, error: null, data, formatted };
    } catch (err) {
      return {
        valid: false,
        empty: false,
        error: err instanceof Error ? err.message : "Invalid JSON",
        data: null,
        formatted: "",
      };
    }
  }, [input, indent, sortKeys]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Raw JSON Input"
        actions={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => parsed.valid && setInput(parsed.formatted)}
              disabled={!parsed.valid}
            >
              Beautify in place
            </Button>
            <ResetButton onReset={() => setInput("")} disabled={!input} />
          </div>
        }
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="json-indent" className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Format:
              </label>
              <Select
                id="json-indent"
                value={indent}
                onChange={(e) => setIndent(e.target.value as typeof indent)}
                className="h-8 w-36 text-xs"
              >
                <option value="2">2 Spaces</option>
                <option value="4">4 Spaces</option>
                <option value="tab">Tab</option>
                <option value="0">Minified</option>
              </Select>
            </div>
            <Switch checked={sortKeys} onCheckedChange={setSortKeys} label="Sort keys A–Z" />
          </div>

          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='Paste JSON here, e.g. {"hello": "world"}'
            className="min-h-[340px] font-mono text-xs leading-relaxed"
            aria-label="Raw JSON input"
          />

          {!parsed.empty && (
            <div
              role={parsed.valid ? "status" : "alert"}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                parsed.valid
                  ? "border-emerald-200 bg-emerald-50/70 text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/30 dark:text-emerald-300"
                  : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300"
              }`}
            >
              {parsed.valid ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Valid JSON</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span className="font-mono">{parsed.error}</span>
                </>
              )}
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Formatted JSON & Tree"
        subtitle={parsed.valid ? `${parsed.formatted.length} characters` : "Waiting for valid JSON"}
        actions={
          <div className="flex items-center gap-2">
            <CopyButton text={parsed.formatted} />
            <DownloadButton
              label="Download .json"
              disabled={!parsed.valid}
              onDownload={() =>
                downloadText(parsed.formatted, "formatted.json", "application/json;charset=utf-8")
              }
            />
          </div>
        }
      >
        <Tabs defaultValue="code">
          <TabsList>
            <TabsTrigger value="code">Formatted Code</TabsTrigger>
            <TabsTrigger value="tree">Tree Inspector</TabsTrigger>
          </TabsList>
          <TabsContent value="code">
            <Textarea
              readOnly
              value={parsed.formatted}
              placeholder="Valid formatted JSON appears here..."
              className="min-h-[380px] bg-zinc-50 font-mono text-xs leading-relaxed dark:bg-zinc-950"
              aria-label="Formatted JSON output"
            />
          </TabsContent>
          <TabsContent value="tree">
            <div className="min-h-[380px] max-h-[440px] overflow-auto rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
              {parsed.valid ? (
                <JsonTreeNode value={parsed.data} />
              ) : (
                <p className="p-6 text-center text-xs text-zinc-500">
                  Enter valid JSON on the left to inspect its interactive tree.
                </p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </ToolPanel>
    </ToolGrid>
  );
}
