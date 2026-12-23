"use client";

import React, { useMemo, useState } from "react";
import { BarChart3 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Select } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { parseSpreadsheetFile, rowsToObjects, type ParsedWorkbook } from "@/lib/spreadsheet-utils";
import { downloadBlob } from "@/lib/utils";

const COLORS = ["#0f766e", "#14b8a6", "#0284c7", "#6366f1", "#f59e0b", "#e11d48", "#8b5cf6", "#10b981"];

export default function CsvDataVisualizerTool() {
  const [wb, setWb] = useState<ParsedWorkbook | null>(null);
  const [sheet, setSheet] = useState("");
  const [labelCol, setLabelCol] = useState("");
  const [valCol, setValCol] = useState("");
  const [chartType, setChartType] = useState<"bar" | "line" | "pie">("bar");

  const parsed = useMemo(() => {
    if (!wb || !sheet || !wb.sheets[sheet]) return { headers: [] as string[], records: [] as Record<string, string>[] };
    return rowsToObjects(wb.sheets[sheet]);
  }, [wb, sheet]);

  const series = useMemo(() => {
    const lx = labelCol || parsed.headers[0] || "";
    const vy = valCol || parsed.headers[1] || parsed.headers[0] || "";
    if (!lx || !vy) return [];
    const grouped = new Map<string, number>();
    for (const r of parsed.records) {
      const k = r[lx] || "(blank)";
      const n = Number(String(r[vy] ?? "").replace(/[^0-9.-]/g, "")) || 0;
      grouped.set(k, (grouped.get(k) || 0) + n);
    }
    return Array.from(grouped.entries()).map(([label, value]) => ({ label, value })).slice(0, 12);
  }, [parsed, labelCol, valCol]);

  const stats = useMemo(() => {
    if (series.length === 0) return null;
    const vals = series.map((s) => s.value);
    const sum = vals.reduce((a, b) => a + b, 0);
    return { sum, avg: sum / vals.length, max: Math.max(...vals), min: Math.min(...vals) };
  }, [series]);

  const svgMarkup = useMemo(() => {
    if (series.length === 0) return "";
    const maxVal = Math.max(1, ...series.map((s) => s.value));
    if (chartType === "pie") {
      const total = Math.max(1, series.reduce((a, b) => a + Math.max(0, b.value), 0));
      let angle = -Math.PI / 2;
      const paths = series.map((s, i) => {
        const slice = (Math.max(0, s.value) / total) * Math.PI * 2;
        const x1 = 150 + 110 * Math.cos(angle);
        const y1 = 140 + 110 * Math.sin(angle);
        angle += slice;
        const x2 = 150 + 110 * Math.cos(angle);
        const y2 = 140 + 110 * Math.sin(angle);
        const large = slice > Math.PI ? 1 : 0;
        return `<path d="M150,140 L${x1},${y1} A110,110 0 ${large},1 ${x2},${y2} Z" fill="${COLORS[i % COLORS.length]}" />`;
      });
      const legend = series.map((s, i) => `<rect x="290" y="${26 + i * 20}" width="10" height="10" rx="2" fill="${COLORS[i % COLORS.length]}" /><text x="306" y="${35 + i * 20}" font-size="11" fill="#3f3f46">${s.label.slice(0, 18)}: ${s.value.toFixed(0)}</text>`);
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 280" style="background:#fff;font-family:Inter,sans-serif">${paths.join("")}${legend.join("")}</svg>`;
    }

    const barW = Math.max(16, Math.floor(380 / series.length) - 8);
    if (chartType === "line") {
      const pts = series.map((s, i) => {
        const x = 55 + (series.length > 1 ? (i * 390) / (series.length - 1) : 195);
        const y = 220 - (Math.max(0, s.value) / maxVal) * 180;
        return `${x},${y}`;
      });
      const dots = series.map((s, i) => {
        const x = 55 + (series.length > 1 ? (i * 390) / (series.length - 1) : 195);
        const y = 220 - (Math.max(0, s.value) / maxVal) * 180;
        return `<circle cx="${x}" cy="${y}" r="4" fill="#0f766e" /><text x="${x}" y="242" font-size="9" text-anchor="middle" fill="#52525b">${s.label.slice(0, 7)}</text>`;
      });
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 270" style="background:#fff;font-family:Inter,sans-serif"><line x1="45" y1="220" x2="460" y2="220" stroke="#e4e4e7"/><polyline fill="none" stroke="#0f766e" stroke-width="2.5" points="${pts.join(" ")}" />${dots.join("")}</svg>`;
    }

    const bars = series.map((s, i) => {
      const h = (Math.max(0, s.value) / maxVal) * 180;
      const x = 50 + i * (390 / series.length);
      const y = 220 - h;
      return `<rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="4" fill="${COLORS[i % COLORS.length]}" /><text x="${x + barW / 2}" y="240" font-size="9" text-anchor="middle" fill="#52525b">${s.label.slice(0, 7)}</text><text x="${x + barW / 2}" y="${y - 4}" font-size="9" text-anchor="middle" fill="#18181b">${Math.round(s.value)}</text>`;
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 270" style="background:#fff;font-family:Inter,sans-serif"><line x1="45" y1="220" x2="460" y2="220" stroke="#e4e4e7"/>${bars.join("")}</svg>`;
  }, [series, chartType]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Chart Data Source"
        subtitle="Render Bar, Line, or Pie charts directly from CSV / Excel"
        actions={<ResetButton onReset={() => { setWb(null); setSheet(""); }} disabled={!wb} />}
      >
        <div className="space-y-4 text-xs">
          <FileDropzone
            accept=".csv,.xlsx,.xls,.ods"
            label={wb ? wb.fileName : "Drop CSV or Excel file"}
            onFilesSelected={(f) =>
              void parseSpreadsheetFile(f[0]).then((p) => {
                setWb(p);
                const s = p.sheetNames[0] || "";
                setSheet(s);
                const h = rowsToObjects(p.sheets[s] || []).headers;
                setLabelCol(h[0] || "");
                setValCol(h[1] || h[0] || "");
              })
            }
          />
          {parsed.headers.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Category (X)</label>
                <Select value={labelCol} onChange={(e) => setLabelCol(e.target.value)}>
                  {parsed.headers.map((h) => <option key={h} value={h}>{h}</option>)}
                </Select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Value (Y)</label>
                <Select value={valCol} onChange={(e) => setValCol(e.target.value)}>
                  {parsed.headers.map((h) => <option key={h} value={h}>{h}</option>)}
                </Select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Chart Type</label>
                <Select value={chartType} onChange={(e) => setChartType(e.target.value as "bar" | "line" | "pie")}>
                  <option value="bar">Bar Chart</option>
                  <option value="line">Line Chart</option>
                  <option value="pie">Pie Chart</option>
                </Select>
              </div>
            </div>
          )}

          {stats && (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-lg border border-zinc-200 p-2 dark:border-zinc-800"><p className="text-[10px] text-zinc-500">Sum</p><p className="font-mono font-bold">{stats.sum.toLocaleString(undefined, { maximumFractionDigits: 1 })}</p></div>
              <div className="rounded-lg border border-zinc-200 p-2 dark:border-zinc-800"><p className="text-[10px] text-zinc-500">Average</p><p className="font-mono font-bold">{stats.avg.toLocaleString(undefined, { maximumFractionDigits: 1 })}</p></div>
              <div className="rounded-lg border border-zinc-200 p-2 dark:border-zinc-800"><p className="text-[10px] text-zinc-500">Max</p><p className="font-mono font-bold">{stats.max.toLocaleString()}</p></div>
              <div className="rounded-lg border border-zinc-200 p-2 dark:border-zinc-800"><p className="text-[10px] text-zinc-500">Min</p><p className="font-mono font-bold">{stats.min.toLocaleString()}</p></div>
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Chart Output"
        actions={
          svgMarkup && (
            <DownloadButton label="Save SVG" onDownload={() => downloadBlob(new Blob([svgMarkup], { type: "image/svg+xml" }), "officetools-chart.svg")} />
          )
        }
      >
        {!svgMarkup ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-6 text-center text-xs text-zinc-500 dark:border-zinc-800">
            <BarChart3 className="mb-2 h-8 w-8 text-zinc-400" />
            <span>Drop any CSV/Excel sheet with labels and numeric columns to plot a chart locally.</span>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white p-2 dark:border-zinc-800" dangerouslySetInnerHTML={{ __html: svgMarkup }} />
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
