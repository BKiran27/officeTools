"use client";

import React, { useMemo, useState } from "react";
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

export default function SpreadsheetFormatterTool() {
  const [wb, setWb] = useState<ParsedWorkbook | null>(null);
  const [sheet, setSheet] = useState("");
  const [headerStyle, setHeaderStyle] = useState<"keep" | "upper" | "title" | "snake">("title");
  const [decimals, setDecimals] = useState<"keep" | "0" | "2">("2");
  const [trimValues, setTrimValues] = useState(true);
  const [currencyPrefix, setCurrencyPrefix] = useState("");

  const formatted = useMemo(() => {
    if (!wb || !sheet || !wb.sheets[sheet] || wb.sheets[sheet].length === 0) return null;
    const raw = wb.sheets[sheet];
    const header = raw[0].map((h) => {
      const s = h.trim();
      if (headerStyle === "upper") return s.toUpperCase();
      if (headerStyle === "snake") return s.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
      if (headerStyle === "title") return s.replace(/\w\S*/g, (t) => t[0].toUpperCase() + t.slice(1).toLowerCase());
      return s;
    });

    const body = raw.slice(1).map((r) =>
      r.map((cell) => {
        const val = trimValues ? String(cell ?? "").trim() : String(cell ?? "");
        const num = Number(val.replace(/,/g, ""));
        if (val !== "" && !Number.isNaN(num) && /^-?\d[\d,]*(\.\d+)?$/.test(val) && decimals !== "keep") {
          const fmt = num.toFixed(Number(decimals));
          return currencyPrefix ? `${currencyPrefix}${fmt}` : fmt;
        }
        return val;
      })
    );
    return [header, ...body];
  }, [wb, sheet, headerStyle, decimals, trimValues, currencyPrefix]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Formatting Rules"
        subtitle="Standardize headers, decimal precision & currency prefixes"
        actions={<ResetButton onReset={() => { setWb(null); setSheet(""); }} disabled={!wb} />}
      >
        <div className="space-y-4 text-xs">
          <FileDropzone
            accept=".xlsx,.xls,.ods,.csv"
            label={wb ? wb.fileName : "Drop Excel or CSV file"}
            onFilesSelected={(f) => void parseSpreadsheetFile(f[0]).then((p) => { setWb(p); setSheet(p.sheetNames[0] || ""); })}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Header Style</label>
              <Select value={headerStyle} onChange={(e) => setHeaderStyle(e.target.value as "keep" | "upper" | "title" | "snake")}>
                <option value="title">Title Case</option>
                <option value="upper">UPPERCASE</option>
                <option value="snake">snake_case</option>
                <option value="keep">Keep Original</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Number Decimals</label>
              <Select value={decimals} onChange={(e) => setDecimals(e.target.value as "keep" | "0" | "2")}>
                <option value="2">2 decimal places</option>
                <option value="0">Whole numbers</option>
                <option value="keep">Keep original</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Number Prefix</label>
              <Select value={currencyPrefix} onChange={(e) => setCurrencyPrefix(e.target.value)}>
                <option value="">None</option>
                <option value="₹">INR (₹)</option>
                <option value="$">USD ($)</option>
                <option value="€">EUR (€)</option>
              </Select>
            </div>
            <div className="flex items-center justify-between pt-5">
              <span>Trim whitespace</span>
              <Switch checked={trimValues} onCheckedChange={setTrimValues} />
            </div>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Formatted Preview"
        actions={
          formatted && (
            <>
              <DownloadButton label="CSV" onDownload={() => downloadCsvFile(formatted, "formatted-sheet.csv")} />
              <DownloadButton label="XLSX" onDownload={() => void exportWorkbookXlsx({ Formatted: formatted }, "formatted-sheet.xlsx")} />
            </>
          )
        }
      >
        {formatted && (
          <div className="max-h-[360px] overflow-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-zinc-50 dark:bg-zinc-900">
                <tr>{formatted[0].map((h, i) => <th key={i} className="whitespace-nowrap border-b border-zinc-200 px-2.5 py-2 text-left dark:border-zinc-800">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 font-mono text-[11px] dark:divide-zinc-800">
                {formatted.slice(1, 51).map((r, ri) => (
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
