"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

type CaseMode =
  | "upper"
  | "lower"
  | "title"
  | "sentence"
  | "camel"
  | "pascal"
  | "snake"
  | "kebab"
  | "constant"
  | "alternating";

const MODES: { id: CaseMode; label: string }[] = [
  { id: "title", label: "Title Case" },
  { id: "sentence", label: "Sentence case" },
  { id: "upper", label: "UPPERCASE" },
  { id: "lower", label: "lowercase" },
  { id: "camel", label: "camelCase" },
  { id: "pascal", label: "PascalCase" },
  { id: "snake", label: "snake_case" },
  { id: "kebab", label: "kebab-case" },
  { id: "constant", label: "CONSTANT_CASE" },
  { id: "alternating", label: "aLtErNaTiNg" },
];

function splitWords(str: string): string[] {
  return str
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_\-]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function convertCase(input: string, mode: CaseMode): string {
  if (!input) return "";
  switch (mode) {
    case "upper":
      return input.toUpperCase();
    case "lower":
      return input.toLowerCase();
    case "title":
      return input
        .toLowerCase()
        .replace(/\b([a-z])/g, (_, ch: string) => ch.toUpperCase());
    case "sentence":
      return input
        .toLowerCase()
        .replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g, (m) => m.toUpperCase());
    case "camel":
      return input
        .split(/\r?\n/)
        .map((line) => {
          const words = splitWords(line);
          return words
            .map((w, i) =>
              i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
            )
            .join("");
        })
        .join("\n");
    case "pascal":
      return input
        .split(/\r?\n/)
        .map((line) =>
          splitWords(line)
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
            .join("")
        )
        .join("\n");
    case "snake":
      return input
        .split(/\r?\n/)
        .map((line) => splitWords(line).map((w) => w.toLowerCase()).join("_"))
        .join("\n");
    case "kebab":
      return input
        .split(/\r?\n/)
        .map((line) => splitWords(line).map((w) => w.toLowerCase()).join("-"))
        .join("\n");
    case "constant":
      return input
        .split(/\r?\n/)
        .map((line) => splitWords(line).map((w) => w.toUpperCase()).join("_"))
        .join("\n");
    case "alternating":
      return Array.from(input)
        .map((ch, idx) => (idx % 2 === 0 ? ch.toLowerCase() : ch.toUpperCase()))
        .join("");
  }
}

export default function CaseConverterTool() {
  const [input, setInput] = useState("hello world from officeTools");
  const [mode, setMode] = useState<CaseMode>("title");

  const output = useMemo(() => convertCase(input, mode), [input, mode]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Input Text"
        subtitle="Select target casing style below"
        actions={<ResetButton onReset={() => setInput("")} disabled={!input} />}
      >
        <div className="space-y-4">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type or paste text to convert..."
            className="min-h-[240px] text-base"
            aria-label="Source text"
          />
          <div className="flex flex-wrap gap-2">
            {MODES.map((m) => (
              <Button
                key={m.id}
                size="sm"
                variant={mode === m.id ? "primary" : "outline"}
                onClick={() => setMode(m.id)}
              >
                {m.label}
              </Button>
            ))}
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Converted Output"
        subtitle={MODES.find((m) => m.id === mode)?.label}
        actions={
          <div className="flex items-center gap-2">
            <CopyButton text={output} />
            <DownloadButton
              label="Download .txt"
              disabled={!output}
              onDownload={() => downloadText(output, `converted-${mode}.txt`)}
            />
          </div>
        }
      >
        <Textarea
          readOnly
          value={output}
          placeholder="Converted output will appear here..."
          className="min-h-[320px] bg-zinc-50 text-base dark:bg-zinc-950"
          aria-label="Converted text output"
        />
      </ToolPanel>
    </ToolGrid>
  );
}
