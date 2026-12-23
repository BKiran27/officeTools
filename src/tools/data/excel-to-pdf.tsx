"use client";

import React, { useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { parseSpreadsheetFile, type ParsedWorkbook } from "@/lib/spreadsheet-utils";
import { downloadBlob, stripFileExtension } from "@/lib/utils";

export default function ExcelToPdfTool() {
  const [wb, setWb] = useState<ParsedWorkbook | null>(null);
  const [sheet, setSheet] = useState("");
  const [orientation, setOrientation] = useState<"landscape" | "portrait">("landscape");
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [building, setBuilding] = useState(false);

  const convert = async () => {
    if (!wb || !sheet) return;
    setBuilding(true);
    try {
      const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
      const doc = await PDFDocument.create();
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);

      const rows = wb.sheets[sheet] || [];
      const pageW = orientation === "landscape" ? 842 : 595;
      const pageH = orientation === "landscape" ? 595 : 842;
      const margin = 32;
      const maxCols = Math.max(1, rows.reduce((m, r) => Math.max(m, r.length), 1));
      const usableW = pageW - margin * 2;
      const colW = usableW / maxCols;
      const rowH = 18;
      const fontSize = Math.max(5.5, Math.min(8.5, colW / 12));

      let page = doc.addPage([pageW, pageH]);
      let y = pageH - margin;

      const drawRow = (cells: string[], isHeader: boolean) => {
        if (y - rowH < margin) {
          page = doc.addPage([pageW, pageH]);
          y = pageH - margin;
        }
        if (isHeader) {
          page.drawRectangle({ x: margin, y: y - rowH, width: usableW, height: rowH, color: rgb(0.06, 0.46, 0.43) });
        }
        for (let c = 0; c < maxCols; c++) {
          const text = String(cells[c] ?? "").slice(0, Math.max(6, Math.floor(colW / (fontSize * 0.55))));
          const safe = text.replace(/[^\x20-\x7E]/g, " ");
          page.drawText(safe, {
            x: margin + c * colW + 4,
            y: y - rowH + 6,
            size: fontSize,
            font: isHeader ? bold : font,
            color: isHeader ? rgb(1, 1, 1) : rgb(0.1, 0.1, 0.12),
          });
        }
        page.drawLine({
          start: { x: margin, y: y - rowH },
          end: { x: margin + usableW, y: y - rowH },
          thickness: 0.4,
          color: rgb(0.84, 0.84, 0.86),
        });
        y -= rowH;
      };

      if (rows.length > 0) {
        drawRow(rows[0], true);
        rows.slice(1).forEach((r) => drawRow(r, false));
      }

      const bytes = await doc.save();
      setPdfBlob(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }));
    } finally {
      setBuilding(false);
    }
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Excel / CSV Source"
        subtitle="Export clean multi-page PDF tables locally"
        actions={<ResetButton onReset={() => { setWb(null); setPdfBlob(null); }} disabled={!wb} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept=".xlsx,.xls,.ods,.csv"
            label={wb ? wb.fileName : "Drop Excel (.xlsx/.xls) or CSV"}
            onFilesSelected={(f) => void parseSpreadsheetFile(f[0]).then((p) => { setWb(p); setSheet(p.sheetNames[0] || ""); setPdfBlob(null); })}
          />
          {wb && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Select value={sheet} onChange={(e) => setSheet(e.target.value)} className="text-xs">
                {wb.sheetNames.map((n) => <option key={n} value={n}>Sheet: {n}</option>)}
              </Select>
              <Select value={orientation} onChange={(e) => setOrientation(e.target.value as "landscape" | "portrait")} className="text-xs">
                <option value="landscape">A4 Landscape</option>
                <option value="portrait">A4 Portrait</option>
              </Select>
            </div>
          )}
          <Button onClick={() => void convert()} disabled={!wb || building} className="w-full">
            {building ? <><Loader2 className="h-4 w-4 animate-spin" /><span>Generating PDF...</span></> : <><FileDown className="h-4 w-4" /><span>Convert to PDF</span></>}
          </Button>
        </div>
      </ToolPanel>

      <ToolPanel
        title="PDF Output"
        actions={
          pdfBlob && wb && (
            <DownloadButton label="Download PDF" onDownload={() => downloadBlob(pdfBlob, `${stripFileExtension(wb.fileName)}.pdf`)} />
          )
        }
      >
        {!pdfBlob ? (
          <div className="flex min-h-[260px] items-center justify-center rounded-xl border border-dashed border-zinc-200 p-6 text-center text-xs text-zinc-500 dark:border-zinc-800">
            Upload a workbook and click Convert to PDF to export formatted pages locally.
          </div>
        ) : (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
            PDF table generated successfully ({(pdfBlob.size / 1024).toFixed(1)} KB). Click Download PDF above to save.
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
