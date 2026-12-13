"use client";

import React, { useState } from "react";
import { FileArchive, Loader2, CheckCircle2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";
import { withBasePath } from "@/lib/asset-path";

export default function PdfCompressTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<"raster" | "lossless">("raster");
  const [scale, setScale] = useState(1.25);
  const [quality, setQuality] = useState(65);
  const [grayscale, setGrayscale] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const compressNow = async () => {
    if (!file) return;
    setError(null);
    setProcessing(true);
    setProgress("Preparing PDF...");

    try {
      const { PDFDocument } = await import("pdf-lib");
      const rawBuf = await file.arrayBuffer();

      if (mode === "lossless") {
        const src = await PDFDocument.load(rawBuf);
        const clean = await PDFDocument.create();
        const copied = await clean.copyPages(src, src.getPageIndices());
        copied.forEach((p) => clean.addPage(p));
        const outBytes = await clean.save({ useObjectStreams: true });
        const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
        setOutBlob(blob);
        toast({ title: "PDF structurally optimized", variant: "success" });
      } else {
        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = withBasePath("/pdf.worker.min.mjs");
        const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(rawBuf) }).promise;
        const outDoc = await PDFDocument.create();

        for (let i = 1; i <= pdf.numPages; i++) {
          setProgress(`Compressing page ${i} of ${pdf.numPages}...`);
          const page = await pdf.getPage(i);
          const origVp = page.getViewport({ scale: 1 });
          const renderVp = page.getViewport({ scale });

          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.floor(renderVp.width));
          canvas.height = Math.max(1, Math.floor(renderVp.height));
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Canvas unavailable");

          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          if (grayscale) {
            ctx.filter = "grayscale(100%)";
          }
          await page.render({ canvasContext: ctx, viewport: renderVp }).promise;

          const jpgBlob = await new Promise<Blob>((resolve, reject) =>
            canvas.toBlob(
              (b) => (b ? resolve(b) : reject(new Error("JPEG encode failed"))),
              "image/jpeg",
              quality / 100
            )
          );
          const jpgBytes = await jpgBlob.arrayBuffer();
          const img = await outDoc.embedJpg(jpgBytes);
          const outPage = outDoc.addPage([origVp.width, origVp.height]);
          outPage.drawImage(img, {
            x: 0,
            y: 0,
            width: origVp.width,
            height: origVp.height,
          });
        }

        const outBytes = await outDoc.save({ useObjectStreams: true });
        const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
        setOutBlob(blob);
        toast({ title: "PDF compressed locally", variant: "success" });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Compression failed.");
    } finally {
      setProcessing(false);
      setProgress(null);
    }
  };

  const resetAll = () => {
    setFile(null);
    setOutBlob(null);
    setError(null);
  };

  const savedPct =
    file && outBlob ? Math.round(((file.size - outBlob.size) / file.size) * 100) : 0;

  return (
    <ToolGrid>
      <ToolPanel
        title="PDF Compression Settings"
        subtitle={file ? `${file.name} (${formatBytes(file.size)})` : "Great for 100 KB–2 MB upload portals"}
        actions={file && <ResetButton onReset={resetAll} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept=".pdf,application/pdf"
            onFilesSelected={(files) => {
              setFile(files[0]);
              setOutBlob(null);
              setError(null);
            }}
            label="Drop a PDF file to compress"
          />

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode("raster")}
              className={`rounded-lg border p-3 text-left text-xs font-medium cursor-pointer ${
                mode === "raster"
                  ? "border-teal-700 bg-teal-50 text-teal-950 dark:border-teal-500 dark:bg-teal-950/50 dark:text-teal-100"
                  : "border-zinc-200 dark:border-zinc-800"
              }`}
            >
              Strong (Scanned PDFs)
              <span className="mt-0.5 block font-normal opacity-80">
                Re-encodes pages at custom DPI &amp; JPEG quality
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMode("lossless")}
              className={`rounded-lg border p-3 text-left text-xs font-medium cursor-pointer ${
                mode === "lossless"
                  ? "border-teal-700 bg-teal-50 text-teal-950 dark:border-teal-500 dark:bg-teal-950/50 dark:text-teal-100"
                  : "border-zinc-200 dark:border-zinc-800"
              }`}
            >
              Lossless Cleanup
              <span className="mt-0.5 block font-normal opacity-80">
                Preserves selectable text; strips unused objects
              </span>
            </button>
          </div>

          {mode === "raster" && (
            <div className="space-y-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <div>
                <label htmlFor="pdfc-scale" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Page Resolution
                </label>
                <Select
                  id="pdfc-scale"
                  value={scale}
                  onChange={(e) => setScale(Number(e.target.value))}
                >
                  <option value={1}>72 DPI (Smallest — Form uploads)</option>
                  <option value={1.25}>90 DPI (Balanced)</option>
                  <option value={1.5}>108 DPI (Crisp text)</option>
                  <option value={2}>144 DPI (High quality)</option>
                </Select>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  <label htmlFor="pdfc-q">JPEG Quality</label>
                  <span className="font-mono">{quality}%</span>
                </div>
                <input
                  id="pdfc-q"
                  type="range"
                  min={20}
                  max={92}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-teal-700 dark:accent-teal-400"
                />
              </div>
              <Switch
                checked={grayscale}
                onCheckedChange={setGrayscale}
                label="Convert to Grayscale (B&W)"
                description="Further reduces scanned document size"
              />
            </div>
          )}

          {error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </div>
          )}

          <Button onClick={compressNow} disabled={!file || processing}>
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileArchive className="h-4 w-4" />}
            <span>{processing ? progress || "Compressing..." : "Compress PDF"}</span>
          </Button>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Compression Result"
        actions={
          outBlob &&
          file && (
            <DownloadButton
              variant="primary"
              label="Download Compressed PDF"
              onDownload={() =>
                downloadBlob(outBlob, `${stripFileExtension(file.name)}-compressed.pdf`)
              }
            />
          )
        }
      >
        {!outBlob || !file ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <FileArchive className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">
              Drop a PDF and click Compress PDF to compare size reduction.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/30">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">
                  {savedPct > 0 ? `Reduced by ${savedPct}%` : "Optimization complete"}
                </p>
                <p className="mt-0.5 text-xs text-emerald-800 dark:text-emerald-300">
                  {formatBytes(file.size)} → {formatBytes(outBlob.size)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
                <p className="text-xs text-zinc-500">Original Size</p>
                <p className="mt-1 font-mono text-lg font-semibold">{formatBytes(file.size)}</p>
              </div>
              <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
                <p className="text-xs text-zinc-500">Compressed Size</p>
                <p className="mt-1 font-mono text-lg font-semibold text-teal-700 dark:text-teal-400">
                  {formatBytes(outBlob.size)}
                </p>
              </div>
            </div>

            <Button
              onClick={() =>
                downloadBlob(outBlob, `${stripFileExtension(file.name)}-compressed.pdf`)
              }
              className="w-full"
            >
              Download Compressed PDF ({formatBytes(outBlob.size)})
            </Button>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
