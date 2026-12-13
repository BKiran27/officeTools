"use client";

import React, { useEffect, useRef, useState } from "react";
import { ShieldAlert, Trash2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { canvasToBlob, loadImageElement } from "@/lib/image-utils";
import { downloadBlob, stripFileExtension } from "@/lib/utils";

interface MaskBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export default function IdMaskerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [boxes, setBoxes] = useState<MaskBox[]>([]);
  const [maskStyle, setMaskStyle] = useState<"black" | "white">("black");
  const [drawingBox, setDrawingBox] = useState<MaskBox | null>(null);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startRef = useRef<{ x: number; y: number } | null>(null);

  const redraw = () => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(img, 0, 0);
    ctx.fillStyle = maskStyle === "black" ? "#09090b" : "#ffffff";
    [...boxes, ...(drawingBox ? [drawingBox] : [])].forEach((b) => {
      ctx.fillRect(b.x, b.y, b.w, b.h);
    });
  };

  useEffect(() => {
    redraw();
  });

  const handleFile = async (files: File[]) => {
    const selected = files[0];
    const { img } = await loadImageElement(selected);
    imgRef.current = img;
    setFile(selected);
    setBoxes([]);
    redraw();
  };

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * c.width,
      y: ((e.clientY - r.top) / r.height) * c.height,
    };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    const p = getPos(e);
    startRef.current = p;
    canvasRef.current.setPointerCapture(e.pointerId);
    setDrawingBox({ x: p.x, y: p.y, w: 0, h: 0 });
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!startRef.current) return;
    const p = getPos(e);
    const sx = startRef.current.x;
    const sy = startRef.current.y;
    setDrawingBox({
      x: Math.min(sx, p.x),
      y: Math.min(sy, p.y),
      w: Math.abs(p.x - sx),
      h: Math.abs(p.y - sy),
    });
  };

  const onUp = () => {
    if (drawingBox && drawingBox.w > 8 && drawingBox.h > 8) {
      setBoxes((prev) => [...prev, drawingBox]);
    }
    startRef.current = null;
    setDrawingBox(null);
  };

  const downloadMasked = async () => {
    const c = canvasRef.current;
    if (!c || !file) return;
    const blob = await canvasToBlob(c, "image/png");
    downloadBlob(blob, `${stripFileExtension(file.name)}-masked.png`);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="ID Card / Document Redaction"
        subtitle="Drag rectangles over Aadhaar, PAN, SSN, or sensitive fields"
        actions={file && <ResetButton onReset={() => { setFile(null); setBoxes([]); imgRef.current = null; }} />}
      >
        {!file ? (
          <FileDropzone
            accept="image/*"
            onFilesSelected={handleFile}
            label="Drop an ID card photo or scan to mask sensitive numbers"
          />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Select
                value={maskStyle}
                onChange={(e) => setMaskStyle(e.target.value as "black" | "white")}
                className="w-44"
                aria-label="Mask color"
              >
                <option value="black">Solid Black Mask</option>
                <option value="white">Solid White Mask</option>
              </Select>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setBoxes((b) => b.slice(0, -1))} disabled={boxes.length === 0}>
                  Undo Box
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setBoxes([])} disabled={boxes.length === 0}>
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear ({boxes.length})</span>
                </Button>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-zinc-100 p-2 dark:border-zinc-800 dark:bg-zinc-950">
              <canvas
                ref={canvasRef}
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                className="max-h-[420px] w-full cursor-crosshair touch-none object-contain"
              />
            </div>
          </div>
        )}
      </ToolPanel>

      <ToolPanel
        title="Export Masked Copy"
        subtitle={`${boxes.length} redaction box(es) applied`}
        actions={file && <DownloadButton variant="primary" label="Download Masked PNG" onDownload={downloadMasked} />}
      >
        {!file ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <ShieldAlert className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">
              Upload an ID image on the left and drag over digits to permanently redact them in a clean PNG copy.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Pixels covered by the mask are overwritten directly on the exported image—they cannot be recovered from the downloaded file.
            </p>
            <DownloadButton variant="primary" label="Download Masked PNG" className="w-full" onDownload={downloadMasked} />
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
