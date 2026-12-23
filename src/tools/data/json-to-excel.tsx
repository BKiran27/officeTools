"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Textarea } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadCsvFile, exportWorkbookXlsx } from "@/lib/spreadsheet-utils";

function flatten(obj: unknown, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  if (obj && typeof obj === "object" && !Array.isArray(obj)) {
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      const key = prefix ? `${prefix}.${k}` : k;
      if (v && typeof v === "object" && !Array.isArray(v)) {
        Object.assign(out, flatten(v, key));
      } else {
        out[key] = Array.isArray(v) ? JSON.stringify(v) : String(v ?? "");
      }
    }
  }
  return out;
}

const SAMPLE = `[
  { "id": 101, "name": "Aarav", "dept": "Engineering", "meta": { "city": "Bengaluru", "active": true } },
  { "id": 102, "name": "Priya", "dept": "Finance", "meta": { "city": "Mumbai", "active": true } },
  { "id": 103, "name": "Kabir", "dept": "Operations", "meta": { "city": "Pune", "active": false } }
]`;

export default function JsonToExcelTool() {
  const [input, setInput] = useState(SAMPLE);
  const [sheetName, setSheetName] = useState("Data");

  const parsed = useMemo(() => {
    try {
      const raw = JSON.parse(input);
      const arr = Array.isArray(raw) ? raw : [raw];
      const flat = arr.map((item) => flatten(item));
      const headers = Array.from(new Set(flat.flatMap((r) => Object.keys(r))));
      const rows = [headers, ...flat.map((r) => headers.map((h) => r[h] ?? ""))];
      return { rows, headers, count: flat.length, error: null };
    } catch (e) {
      return { rows: [] as string[][], headers: [] as string[], count: 0, error: e instanceof Error ? e.message : "Invalid JSON" };
    }
  }, [input]);

  return (
    <ToolGrid>
      <ToolPanel
        title="JSON Input"
        subtitle="Flattens nested objects into spreadsheet columns"
        actions={<ResetButton onReset={() => setInput("")} disabled={!input} />}
      >
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Worksheet Name</label>
            <Input value={sheetName} onChange={(e) => setSheetName(e.target.value)} className="text-xs" />
          </div>
          <Textarea value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[300px] font-mono text-xs" />
          {parsed.error && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
              {parsed.error}
            </p>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Excel Preview & Export"
        actions={
          !parsed.error && parsed.count > 0 && (
            <>
              <DownloadButton label="CSV" onDownload={() => downloadCsvFile(parsed.rows, `${sheetName || "data"}.csv`)} />
              <DownloadButton label="Download .xlsx" onDownload={() => void exportWorkbookXlsx({ [sheetName || "Data"]: parsed.rows }, `${sheetName || "data"}.xlsx`)} />
            </>
          )
        }
      >
        {parsed.count > 0 && (
          <div className="max-h-[360px] overflow-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-zinc-50 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                <tr>
                  {parsed.headers.map((h, i) => (
                    <th key={i} className="whitespace-nowrap border-b border-zinc-200 px-2.5 py-2 text-left dark:border-zinc-800">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 font-mono text-[11px] dark:divide-zinc-800">
                {parsed.rows.slice(1, 51).map((r, ri) => (
                  <tr key={ri}>
                    {r.map((c, ci) => <td key={ci} className="whitespace-nowrap px-2.5 py-1.5">{c}</td>)}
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
