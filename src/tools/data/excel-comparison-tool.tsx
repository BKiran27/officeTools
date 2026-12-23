"use client";

import React, { useMemo, useState } from "react";
import { GitCompare } from "lucide-react";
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

interface DiffEntry {
  status: "Added" | "Removed" | "Modified";
  key: string;
  detail: string;
}

export default function ExcelComparisonTool() {
  const [wbA, setWbA] = useState<ParsedWorkbook | null>(null);
  const [wbB, setWbB] = useState<ParsedWorkbook | null>(null);
  const [sheetA, setSheetA] = useState("");
  const [sheetB, setSheetB] = useState("");
  const [keyCol, setKeyCol] = useState("");

  const headersA = useMemo(() => {
    if (!wbA || !sheetA || !wbA.sheets[sheetA]) return [];
    return rowsToObjects(wbA.sheets[sheetA]).headers;
  }, [wbA, sheetA]);

  const diff = useMemo(() => {
    if (!wbA || !wbB || !sheetA || !sheetB) return null;
    const objA = rowsToObjects(wbA.sheets[sheetA] || []);
    const objB = rowsToObjects(wbB.sheets[sheetB] || []);
    const effectiveKey = keyCol || objA.headers[0] || "";
    if (!effectiveKey) return null;

    const allCols = Array.from(new Set([...objA.headers, ...objB.headers]));
    const mapA = new Map<string, Record<string, string>>();
    const mapB = new Map<string, Record<string, string>>();

    objA.records.forEach((r, idx) => mapA.set(r[effectiveKey] || `ROW_${idx + 1}`, r));
    objB.records.forEach((r, idx) => mapB.set(r[effectiveKey] || `ROW_${idx + 1}`, r));

    const entries: DiffEntry[] = [];
    let added = 0;
    let removed = 0;
    let modified = 0;

    for (const [k, recB] of mapB.entries()) {
      const recA = mapA.get(k);
      if (!recA) {
        added++;
        entries.push({ status: "Added", key: k, detail: "New row in File B" });
      } else {
        const changes: string[] = [];
        for (const col of allCols) {
          if ((recA[col] ?? "") !== (recB[col] ?? "")) {
            changes.push(`${col}: "${recA[col] ?? ""}" → "${recB[col] ?? ""}"`);
          }
        }
        if (changes.length > 0) {
          modified++;
          entries.push({ status: "Modified", key: k, detail: changes.join("; ") });
        }
      }
    }
    for (const k of mapA.keys()) {
      if (!mapB.has(k)) {
        removed++;
        entries.push({ status: "Removed", key: k, detail: "Missing in File B" });
      }
    }

    return { entries, added, removed, modified, effectiveKey };
  }, [wbA, wbB, sheetA, sheetB, keyCol]);

  const exportRows = diff
    ? [["Status", `Key (${diff.effectiveKey})`, "Change Details"], ...diff.entries.map((e) => [e.status, e.key, e.detail])]
    : [];

  return (
    <ToolGrid>
      <ToolPanel
        title="Compare Two Workbooks"
        subtitle="Detect added, removed & modified rows by key column"
        actions={<ResetButton onReset={() => { setWbA(null); setWbB(null); setSheetA(""); setSheetB(""); setKeyCol(""); }} disabled={!wbA && !wbB} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept=".xlsx,.xls,.ods,.csv"
            label={wbA ? `File A: ${wbA.fileName}` : "Drop Original Workbook (A)"}
            onFilesSelected={(f) => void parseSpreadsheetFile(f[0]).then((p) => { setWbA(p); setSheetA(p.sheetNames[0] || ""); })}
          />
          {wbA && (
            <Select value={sheetA} onChange={(e) => setSheetA(e.target.value)} className="text-xs">
              {wbA.sheetNames.map((n) => <option key={n} value={n}>Sheet A: {n}</option>)}
            </Select>
          )}
          <FileDropzone
            accept=".xlsx,.xls,.ods,.csv"
            label={wbB ? `File B: ${wbB.fileName}` : "Drop Updated Workbook (B)"}
            onFilesSelected={(f) => void parseSpreadsheetFile(f[0]).then((p) => { setWbB(p); setSheetB(p.sheetNames[0] || ""); })}
          />
          {wbB && (
            <Select value={sheetB} onChange={(e) => setSheetB(e.target.value)} className="text-xs">
              {wbB.sheetNames.map((n) => <option key={n} value={n}>Sheet B: {n}</option>)}
            </Select>
          )}
          {headersA.length > 0 && (
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Unique Key Column</label>
              <Select value={keyCol || headersA[0]} onChange={(e) => setKeyCol(e.target.value)} className="text-xs">
                {headersA.map((h) => <option key={h} value={h}>{h}</option>)}
              </Select>
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Comparison Summary & Diff Report"
        actions={
          diff && diff.entries.length > 0 && (
            <>
              <DownloadButton label="CSV" onDownload={() => downloadCsvFile(exportRows, "excel-diff-report.csv")} />
              <DownloadButton label="XLSX" onDownload={() => void exportWorkbookXlsx({ DiffReport: exportRows }, "excel-diff-report.xlsx")} />
            </>
          )
        }
      >
        {!diff ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-6 text-center text-xs text-zinc-500 dark:border-zinc-800">
            <GitCompare className="mb-2 h-7 w-7 text-zinc-400" />
            <span>Upload File A and File B to compare every cell locally.</span>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-2.5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                <p className="text-[10px] text-emerald-700 dark:text-emerald-300">Added</p>
                <p className="font-mono text-base font-bold text-emerald-800 dark:text-emerald-200">+{diff.added}</p>
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 dark:border-amber-900/60 dark:bg-amber-950/30">
                <p className="text-[10px] text-amber-700 dark:text-amber-300">Modified</p>
                <p className="font-mono text-base font-bold text-amber-800 dark:text-amber-200">~{diff.modified}</p>
              </div>
              <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-2.5 dark:border-rose-900/60 dark:bg-rose-950/30">
                <p className="text-[10px] text-rose-700 dark:text-rose-300">Removed</p>
                <p className="font-mono text-base font-bold text-rose-800 dark:text-rose-200">−{diff.removed}</p>
              </div>
            </div>

            {diff.entries.length === 0 ? (
              <p className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-center text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300">
                Both sheets are completely identical!
              </p>
            ) : (
              <div className="max-h-[340px] overflow-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-zinc-50 text-zinc-500 dark:bg-zinc-900">
                    <tr>
                      <th className="px-2.5 py-2 text-left">Status</th>
                      <th className="px-2.5 py-2 text-left">Key</th>
                      <th className="px-2.5 py-2 text-left">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 text-[11px] dark:divide-zinc-800">
                    {diff.entries.slice(0, 150).map((e, i) => (
                      <tr key={i}>
                        <td className="px-2.5 py-1.5 font-semibold">
                          <span className={e.status === "Added" ? "text-emerald-600" : e.status === "Removed" ? "text-rose-600" : "text-amber-600"}>
                            {e.status}
                          </span>
                        </td>
                        <td className="px-2.5 py-1.5 font-mono">{e.key}</td>
                        <td className="px-2.5 py-1.5 text-zinc-600 dark:text-zinc-400">{e.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
