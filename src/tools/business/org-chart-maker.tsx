"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Textarea } from "@/components/ui/input";
import { DownloadButton } from "@/components/ui/action-buttons";
import { downloadBlob } from "@/lib/utils";

const SAMPLE = `CEO - Ananya Sharma
  CTO - Aarav Mehta
    Lead Engineer - Kabir Rao
    QA Manager - Meera Nair
  CFO - Vikram Patel
    Accountant - Neha Joshi`;

interface NodeItem { label: string; level: number; }

export default function OrgChartMakerTool() {
  const [text, setText] = useState(SAMPLE);

  const nodes = useMemo<NodeItem[]>(() => {
    return text
      .split("\n")
      .filter((l) => l.trim() !== "")
      .map((line) => ({
        level: Math.floor((line.search(/\S/) || 0) / 2),
        label: line.trim(),
      }));
  }, [text]);

  const svg = useMemo(() => {
    const rowH = 44;
    const h = 32 + nodes.length * rowH;
    const markup = nodes
      .map((n, i) => {
        const x = 24 + n.level * 48;
        const y = 20 + i * rowH;
        const connector = n.level > 0 ? `<path d="M${x - 28},${y - 22} V${y + 15} H${x}" fill="none" stroke="#94a3b8" stroke-width="1.5"/>` : "";
        return `${connector}<rect x="${x}" y="${y}" width="260" height="30" rx="8" fill="${n.level === 0 ? "#0f766e" : "#f0fdfa"}" stroke="${n.level === 0 ? "#0f766e" : "#5eead4"}" />
          <text x="${x + 12}" y="${y + 19}" font-size="11.5" font-weight="${n.level === 0 ? 700 : 600}" fill="${n.level === 0 ? "#ffffff" : "#115e59"}">${n.label.replace(/</g, "&lt;").slice(0, 34)}</text>`;
      })
      .join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 ${h}" style="background:#fff;font-family:Inter,sans-serif">${markup}</svg>`;
  }, [nodes]);

  return (
    <ToolGrid>
      <ToolPanel title="Reporting Hierarchy" subtitle="Indent each level with 2 spaces">
        <Textarea value={text} onChange={(e) => setText(e.target.value)} className="min-h-[280px] font-mono text-xs" />
      </ToolPanel>

      <ToolPanel title="Org Chart SVG" actions={<DownloadButton label="Save SVG" onDownload={() => downloadBlob(new Blob([svg], { type: "image/svg+xml" }), "org-chart.svg")} />}>
        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800" dangerouslySetInnerHTML={{ __html: svg }} />
      </ToolPanel>
    </ToolGrid>
  );
}
