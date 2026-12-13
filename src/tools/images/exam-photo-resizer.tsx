"use client";

import React, { useEffect, useState } from "react";
import { Camera } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { canvasToBlob, loadImageElement } from "@/lib/image-utils";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";

const PRESETS = [
  { id: "passport", label: "Passport Photo (413×531 px · <50 KB)", w: 413, h: 531, kb: 50 },
  { id: "exam-photo", label: "Exam Portal Photo (200×230 px · <40 KB)", w: 200, h: 230, kb: 40 },
  { id: "signature", label: "Exam Signature (140×60 px · <20 KB)", w: 140, h: 60, kb: 20 },
  { id: "ssc-sig", label: "Wide Signature (300×120 px · <20 KB)", w: 300, h: 120, kb: 20 },
  { id: "us-visa", label: "US Visa / Square (600×600 px · <240 KB)", w: 600, h: 600, kb: 240 },
];

export default function ExamPhotoResizerTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [width, setWidth] = useState(200);
  const [height, setHeight] = useState(230);
  const [maxKb, setMaxKb] = useState(40);
  const [whiteBg, setWhiteBg] = useState(true);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [outUrl, setOutUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (outUrl) URL.revokeObjectURL(outUrl);
    };
  }, [outUrl]);

  const processImage = async (
    targetFile: File,
    w = width,
    h = height,
    kb = maxKb,
    fillWhite = whiteBg
  ) => {
    const { img, objectUrl } = await loadImageElement(targetFile);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(16, w);
      canvas.height = Math.max(16, h);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = fillWhite ? "#ffffff" : "#000000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Cover-fit centered crop so aspect ratio stays natural without stretching
      const scale = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(
        img,
        (canvas.width - drawW) / 2,
        (canvas.height - drawH) / 2,
        drawW,
        drawH
      );

      const targetBytes = Math.max(2, kb) * 1024;
      let low = 0.08;
      let high = 0.96;
      let best = await canvasToBlob(canvas, "image/jpeg", 0.85);
      for (let i = 0; i < 8; i++) {
        const mid = (low + high) / 2;
        const candidate = await canvasToBlob(canvas, "image/jpeg", mid);
        if (candidate.size <= targetBytes) {
          best = candidate;
          low = mid;
        } else {
          high = mid;
          if (i === 7 && best.size > targetBytes) best = candidate;
        }
      }

      if (outUrl) URL.revokeObjectURL(outUrl);
      setOutBlob(best);
      setOutUrl(URL.createObjectURL(best));
      toast({
        title: `Ready: ${canvas.width}×${canvas.height} px (${formatBytes(best.size)})`,
        variant: "success",
      });
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  };

  const handleFilesSelected = (files: File[]) => {
    const f = files[0];
    setFile(f);
    processImage(f);
  };

  const applyPreset = (p: (typeof PRESETS)[number]) => {
    setWidth(p.w);
    setHeight(p.h);
    setMaxKb(p.kb);
    if (file) processImage(file, p.w, p.h, p.kb, whiteBg);
  };

  const resetAll = () => {
    if (outUrl) URL.revokeObjectURL(outUrl);
    setFile(null);
    setOutBlob(null);
    setOutUrl(null);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Preset Dimensions & KB Target"
        subtitle="Fits portal limits automatically"
        actions={file && <ResetButton onReset={resetAll} />}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <Button key={p.id} size="sm" variant="outline" onClick={() => applyPreset(p)}>
                {p.label}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="ex-w" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Width (px)
              </label>
              <Input
                id="ex-w"
                type="number"
                min={16}
                value={width}
                onChange={(e) => setWidth(parseInt(e.target.value, 10) || 200)}
                className="font-mono"
              />
            </div>
            <div>
              <label htmlFor="ex-h" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Height (px)
              </label>
              <Input
                id="ex-h"
                type="number"
                min={16}
                value={height}
                onChange={(e) => setHeight(parseInt(e.target.value, 10) || 230)}
                className="font-mono"
              />
            </div>
            <div>
              <label htmlFor="ex-kb" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Max Size (KB)
              </label>
              <Input
                id="ex-kb"
                type="number"
                min={2}
                value={maxKb}
                onChange={(e) => setMaxKb(parseInt(e.target.value, 10) || 20)}
                className="font-mono"
              />
            </div>
          </div>

          <Switch
            checked={whiteBg}
            onCheckedChange={setWhiteBg}
            label="Fill transparent background with white"
          />

          <FileDropzone
            accept="image/*"
            onFilesSelected={handleFilesSelected}
            label="Drop photo or signature scan here"
          />

          {file && (
            <Button onClick={() => processImage(file)}>
              <Camera className="h-4 w-4" />
              <span>Generate Portal JPG</span>
            </Button>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Formatted Output"
        subtitle={outBlob ? `${width}×${height} px · ${formatBytes(outBlob.size)}` : "Preview"}
        actions={
          outBlob &&
          file && (
            <DownloadButton
              variant="primary"
              label="Download JPG"
              onDownload={() =>
                downloadBlob(outBlob, `${stripFileExtension(file.name)}-${width}x${height}.jpg`)
              }
            />
          )
        }
      >
        {!outUrl || !outBlob ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <Camera className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">
              Select a preset and drop your photo or signature to resize to exact KB limits.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="checkerboard-bg flex max-h-[340px] w-full items-center justify-center rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={outUrl} alt="Formatted exam photo" className="max-h-[280px] rounded border border-zinc-200 object-contain shadow-xs" />
            </div>
            <div className="text-center text-xs text-zinc-600 dark:text-zinc-400">
              Dimensions: <strong>{width}×{height} px</strong> · Size:{" "}
              <strong className="text-emerald-600 dark:text-emerald-400">{formatBytes(outBlob.size)}</strong>{" "}
              (Target ≤ {maxKb} KB)
            </div>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
