"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pipette } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { canvasToBlob, loadImageElement, rgbToHex, rgbToHsl } from "@/lib/image-utils";
import { downloadBlob, stripFileExtension } from "@/lib/utils";

const BACKDROP_PRESETS = [
  { name: "Pure White", hex: "#FFFFFF" },
  { name: "Studio Gray", hex: "#F4F4F5" },
  { name: "Passport Blue", hex: "#2563EB" },
  { name: "Teal Accent", hex: "#0F766E" },
  { name: "Warm Cream", hex: "#FEF3C7" },
  { name: "Charcoal", hex: "#18181B" },
];

export default function BackgroundColorPickerTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [pickedColor, setPickedColor] = useState<{ r: number; g: number; b: number; hex: string }>({
    r: 15,
    g: 118,
    b: 110,
    hex: "#0F766E",
  });
  const [palette, setPalette] = useState<string[]>([]);
  const [backdropHex, setBackdropHex] = useState("#FFFFFF");
  const [chromaTolerance, setChromaTolerance] = useState(0);
  const [compositedBlob, setCompositedBlob] = useState<Blob | null>(null);

  const pickerCanvasRef = useRef<HTMLCanvasElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const sourceImgRef = useRef<HTMLImageElement | null>(null);

  const renderComposited = async (
    img: HTMLImageElement,
    bgHex: string,
    tolerance: number
  ) => {
    const out = previewCanvasRef.current;
    if (!out) return;
    out.width = img.naturalWidth;
    out.height = img.naturalHeight;
    const ctx = out.getContext("2d");
    if (!ctx) return;

    if (tolerance > 0) {
      const temp = document.createElement("canvas");
      temp.width = img.naturalWidth;
      temp.height = img.naturalHeight;
      const tctx = temp.getContext("2d");
      if (tctx) {
        tctx.drawImage(img, 0, 0);
        const imgData = tctx.getImageData(0, 0, temp.width, temp.height);
        const data = imgData.data;
        // Sample top-left pixel as background reference
        const br = data[0];
        const bg = data[1];
        const bb = data[2];
        const maxDist = tolerance * 2.55;
        for (let i = 0; i < data.length; i += 4) {
          const dist = Math.sqrt(
            (data[i] - br) ** 2 + (data[i + 1] - bg) ** 2 + (data[i + 2] - bb) ** 2
          );
          if (dist < maxDist) {
            data[i + 3] = 0;
          }
        }
        tctx.putImageData(imgData, 0, 0);
        ctx.fillStyle = bgHex;
        ctx.fillRect(0, 0, out.width, out.height);
        ctx.drawImage(temp, 0, 0);
      }
    } else {
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.drawImage(img, 0, 0);
    }

    const blob = await canvasToBlob(out, "image/png");
    setCompositedBlob(blob);
  };

  useEffect(() => {
    if (sourceImgRef.current) {
      renderComposited(sourceImgRef.current, backdropHex, chromaTolerance);
    }
  }, [backdropHex, chromaTolerance]);

  const handleFilesSelected = async (files: File[]) => {
    const selected = files[0];
    const { img } = await loadImageElement(selected);
    sourceImgRef.current = img;
    setFile(selected);

    const canvas = pickerCanvasRef.current;
    if (canvas) {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        // Sample dominant palette using coarse grid
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        const buckets = new Map<string, number>();
        const step = Math.max(4, Math.floor((data.length / 4) / 2500)) * 4;
        for (let i = 0; i < data.length; i += step) {
          if (data[i + 3] < 128) continue;
          const qr = Math.round(data[i] / 24) * 24;
          const qg = Math.round(data[i + 1] / 24) * 24;
          const qb = Math.round(data[i + 2] / 24) * 24;
          const hex = rgbToHex(qr, qg, qb);
          buckets.set(hex, (buckets.get(hex) || 0) + 1);
        }
        const top = Array.from(buckets.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8)
          .map(([hex]) => hex);
        setPalette(top);
      }
    }

    await renderComposited(img, backdropHex, chromaTolerance);
  };

  const handleCanvasPick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = pickerCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const pixel = ctx.getImageData(x, y, 1, 1).data;
    const hex = rgbToHex(pixel[0], pixel[1], pixel[2]);
    setPickedColor({ r: pixel[0], g: pixel[1], b: pixel[2], hex });
    toast({ title: `Picked ${hex}`, variant: "info" });
  };

  const resetAll = () => {
    sourceImgRef.current = null;
    setFile(null);
    setPalette([]);
    setCompositedBlob(null);
  };

  const hsl = rgbToHsl(pickedColor.r, pickedColor.g, pickedColor.b);
  const rgbString = `rgb(${pickedColor.r}, ${pickedColor.g}, ${pickedColor.b})`;
  const hslString = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;

  return (
    <ToolGrid>
      <ToolPanel
        title="Image Color Sampler"
        subtitle={file ? "Click any pixel on the image to inspect its color" : "Upload PNG, JPG, or WebP"}
        actions={file && <ResetButton onReset={resetAll} />}
      >
        {!file ? (
          <FileDropzone
            accept="image/*"
            onFilesSelected={handleFilesSelected}
            label="Drop an image to pick colors or replace background"
          />
        ) : (
          <div className="space-y-4">
            <div className="checkerboard-bg flex max-h-[360px] items-center justify-center overflow-hidden rounded-xl border border-zinc-200 p-2 dark:border-zinc-800">
              <canvas
                ref={pickerCanvasRef}
                onClick={handleCanvasPick}
                className="max-h-[340px] max-w-full cursor-crosshair object-contain"
              />
            </div>

            {palette.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Extracted Palette (click to select)
                </p>
                <div className="flex flex-wrap gap-2">
                  {palette.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => {
                        const r = parseInt(hex.slice(1, 3), 16);
                        const g = parseInt(hex.slice(3, 5), 16);
                        const b = parseInt(hex.slice(5, 7), 16);
                        setPickedColor({ r, g, b, hex });
                      }}
                      title={hex}
                      className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs font-mono text-zinc-700 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 cursor-pointer"
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-sm border border-black/10"
                        style={{ backgroundColor: hex }}
                      />
                      <span>{hex}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </ToolPanel>

      <ToolPanel
        title="Picked Color & Background Fill"
        subtitle="Inspect color codes or apply a solid backdrop"
        actions={
          compositedBlob &&
          file && (
            <DownloadButton
              variant="primary"
              label="Download PNG"
              onDownload={() =>
                downloadBlob(compositedBlob, `${stripFileExtension(file.name)}-backdrop.png`)
              }
            />
          )
        }
      >
        <Tabs defaultValue="eyedropper">
          <TabsList>
            <TabsTrigger value="eyedropper">Picked Color</TabsTrigger>
            <TabsTrigger value="backdrop">Background Filler</TabsTrigger>
          </TabsList>

          <TabsContent value="eyedropper" className="space-y-4">
            <div className="flex items-center gap-4 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <div
                className="h-16 w-16 shrink-0 rounded-xl border border-black/10 shadow-inner"
                style={{ backgroundColor: pickedColor.hex }}
              />
              <div>
                <p className="font-mono text-lg font-bold text-zinc-900 dark:text-zinc-100">
                  {pickedColor.hex}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Click anywhere on the uploaded image to update
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {[
                { label: "HEX", val: pickedColor.hex },
                { label: "RGB", val: rgbString },
                { label: "HSL", val: hslString },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 text-xs font-semibold text-zinc-500">{row.label}</span>
                    <code className="font-mono text-sm text-zinc-900 dark:text-zinc-100">
                      {row.val}
                    </code>
                  </div>
                  <CopyButton text={row.val} />
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="backdrop" className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {BACKDROP_PRESETS.map((p) => (
                <button
                  key={p.hex}
                  type="button"
                  onClick={() => setBackdropHex(p.hex)}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                    backdropHex.toUpperCase() === p.hex
                      ? "border-teal-600 bg-teal-50 text-teal-900 dark:bg-teal-950/50 dark:text-teal-200"
                      : "border-zinc-200 dark:border-zinc-800"
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-black/15"
                    style={{ backgroundColor: p.hex }}
                  />
                  <span>{p.name}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <input
                type="color"
                aria-label="Custom background color"
                value={backdropHex}
                onChange={(e) => setBackdropHex(e.target.value)}
                className="h-10 w-12 cursor-pointer rounded-lg border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900"
              />
              <Input
                value={backdropHex}
                onChange={(e) => setBackdropHex(e.target.value)}
                className="w-36 font-mono"
                aria-label="Background HEX color"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
                <label htmlFor="chroma-tol">Solid Edge Knock-out Tolerance (0 = PNG alpha only)</label>
                <span className="font-mono">{chromaTolerance}%</span>
              </div>
              <input
                id="chroma-tol"
                type="range"
                min={0}
                max={45}
                value={chromaTolerance}
                onChange={(e) => setChromaTolerance(Number(e.target.value))}
                className="w-full accent-teal-700 dark:accent-teal-400"
              />
            </div>

            {!file ? (
              <div className="flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-6 text-center dark:border-zinc-800">
                <Pipette className="mb-2 h-8 w-8 text-zinc-300 dark:text-zinc-700" />
                <p className="text-xs text-zinc-500">Upload a transparent PNG or photo on the left.</p>
              </div>
            ) : (
              <div className="flex max-h-[280px] items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 p-2 dark:border-zinc-800 dark:bg-zinc-950">
                <canvas ref={previewCanvasRef} className="max-h-[260px] max-w-full object-contain" />
              </div>
            )}
          </TabsContent>
        </Tabs>
      </ToolPanel>
    </ToolGrid>
  );
}
