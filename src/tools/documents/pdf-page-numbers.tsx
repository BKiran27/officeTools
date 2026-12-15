"use client";

import React, { useState } from "react";
import { Hash, Loader2, CheckCircle2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";

export default function PdfPageNumbersTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [position, setPosition] = useState<"bottom-center" | "bottom-right" | "bottom-left" | "top-right">(
    "bottom-center"
  );
  const [formatStyle, setFormatStyle] = useState<"n-of-total" | "page-n" | "n-only">("n-of-total");
  const [startNum, setStartNum] = useState(1);
  const [fontSize, setFontSize] = useState(11);
  const [processing, setProcessing] = useState(false);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);

  const stampNumbers = async () => {
    if (!file) return;
    setProcessing(true);
    try {
      const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
      const doc = await PDFDocument.load(await file.arrayBuffer());
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const pages = doc.getPages();
      const total = pages.length;

      pages.forEach((page, idx) => {
        const num = startNum + idx;
        const label =
          formatStyle === "n-of-total"
            ? `${num} / ${startNum + total - 1}`
            : formatStyle === "page-n"
              ? `Page ${num}`
              : String(num);
        const { width, height } = page.getSize();
        const textW = font.widthOfTextAtSize(label, fontSize);
        const margin = 28;

        let x = (width - textW) / 2;
        let y = margin;
        if (position === "bottom-right") x = width - textW - margin;
        else if (position === "bottom-left") x = margin;
        else if (position === "top-right") {
          x = width - textW - margin;
          y = height - margin - fontSize;
        }

        page.drawText(label, {
          x,
          y,
          size: fontSize,
          font,
          color: rgb(0.25, 0.25, 0.3),
        });
      });

      const outBytes = await doc.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
      setOutBlob(blob);
      toast({ title: `Added page numbers to ${total} page(s)`, variant: "success" });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="PDF & Numbering Format"
        actions={file && <ResetButton onReset={() => { setFile(null); setOutBlob(null); }} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept=".pdf,application/pdf"
            onFilesSelected={(files) => {
              setFile(files[0]);
              setOutBlob(null);
            }}
            label={file ? `Selected: ${file.name}` : "Drop a PDF file to add page numbers"}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Position</label>
              <Select value={position} onChange={(e) => setPosition(e.target.value as typeof position)}>
                <option value="bottom-center">Bottom Center</option>
                <option value="bottom-right">Bottom Right</option>
                <option value="bottom-left">Bottom Left</option>
                <option value="top-right">Top Right</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Label Format</label>
              <Select value={formatStyle} onChange={(e) => setFormatStyle(e.target.value as typeof formatStyle)}>
                <option value="n-of-total">1 / 10</option>
                <option value="page-n">Page 1</option>
                <option value="n-only">1</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Starting Number</label>
              <Input type="number" min={1} value={startNum} onChange={(e) => setStartNum(parseInt(e.target.value, 10) || 1)} className="font-mono" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Font Size (pt)</label>
              <Input type="number" min={8} max={24} value={fontSize} onChange={(e) => setFontSize(parseInt(e.target.value, 10) || 11)} className="font-mono" />
            </div>
          </div>

          <Button onClick={stampNumbers} disabled={!file || processing}>
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Hash className="h-4 w-4" />}
            <span>{processing ? "Stamping..." : "Add Page Numbers"}</span>
          </Button>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Numbered PDF Output"
        actions={
          outBlob &&
          file && (
            <DownloadButton
              variant="primary"
              label="Download PDF"
              onDownload={() =>
                downloadBlob(outBlob, `${stripFileExtension(file.name)}-numbered.pdf`)
              }
            />
          )
        }
      >
        {!outBlob || !file ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <Hash className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">Drop a PDF and click Add Page Numbers.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/30">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">Page numbers added</p>
                <p className="mt-0.5 text-xs text-emerald-800 dark:text-emerald-300">{formatBytes(outBlob.size)}</p>
              </div>
            </div>
            <DownloadButton
              variant="primary"
              label="Download Numbered PDF"
              className="w-full"
              onDownload={() =>
                downloadBlob(outBlob, `${stripFileExtension(file.name)}-numbered.pdf`)
              }
            />
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
