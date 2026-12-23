"use client";

import React, { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import {
  downloadCsvFile,
  exportWorkbookXlsx,
  parseSpreadsheetFile,
  type ParsedWorkbook,
} from "@/lib/spreadsheet-utils";

interface Rule {
  id: string;
  find: string;
  replace: string;
}

export default function SpreadsheetBulkFindReplaceTool() {
  const [wb, setWb] = useState<ParsedWorkbook | null>(null);
  const [sheet, setSheet] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [wholeCell, setWholeCell] = useState(false);
  const [rules, setRules] = useState<Rule[]>([
    { id: "1", find: "N/A", replace: "" },
    { id: "2", find: "IN", replace: "India" },
  ]);

  const result = useMemo(() => {
    if (!wb || !sheet || !wb.sheets[sheet]) return null;
    const raw = wb.sheets[sheet];
    let replacements = 0;

    const updated = raw.map((row) =>
      row.map((cell) => {
        let val = String(cell ?? "");
        for (const r of rules) {
          if (!r.find) continue;
          if (wholeCell) {
            const match = caseSensitive ? val === r.find : val.toLowerCase() === r.find.toLowerCase();
            if (match) {
              val = r.replace;
              replacements++;
            }
          } else {
            const escaped = r.find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const rx = new RegExp(escaped, caseSensitive ? "g" : "gi");
            if (rx.test(val)) {
              const matches = val.match(rx)?.length || 0;
              replacements += matches;
              val = val.replace(rx, r.replace);
            }
          }
        }
        return val;
      })
    );
    return { rows: updated, replacements };
  }, [wb, sheet, rules, caseSensitive, wholeCell]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Bulk Find & Replace Rules"
        subtitle="Apply multiple text replacements across an entire sheet at once"
        actions={<ResetButton onReset={() => { setWb(null); setSheet(""); }} disabled={!wb} />}
      >
        <div className="space-y-4 text-xs">
          <FileDropzone
            accept=".xlsx,.xls,.ods,.csv"
            label={wb ? wb.fileName : "Drop Excel or CSV file"}
            onFilesSelected={(f) => void parseSpreadsheetFile(f[0]).then((p) => { setWb(p); setSheet(p.sheetNames[0] || ""); })}
          />
          <div className="flex flex-wrap gap-5">
            <label className="inline-flex items-center gap-2"><Switch checked={caseSensitive} onCheckedChange={setCaseSensitive} /><span>Case sensitive</span></label>
            <label className="inline-flex items-center gap-2"><Switch checked={wholeCell} onCheckedChange={setWholeCell} /><span>Whole cell match</span></label>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold uppercase tracking-wider text-zinc-500">Rules</span>
              <Button size="sm" variant="outline" onClick={() => setRules((prev) => [...prev, { id: String(Date.now()), find: "", replace: "" }])}>
                <Plus className="h-3.5 w-3.5" /><span>Add Rule</span>
              </Button>
            </div>
            {rules.map((r) => (
              <div key={r.id} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                <Input value={r.find} onChange={(e) => setRules((prev) => prev.map((x) => (x.id === r.id ? { ...x, find: e.target.value } : x)))} placeholder="Find..." className="text-xs" />
                <Input value={r.replace} onChange={(e) => setRules((prev) => prev.map((x) => (x.id === r.id ? { ...x, replace: e.target.value } : x)))} placeholder="Replace with..." className="text-xs" />
                <Button size="icon" variant="ghost" onClick={() => setRules((prev) => prev.filter((x) => x.id !== r.id))}>
                  <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Updated Preview"
        actions={
          result && (
            <>
              <DownloadButton label="CSV" onDownload={() => downloadCsvFile(result.rows, "replaced.csv")} />
              <DownloadButton label="XLSX" onDownload={() => void exportWorkbookXlsx({ Updated: result.rows }, "replaced.xlsx")} />
            </>
          )
        }
      >
        {result && (
          <div className="space-y-3">
            <p className="rounded-lg border border-teal-200 bg-teal-50/70 px-3 py-2 text-xs text-teal-900 dark:border-teal-900/60 dark:bg-teal-950/30 dark:text-teal-200">
              Applied <strong>{result.replacements}</strong> cell replacement{result.replacements === 1 ? "" : "s"}.
            </p>
            <div className="max-h-[340px] overflow-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-zinc-50 dark:bg-zinc-900">
                  <tr>{result.rows[0]?.map((h, i) => <th key={i} className="whitespace-nowrap border-b border-zinc-200 px-2.5 py-2 text-left dark:border-zinc-800">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 font-mono text-[11px] dark:divide-zinc-800">
                  {result.rows.slice(1, 51).map((r, ri) => (
                    <tr key={ri}>{r.map((c, ci) => <td key={ci} className="whitespace-nowrap px-2.5 py-1.5">{c}</td>)}</tr>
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
