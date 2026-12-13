"use client";

import React, { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { CopyButton, DownloadButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

const LATIN_SENTENCES = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
  "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
  "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
  "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
  "Curabitur pretium tincidunt lacus, nulla gravida orci a odio.",
  "Nullam varius, turpis et commodo pharetra, est eros bibendum elit, nec luctus magna felis sollicitudin mauris.",
  "Integer in mauris eu nibh euismod gravida.",
];

const OFFICE_SENTENCES = [
  "Streamline quarterly workflows with clear milestones and transparent ownership.",
  "Keep customer documents private by running lightweight checks directly on the client device.",
  "Align cross-functional stakeholders before finalizing sprint deliverables.",
  "Automate repetitive spreadsheet formatting so teams can focus on high-leverage analysis.",
  "Consistent spacing, legible typography, and calm interfaces reduce cognitive load.",
  "Document key architectural decisions with concise context and measurable outcomes.",
];

export default function LoremIpsumTool() {
  const [unit, setUnit] = useState<"paragraphs" | "sentences" | "words" | "list">("paragraphs");
  const [count, setCount] = useState(3);
  const [style, setStyle] = useState<"latin" | "office">("latin");
  const [wrapHtml, setWrapHtml] = useState(false);
  const [seed, setSeed] = useState(1);

  const output = useMemo(() => {
    const pool = style === "latin" ? LATIN_SENTENCES : OFFICE_SENTENCES;
    const safeCount = Math.max(1, Math.min(50, count || 1));
    const pickSentence = (idx: number) => pool[(idx + seed) % pool.length];

    if (unit === "words") {
      const words = pool
        .join(" ")
        .replace(/[.,]/g, "")
        .split(/\s+/);
      const out: string[] = [];
      for (let i = 0; i < safeCount; i++) {
        out.push(words[(i + seed * 3) % words.length]);
      }
      const joined = out.join(" ");
      return wrapHtml ? `<p>${joined}.</p>` : `${joined}.`;
    }

    if (unit === "sentences") {
      const list = Array.from({ length: safeCount }, (_, i) => pickSentence(i));
      const joined = list.join(" ");
      return wrapHtml ? `<p>${joined}</p>` : joined;
    }

    if (unit === "list") {
      const items = Array.from({ length: safeCount }, (_, i) => pickSentence(i));
      if (wrapHtml) {
        return `<ul>\n${items.map((x) => `  <li>${x}</li>`).join("\n")}\n</ul>`;
      }
      return items.map((x) => `• ${x}`).join("\n");
    }

    // paragraphs
    const paragraphs: string[] = [];
    for (let p = 0; p < safeCount; p++) {
      const sentenceCount = 4 + ((p + seed) % 2);
      const sentences: string[] = [];
      for (let s = 0; s < sentenceCount; s++) {
        sentences.push(pickSentence(p * 3 + s));
      }
      paragraphs.push(sentences.join(" "));
    }

    if (wrapHtml) {
      return paragraphs.map((p) => `<p>${p}</p>`).join("\n\n");
    }
    return paragraphs.join("\n\n");
  }, [unit, count, style, wrapHtml, seed]);

  return (
    <ToolGrid>
      <ToolPanel title="Generator Options" subtitle="Instant placeholder copy">
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="lorem-unit" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Unit
              </label>
              <Select
                id="lorem-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value as typeof unit)}
              >
                <option value="paragraphs">Paragraphs</option>
                <option value="sentences">Sentences</option>
                <option value="words">Words</option>
                <option value="list">Bullet List</option>
              </Select>
            </div>
            <div>
              <label htmlFor="lorem-count" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Quantity (1–50)
              </label>
              <Input
                id="lorem-count"
                type="number"
                min={1}
                max={50}
                value={count}
                onChange={(e) => setCount(Math.max(1, Math.min(50, parseInt(e.target.value, 10) || 1)))}
                className="font-mono"
              />
            </div>
          </div>

          <div>
            <label htmlFor="lorem-style" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Vocabulary Style
            </label>
            <Select
              id="lorem-style"
              value={style}
              onChange={(e) => setStyle(e.target.value as typeof style)}
            >
              <option value="latin">Classic Latin (Lorem Ipsum)</option>
              <option value="office">Modern Office / Product Copy</option>
            </Select>
          </div>

          <Switch
            checked={wrapHtml}
            onCheckedChange={setWrapHtml}
            label="Wrap in HTML tags"
            description="Output <p> or <ul><li> markup"
          />

          <Button onClick={() => setSeed((s) => s + 1)}>
            <RefreshCw className="h-4 w-4" />
            <span>Regenerate Variation</span>
          </Button>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Generated Text"
        subtitle={`${output.split(/\s+/).filter(Boolean).length} words`}
        actions={
          <div className="flex items-center gap-2">
            <CopyButton text={output} />
            <DownloadButton
              label="Download .txt"
              onDownload={() => downloadText(output, "placeholder-text.txt")}
            />
          </div>
        }
      >
        <Textarea
          readOnly
          value={output}
          className="min-h-[340px] bg-zinc-50 text-base leading-relaxed dark:bg-zinc-950"
          aria-label="Generated placeholder text"
        />
      </ToolPanel>
    </ToolGrid>
  );
}
