"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Textarea } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

const SAMPLE_XML = `<catalog>
  <book id="bk101">
    <author>Gambardella, Matthew</author>
    <title>XML Developer's Guide</title>
    <price>44.95</price>
  </book>
</catalog>`;

function xmlNodeToJson(node: Element): unknown {
  const obj: Record<string, unknown> = {};
  if (node.attributes.length > 0) {
    obj["@attributes"] = Object.fromEntries(
      Array.from(node.attributes).map((a) => [a.name, a.value])
    );
  }
  const childElements = Array.from(node.children);
  if (childElements.length === 0) {
    const text = (node.textContent || "").trim();
    if (Object.keys(obj).length === 0) return text;
    if (text) obj["#text"] = text;
    return obj;
  }

  for (const child of childElements) {
    const val = xmlNodeToJson(child);
    if (obj[child.tagName] !== undefined) {
      if (!Array.isArray(obj[child.tagName])) {
        obj[child.tagName] = [obj[child.tagName]];
      }
      (obj[child.tagName] as unknown[]).push(val);
    } else {
      obj[child.tagName] = val;
    }
  }
  return obj;
}

function jsonToXml(val: unknown, tagName = "root", indent = 0): string {
  const pad = "  ".repeat(indent);
  if (Array.isArray(val)) {
    return val.map((item) => jsonToXml(item, tagName, indent)).join("\n");
  }
  if (val !== null && typeof val === "object") {
    const inner = Object.entries(val as Record<string, unknown>)
      .filter(([k]) => k !== "@attributes")
      .map(([k, v]) => jsonToXml(v, k, indent + 1))
      .join("\n");
    return `${pad}<${tagName}>\n${inner}\n${pad}</${tagName}>`;
  }
  const escaped = String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return `${pad}<${tagName}>${escaped}</${tagName}>`;
}

export default function XmlToJsonTool() {
  const [mode, setMode] = useState<"xml2json" | "json2xml">("xml2json");
  const [input, setInput] = useState(SAMPLE_XML);

  const result = useMemo(() => {
    if (!input.trim()) return { output: "", error: null as string | null };
    try {
      if (mode === "xml2json") {
        const doc = new DOMParser().parseFromString(input, "application/xml");
        const errNode = doc.querySelector("parsererror");
        if (errNode) throw new Error(errNode.textContent || "Invalid XML");
        const root = doc.documentElement;
        return {
          output: JSON.stringify({ [root.tagName]: xmlNodeToJson(root) }, null, 2),
          error: null,
        };
      }
      const parsed = JSON.parse(input);
      const keys = Object.keys(parsed);
      if (!Array.isArray(parsed) && typeof parsed === "object" && parsed !== null && keys.length === 1) {
        return { output: jsonToXml(parsed[keys[0]], keys[0]), error: null };
      }
      return { output: jsonToXml(parsed, "root"), error: null };
    } catch (err) {
      return { output: "", error: err instanceof Error ? err.message : "Conversion error" };
    }
  }, [input, mode]);

  return (
    <ToolGrid>
      <ToolPanel title="Input" actions={<ResetButton onReset={() => setInput("")} disabled={!input} />}>
        <div className="space-y-4">
          <Tabs value={mode} onValueChange={(v) => setMode(v as typeof mode)}>
            <TabsList>
              <TabsTrigger value="xml2json">XML → JSON</TabsTrigger>
              <TabsTrigger value="json2xml">JSON → XML</TabsTrigger>
            </TabsList>
          </Tabs>

          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[300px] font-mono text-xs"
            aria-label="XML or JSON input"
          />

          {result.error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 font-mono text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
              {result.error}
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title={mode === "xml2json" ? "JSON Output" : "XML Output"}
        actions={
          <div className="flex items-center gap-2">
            <CopyButton text={result.output} />
            <DownloadButton
              label={mode === "xml2json" ? ".json" : ".xml"}
              disabled={!result.output}
              onDownload={() =>
                downloadText(result.output, mode === "xml2json" ? "converted.json" : "converted.xml")
              }
            />
          </div>
        }
      >
        <Textarea
          readOnly
          value={result.output}
          className="min-h-[360px] bg-zinc-50 font-mono text-xs dark:bg-zinc-950"
          aria-label="Converted output"
        />
      </ToolPanel>
    </ToolGrid>
  );
}
