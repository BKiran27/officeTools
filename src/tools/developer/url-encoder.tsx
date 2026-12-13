"use client";

import React, { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyButton, ResetButton } from "@/components/ui/action-buttons";

export default function UrlEncoderTool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("https://officetools.app/search?q=pdf merge&tag=privacy first");
  const [componentMode, setComponentMode] = useState(true);

  const result = useMemo(() => {
    if (!input) return { output: "", error: null as string | null };
    try {
      if (mode === "encode") {
        return {
          output: componentMode ? encodeURIComponent(input) : encodeURI(input),
          error: null,
        };
      }
      return {
        output: componentMode ? decodeURIComponent(input) : decodeURI(input),
        error: null,
      };
    } catch {
      return { output: "", error: "Malformed percent-encoding in URL." };
    }
  }, [input, mode, componentMode]);

  const parsedUrl = useMemo(() => {
    try {
      const url = new URL(input);
      return {
        valid: true,
        origin: url.origin,
        pathname: url.pathname,
        params: Array.from(url.searchParams.entries()),
      };
    } catch {
      return { valid: false, origin: "", pathname: "", params: [] as [string, string][] };
    }
  }, [input]);

  const updateParam = (index: number, key: string, value: string) => {
    try {
      const url = new URL(input);
      const entries = Array.from(url.searchParams.entries());
      entries[index] = [key, value];
      url.search = new URLSearchParams(entries).toString();
      setInput(url.toString());
    } catch {
      // ignore if not full URL
    }
  };

  const addParam = () => {
    try {
      const url = new URL(input);
      url.searchParams.append("key", "value");
      setInput(url.toString());
    } catch {
      // ignore
    }
  };

  const removeParam = (index: number) => {
    try {
      const url = new URL(input);
      const entries = Array.from(url.searchParams.entries()).filter((_, i) => i !== index);
      url.search = new URLSearchParams(entries).toString();
      setInput(url.toString());
    } catch {
      // ignore
    }
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="URL / Text Input"
        actions={<ResetButton onReset={() => setInput("")} disabled={!input} />}
      >
        <div className="space-y-4">
          <Tabs value={mode} onValueChange={(v) => setMode(v as "encode" | "decode")}>
            <TabsList>
              <TabsTrigger value="encode">URL Encode</TabsTrigger>
              <TabsTrigger value="decode">URL Decode</TabsTrigger>
            </TabsList>
          </Tabs>

          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste a URL or query parameter string..."
            className="min-h-[160px] font-mono text-xs leading-relaxed"
            aria-label="URL input"
          />

          <Switch
            checked={componentMode}
            onCheckedChange={setComponentMode}
            label="Use encodeURIComponent / decodeURIComponent"
            description="Encodes ?, &, =, and / (turn off to preserve URL structure)"
          />

          {result.error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
              {result.error}
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Encoded / Decoded & Query Inspector"
        actions={<CopyButton text={result.output} />}
      >
        <div className="space-y-4">
          <Textarea
            readOnly
            value={result.output}
            className="min-h-[130px] bg-zinc-50 font-mono text-xs leading-relaxed dark:bg-zinc-950"
            aria-label="URL output"
          />

          <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Query Parameter Editor
              </h3>
              {parsedUrl.valid && (
                <Button size="sm" variant="outline" onClick={addParam}>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Param</span>
                </Button>
              )}
            </div>

            {!parsedUrl.valid ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Paste a full URL starting with <code>https://</code> to edit query parameters interactively.
              </p>
            ) : parsedUrl.params.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                No query parameters found in this URL.
              </p>
            ) : (
              <div className="space-y-2">
                {parsedUrl.params.map(([k, v], idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Input
                      value={k}
                      onChange={(e) => updateParam(idx, e.target.value, v)}
                      placeholder="key"
                      className="h-8 font-mono text-xs"
                    />
                    <Input
                      value={v}
                      onChange={(e) => updateParam(idx, k, e.target.value)}
                      placeholder="value"
                      className="h-8 font-mono text-xs"
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => removeParam(idx)}
                      aria-label={`Remove ${k}`}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
