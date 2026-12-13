"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, ZoomIn, ZoomOut } from "lucide-react";
import { ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { ResetButton } from "@/components/ui/action-buttons";
import { withBasePath } from "@/lib/asset-path";
import { formatBytes } from "@/lib/utils";

export default function PdfViewerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [scale, setScale] = useState(1.25);
  const [error, setError] = useState<string | null>(null);
  const pdfDocRef = useRef<unknown>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const renderPage = async (doc: unknown, p: number, s: number) => {
    const pdfDoc = doc as {
      getPage: (n: number) => Promise<{
        getViewport: (o: { scale: number }) => { width: number; height: number };
        render: (o: { canvasContext: CanvasRenderingContext2D; viewport: unknown }) => { promise: Promise<void> };
      }>;
    };
    const page = await pdfDoc.getPage(p);
    const vp = page.getViewport({ scale: s });
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = Math.floor(vp.width);
    canvas.height = Math.floor(vp.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
  };

  useEffect(() => {
    if (pdfDocRef.current && numPages > 0) {
      renderPage(pdfDocRef.current, pageNum, scale);
    }
  }, [pageNum, scale, numPages]);

  const handleFile = async (files: File[]) => {
    const selected = files[0];
    setError(null);
    try {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = withBasePath("/pdf.worker.min.mjs");
      const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await selected.arrayBuffer()) }).promise;
      pdfDocRef.current = doc;
      setFile(selected);
      setNumPages(doc.numPages);
      setPageNum(1);
    } catch {
      setError("Failed to open PDF file.");
    }
  };

  return (
    <ToolPanel
      title="Local PDF Viewer"
      subtitle={file ? `${file.name} · ${numPages} pages · ${formatBytes(file.size)}` : "Read PDFs privately in your browser"}
      actions={
        file && (
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => setPageNum((p) => Math.max(1, p - 1))} disabled={pageNum <= 1}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="font-mono text-xs">
              {pageNum} / {numPages}
            </span>
            <Button size="sm" variant="outline" onClick={() => setPageNum((p) => Math.min(numPages, p + 1))} disabled={pageNum >= numPages}>
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="outline" onClick={() => setScale((s) => Math.max(0.5, Number((s - 0.25).toFixed(2))))}>
              <ZoomOut className="h-4 w-4" />
            </Button>
            <span className="font-mono text-xs">{Math.round(scale * 100)}%</span>
            <Button size="sm" variant="outline" onClick={() => setScale((s) => Math.min(3, Number((s + 0.25).toFixed(2))))}>
              <ZoomIn className="h-4 w-4" />
            </Button>
            <ResetButton onReset={() => { setFile(null); setNumPages(0); pdfDocRef.current = null; }} />
          </div>
        )
      }
    >
      {!file ? (
        <div className="space-y-4">
          <FileDropzone
            accept=".pdf,application/pdf"
            onFilesSelected={handleFile}
            label="Drop any PDF here to view locally"
          />
          {error && <p className="text-xs text-rose-600">{error}</p>}
          <div className="flex items-center justify-center gap-2 py-4 text-xs text-zinc-500">
            <Eye className="h-4 w-4" />
            <span>Zero network uploads — rendered on HTML5 Canvas</span>
          </div>
        </div>
      ) : (
        <div className="flex max-h-[75vh] justify-center overflow-auto rounded-xl border border-zinc-200 bg-zinc-100 p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <canvas ref={canvasRef} className="max-w-full shadow-md" />
        </div>
      )}
    </ToolPanel>
  );
}
