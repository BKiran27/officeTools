"use client";

import React, { useMemo, useState } from "react";
import { Columns3 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Input, Select } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import {
  downloadCsvFile,
  exportWorkbookXlsx,
  parseSpreadsheetFile,
  type ParsedWorkbook,
} from "@/lib/spreadsheet-utils";

export default function ColumnSplitterTool() {
  const [wb, setWb] = useState<ParsedWorkbook | null>(null);
  const [sheet, setSheet] = useState("");
  const [colIdx, setColIdx] = useState(0);
  const [delimiter, setDelimiter] = useState(",");

  const headers = useMemo(() => (wb && sheet ? wb.sheets[sheet]?.[0] || [] : []), [wb, sheet]);

  const result = useMemo(() => {
    if (!wb || !sheet || !wb.sheets[sheet] || !delimiter) return null;
    const raw = wb.sheets[sheet];
    if (raw.length === 0) return null;
    const srcHeader = raw[0][colIdx] || `Col ${colIdx + 1}`;
    const splitData = raw.slice(1).map((r) => String(r[colIdx] ?? "").split(delimiter).map((p) => p.trim()));
    const maxParts = Math.max(2, splitData.reduce((m, parts) => Math.max(m, parts.length), 2));
    const newCols = Array.from({ length: maxParts }, (_, i) => `${srcHeader}_Part${i + 1}`);
    const outHeader = [...raw[0], ...newCols];
    const outBody = raw.slice(1).map((r, ri) => [
      ...r,
      ...Array.from({ length: maxParts }, (_, pi) => splitData[ri][pi] ?? ""),
    ]);
    return { rows: [outHeader, ...outBody], maxParts };
  }, [wb, sheet, colIdx, delimiter]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Split Column Settings"
        subtitle="Split names, emails, addresses, or tags into separate columns"
        actions={<ResetButton onReset={() => { setWb(null); setSheet(""); }} disabled={!wb} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept=".xlsx,.xls,.ods,.csv"
            label={wb ? wb.fileName : "Drop Excel or CSV file"}
            onFilesSelected={(f) => void parseSpreadsheetFile(f[0]).then((p) => { setWb(p); setSheet(p.sheetNames[0] || ""); setColIdx(0); })}
          />
          {wb && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Column to Split</label>
                <Select value={String(colIdx)} onChange={(e) => setColIdx(Number(e.target.value))} className="text-xs">
                  {headers.map((h, i) => <option key={i} value={i}>{h || `Column ${i + 1}`}</option>)}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Delimiter</label>
                <Input value={delimiter} onChange={(e) => setDelimiter(e.target.value)} placeholder="e.g. , or space or -" className="font-mono text-xs" />
              </div>
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Split Preview"
        actions={
          result && (
            <>
              <DownloadButton label="CSV" onDownload={() => downloadCsvFile(result.rows, "split-columns.csv")} />
              <DownloadButton label="XLSX" onDownload={() => void exportWorkbookXlsx({ Split: result.rows }, "split-columns.xlsx")} />
            </>
          )
        }
      >
        {!result ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-6 text-center text-xs text-zinc-500 dark:border-zinc-800">
            <Columns3 className="mb-2 h-7 w-7 text-zinc-400" />
            <span>Upload a spreadsheet to split any column by comma, space, hyphen, or custom delimiter.</span>
          </div>
        ) : (
          <div className="max-h-[360px] overflow-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-zinc-50 dark:bg-zinc-900">
                <tr>{result.rows[0].map((h, i) => <th key={i} className="whitespace-nowrap border-b border-zinc-200 px-2.5 py-2 text-left dark:border-zinc-800">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 font-mono text-[11px] dark:divide-zinc-800">
                {result.rows.slice(1, 51).map((r, ri) => (
                  <tr key={ri}>{r.map((c, ci) => <td key={ci} className="whitespace-nowrap px-2.5 py-1.5">{c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
