"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import {
  downloadCsvFile,
  exportWorkbookXlsx,
  parseSpreadsheetFile,
  type ParsedWorkbook,
} from "@/lib/spreadsheet-utils";

export default function ColumnMergerTool() {
  const [wb, setWb] = useState<ParsedWorkbook | null>(null);
  const [sheet, setSheet] = useState("");
  const [selected, setSelected] = useState<number[]>([0, 1]);
  const [separator, setSeparator] = useState(" ");
  const [newColName, setNewColName] = useState("Merged");
  const [skipEmpty, setSkipEmpty] = useState(true);

  const headers = useMemo(() => (wb && sheet ? wb.sheets[sheet]?.[0] || [] : []), [wb, sheet]);

  const toggleCol = (idx: number) => {
    setSelected((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]));
  };

  const result = useMemo(() => {
    if (!wb || !sheet || !wb.sheets[sheet] || selected.length === 0) return null;
    const raw = wb.sheets[sheet];
    if (raw.length === 0) return null;
    const outHeader = [...raw[0], newColName || "Merged"];
    const outBody = raw.slice(1).map((r) => {
      const parts = selected.map((idx) => String(r[idx] ?? "").trim());
      const joined = (skipEmpty ? parts.filter(Boolean) : parts).join(separator);
      return [...r, joined];
    });
    return [outHeader, ...outBody];
  }, [wb, sheet, selected, separator, newColName, skipEmpty]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Merge Columns"
        subtitle="Combine First + Last Name, Address lines, or codes"
        actions={<ResetButton onReset={() => { setWb(null); setSheet(""); }} disabled={!wb} />}
      >
        <div className="space-y-4 text-xs">
          <FileDropzone
            accept=".xlsx,.xls,.ods,.csv"
            label={wb ? wb.fileName : "Drop Excel or CSV file"}
            onFilesSelected={(f) =>
              void parseSpreadsheetFile(f[0]).then((p) => {
                setWb(p);
                const first = p.sheetNames[0] || "";
                setSheet(first);
                setSelected((p.sheets[first]?.[0] || []).length >= 2 ? [0, 1] : [0]);
              })
            }
          />
          {headers.length > 0 && (
            <>
              <div className="flex flex-wrap gap-1.5">
                {headers.map((h, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => toggleCol(i)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                      selected.includes(i)
                        ? "border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-200"
                        : "border-zinc-200 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400"
                    }`}
                  >
                    {h || `Col ${i + 1}`}
                  </button>
                ))}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">New Column Name</label>
                  <Input value={newColName} onChange={(e) => setNewColName(e.target.value)} className="text-xs" />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Separator</label>
                  <Input value={separator} onChange={(e) => setSeparator(e.target.value)} className="font-mono text-xs" />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span>Skip blank values</span>
                <Switch checked={skipEmpty} onCheckedChange={setSkipEmpty} />
              </div>
            </>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Merged Preview"
        actions={
          result && (
            <>
              <DownloadButton label="CSV" onDownload={() => downloadCsvFile(result, "merged-columns.csv")} />
              <DownloadButton label="XLSX" onDownload={() => void exportWorkbookXlsx({ Merged: result }, "merged-columns.xlsx")} />
            </>
          )
        }
      >
        {result && (
          <div className="max-h-[360px] overflow-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-zinc-50 dark:bg-zinc-900">
                <tr>{result[0].map((h, i) => <th key={i} className="whitespace-nowrap border-b border-zinc-200 px-2.5 py-2 text-left dark:border-zinc-800">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 font-mono text-[11px] dark:divide-zinc-800">
                {result.slice(1, 51).map((r, ri) => (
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
