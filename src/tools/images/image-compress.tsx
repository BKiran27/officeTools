"use client";

import React, { useState } from "react";
import { Loader2, Minimize2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { canvasToBlob, loadImageElement } from "@/lib/image-utils";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";

interface CompressedItem {
  id: string;
  originalName: string;
  originalSize: number;
  width: number;
  height: number;
  outBlob: Blob;
  outUrl: string;
  outExt: string;
}

export default function ImageCompressTool() {
  const { toast } = useToast();
  const [sourceFiles, setSourceFiles] = useState<File[]>([]);
  const [outputFormat, setOutputFormat] = useState<"auto" | "image/jpeg" | "image/webp" | "image/png">("image/webp");
  const [quality, setQuality] = useState(78);
  const [maxWidth, setMaxWidth] = useState<string>("");
  const [targetKb, setTargetKb] = useState<string>("");
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState<CompressedItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const compressFiles = async (filesToProcess: File[]) => {
    if (filesToProcess.length === 0) return;
    setError(null);
    setProcessing(true);

    // Revoke old URLs
    results.forEach((r) => URL.revokeObjectURL(r.outUrl));
    const nextResults: CompressedItem[] = [];

    try {
      const parsedMaxW = maxWidth ? Math.max(16, parseInt(maxWidth, 10)) : 0;
      const parsedTargetBytes = targetKb ? Math.max(1, parseFloat(targetKb)) * 1024 : 0;

      for (const file of filesToProcess) {
        const { img, objectUrl } = await loadImageElement(file);
        try {
          let targetW = img.naturalWidth;
          let targetH = img.naturalHeight;
          if (parsedMaxW > 0 && targetW > parsedMaxW) {
            const ratio = parsedMaxW / targetW;
            targetW = parsedMaxW;
            targetH = Math.round(targetH * ratio);
          }

          const canvas = document.createElement("canvas");
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Canvas unavailable.");

          let mime = outputFormat === "auto" ? file.type || "image/jpeg" : outputFormat;
          if (mime === "image/jpg") mime = "image/jpeg";
          if (!["image/jpeg", "image/webp", "image/png"].includes(mime)) {
            mime = "image/webp";
          }

          if (mime === "image/jpeg") {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, targetW, targetH);
          }
          ctx.drawImage(img, 0, 0, targetW, targetH);

          let outBlob: Blob;
          if (parsedTargetBytes > 0 && mime !== "image/png") {
            let low = 0.08;
            let high = 0.96;
            let best = await canvasToBlob(canvas, mime, 0.75);
            for (let step = 0; step < 7; step++) {
              const mid = (low + high) / 2;
              const candidate = await canvasToBlob(canvas, mime, mid);
              if (candidate.size <= parsedTargetBytes) {
                best = candidate;
                low = mid;
              } else {
                high = mid;
                if (step === 6 && best.size > parsedTargetBytes) {
                  best = candidate;
                }
              }
            }
            outBlob = best;
          } else {
            outBlob = await canvasToBlob(canvas, mime, quality / 100);
          }

          const outExt = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
          nextResults.push({
            id: `${file.name}-${Math.random().toString(36).slice(2, 6)}`,
            originalName: file.name,
            originalSize: file.size,
            width: targetW,
            height: targetH,
            outBlob,
            outUrl: URL.createObjectURL(outBlob),
            outExt,
          });
        } finally {
          URL.revokeObjectURL(objectUrl);
        }
      }

      setResults(nextResults);
      toast({ title: `Compressed ${nextResults.length} image(s)`, variant: "success" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Compression failed.");
    } finally {
      setProcessing(false);
    }
  };

  const handleFilesSelected = (files: File[]) => {
    setSourceFiles(files);
    compressFiles(files);
  };

  const downloadAllZip = async () => {
    const JSZip = (await import("jszip")).default;
    const zip = new JSZip();
    results.forEach((item) => {
      zip.file(`${stripFileExtension(item.originalName)}-compressed.${item.outExt}`, item.outBlob);
    });
    const zipBlob = await zip.generateAsync({ type: "blob" });
    downloadBlob(zipBlob, "compressed-images.zip");
  };

  const resetAll = () => {
    results.forEach((r) => URL.revokeObjectURL(r.outUrl));
    setSourceFiles([]);
    setResults([]);
    setError(null);
  };

  const totalOrig = results.reduce((s, r) => s + r.originalSize, 0);
  const totalOut = results.reduce((s, r) => s + r.outBlob.size, 0);
  const savedPct = totalOrig > 0 ? Math.round(((totalOrig - totalOut) / totalOrig) * 100) : 0;

  return (
    <ToolGrid>
      <ToolPanel
        title="Compression Settings"
        subtitle="JPG, PNG, or WebP · Batch supported"
        actions={sourceFiles.length > 0 && <ResetButton onReset={resetAll} />}
      >
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="compress-format" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Output Format
              </label>
              <Select
                id="compress-format"
                value={outputFormat}
                onChange={(e) => setOutputFormat(e.target.value as typeof outputFormat)}
              >
                <option value="image/webp">WebP (Smallest)</option>
                <option value="image/jpeg">JPG (Universal)</option>
                <option value="image/png">PNG (Lossless)</option>
                <option value="auto">Keep Original Format</option>
              </Select>
            </div>
            <div>
              <label htmlFor="compress-maxw" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Max Width (px, optional)
              </label>
              <Input
                id="compress-maxw"
                type="number"
                min={16}
                placeholder="e.g. 1920"
                value={maxWidth}
                onChange={(e) => setMaxWidth(e.target.value)}
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <label htmlFor="compress-quality">Quality</label>
              <span className="font-mono">{quality}%</span>
            </div>
            <input
              id="compress-quality"
              type="range"
              min={10}
              max={100}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-teal-700 dark:accent-teal-400"
            />
          </div>

          <div>
            <label htmlFor="compress-targetkb" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Target Max File Size in KB (optional — great for forms)
            </label>
            <Input
              id="compress-targetkb"
              type="number"
              min={5}
              placeholder="e.g. 100 KB (overrides quality for JPG/WebP)"
              value={targetKb}
              onChange={(e) => setTargetKb(e.target.value)}
            />
          </div>

          <FileDropzone
            accept="image/jpeg,image/png,image/webp"
            multiple
            onFilesSelected={handleFilesSelected}
            label="Drop JPG, PNG, or WebP images here"
            disabled={processing}
          />

          {sourceFiles.length > 0 && (
            <Button onClick={() => compressFiles(sourceFiles)} disabled={processing}>
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Minimize2 className="h-4 w-4" />}
              <span>{processing ? "Compressing..." : "Re-compress with updated settings"}</span>
            </Button>
          )}

          {error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Compressed Results"
        subtitle={
          results.length > 0
            ? `${formatBytes(totalOrig)} → ${formatBytes(totalOut)} (${savedPct >= 0 ? `-${savedPct}%` : `+${Math.abs(savedPct)}%`})`
            : "Live size comparison"
        }
        actions={
          results.length > 1 && (
            <DownloadButton variant="primary" label="Download ZIP" onDownload={downloadAllZip} />
          )
        }
      >
        {results.length === 0 ? (
          <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <Minimize2 className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              No compressed images yet
            </p>
            <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
              Drop one or more images on the left to reduce file size locally.
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {results.map((item) => {
              const delta = Math.round(((item.originalSize - item.outBlob.size) / item.originalSize) * 100);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/60"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.outUrl}
                      alt={item.originalName}
                      className="h-14 w-14 shrink-0 rounded-lg border border-zinc-200 bg-white object-cover dark:border-zinc-700"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {item.originalName}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {item.width}×{item.height} · {formatBytes(item.originalSize)} →{" "}
                        <strong className="text-zinc-900 dark:text-zinc-100">
                          {formatBytes(item.outBlob.size)}
                        </strong>{" "}
                        <span className={delta >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600"}>
                          ({delta >= 0 ? `-${delta}%` : `+${Math.abs(delta)}%`})
                        </span>
                      </p>
                    </div>
                  </div>
                  <DownloadButton
                    label={item.outExt.toUpperCase()}
                    onDownload={() =>
                      downloadBlob(
                        item.outBlob,
                        `${stripFileExtension(item.originalName)}-compressed.${item.outExt}`
                      )
                    }
                  />
                </div>
              );
            })}
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
