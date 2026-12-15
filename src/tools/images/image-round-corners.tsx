"use client";

import React, { useEffect, useRef, useState } from "react";
import { Circle } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Switch } from "@/components/ui/switch";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { canvasToBlob, loadImageElement } from "@/lib/image-utils";
import { downloadBlob, stripFileExtension } from "@/lib/utils";

export default function ImageRoundCornersTool() {
  const [file, setFile] = useState<File | null>(null);
  const [radiusPct, setRadiusPct] = useState(20);
  const [circleMode, setCircleMode] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const renderRounded = () => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return;

    const w = circleMode ? Math.min(img.naturalWidth, img.naturalHeight) : img.naturalWidth;
    const h = circleMode ? w : img.naturalHeight;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, w, h);
    const r = circleMode ? w / 2 : (Math.min(w, h) / 2) * (radiusPct / 50);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.arcTo(w, 0, w, h, r);
    ctx.arcTo(w, h, 0, h, r);
    ctx.arcTo(0, h, 0, 0, r);
    ctx.arcTo(0, 0, w, 0, r);
    ctx.closePath();
    ctx.clip();

    const sx = (img.naturalWidth - w) / 2;
    const sy = (img.naturalHeight - h) / 2;
    ctx.drawImage(img, sx, sy, w, h, 0, 0, w, h);
    ctx.restore();
  };

  useEffect(() => {
    renderRounded();
  });

  const handleFile = async (files: File[]) => {
    const selected = files[0];
    const { img } = await loadImageElement(selected);
    imgRef.current = img;
    setFile(selected);
    renderRounded();
  };

  const downloadPng = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !file) return;
    const blob = await canvasToBlob(canvas, "image/png");
    downloadBlob(blob, `${stripFileExtension(file.name)}-rounded.png`);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Corner Radius & Shape"
        actions={file && <ResetButton onReset={() => { setFile(null); imgRef.current = null; }} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept="image/*"
            onFilesSelected={handleFile}
            label="Drop an image to round corners or make a circle avatar"
          />

          <Switch
            checked={circleMode}
            onCheckedChange={setCircleMode}
            label="Perfect Circle Avatar (1:1 crop)"
          />

          {!circleMode && (
            <div>
              <div className="mb-1 flex justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
                <span>Corner Radius</span>
                <span className="font-mono">{radiusPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={50}
                value={radiusPct}
                onChange={(e) => setRadiusPct(Number(e.target.value))}
                className="w-full accent-teal-700 dark:accent-teal-400"
              />
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Transparent PNG Preview"
        actions={file && <DownloadButton variant="primary" label="Download PNG" onDownload={downloadPng} />}
      >
        {!file ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <Circle className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">Upload an image on the left to export rounded transparent PNGs.</p>
          </div>
        ) : (
          <div className="checkerboard-bg flex max-h-[380px] items-center justify-center overflow-hidden rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
            <canvas ref={canvasRef} className="max-h-[340px] max-w-full object-contain" />
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
