"use client";

import React, { useEffect, useRef, useState } from "react";
import { Crop, FlipHorizontal, FlipVertical, RotateCw } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { canvasToBlob, loadImageElement } from "@/lib/image-utils";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";

interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export default function ImageCropTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [sourceCanvas, setSourceCanvas] = useState<HTMLCanvasElement | null>(null);
  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, w: 100, h: 100 });
  const [aspect, setAspect] = useState<"free" | "1:1" | "4:3" | "16:9" | "3:2">("free");
  const [format, setFormat] = useState<"image/png" | "image/jpeg" | "image/webp">("image/png");
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [outUrl, setOutUrl] = useState<string | null>(null);

  const stageRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{
    mode: "move" | "se";
    startX: number;
    startY: number;
    orig: CropRect;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (outUrl) URL.revokeObjectURL(outUrl);
    };
  }, [outUrl]);

  const drawStage = (canvasSrc: HTMLCanvasElement, rect: CropRect) => {
    const stage = stageRef.current;
    if (!stage) return;
    const maxStageW = 540;
    const scale = Math.min(1, maxStageW / canvasSrc.width);
    stage.width = Math.round(canvasSrc.width * scale);
    stage.height = Math.round(canvasSrc.height * scale);

    const ctx = stage.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, stage.width, stage.height);
    ctx.drawImage(canvasSrc, 0, 0, stage.width, stage.height);

    // Dim outside crop area
    const sx = rect.x * scale;
    const sy = rect.y * scale;
    const sw = rect.w * scale;
    const sh = rect.h * scale;

    ctx.fillStyle = "rgba(9, 9, 11, 0.52)";
    ctx.fillRect(0, 0, stage.width, sy);
    ctx.fillRect(0, sy + sh, stage.width, stage.height - (sy + sh));
    ctx.fillRect(0, sy, sx, sh);
    ctx.fillRect(sx + sw, sy, stage.width - (sx + sw), sh);

    // Border & rule-of-thirds
    ctx.strokeStyle = "#14b8a6";
    ctx.lineWidth = 2;
    ctx.strokeRect(sx, sy, sw, sh);

    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx + sw / 3, sy);
    ctx.lineTo(sx + sw / 3, sy + sh);
    ctx.moveTo(sx + (2 * sw) / 3, sy);
    ctx.lineTo(sx + (2 * sw) / 3, sy + sh);
    ctx.moveTo(sx, sy + sh / 3);
    ctx.lineTo(sx + sw, sy + sh / 3);
    ctx.moveTo(sx, sy + (2 * sh) / 3);
    ctx.lineTo(sx + sw, sy + (2 * sh) / 3);
    ctx.stroke();

    // SE resize handle
    ctx.fillStyle = "#14b8a6";
    ctx.fillRect(sx + sw - 12, sy + sh - 12, 12, 12);
  };

  useEffect(() => {
    if (sourceCanvas) {
      drawStage(sourceCanvas, crop);
    }
  }, [sourceCanvas, crop]);

  const initFromCanvas = (canvas: HTMLCanvasElement) => {
    setSourceCanvas(canvas);
    const padX = Math.round(canvas.width * 0.1);
    const padY = Math.round(canvas.height * 0.1);
    setCrop({
      x: padX,
      y: padY,
      w: Math.max(20, canvas.width - padX * 2),
      h: Math.max(20, canvas.height - padY * 2),
    });
    setOutBlob(null);
  };

  const handleFilesSelected = async (files: File[]) => {
    const selected = files[0];
    const { img, objectUrl } = await loadImageElement(selected);
    try {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      setFile(selected);
      if (selected.type === "image/jpeg") setFormat("image/jpeg");
      else if (selected.type === "image/webp") setFormat("image/webp");
      else setFormat("image/png");
      initFromCanvas(c);
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  };

  const rotate90 = () => {
    if (!sourceCanvas) return;
    const next = document.createElement("canvas");
    next.width = sourceCanvas.height;
    next.height = sourceCanvas.width;
    const ctx = next.getContext("2d");
    if (!ctx) return;
    ctx.translate(next.width / 2, next.height / 2);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(sourceCanvas, -sourceCanvas.width / 2, -sourceCanvas.height / 2);
    initFromCanvas(next);
  };

  const flip = (axis: "h" | "v") => {
    if (!sourceCanvas) return;
    const next = document.createElement("canvas");
    next.width = sourceCanvas.width;
    next.height = sourceCanvas.height;
    const ctx = next.getContext("2d");
    if (!ctx) return;
    ctx.translate(axis === "h" ? next.width : 0, axis === "v" ? next.height : 0);
    ctx.scale(axis === "h" ? -1 : 1, axis === "v" ? -1 : 1);
    ctx.drawImage(sourceCanvas, 0, 0);
    initFromCanvas(next);
  };

  const applyAspectPreset = (preset: typeof aspect) => {
    setAspect(preset);
    if (!sourceCanvas || preset === "free") return;
    const [rw, rh] = preset.split(":").map(Number);
    const ratio = rw / rh;
    let w = crop.w;
    let h = Math.round(w / ratio);
    if (crop.y + h > sourceCanvas.height) {
      h = sourceCanvas.height - crop.y;
      w = Math.round(h * ratio);
    }
    setCrop((prev) => ({
      ...prev,
      w: Math.max(10, Math.min(w, sourceCanvas.width - prev.x)),
      h: Math.max(10, Math.min(h, sourceCanvas.height - prev.y)),
    }));
  };

  const getStageCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const stage = stageRef.current;
    if (!stage || !sourceCanvas) return { x: 0, y: 0 };
    const bounds = stage.getBoundingClientRect();
    const scaleX = sourceCanvas.width / bounds.width;
    const scaleY = sourceCanvas.height / bounds.height;
    return {
      x: (e.clientX - bounds.left) * scaleX,
      y: (e.clientY - bounds.top) * scaleY,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!sourceCanvas) return;
    const pt = getStageCoords(e);
    const handleTol = Math.max(24, sourceCanvas.width * 0.04);
    const nearSE =
      Math.abs(pt.x - (crop.x + crop.w)) <= handleTol &&
      Math.abs(pt.y - (crop.y + crop.h)) <= handleTol;

    if (nearSE) {
      dragRef.current = { mode: "se", startX: pt.x, startY: pt.y, orig: { ...crop } };
      e.currentTarget.setPointerCapture(e.pointerId);
    } else if (
      pt.x >= crop.x &&
      pt.x <= crop.x + crop.w &&
      pt.y >= crop.y &&
      pt.y <= crop.y + crop.h
    ) {
      dragRef.current = { mode: "move", startX: pt.x, startY: pt.y, orig: { ...crop } };
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag || !sourceCanvas) return;
    const pt = getStageCoords(e);
    const dx = pt.x - drag.startX;
    const dy = pt.y - drag.startY;

    if (drag.mode === "move") {
      const nx = Math.max(0, Math.min(sourceCanvas.width - drag.orig.w, Math.round(drag.orig.x + dx)));
      const ny = Math.max(0, Math.min(sourceCanvas.height - drag.orig.h, Math.round(drag.orig.y + dy)));
      setCrop({ ...drag.orig, x: nx, y: ny });
    } else {
      let nw = Math.max(20, Math.min(sourceCanvas.width - drag.orig.x, Math.round(drag.orig.w + dx)));
      let nh = Math.max(20, Math.min(sourceCanvas.height - drag.orig.y, Math.round(drag.orig.h + dy)));
      if (aspect !== "free") {
        const [rw, rh] = aspect.split(":").map(Number);
        nh = Math.max(20, Math.round(nw / (rw / rh)));
        if (drag.orig.y + nh > sourceCanvas.height) {
          nh = sourceCanvas.height - drag.orig.y;
          nw = Math.round(nh * (rw / rh));
        }
      }
      setCrop({ ...drag.orig, w: nw, h: nh });
    }
  };

  const onPointerUp = () => {
    dragRef.current = null;
  };

  const executeCrop = async () => {
    if (!sourceCanvas) return;
    const outCanvas = document.createElement("canvas");
    outCanvas.width = Math.max(1, crop.w);
    outCanvas.height = Math.max(1, crop.h);
    const ctx = outCanvas.getContext("2d");
    if (!ctx) return;

    if (format === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
    }
    ctx.drawImage(
      sourceCanvas,
      crop.x,
      crop.y,
      crop.w,
      crop.h,
      0,
      0,
      outCanvas.width,
      outCanvas.height
    );

    const blob = await canvasToBlob(outCanvas, format, 0.92);
    if (outUrl) URL.revokeObjectURL(outUrl);
    setOutBlob(blob);
    setOutUrl(URL.createObjectURL(blob));
    toast({ title: `Cropped to ${crop.w}×${crop.h}`, variant: "success" });
  };

  const resetAll = () => {
    if (outUrl) URL.revokeObjectURL(outUrl);
    setFile(null);
    setSourceCanvas(null);
    setOutBlob(null);
    setOutUrl(null);
  };

  const ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";

  return (
    <ToolGrid>
      <ToolPanel
        title="Crop Canvas & Transform"
        subtitle={sourceCanvas ? `Image: ${sourceCanvas.width}×${sourceCanvas.height} px` : "Drag crop box or corner handle"}
        actions={file && <ResetButton onReset={resetAll} />}
      >
        {!sourceCanvas ? (
          <FileDropzone
            accept="image/*"
            onFilesSelected={handleFilesSelected}
            label="Drop an image here to crop, rotate, or flip"
          />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {(["free", "1:1", "4:3", "16:9", "3:2"] as const).map((preset) => (
                <Button
                  key={preset}
                  size="sm"
                  variant={aspect === preset ? "primary" : "outline"}
                  onClick={() => applyAspectPreset(preset)}
                >
                  {preset === "free" ? "Free" : preset}
                </Button>
              ))}
              <div className="ml-auto flex gap-1.5">
                <Button size="sm" variant="outline" onClick={rotate90} title="Rotate 90°">
                  <RotateCw className="h-3.5 w-3.5" />
                </Button>
                <Button size="sm" variant="outline" onClick={() => flip("h")} title="Flip horizontal">
                  <FlipHorizontal className="h-3.5 w-3.5" />
                </Button>
                <Button size="sm" variant="outline" onClick={() => flip("v")} title="Flip vertical">
                  <FlipVertical className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <div className="flex justify-center rounded-xl border border-zinc-200 bg-zinc-100 p-3 dark:border-zinc-800 dark:bg-zinc-950">
              <canvas
                ref={stageRef}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                className="max-w-full cursor-move touch-none rounded-md"
              />
            </div>

            <div className="grid grid-cols-4 gap-2">
              {(["x", "y", "w", "h"] as const).map((key) => (
                <div key={key}>
                  <label className="mb-1 block text-[11px] font-medium uppercase text-zinc-500">
                    {key}
                  </label>
                  <Input
                    type="number"
                    value={crop[key]}
                    onChange={(e) => {
                      const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                      setCrop((prev) => ({
                        ...prev,
                        [key]:
                          key === "x"
                            ? Math.min(val, sourceCanvas.width - prev.w)
                            : key === "y"
                              ? Math.min(val, sourceCanvas.height - prev.h)
                              : key === "w"
                                ? Math.max(10, Math.min(val, sourceCanvas.width - prev.x))
                                : Math.max(10, Math.min(val, sourceCanvas.height - prev.y)),
                      }));
                    }}
                    className="h-9 font-mono text-xs"
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Select
                value={format}
                onChange={(e) => setFormat(e.target.value as typeof format)}
                className="w-36"
                aria-label="Output image format"
              >
                <option value="image/png">PNG</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/webp">WebP</option>
              </Select>
              <Button onClick={executeCrop}>
                <Crop className="h-4 w-4" />
                <span>Apply Crop ({crop.w}×{crop.h})</span>
              </Button>
            </div>
          </div>
        )}
      </ToolPanel>

      <ToolPanel
        title="Cropped Preview"
        subtitle={outBlob ? `${crop.w}×${crop.h} px · ${formatBytes(outBlob.size)}` : "Cropped output"}
        actions={
          outBlob &&
          file && (
            <DownloadButton
              variant="primary"
              label={`Download .${ext}`}
              onDownload={() =>
                downloadBlob(outBlob, `${stripFileExtension(file.name)}-cropped.${ext}`)
              }
            />
          )
        }
      >
        {!outUrl ? (
          <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <Crop className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              No cropped output yet
            </p>
            <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
              Drag the teal box or bottom-right handle on the image, then click Apply Crop.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="checkerboard-bg flex max-h-[380px] items-center justify-center overflow-hidden rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={outUrl} alt="Cropped result" className="max-h-[340px] object-contain" />
            </div>
            {outBlob && file && (
              <Button
                onClick={() =>
                  downloadBlob(outBlob, `${stripFileExtension(file.name)}-cropped.${ext}`)
                }
                className="w-full"
              >
                Download Cropped Image ({formatBytes(outBlob.size)})
              </Button>
            )}
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
