"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Select, Textarea } from "@/components/ui/input";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { parseSpreadsheetFile, rowsToObjects, type ParsedWorkbook } from "@/lib/spreadsheet-utils";
import { downloadText, stripFileExtension } from "@/lib/utils";

export default function ExcelToJsonTool() {
  const [wb, setWb] = useState<ParsedWorkbook | null>(null);
  const [sheet, setSheet] = useState("");
  const [pretty, setPretty] = useState("2");

  const jsonOutput = useMemo(() => {
    if (!wb || !sheet || !wb.sheets[sheet]) return "";
    const { records } = rowsToObjects(wb.sheets[sheet]);
    return JSON.stringify(records, null, pretty === "min" ? undefined : Number(pretty));
  }, [wb, sheet, pretty]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Excel Workbook Input"
        subtitle="Convert .xlsx, .xls, or .ods sheets into clean JSON arrays"
        actions={<ResetButton onReset={() => { setWb(null); setSheet(""); }} disabled={!wb} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept=".xlsx,.xls,.ods,.csv"
            label={wb ? wb.fileName : "Drop Excel (.xlsx/.xls/.ods) file"}
            onFilesSelected={(f) => void parseSpreadsheetFile(f[0]).then((p) => { setWb(p); setSheet(p.sheetNames[0] || ""); })}
          />
          {wb && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Select value={sheet} onChange={(e) => setSheet(e.target.value)} className="text-xs">
                {wb.sheetNames.map((n) => <option key={n} value={n}>Sheet: {n}</option>)}
              </Select>
              <Select value={pretty} onChange={(e) => setPretty(e.target.value)} className="text-xs">
                <option value="2">Pretty (2 spaces)</option>
                <option value="4">Pretty (4 spaces)</option>
                <option value="min">Minified JSON</option>
              </Select>
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="JSON Output"
        actions={
          jsonOutput && (
            <>
              <CopyButton text={jsonOutput} />
              <DownloadButton label="Save .json" onDownload={() => downloadText(jsonOutput, `${stripFileExtension(wb?.fileName || "sheet")}.json`)} />
            </>
          )
        }
      >
        <Textarea readOnly value={jsonOutput} className="min-h-[340px] font-mono text-xs" placeholder="Converted JSON will appear here..." />
      </ToolPanel>
    </ToolGrid>
  );
}
