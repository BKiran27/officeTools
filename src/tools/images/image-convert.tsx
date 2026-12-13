"use client";

import React, { useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { canvasToBlob, loadImageElement } from "@/lib/image-utils";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";

interface ConvertedItem {
  id: string;
  name: string;
  outBlob: Blob;
  outUrl: string;
  outExt: string;
}

export default function ImageConvertTool() {
  const { toast } = useToast();
  const [files, setFiles] = useState<File[]>([]);
  const [targetFormat, setTargetFormat] = useState<"image/png" | "image/jpeg" | "image/webp">("image/png");
  const [quality, setQuality] = useState(90);
  const [bgColor, setBgColor] = useState("#FFFFFF");
  const [converting, setConverting] = useState(false);
  const [outputs, setOutputs] = useState<ConvertedItem[]>([]);

  const convertAll = async (inputFiles: File[], fmt = targetFormat) => {
    if (inputFiles.length === 0) return;
    setConverting(true);
    outputs.forEach((o) => URL.revokeObjectURL(o.outUrl));

    try {
      const next: ConvertedItem[] = [];
      const ext = fmt === "image/png" ? "png" : fmt === "image/webp" ? "webp" : "jpg";

      for (const file of inputFiles) {
        const { img, objectUrl } = await loadImageElement(file);
        try {
          const canvas = document.createElement("canvas");
          canvas.width = img.naturalWidth || 1024;
          canvas.height = img.naturalHeight || 1024;
          const ctx = canvas.getContext("2d");
          if (!ctx) continue;

          if (fmt === "image/jpeg") {
            ctx.fillStyle = bgColor;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const blob = await canvasToBlob(canvas, fmt, quality / 100);
          next.push({
            id: `${file.name}-${Math.random().toString(36).slice(2, 6)}`,
            name: `${stripFileExtension(file.name)}.${ext}`,
            outBlob: blob,
            outUrl: URL.createObjectURL(blob),
            outExt: ext,
          });
        } finally {
          URL.revokeObjectURL(objectUrl);
        }
      }

      setOutputs(next);
      toast({ title: `Converted ${next.length} image(s)`, variant: "success" });
    } finally {
      setConverting(false);
    }
  };

  const handleFilesSelected = (selected: File[]) => {
    setFiles(selected);
    convertAll(selected, targetFormat);
  };

  const downloadZip = async () => {
    const JSZip = (await import("jszip")).default;
    const zip = new JSZip();
    outputs.forEach((item) => zip.file(item.name, item.outBlob));
    const zipBlob = await zip.generateAsync({ type: "blob" });
    downloadBlob(zipBlob, "converted-images.zip");
  };

  const resetAll = () => {
    outputs.forEach((o) => URL.revokeObjectURL(o.outUrl));
    setFiles([]);
    setOutputs([]);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Source Images & Format"
        subtitle="Convert PNG, JPG, WebP, SVG, BMP, or GIF"
        actions={files.length > 0 && <ResetButton onReset={resetAll} />}
      >
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="convert-fmt" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Convert To
              </label>
              <Select
                id="convert-fmt"
                value={targetFormat}
                onChange={(e) => setTargetFormat(e.target.value as typeof targetFormat)}
              >
                <option value="image/png">PNG (Supports transparency)</option>
                <option value="image/jpeg">JPG (No transparency)</option>
                <option value="image/webp">WebP (Modern & compact)</option>
              </Select>
            </div>

            {targetFormat === "image/jpeg" && (
              <div>
                <label htmlFor="convert-bg" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Transparency Fill Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="convert-bg"
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="h-10 w-12 cursor-pointer rounded-lg border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900"
                  />
                  <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">{bgColor}</span>
                </div>
              </div>
            )}
          </div>

          {targetFormat !== "image/png" && (
            <div>
              <div className="mb-1 flex justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
                <label htmlFor="convert-q">Encoding Quality</label>
                <span className="font-mono">{quality}%</span>
              </div>
              <input
                id="convert-q"
                type="range"
                min={20}
                max={100}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-teal-700 dark:accent-teal-400"
              />
            </div>
          )}

          <FileDropzone
            accept="image/*"
            multiple
            onFilesSelected={handleFilesSelected}
            label="Drop one or more images here"
          />

          {files.length > 0 && (
            <Button onClick={() => convertAll(files, targetFormat)} disabled={converting}>
              {converting ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              <span>{converting ? "Converting..." : "Convert Now"}</span>
            </Button>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Converted Files"
        subtitle={outputs.length > 0 ? `${outputs.length} file(s) ready` : "Converted output"}
        actions={
          outputs.length > 1 && (
            <DownloadButton variant="primary" label="Download ZIP" onDownload={downloadZip} />
          )
        }
      >
        {outputs.length === 0 ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <RefreshCw className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              No converted images yet
            </p>
            <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
              Drop images on the left to convert formats instantaneously.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
            {outputs.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-2.5 dark:border-zinc-800 dark:bg-zinc-950/60"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.outUrl}
                    alt={item.name}
                    className="h-12 w-12 shrink-0 rounded-lg border border-zinc-200 object-cover dark:border-zinc-700"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {item.name}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {formatBytes(item.outBlob.size)}
                    </p>
                  </div>
                </div>
                <DownloadButton
                  label="Download"
                  onDownload={() => downloadBlob(item.outBlob, item.name)}
                />
              </div>
            ))}
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
