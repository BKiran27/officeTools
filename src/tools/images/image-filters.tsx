"use client";

import React, { useEffect, useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { canvasToBlob, loadImageElement } from "@/lib/image-utils";
import { downloadBlob, stripFileExtension } from "@/lib/utils";

export default function ImageFiltersTool() {
  const [file, setFile] = useState<File | null>(null);
  const [grayscale, setGrayscale] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [sepia, setSepia] = useState(0);
  const [format, setFormat] = useState<"image/png" | "image/jpeg" | "image/webp">("image/png");

  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const renderFiltered = () => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.filter = `grayscale(${grayscale}%) brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) sepia(${sepia}%)`;
    ctx.drawImage(img, 0, 0);
  };

  useEffect(() => {
    renderFiltered();
  });

  const handleFile = async (files: File[]) => {
    const selected = files[0];
    const { img } = await loadImageElement(selected);
    imgRef.current = img;
    setFile(selected);
    renderFiltered();
  };

  const applyPreset = (name: "reset" | "bw" | "doc" | "vintage") => {
    if (name === "reset") {
      setGrayscale(0);
      setBrightness(100);
      setContrast(100);
      setSaturate(100);
      setSepia(0);
    } else if (name === "bw") {
      setGrayscale(100);
      setBrightness(100);
      setContrast(115);
      setSaturate(100);
      setSepia(0);
    } else if (name === "doc") {
      setGrayscale(100);
      setBrightness(112);
      setContrast(145);
      setSaturate(100);
      setSepia(0);
    } else {
      setGrayscale(0);
      setBrightness(102);
      setContrast(95);
      setSaturate(85);
      setSepia(55);
    }
  };

  const downloadOut = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !file) return;
    const blob = await canvasToBlob(canvas, format, 0.92);
    const ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";
    downloadBlob(blob, `${stripFileExtension(file.name)}-filtered.${ext}`);
  };

  const resetAll = () => {
    imgRef.current = null;
    setFile(null);
    applyPreset("reset");
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Filter Controls"
        actions={file && <ResetButton onReset={resetAll} />}
      >
        <div className="space-y-4">
          {!file && (
            <FileDropzone
              accept="image/*"
              onFilesSelected={handleFile}
              label="Drop an image to adjust B&W, brightness, or contrast"
            />
          )}

          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => applyPreset("bw")}>
              Black &amp; White
            </Button>
            <Button size="sm" variant="outline" onClick={() => applyPreset("doc")}>
              Crisp Document Scan
            </Button>
            <Button size="sm" variant="outline" onClick={() => applyPreset("vintage")}>
              Warm Sepia
            </Button>
            <Button size="sm" variant="ghost" onClick={() => applyPreset("reset")}>
              Reset Filters
            </Button>
          </div>

          {[
            { label: "Grayscale (B&W)", val: grayscale, set: setGrayscale, min: 0, max: 100 },
            { label: "Brightness", val: brightness, set: setBrightness, min: 30, max: 200 },
            { label: "Contrast", val: contrast, set: setContrast, min: 30, max: 220 },
            { label: "Saturation", val: saturate, set: setSaturate, min: 0, max: 200 },
            { label: "Sepia", val: sepia, set: setSepia, min: 0, max: 100 },
          ].map((ctrl) => (
            <div key={ctrl.label}>
              <div className="mb-1 flex justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
                <span>{ctrl.label}</span>
                <span className="font-mono">{ctrl.val}%</span>
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                value={ctrl.val}
                onChange={(e) => ctrl.set(Number(e.target.value))}
                className="w-full accent-teal-700 dark:accent-teal-400"
              />
            </div>
          ))}

          <div>
            <label htmlFor="flt-fmt" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Export Format
            </label>
            <Select id="flt-fmt" value={format} onChange={(e) => setFormat(e.target.value as typeof format)}>
              <option value="image/png">PNG</option>
              <option value="image/jpeg">JPG</option>
              <option value="image/webp">WebP</option>
            </Select>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Live Filtered Preview"
        actions={file && <DownloadButton variant="primary" label="Download Image" onDownload={downloadOut} />}
      >
        {!file ? (
          <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <SlidersHorizontal className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">Upload an image on the left to preview live adjustments.</p>
          </div>
        ) : (
          <div className="checkerboard-bg flex max-h-[420px] items-center justify-center overflow-hidden rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
            <canvas ref={canvasRef} className="max-h-[380px] max-w-full object-contain" />
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
