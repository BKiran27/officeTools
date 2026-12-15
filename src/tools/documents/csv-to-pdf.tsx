"use client";

import React, { useState } from "react";
import { FileSpreadsheet, Loader2, CheckCircle2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { DownloadButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { downloadBlob, formatBytes } from "@/lib/utils";

const SAMPLE_CSV = `Product,Category,Units,Revenue
Notebook Pro,Hardware,42,$54600
Desk Lamp,Workspace,115,$6900
USB-C Hub,Accessories,230,$10350`;

export default function CsvToPdfTool() {
  const { toast } = useToast();
  const [csv, setCsv] = useState(SAMPLE_CSV);
  const [title, setTitle] = useState("Quarterly Sales Table");
  const [orientation, setOrientation] = useState<"landscape" | "portrait">("landscape");
  const [building, setBuilding] = useState(false);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);

  const buildPdf = async () => {
    if (!csv.trim()) return;
    setBuilding(true);
    try {
      const [Papa, { PDFDocument, PageSizes, StandardFonts, rgb }] = await Promise.all([
        import("papaparse").then((m) => m.default),
        import("pdf-lib"),
      ]);
      const parsed = Papa.parse<string[]>(csv, { header: false, skipEmptyLines: true });
      const rows = parsed.data;
      if (rows.length === 0) return;

      const doc = await PDFDocument.create();
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);

      const baseSize = PageSizes.A4;
      const pageW = orientation === "landscape" ? baseSize[1] : baseSize[0];
      const pageH = orientation === "landscape" ? baseSize[0] : baseSize[1];
      const margin = 36;
      const colCount = Math.max(1, rows[0].length);
      const colW = (pageW - margin * 2) / colCount;
      const rowH = 22;

      let page = doc.addPage([pageW, pageH]);
      let y = pageH - margin;

      if (title.trim()) {
        page.drawText(title.trim(), { x: margin, y: y - 14, size: 15, font: boldFont, color: rgb(0.06, 0.46, 0.43) });
        y -= 32;
      }

      rows.forEach((row, rIdx) => {
        if (y - rowH < margin) {
          page = doc.addPage([pageW, pageH]);
          y = pageH - margin;
        }

        const isHeader = rIdx === 0;
        if (isHeader) {
          page.drawRectangle({
            x: margin,
            y: y - rowH,
            width: pageW - margin * 2,
            height: rowH,
            color: rgb(0.94, 0.96, 0.96),
          });
        }

        for (let c = 0; c < colCount; c++) {
          const val = String(row[c] ?? "").slice(0, 32);
          page.drawText(val, {
            x: margin + c * colW + 6,
            y: y - 15,
            size: 9,
            font: isHeader ? boldFont : font,
            color: rgb(0.1, 0.1, 0.12),
          });
        }

        page.drawLine({
          start: { x: margin, y: y - rowH },
          end: { x: pageW - margin, y: y - rowH },
          thickness: 0.5,
          color: rgb(0.86, 0.86, 0.88),
        });
        y -= rowH;
      });

      const outBytes = await doc.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
      setPdfBlob(blob);
      toast({ title: "PDF table generated", variant: "success" });
    } finally {
      setBuilding(false);
    }
  };

  return (
    <ToolGrid>
      <ToolPanel title="CSV / Spreadsheet Data">
        <div className="space-y-4">
          <FileDropzone
            accept=".csv,.tsv,.txt"
            onFilesSelected={async (files) => setCsv(await files[0].text())}
            label="Drop a .csv file or edit below"
            className="[&_label]:py-4"
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Report Title</label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Orientation</label>
              <Select value={orientation} onChange={(e) => setOrientation(e.target.value as typeof orientation)}>
                <option value="landscape">Landscape (Wide tables)</option>
                <option value="portrait">Portrait</option>
              </Select>
            </div>
          </div>

          <Textarea
            value={csv}
            onChange={(e) => setCsv(e.target.value)}
            className="min-h-[180px] font-mono text-xs"
            aria-label="CSV input"
          />

          <Button onClick={buildPdf} disabled={!csv.trim() || building}>
            {building ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4" />}
            <span>{building ? "Generating PDF..." : "Generate PDF Table"}</span>
          </Button>
        </div>
      </ToolPanel>

      <ToolPanel
        title="PDF Report Output"
        actions={
          pdfBlob && (
            <DownloadButton
              variant="primary"
              label="Download PDF"
              onDownload={() => downloadBlob(pdfBlob, "table-report.pdf")}
            />
          )
        }
      >
        {!pdfBlob ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <FileSpreadsheet className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">Click Generate PDF Table to export a paginated report.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/30">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">PDF report ready</p>
                <p className="mt-0.5 text-xs text-emerald-800 dark:text-emerald-300">{formatBytes(pdfBlob.size)}</p>
              </div>
            </div>
            <DownloadButton
              variant="primary"
              label="Download table-report.pdf"
              className="w-full"
              onDownload={() => downloadBlob(pdfBlob, "table-report.pdf")}
            />
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
