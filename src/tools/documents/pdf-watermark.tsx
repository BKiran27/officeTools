"use client";

import React, { useState } from "react";
import { Stamp, Loader2, CheckCircle2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";

export default function PdfWatermarkTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("CONFIDENTIAL");
  const [fontSize, setFontSize] = useState(48);
  const [opacity, setOpacity] = useState(25);
  const [angle, setAngle] = useState(45);
  const [processing, setProcessing] = useState(false);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);

  const stampPdf = async () => {
    if (!file || !text.trim()) return;
    setProcessing(true);
    try {
      const { PDFDocument, StandardFonts, rgb, degrees } = await import("pdf-lib");
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      const font = await doc.embedFont(StandardFonts.HelveticaBold);

      for (const page of doc.getPages()) {
        const { width, height } = page.getSize();
        const textWidth = font.widthOfTextAtSize(text, fontSize);
        page.drawText(text, {
          x: Math.max(20, (width - textWidth * Math.cos((angle * Math.PI) / 180)) / 2),
          y: height / 2 - fontSize / 2,
          size: fontSize,
          font,
          color: rgb(0.45, 0.45, 0.5),
          opacity: opacity / 100,
          rotate: degrees(angle),
        });
      }

      const outBytes = await doc.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
      setOutBlob(blob);
      toast({ title: `Watermarked ${doc.getPageCount()} page(s)`, variant: "success" });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="PDF & Watermark Text"
        actions={file && <ResetButton onReset={() => { setFile(null); setOutBlob(null); }} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept=".pdf,application/pdf"
            onFilesSelected={(files) => {
              setFile(files[0]);
              setOutBlob(null);
            }}
            label={file ? `Selected: ${file.name}` : "Drop a PDF file to watermark"}
          />

          <div>
            <label htmlFor="pdfwm-txt" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Watermark Text
            </label>
            <Input id="pdfwm-txt" value={text} onChange={(e) => setText(e.target.value)} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Size (pt)</label>
              <Input
                type="number"
                min={12}
                max={120}
                value={fontSize}
                onChange={(e) => setFontSize(parseInt(e.target.value, 10) || 48)}
                className="font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Opacity (%)</label>
              <Input
                type="number"
                min={5}
                max={100}
                value={opacity}
                onChange={(e) => setOpacity(parseInt(e.target.value, 10) || 25)}
                className="font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Angle (°)</label>
              <Input
                type="number"
                min={-90}
                max={90}
                value={angle}
                onChange={(e) => setAngle(parseInt(e.target.value, 10) || 45)}
                className="font-mono"
              />
            </div>
          </div>

          <Button onClick={stampPdf} disabled={!file || !text.trim() || processing}>
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Stamp className="h-4 w-4" />}
            <span>{processing ? "Watermarking..." : "Add Watermark to All Pages"}</span>
          </Button>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Watermarked PDF"
        actions={
          outBlob &&
          file && (
            <DownloadButton
              variant="primary"
              label="Download PDF"
              onDownload={() =>
                downloadBlob(outBlob, `${stripFileExtension(file.name)}-watermarked.pdf`)
              }
            />
          )
        }
      >
        {!outBlob || !file ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <Stamp className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">Drop a PDF and stamp custom diagonal watermarks locally.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/30">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">Watermark applied</p>
                <p className="mt-0.5 text-xs text-emerald-800 dark:text-emerald-300">
                  {formatBytes(outBlob.size)}
                </p>
              </div>
            </div>
            <Button
              onClick={() =>
                downloadBlob(outBlob, `${stripFileExtension(file.name)}-watermarked.pdf`)
              }
              className="w-full"
            >
              Download Watermarked PDF
            </Button>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
