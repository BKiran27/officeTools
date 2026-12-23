"use client";

import React, { useMemo, useState } from "react";
import { GitMerge, Trash2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import {
  downloadCsvFile,
  exportWorkbookXlsx,
  parseSpreadsheetFile,
  rowsToObjects,
  type ParsedWorkbook,
} from "@/lib/spreadsheet-utils";

interface LoadedItem {
  id: string;
  wb: ParsedWorkbook;
  selectedSheet: string;
}

export default function ExcelSheetMergerTool() {
  const [items, setItems] = useState<LoadedItem[]>([]);
  const [dedupe, setDedupe] = useState(false);
  const [includeSource, setIncludeSource] = useState(true);

  const handleFiles = async (files: File[]) => {
    const parsed: LoadedItem[] = [];
    for (const f of files) {
      const wb = await parseSpreadsheetFile(f);
      parsed.push({ id: `${Date.now()}-${Math.random()}`, wb, selectedSheet: wb.sheetNames[0] || "" });
    }
    setItems((prev) => [...prev, ...parsed]);
  };

  const merged = useMemo(() => {
    if (items.length === 0) return null;
    const colSet = new Set<string>();
    const allRecords: Record<string, string>[] = [];

    for (const item of items) {
      const rows = item.wb.sheets[item.selectedSheet] || [];
      const { headers, records } = rowsToObjects(rows);
      headers.forEach((h) => colSet.add(h));
      for (const r of records) {
        allRecords.push(includeSource ? { _SourceFile: `${item.wb.fileName} (${item.selectedSheet})`, ...r } : r);
      }
    }

    const headers = includeSource ? ["_SourceFile", ...Array.from(colSet)] : Array.from(colSet);
    const seen = new Set<string>();
    const outputBody: string[][] = [];
    let skipped = 0;

    for (const rec of allRecords) {
      const row = headers.map((h) => rec[h] ?? "");
      const sig = (includeSource ? row.slice(1) : row).join("\u0001");
      if (dedupe && seen.has(sig)) {
        skipped++;
        continue;
      }
      seen.add(sig);
      outputBody.push(row);
    }

    return { headers, rows: [headers, ...outputBody], total: outputBody.length, skipped };
  }, [items, dedupe, includeSource]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Workbooks to Merge"
        subtitle="Handles mismatched columns & optional deduplication"
        actions={<ResetButton onReset={() => setItems([])} disabled={items.length === 0} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept=".xlsx,.xls,.ods,.csv"
            multiple
            label="Drop multiple Excel or CSV files"
            onFilesSelected={(f) => void handleFiles(f)}
          />

          <div className="space-y-2 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 text-xs dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center justify-between">
              <span>Remove duplicate rows across files</span>
              <Switch checked={dedupe} onCheckedChange={setDedupe} />
            </div>
            <div className="flex items-center justify-between">
              <span>Add _SourceFile column</span>
              <Switch checked={includeSource} onCheckedChange={setIncludeSource} />
            </div>
          </div>

          {items.length > 0 && (
            <ul className="space-y-2">
              {items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-800">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{item.wb.fileName}</p>
                    <select
                      value={item.selectedSheet}
                      onChange={(e) =>
                        setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, selectedSheet: e.target.value } : x)))
                      }
                      className="mt-1 rounded border border-zinc-200 bg-white px-1.5 py-0.5 text-[11px] dark:border-zinc-700 dark:bg-zinc-900"
                    >
                      {item.wb.sheetNames.map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}>
                    <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Merged Output"
        actions={
          merged && (
            <>
              <DownloadButton label="CSV" onDownload={() => downloadCsvFile(merged.rows, "merged-sheets.csv")} />
              <DownloadButton label="XLSX" onDownload={() => void exportWorkbookXlsx({ Merged: merged.rows }, "merged-sheets.xlsx")} />
            </>
          )
        }
      >
        {!merged ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-6 text-center text-xs text-zinc-500 dark:border-zinc-800">
            <GitMerge className="mb-2 h-7 w-7 text-zinc-400" />
            <span>Add 2 or more workbooks to combine their tables cleanly into one sheet.</span>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Combined <strong>{merged.total}</strong> rows across <strong>{merged.headers.length}</strong> columns
              {merged.skipped > 0 ? ` (${merged.skipped} duplicate rows removed).` : "."}
            </p>
            <div className="max-h-[340px] overflow-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-zinc-50 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                  <tr>
                    {merged.headers.map((h, i) => (
                      <th key={i} className="whitespace-nowrap border-b border-zinc-200 px-2.5 py-2 text-left dark:border-zinc-800">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 font-mono text-[11px] dark:divide-zinc-800">
                  {merged.rows.slice(1, 51).map((r, ri) => (
                    <tr key={ri}>
                      {r.map((c, ci) => <td key={ci} className="whitespace-nowrap px-2.5 py-1.5">{c}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
