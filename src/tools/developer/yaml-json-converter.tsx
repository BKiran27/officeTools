"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

type Mode = "yaml-to-json" | "json-to-yaml";

function parseScalar(raw: string): unknown {
  const s = raw.trim();
  if (s === "" || s === "null" || s === "~") return null;
  if (s === "true") return true;
  if (s === "false") return false;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  if (s.startsWith("[") && s.endsWith("]")) {
    try {
      return JSON.parse(s.replace(/'/g, '"'));
    } catch {
      return s
        .slice(1, -1)
        .split(",")
        .map((x) => parseScalar(x));
    }
  }
  return s;
}

function parseSimpleYaml(yamlText: string): unknown {
  const lines = yamlText
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.replace(/\s+#.*$/, ""))
    .filter((line) => line.trim() !== "" && !line.trim().startsWith("#"));

  let idx = 0;

  function parseBlock(minIndent: number): unknown {
    if (idx >= lines.length) return null;
    const first = lines[idx];
    const isArray = first.trimStart().startsWith("- ");

    if (isArray) {
      const arr: unknown[] = [];
      while (idx < lines.length) {
        const line = lines[idx];
        const indent = line.search(/\S/);
        if (indent < minIndent || !line.trimStart().startsWith("- ")) break;
        const afterDash = line.slice(indent + 2).trim();
        idx++;

        const colonIdx = afterDash.indexOf(":");
        if (colonIdx > 0 && !afterDash.startsWith('"') && !afterDash.startsWith("'")) {
          const obj: Record<string, unknown> = {};
          const key = afterDash.slice(0, colonIdx).trim();
          const val = afterDash.slice(colonIdx + 1).trim();
          if (val === "") {
            obj[key] = idx < lines.length && lines[idx].search(/\S/) > indent ? parseBlock(indent + 2) : null;
          } else {
            obj[key] = parseScalar(val);
          }
          while (idx < lines.length && lines[idx].search(/\S/) > indent && !lines[idx].trimStart().startsWith("- ")) {
            const subLine = lines[idx];
            const subIndent = subLine.search(/\S/);
            const subColon = subLine.indexOf(":");
            if (subColon === -1) {
              idx++;
              continue;
            }
            const subKey = subLine.slice(subIndent, subColon).trim();
            const subVal = subLine.slice(subColon + 1).trim();
            idx++;
            obj[subKey] =
              subVal === "" && idx < lines.length && lines[idx].search(/\S/) > subIndent
                ? parseBlock(subIndent + 1)
                : parseScalar(subVal);
          }
          arr.push(obj);
        } else if (afterDash === "" && idx < lines.length && lines[idx].search(/\S/) > indent) {
          arr.push(parseBlock(indent + 1));
        } else {
          arr.push(parseScalar(afterDash));
        }
      }
      return arr;
    }

    const obj: Record<string, unknown> = {};
    while (idx < lines.length) {
      const line = lines[idx];
      const indent = line.search(/\S/);
      if (indent < minIndent || line.trimStart().startsWith("- ")) break;
      const colonIdx = line.indexOf(":");
      if (colonIdx === -1) {
        throw new Error(`Invalid YAML line: "${line.trim()}"`);
      }
      const key = line.slice(indent, colonIdx).trim().replace(/^["']|["']$/g, "");
      const rest = line.slice(colonIdx + 1).trim();
      idx++;
      if (rest === "" && idx < lines.length && lines[idx].search(/\S/) > indent) {
        obj[key] = parseBlock(indent + 1);
      } else {
        obj[key] = parseScalar(rest);
      }
    }
    return obj;
  }

  if (lines.length === 0) return {};
  return parseBlock(0);
}

function toYaml(value: unknown, indent = 0): string {
  const pad = "  ".repeat(indent);
  if (value === null || value === undefined) return "null";
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (typeof value === "string") {
    if (value === "" || /[:#\n{}[\],&*?|<>=!%@`]/.test(value) || value.trim() !== value) {
      return JSON.stringify(value);
    }
    return value;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    return value
      .map((item) => {
        if (item !== null && typeof item === "object") {
          const rendered = toYaml(item, indent + 1).trimStart();
          return `${pad}- ${rendered}`;
        }
        return `${pad}- ${toYaml(item, indent + 1)}`;
      })
      .join("\n");
  }
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length === 0) return "{}";
  return entries
    .map(([k, v]) => {
      const safeKey = /^[A-Za-z0-9_.-]+$/.test(k) ? k : JSON.stringify(k);
      if (v !== null && typeof v === "object" && (!Array.isArray(v) ? Object.keys(v).length > 0 : v.length > 0)) {
        return `${pad}${safeKey}:\n${toYaml(v, indent + 1)}`;
      }
      return `${pad}${safeKey}: ${toYaml(v, indent + 1)}`;
    })
    .join("\n");
}

const SAMPLE_YAML = `app: officeTools
version: 2
privacy:
  uploads: false
  offline: true
categories:
  - Documents
  - Images
  - Developer`;

export default function YamlJsonConverterTool() {
  const [mode, setMode] = useState<Mode>("yaml-to-json");
  const [input, setInput] = useState(SAMPLE_YAML);

  const result = useMemo(() => {
    if (!input.trim()) return { output: "", error: null };
    try {
      if (mode === "yaml-to-json") {
        const parsed = parseSimpleYaml(input);
        return { output: JSON.stringify(parsed, null, 2), error: null };
      }
      const parsed = JSON.parse(input);
      return { output: toYaml(parsed), error: null };
    } catch (err) {
      return { output: "", error: err instanceof Error ? err.message : "Conversion failed." };
    }
  }, [input, mode]);

  const flipDirection = () => {
    const nextMode: Mode = mode === "yaml-to-json" ? "json-to-yaml" : "yaml-to-json";
    if (result.output && !result.error) {
      setInput(result.output);
    }
    setMode(nextMode);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title={mode === "yaml-to-json" ? "YAML Input" : "JSON Input"}
        subtitle="Validate & convert locally in memory"
        actions={
          <div className="flex items-center gap-1.5">
            <Button size="sm" variant="outline" onClick={flipDirection}>
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>{mode === "yaml-to-json" ? "YAML → JSON" : "JSON → YAML"}</span>
            </Button>
            <ResetButton onReset={() => setInput("")} disabled={!input} />
          </div>
        }
      >
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="min-h-[340px] font-mono text-xs"
          placeholder={mode === "yaml-to-json" ? "Paste YAML config..." : "Paste JSON payload..."}
        />
      </ToolPanel>

      <ToolPanel
        title={mode === "yaml-to-json" ? "JSON Output" : "YAML Output"}
        actions={
          result.output && (
            <>
              <CopyButton text={result.output} />
              <DownloadButton
                label={mode === "yaml-to-json" ? "Save .json" : "Save .yaml"}
                onDownload={() =>
                  downloadText(result.output, mode === "yaml-to-json" ? "converted.json" : "converted.yaml")
                }
              />
            </>
          )
        }
      >
        {result.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
            {result.error}
          </div>
        ) : (
          <Textarea
            readOnly
            value={result.output}
            className="min-h-[340px] font-mono text-xs"
          />
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
