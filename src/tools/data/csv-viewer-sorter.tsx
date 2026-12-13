"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ArrowUpDown, Search } from "lucide-react";
import { ToolPanel } from "@/components/tool-layout";
import { Input, Textarea } from "@/components/ui/input";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

const SAMPLE_TABLE = `Employee,Department,Salary,Location
Elena Rostova,Engineering,142000,Berlin
Marcus Vance,Product,128000,Toronto
Priya Nair,Engineering,151000,Bengaluru
Daniel Kim,Design,119000,Seoul
Sofia Alvarez,Operations,108000,Madrid`;

export default function CsvViewerSorterTool() {
  const [rawCsv, setRawCsv] = useState(SAMPLE_TABLE);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortCol, setSortCol] = useState<number | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!rawCsv.trim()) {
        setHeaders([]);
        setRows([]);
        return;
      }
      const Papa = (await import("papaparse")).default;
      const parsed = Papa.parse<string[]>(rawCsv, {
        header: false,
        skipEmptyLines: true,
      });
      if (!active) return;
      const all = parsed.data;
      if (all.length > 0) {
        setHeaders(all[0]);
        setRows(all.slice(1));
      } else {
        setHeaders([]);
        setRows([]);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [rawCsv]);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = q
      ? rows.filter((r) => r.some((cell) => (cell || "").toLowerCase().includes(q)))
      : [...rows];

    if (sortCol !== null) {
      const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
      list = [...list].sort((a, b) => {
        const av = a[sortCol] ?? "";
        const bv = b[sortCol] ?? "";
        const cmp = collator.compare(av, bv);
        return sortDir === "asc" ? cmp : -cmp;
      });
    }
    return list;
  }, [rows, searchQuery, sortCol, sortDir]);

  const toggleSort = (colIdx: number) => {
    if (sortCol === colIdx) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortCol(colIdx);
      setSortDir("asc");
    }
  };

  const exportCsv = async () => {
    const Papa = (await import("papaparse")).default;
    const csv = Papa.unparse([headers, ...filteredAndSorted]);
    downloadText(csv, "sorted-filtered.csv", "text/csv;charset=utf-8");
  };

  const handleFile = async (files: File[]) => {
    const text = await files[0].text();
    setRawCsv(text);
    setSortCol(null);
  };

  return (
    <div className="space-y-6">
      <ToolPanel
        title="Load CSV Data"
        subtitle="Upload a file or paste tabular CSV text"
        actions={<ResetButton onReset={() => { setRawCsv(""); setSearchQuery(""); setSortCol(null); }} />}
      >
        <div className="grid gap-4 lg:grid-cols-2">
          <FileDropzone
            accept=".csv,.tsv,.txt,text/csv,text/plain"
            onFilesSelected={handleFile}
            label="Drop a .csv or .tsv file to inspect"
          />
          <Textarea
            value={rawCsv}
            onChange={(e) => setRawCsv(e.target.value)}
            placeholder="Or paste raw CSV here..."
            className="min-h-[130px] font-mono text-xs"
            aria-label="Raw CSV text"
          />
        </div>
      </ToolPanel>

      <ToolPanel
        title="Interactive Spreadsheet Table"
        subtitle={`${filteredAndSorted.length} of ${rows.length} row(s) · ${headers.length} column(s)`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter rows..."
                className="h-8 w-44 pl-8 text-xs"
                aria-label="Filter table rows"
              />
            </div>
            <DownloadButton
              variant="primary"
              label="Export CSV"
              disabled={headers.length === 0}
              onDownload={exportCsv}
            />
          </div>
        }
      >
        {headers.length === 0 ? (
          <div className="py-12 text-center text-sm text-zinc-500">
            Load or paste a CSV above to view, search, and sort columns.
          </div>
        ) : (
          <div className="max-h-[480px] overflow-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-zinc-50 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                <tr>
                  <th className="border-b border-r border-zinc-200 px-3 py-2.5 font-mono text-zinc-400 dark:border-zinc-800">
                    #
                  </th>
                  {headers.map((h, idx) => (
                    <th
                      key={`${h}-${idx}`}
                      className="border-b border-zinc-200 px-3 py-2.5 font-semibold dark:border-zinc-800"
                    >
                      <button
                        type="button"
                        onClick={() => toggleSort(idx)}
                        className="inline-flex items-center gap-1.5 hover:text-teal-700 dark:hover:text-teal-400 cursor-pointer"
                      >
                        <span>{h || `Column ${idx + 1}`}</span>
                        <ArrowUpDown
                          className={`h-3 w-3 ${sortCol === idx ? "text-teal-700 dark:text-teal-400" : "opacity-40"}`}
                        />
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {filteredAndSorted.slice(0, 500).map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40">
                    <td className="border-r border-zinc-100 px-3 py-2 font-mono text-zinc-400 dark:border-zinc-800">
                      {rIdx + 1}
                    </td>
                    {headers.map((_, cIdx) => (
                      <td key={cIdx} className="px-3 py-2 text-zinc-800 dark:text-zinc-200">
                        {row[cIdx] ?? ""}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredAndSorted.length > 500 && (
              <p className="border-t border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
                Showing first 500 rows for smooth scrolling. Export CSV downloads all {filteredAndSorted.length} rows.
              </p>
            )}
          </div>
        )}
      </ToolPanel>
    </div>
  );
}
