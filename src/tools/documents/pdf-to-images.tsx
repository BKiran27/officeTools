"use client";

import React, { useState } from "react";
import { FileImage, Loader2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";
import { withBasePath } from "@/lib/asset-path";

interface RenderedPage {
  pageNumber: number;
  dataUrl: string;
  blob: Blob;
  width: number;
  height: number;
}

export default function PdfToImagesTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<"png" | "jpeg" | "webp">("png");
  const [scale, setScale] = useState<number>(2);
  const [rendering, setRendering] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [error, setError] = useState<string | null>(null);

  const renderPdf = async (selectedFile: File, targetFormat = format, targetScale = scale) => {
    setError(null);
    setRendering(true);
    setPages([]);

    try {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = withBasePath("/pdf.worker.min.mjs");

      const buf = await selectedFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
      const total = pdf.numPages;
      const rendered: RenderedPage[] = [];

      const mime =
        targetFormat === "png"
          ? "image/png"
          : targetFormat === "webp"
            ? "image/webp"
            : "image/jpeg";

      for (let i = 1; i <= total; i++) {
        setProgress({ current: i, total });
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: targetScale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas context unavailable.");

        if (targetFormat === "jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        await page.render({ canvasContext: ctx, viewport }).promise;
        const dataUrl = canvas.toDataURL(mime, 0.92);
        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error("Image encoding failed"))),
            mime,
            0.92
          );
        });

        rendered.push({
          pageNumber: i,
          dataUrl,
          blob,
          width: canvas.width,
          height: canvas.height,
        });
      }

      setPages(rendered);
      toast({ title: `Rendered ${rendered.length} page(s)`, variant: "success" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to render PDF pages.");
    } finally {
      setRendering(false);
      setProgress(null);
    }
  };

  const handleFilesSelected = (files: File[]) => {
    const selected = files[0];
    setFile(selected);
    renderPdf(selected, format, scale);
  };

  const downloadAllZip = async () => {
    if (pages.length === 0 || !file) return;
    const JSZip = (await import("jszip")).default;
    const zip = new JSZip();
    const base = stripFileExtension(file.name);
    const ext = format === "jpeg" ? "jpg" : format;
    for (const p of pages) {
      zip.file(`${base}-page-${p.pageNumber}.${ext}`, p.blob);
    }
    const zipBlob = await zip.generateAsync({ type: "blob" });
    downloadBlob(zipBlob, `${base}-images.zip`);
  };

  const resetAll = () => {
    setFile(null);
    setPages([]);
    setError(null);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="PDF Input & Render Settings"
        subtitle={file ? `${file.name} (${formatBytes(file.size)})` : "Render pages locally via PDF.js"}
        actions={file && <ResetButton onReset={resetAll} />}
      >
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="pdf-img-format" className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Output Format
              </label>
              <Select
                id="pdf-img-format"
                value={format}
                onChange={(e) => setFormat(e.target.value as "png" | "jpeg" | "webp")}
              >
                <option value="png">PNG (Lossless)</option>
                <option value="jpeg">JPG (Compact)</option>
                <option value="webp">WebP (Modern)</option>
              </Select>
            </div>
            <div>
              <label htmlFor="pdf-img-scale" className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Resolution Scale
              </label>
              <Select
                id="pdf-img-scale"
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
              >
                <option value={1}>1x (72 DPI — Fast)</option>
                <option value={1.5}>1.5x (108 DPI)</option>
                <option value={2}>2x (144 DPI — Sharp)</option>
                <option value={3}>3x (216 DPI — Print)</option>
              </Select>
            </div>
          </div>

          <FileDropzone
            accept=".pdf,application/pdf"
            onFilesSelected={handleFilesSelected}
            label="Drop PDF here or click to select"
            disabled={rendering}
          />

          {file && (
            <Button
              onClick={() => renderPdf(file, format, scale)}
              disabled={rendering}
              className="w-full sm:w-auto"
            >
              {rendering && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{rendering ? "Rendering..." : "Re-render with current settings"}</span>
            </Button>
          )}

          {rendering && progress && (
            <div className="rounded-lg border border-teal-200 bg-teal-50/70 p-3 text-xs text-teal-900 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-200">
              Rendering page {progress.current} of {progress.total}...
            </div>
          )}

          {error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Rendered Pages"
        subtitle={pages.length > 0 ? `${pages.length} image(s) ready` : "Page previews appear here"}
        actions={
          pages.length > 1 && (
            <DownloadButton variant="primary" label="Download All (ZIP)" onDownload={downloadAllZip} />
          )
        }
      >
        {pages.length === 0 ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <FileImage className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              No rendered pages yet
            </p>
            <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
              Drop a PDF on the left to convert every page to crisp images offline.
            </p>
          </div>
        ) : (
          <div className="grid max-h-[520px] gap-4 overflow-y-auto pr-1 sm:grid-cols-2">
            {pages.map((p) => {
              const ext = format === "jpeg" ? "jpg" : format;
              const base = stripFileExtension(file?.name || "page");
              return (
                <div
                  key={p.pageNumber}
                  className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.dataUrl}
                    alt={`Page ${p.pageNumber}`}
                    className="h-44 w-full border-b border-zinc-200 bg-white object-contain p-2 dark:border-zinc-800"
                  />
                  <div className="flex items-center justify-between gap-2 p-3">
                    <div className="text-xs">
                      <p className="font-medium text-zinc-900 dark:text-zinc-100">
                        Page {p.pageNumber}
                      </p>
                      <p className="text-zinc-500 dark:text-zinc-400">
                        {p.width}×{p.height} · {formatBytes(p.blob.size)}
                      </p>
                    </div>
                    <DownloadButton
                      label={ext.toUpperCase()}
                      onDownload={() =>
                        downloadBlob(p.blob, `${base}-page-${p.pageNumber}.${ext}`)
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
