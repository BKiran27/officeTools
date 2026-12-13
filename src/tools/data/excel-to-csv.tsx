"use client";

import React, { useState } from "react";
import { FileSpreadsheet, Loader2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { downloadText, formatBytes, stripFileExtension } from "@/lib/utils";

interface ParsedSheet {
  name: string;
  csv: string;
  json: string;
  rows: string[][];
}

export default function ExcelToCsvTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [sheets, setSheets] = useState<ParsedSheet[]>([]);
  const [activeSheetIdx, setActiveSheetIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleFilesSelected = async (files: File[]) => {
    const selected = files[0];
    setFile(selected);
    setError(null);
    setSheets([]);
    setLoading(true);

    try {
      const XLSX = await import("xlsx");
      const buf = await selected.arrayBuffer();
      const workbook = XLSX.read(buf, { type: "array" });

      const parsed: ParsedSheet[] = workbook.SheetNames.map((name) => {
        const ws = workbook.Sheets[name];
        const csv = XLSX.utils.sheet_to_csv(ws);
        const jsonObjects = XLSX.utils.sheet_to_json(ws);
        const rows = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 });
        return {
          name,
          csv,
          json: JSON.stringify(jsonObjects, null, 2),
          rows,
        };
      });

      setSheets(parsed);
      setActiveSheetIdx(0);
      toast({ title: `Loaded ${parsed.length} sheet(s)`, variant: "success" });
    } catch {
      setError("Could not parse Excel workbook. Ensure it is a valid .xlsx, .xls, or .ods file.");
    } finally {
      setLoading(false);
    }
  };

  const resetAll = () => {
    setFile(null);
    setSheets([]);
    setError(null);
  };

  const activeSheet = sheets[activeSheetIdx];

  return (
    <ToolGrid>
      <ToolPanel
        title="Excel Workbook Input"
        subtitle={file ? `${file.name} (${formatBytes(file.size)})` : "Supports .xlsx, .xls, and .ods"}
        actions={file && <ResetButton onReset={resetAll} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept=".xlsx,.xls,.ods,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
            onFilesSelected={handleFilesSelected}
            label="Drop an Excel file here or click to browse"
          />

          {loading && (
            <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              <Loader2 className="h-4 w-4 animate-spin text-teal-700 dark:text-teal-400" />
              <span>Reading workbook locally...</span>
            </div>
          )}

          {error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </div>
          )}

          {sheets.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Workbook Sheets ({sheets.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {sheets.map((s, idx) => (
                  <Button
                    key={s.name}
                    size="sm"
                    variant={idx === activeSheetIdx ? "primary" : "outline"}
                    onClick={() => setActiveSheetIdx(idx)}
                  >
                    {s.name} ({s.rows.length} rows)
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Sheet Preview & Export"
        subtitle={activeSheet ? `Sheet: ${activeSheet.name}` : "Converted CSV output"}
        actions={
          activeSheet &&
          file && (
            <div className="flex flex-wrap items-center gap-2">
              <CopyButton text={activeSheet.csv} label="Copy CSV" />
              <DownloadButton
                variant="primary"
                label="Download .csv"
                onDownload={() =>
                  downloadText(
                    activeSheet.csv,
                    `${stripFileExtension(file.name)}-${activeSheet.name}.csv`,
                    "text/csv;charset=utf-8"
                  )
                }
              />
              <DownloadButton
                label="Download .json"
                onDownload={() =>
                  downloadText(
                    activeSheet.json,
                    `${stripFileExtension(file.name)}-${activeSheet.name}.json`,
                    "application/json"
                  )
                }
              />
            </div>
          )
        }
      >
        {!activeSheet ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <FileSpreadsheet className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              No Excel file loaded
            </p>
            <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
              Upload an Excel workbook on the left to inspect sheets and export CSV locally.
            </p>
          </div>
        ) : (
          <div className="max-h-[420px] overflow-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
            <table className="w-full border-collapse text-left text-xs">
              <tbody>
                {activeSheet.rows.slice(0, 120).map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className={
                      rIdx === 0
                        ? "bg-zinc-50 font-semibold text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100"
                        : "border-t border-zinc-100 dark:border-zinc-800/80"
                    }
                  >
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-3 py-2">
                        {cell !== undefined && cell !== null ? String(cell) : ""}
                      </td>
                    ))}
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
