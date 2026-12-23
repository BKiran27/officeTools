"use client";

import React, { useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Select } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import {
  downloadCsvFile,
  exportWorkbookXlsx,
  parseSpreadsheetFile,
  type ParsedWorkbook,
} from "@/lib/spreadsheet-utils";

function normalizeDateCell(val: string): string {
  const s = val.trim();
  const iso = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(s);
  if (iso) return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;
  const dmy = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(s);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  return s;
}

export default function ExcelDataCleanerTool() {
  const [wb, setWb] = useState<ParsedWorkbook | null>(null);
  const [sheet, setSheet] = useState("");
  const [trimSpaces, setTrimSpaces] = useState(true);
  const [dropBlanks, setDropBlanks] = useState(true);
  const [dedupeRows, setDedupeRows] = useState(true);
  const [stdDates, setStdDates] = useState(false);
  const [textCase, setTextCase] = useState<"keep" | "lower" | "upper" | "title">("keep");

  const handleFile = async (files: File[]) => {
    const parsed = await parseSpreadsheetFile(files[0]);
    setWb(parsed);
    setSheet(parsed.sheetNames[0] || "");
  };

  const result = useMemo(() => {
    if (!wb || !sheet || !wb.sheets[sheet]) return null;
    const raw = wb.sheets[sheet];
    if (raw.length === 0) return null;

    const header = raw[0].map((c) => (trimSpaces ? c.trim().replace(/\s+/g, " ") : c));
    const body = raw.slice(1);
    let blankRemoved = 0;
    let dupesRemoved = 0;
    let emptyCells = 0;
    const seen = new Set<string>();
    const cleanedBody: string[][] = [];

    for (const r of body) {
      const cells = header.map((_, i) => {
        let val = String(r[i] ?? "");
        if (trimSpaces) val = val.trim().replace(/\s+/g, " ");
        if (stdDates) val = normalizeDateCell(val);
        if (textCase === "lower") val = val.toLowerCase();
        else if (textCase === "upper") val = val.toUpperCase();
        else if (textCase === "title") {
          val = val.replace(/\w\S*/g, (t) => t[0].toUpperCase() + t.slice(1).toLowerCase());
        }
        return val;
      });

      const isBlank = cells.every((c) => c.trim() === "");
      if (isBlank && dropBlanks) {
        blankRemoved++;
        continue;
      }

      const key = cells.join("\u0001");
      if (dedupeRows && seen.has(key)) {
        dupesRemoved++;
        continue;
      }
      seen.add(key);
      emptyCells += cells.filter((c) => c === "").length;
      cleanedBody.push(cells);
    }

    return {
      rows: [header, ...cleanedBody],
      originalCount: body.length,
      cleanedCount: cleanedBody.length,
      blankRemoved,
      dupesRemoved,
      emptyCells,
    };
  }, [wb, sheet, trimSpaces, dropBlanks, dedupeRows, stdDates, textCase]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Upload & Cleaning Rules"
        subtitle="Trim spaces, dedupe rows, standardize dates & detect missing cells"
        actions={<ResetButton onReset={() => { setWb(null); setSheet(""); }} disabled={!wb} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept=".xlsx,.xls,.ods,.csv"
            label={wb ? wb.fileName : "Drop Excel (.xlsx/.xls) or CSV file"}
            onFilesSelected={(f) => void handleFile(f)}
          />

          {wb && wb.sheetNames.length > 1 && (
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Worksheet</label>
              <Select value={sheet} onChange={(e) => setSheet(e.target.value)}>
                {wb.sheetNames.map((n) => <option key={n} value={n}>{n}</option>)}
              </Select>
            </div>
          )}

          <div className="space-y-2.5 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center justify-between">
              <span>Trim extra spaces &amp; collapse repeats</span>
              <Switch checked={trimSpaces} onCheckedChange={setTrimSpaces} />
            </div>
            <div className="flex items-center justify-between">
              <span>Remove completely blank rows</span>
              <Switch checked={dropBlanks} onCheckedChange={setDropBlanks} />
            </div>
            <div className="flex items-center justify-between">
              <span>Remove duplicate rows</span>
              <Switch checked={dedupeRows} onCheckedChange={setDedupeRows} />
            </div>
            <div className="flex items-center justify-between">
              <span>Standardize dates → YYYY-MM-DD</span>
              <Switch checked={stdDates} onCheckedChange={setStdDates} />
            </div>
            <div className="flex items-center justify-between gap-2 pt-1">
              <span>Normalize text case</span>
              <Select value={textCase} onChange={(e) => setTextCase(e.target.value as "keep" | "lower" | "upper" | "title")} className="w-36 text-xs">
                <option value="keep">Keep original</option>
                <option value="title">Title Case</option>
                <option value="upper">UPPERCASE</option>
                <option value="lower">lowercase</option>
              </Select>
            </div>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Cleaned Preview & Export"
        actions={
          result && (
            <>
              <DownloadButton label="CSV" onDownload={() => downloadCsvFile(result.rows, "cleaned-data.csv")} />
              <DownloadButton label="XLSX" onDownload={() => void exportWorkbookXlsx({ [sheet || "Cleaned"]: result.rows }, "cleaned-data.xlsx")} />
            </>
          )
        }
      >
        {!result ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-6 text-center text-xs text-zinc-500 dark:border-zinc-800">
            <Sparkles className="mb-2 h-7 w-7 text-zinc-400" />
            <span>Drop an Excel or CSV file to audit blank/duplicate rows and clean it locally.</span>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
              <div className="rounded-lg border border-zinc-200 p-2.5 dark:border-zinc-800">
                <p className="text-[10px] text-zinc-500">Rows Kept</p>
                <p className="font-mono text-sm font-bold">{result.cleanedCount} / {result.originalCount}</p>
              </div>
              <div className="rounded-lg border border-zinc-200 p-2.5 dark:border-zinc-800">
                <p className="text-[10px] text-zinc-500">Blank Removed</p>
                <p className="font-mono text-sm font-bold text-amber-600">{result.blankRemoved}</p>
              </div>
              <div className="rounded-lg border border-zinc-200 p-2.5 dark:border-zinc-800">
                <p className="text-[10px] text-zinc-500">Duplicates Cut</p>
                <p className="font-mono text-sm font-bold text-rose-600">{result.dupesRemoved}</p>
              </div>
              <div className="rounded-lg border border-zinc-200 p-2.5 dark:border-zinc-800">
                <p className="text-[10px] text-zinc-500">Missing Cells</p>
                <p className="font-mono text-sm font-bold">{result.emptyCells}</p>
              </div>
            </div>

            <div className="max-h-[320px] overflow-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-zinc-50 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                  <tr>
                    {result.rows[0].map((h, i) => (
                      <th key={i} className="whitespace-nowrap border-b border-zinc-200 px-2.5 py-2 text-left dark:border-zinc-800">
                        {h || `Col ${i + 1}`}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 font-mono text-[11px] dark:divide-zinc-800">
                  {result.rows.slice(1, 51).map((r, ri) => (
                    <tr key={ri}>
                      {r.map((c, ci) => (
                        <td key={ci} className="whitespace-nowrap px-2.5 py-1.5">
                          {c || <span className="text-zinc-300 dark:text-zinc-700">—</span>}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {result.rows.length > 51 && (
              <p className="text-[11px] text-zinc-500">Showing first 50 of {result.cleanedCount} cleaned rows (full dataset exported).</p>
            )}
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
