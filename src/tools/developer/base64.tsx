"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

function utf8ToBase64(str: string, urlSafe: boolean): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  const b64 = btoa(binary);
  return urlSafe ? b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : b64;
}

function base64ToUtf8(b64: string): string {
  let clean = b64.trim().replace(/^data:[^;]+;base64,/, "").replace(/-/g, "+").replace(/_/g, "/");
  while (clean.length % 4 !== 0) clean += "=";
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
}

export default function Base64Tool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("officeTools keeps everything local!");
  const [urlSafe, setUrlSafe] = useState(false);

  const result = useMemo(() => {
    if (!input) return { output: "", error: null as string | null };
    try {
      if (mode === "encode") {
        return { output: utf8ToBase64(input, urlSafe), error: null };
      }
      return { output: base64ToUtf8(input), error: null };
    } catch {
      return { output: "", error: "Invalid Base64 string. Check padding or characters." };
    }
  }, [input, mode, urlSafe]);

  const handleFileEncode = async (files: File[]) => {
    const file = files[0];
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    let binary = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    const b64 = btoa(binary);
    setMode("decode");
    setInput(urlSafe ? b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : b64);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Input"
        actions={<ResetButton onReset={() => setInput("")} disabled={!input} />}
      >
        <div className="space-y-4">
          <Tabs value={mode} onValueChange={(v) => setMode(v as "encode" | "decode")}>
            <TabsList>
              <TabsTrigger value="encode">Encode to Base64</TabsTrigger>
              <TabsTrigger value="decode">Decode from Base64</TabsTrigger>
            </TabsList>
          </Tabs>

          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === "encode" ? "Enter UTF-8 text to encode..." : "Paste Base64 string to decode..."
            }
            className="min-h-[220px] font-mono text-xs leading-relaxed"
            aria-label="Base64 input"
          />

          {mode === "encode" && (
            <>
              <Switch
                checked={urlSafe}
                onCheckedChange={setUrlSafe}
                label="URL-safe Base64"
                description="Uses '-' and '_' instead of '+' and '/'"
              />
              <FileDropzone
                maxSizeBytes={15 * 1024 * 1024}
                onFilesSelected={handleFileEncode}
                label="Or drop any file to convert to Base64"
                className="[&_label]:py-4"
              />
            </>
          )}

          {result.error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
              {result.error}
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title={mode === "encode" ? "Base64 Output" : "Decoded Text"}
        subtitle={`${result.output.length} characters`}
        actions={
          <div className="flex items-center gap-2">
            <CopyButton text={result.output} />
            <DownloadButton
              label="Download .txt"
              disabled={!result.output}
              onDownload={() => downloadText(result.output, `base64-${mode}.txt`)}
            />
          </div>
        }
      >
        <Textarea
          readOnly
          value={result.output}
          placeholder="Output appears here..."
          className="min-h-[360px] bg-zinc-50 font-mono text-xs leading-relaxed dark:bg-zinc-950"
          aria-label="Base64 output"
        />
      </ToolPanel>
    </ToolGrid>
  );
}
