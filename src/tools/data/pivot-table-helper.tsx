"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Select } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import {
  downloadCsvFile,
  exportWorkbookXlsx,
  parseSpreadsheetFile,
  rowsToObjects,
  type ParsedWorkbook,
} from "@/lib/spreadsheet-utils";

type AggFn = "SUM" | "COUNT" | "AVERAGE" | "MAX" | "MIN";

export default function PivotTableHelperTool() {
  const [wb, setWb] = useState<ParsedWorkbook | null>(null);
  const [sheet, setSheet] = useState("");
  const [rowField, setRowField] = useState("");
  const [valField, setValField] = useState("");
  const [agg, setAgg] = useState<AggFn>("SUM");

  const parsed = useMemo(() => {
    if (!wb || !sheet || !wb.sheets[sheet]) return { headers: [] as string[], records: [] as Record<string, string>[] };
    return rowsToObjects(wb.sheets[sheet]);
  }, [wb, sheet]);

  const pivotRows = useMemo(() => {
    const rf = rowField || parsed.headers[0] || "";
    const vf = valField || parsed.headers[1] || parsed.headers[0] || "";
    if (!rf || !vf) return [];

    const groups = new Map<string, number[]>();
    for (const r of parsed.records) {
      const key = r[rf] || "(blank)";
      const n = Number(String(r[vf] ?? "").replace(/[^0-9.-]/g, ""));
      const arr = groups.get(key) || [];
      arr.push(Number.isNaN(n) ? 0 : n);
      groups.set(key, arr);
    }

    const result: string[][] = [[rf, `${agg}(${vf})`, "Row Count"]];
    for (const [k, vals] of groups.entries()) {
      let metric = 0;
      if (agg === "COUNT") metric = vals.length;
      else if (agg === "SUM") metric = vals.reduce((a, b) => a + b, 0);
      else if (agg === "AVERAGE") metric = vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length);
      else if (agg === "MAX") metric = Math.max(...vals);
      else metric = Math.min(...vals);
      result.push([k, metric.toFixed(2).replace(/\.00$/, ""), String(vals.length)]);
    }
    return result;
  }, [parsed, rowField, valField, agg]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Pivot Table Configuration"
        subtitle="Group, aggregate & summarize rows locally"
        actions={<ResetButton onReset={() => { setWb(null); setSheet(""); }} disabled={!wb} />}
      >
        <div className="space-y-4 text-xs">
          <FileDropzone
            accept=".xlsx,.xls,.ods,.csv"
            label={wb ? wb.fileName : "Drop Excel or CSV file"}
            onFilesSelected={(f) =>
              void parseSpreadsheetFile(f[0]).then((p) => {
                setWb(p);
                const s = p.sheetNames[0] || "";
                setSheet(s);
                const h = rowsToObjects(p.sheets[s] || []).headers;
                setRowField(h[0] || "");
                setValField(h[1] || h[0] || "");
              })
            }
          />
          {parsed.headers.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Group By (Row)</label>
                <Select value={rowField} onChange={(e) => setRowField(e.target.value)}>
                  {parsed.headers.map((h) => <option key={h} value={h}>{h}</option>)}
                </Select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Value Column</label>
                <Select value={valField} onChange={(e) => setValField(e.target.value)}>
                  {parsed.headers.map((h) => <option key={h} value={h}>{h}</option>)}
                </Select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Aggregate</label>
                <Select value={agg} onChange={(e) => setAgg(e.target.value as AggFn)}>
                  <option value="SUM">SUM</option>
                  <option value="COUNT">COUNT</option>
                  <option value="AVERAGE">AVERAGE</option>
                  <option value="MAX">MAX</option>
                  <option value="MIN">MIN</option>
                </Select>
              </div>
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Pivot Summary Output"
        actions={
          pivotRows.length > 1 && (
            <>
              <DownloadButton label="CSV" onDownload={() => downloadCsvFile(pivotRows, "pivot-summary.csv")} />
              <DownloadButton label="XLSX" onDownload={() => void exportWorkbookXlsx({ PivotSummary: pivotRows }, "pivot-summary.xlsx")} />
            </>
          )
        }
      >
        {pivotRows.length > 1 && (
          <div className="max-h-[360px] overflow-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-zinc-50 dark:bg-zinc-900">
                <tr>
                  <th className="border-b border-zinc-200 px-3 py-2 text-left dark:border-zinc-800">{pivotRows[0][0]}</th>
                  <th className="border-b border-zinc-200 px-3 py-2 text-right dark:border-zinc-800">{pivotRows[0][1]}</th>
                  <th className="border-b border-zinc-200 px-3 py-2 text-right dark:border-zinc-800">{pivotRows[0][2]}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 font-mono dark:divide-zinc-800">
                {pivotRows.slice(1).map((r, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2 font-sans font-medium">{r[0]}</td>
                    <td className="px-3 py-2 text-right font-bold">{r[1]}</td>
                    <td className="px-3 py-2 text-right text-zinc-500">{r[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
