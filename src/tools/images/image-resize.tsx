"use client";

import React, { useEffect, useState } from "react";
import { Lock, Unlock, Maximize2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { canvasToBlob, loadImageElement } from "@/lib/image-utils";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";

export default function ImageResizeTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [origDims, setOrigDims] = useState<{ w: number; h: number } | null>(null);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [lockRatio, setLockRatio] = useState(true);
  const [format, setFormat] = useState<"image/png" | "image/jpeg" | "image/webp">("image/png");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFilesSelected = async (files: File[]) => {
    const selected = files[0];
    const { img, objectUrl } = await loadImageElement(selected);
    setFile(selected);
    setOrigDims({ w: img.naturalWidth, h: img.naturalHeight });
    setWidth(img.naturalWidth);
    setHeight(img.naturalHeight);
    if (selected.type === "image/jpeg") setFormat("image/jpeg");
    else if (selected.type === "image/webp") setFormat("image/webp");
    else setFormat("image/png");
    setPreviewUrl(objectUrl);
    setOutBlob(null);
  };

  const handleWidthChange = (val: number) => {
    const clean = Math.max(1, val || 1);
    setWidth(clean);
    if (lockRatio && origDims) {
      setHeight(Math.max(1, Math.round((clean / origDims.w) * origDims.h)));
    }
  };

  const handleHeightChange = (val: number) => {
    const clean = Math.max(1, val || 1);
    setHeight(clean);
    if (lockRatio && origDims) {
      setWidth(Math.max(1, Math.round((clean / origDims.h) * origDims.w)));
    }
  };

  const applyScale = (factor: number) => {
    if (!origDims) return;
    setWidth(Math.max(1, Math.round(origDims.w * factor)));
    setHeight(Math.max(1, Math.round(origDims.h * factor)));
  };

  const resizeNow = async () => {
    if (!file) return;
    const { img, objectUrl } = await loadImageElement(file);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      if (format === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(img, 0, 0, width, height);
      const blob = await canvasToBlob(canvas, format, 0.92);
      setOutBlob(blob);
      const newUrl = URL.createObjectURL(blob);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(newUrl);
      toast({ title: `Resized to ${width}×${height}`, variant: "success" });
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  };

  const resetAll = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setOrigDims(null);
    setPreviewUrl(null);
    setOutBlob(null);
  };

  const ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";

  return (
    <ToolGrid>
      <ToolPanel
        title="Resize Controls"
        subtitle={origDims ? `Original: ${origDims.w}×${origDims.h} px` : "Upload an image"}
        actions={file && <ResetButton onReset={resetAll} />}
      >
        {!file ? (
          <FileDropzone
            accept="image/*"
            onFilesSelected={handleFilesSelected}
            label="Drop an image to resize"
          />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => applyScale(0.25)}>
                25%
              </Button>
              <Button size="sm" variant="outline" onClick={() => applyScale(0.5)}>
                50%
              </Button>
              <Button size="sm" variant="outline" onClick={() => applyScale(0.75)}>
                75%
              </Button>
              <Button size="sm" variant="outline" onClick={() => applyScale(1)}>
                100%
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  handleWidthChange(1920);
                }}
              >
                1920px wide
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  handleWidthChange(1080);
                }}
              >
                1080px wide
              </Button>
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
              <div>
                <label htmlFor="resize-w" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Width (px)
                </label>
                <Input
                  id="resize-w"
                  type="number"
                  min={1}
                  max={12000}
                  value={width}
                  onChange={(e) => handleWidthChange(parseInt(e.target.value, 10))}
                  className="font-mono"
                />
              </div>

              <Button
                variant={lockRatio ? "secondary" : "outline"}
                size="icon"
                onClick={() => setLockRatio((v) => !v)}
                aria-label={lockRatio ? "Unlock aspect ratio" : "Lock aspect ratio"}
                title={lockRatio ? "Aspect ratio locked" : "Aspect ratio unlocked"}
              >
                {lockRatio ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
              </Button>

              <div>
                <label htmlFor="resize-h" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Height (px)
                </label>
                <Input
                  id="resize-h"
                  type="number"
                  min={1}
                  max={12000}
                  value={height}
                  onChange={(e) => handleHeightChange(parseInt(e.target.value, 10))}
                  className="font-mono"
                />
              </div>
            </div>

            <div>
              <label htmlFor="resize-fmt" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Output Format
              </label>
              <Select
                id="resize-fmt"
                value={format}
                onChange={(e) => setFormat(e.target.value as typeof format)}
              >
                <option value="image/png">PNG</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/webp">WebP</option>
              </Select>
            </div>

            <Button onClick={resizeNow} className="w-full sm:w-auto">
              <Maximize2 className="h-4 w-4" />
              <span>Resize Image</span>
            </Button>
          </div>
        )}
      </ToolPanel>

      <ToolPanel
        title="Preview & Download"
        subtitle={outBlob ? `${width}×${height} px · ${formatBytes(outBlob.size)}` : "Output preview"}
        actions={
          outBlob &&
          file && (
            <DownloadButton
              variant="primary"
              label={`Download .${ext}`}
              onDownload={() =>
                downloadBlob(outBlob, `${stripFileExtension(file.name)}-${width}x${height}.${ext}`)
              }
            />
          )
        }
      >
        {!previewUrl ? (
          <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <Maximize2 className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              No image loaded
            </p>
            <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
              Upload an image on the left to adjust dimensions and download.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="checkerboard-bg flex max-h-[380px] w-full items-center justify-center overflow-hidden rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt="Resized preview" className="max-h-[340px] object-contain" />
            </div>
            {outBlob && file && (
              <Button
                onClick={() =>
                  downloadBlob(outBlob, `${stripFileExtension(file.name)}-${width}x${height}.${ext}`)
                }
                className="w-full"
              >
                Download Resized Image ({formatBytes(outBlob.size)})
              </Button>
            )}
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
