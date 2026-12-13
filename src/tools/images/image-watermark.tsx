"use client";

import React, { useEffect, useRef, useState } from "react";
import { Stamp } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Input, Select } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { canvasToBlob, loadImageElement } from "@/lib/image-utils";
import { downloadBlob, stripFileExtension } from "@/lib/utils";

export default function ImageWatermarkTool() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("CONFIDENTIAL · officeTools");
  const [layout, setLayout] = useState<"tiled" | "bottom-right" | "center">("tiled");
  const [color, setColor] = useState("#FFFFFF");
  const [opacity, setOpacity] = useState(35);
  const [fontSize, setFontSize] = useState(32);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const draw = () => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(img, 0, 0);
    if (!text.trim()) return;

    ctx.save();
    ctx.globalAlpha = opacity / 100;
    ctx.fillStyle = color;
    const scaledSize = Math.max(12, Math.round((fontSize / 800) * Math.max(canvas.width, canvas.height)));
    ctx.font = `700 ${scaledSize}px Inter, system-ui, sans-serif`;

    if (layout === "bottom-right") {
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillText(text, canvas.width - scaledSize, canvas.height - scaledSize);
    } else if (layout === "center") {
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(-Math.PI / 6);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 0, 0);
    } else {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const stepX = Math.max(220, ctx.measureText(text).width + scaledSize * 2.5);
      const stepY = scaledSize * 4.2;
      for (let y = -canvas.height; y < canvas.height * 2; y += stepY) {
        for (let x = -canvas.width; x < canvas.width * 2; x += stepX) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(-Math.PI / 6);
          ctx.fillText(text, 0, 0);
          ctx.restore();
        }
      }
    }
    ctx.restore();
  };

  useEffect(() => {
    draw();
  });

  const handleFile = async (files: File[]) => {
    const selected = files[0];
    const { img } = await loadImageElement(selected);
    imgRef.current = img;
    setFile(selected);
    draw();
  };

  const downloadImage = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !file) return;
    const blob = await canvasToBlob(canvas, "image/png");
    downloadBlob(blob, `${stripFileExtension(file.name)}-watermarked.png`);
  };

  const resetAll = () => {
    imgRef.current = null;
    setFile(null);
  };

  return (
    <ToolGrid>
      <ToolPanel title="Watermark Settings" actions={file && <ResetButton onReset={resetAll} />}>
        <div className="space-y-4">
          {!file && (
            <FileDropzone
              accept="image/*"
              onFilesSelected={handleFile}
              label="Drop an image to add a watermark"
            />
          )}

          <div>
            <label htmlFor="wm-text" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Watermark Text
            </label>
            <Input
              id="wm-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter watermark text..."
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="wm-layout" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Placement
              </label>
              <Select id="wm-layout" value={layout} onChange={(e) => setLayout(e.target.value as typeof layout)}>
                <option value="tiled">Tiled Diagonal</option>
                <option value="center">Single Center Diagonal</option>
                <option value="bottom-right">Bottom Right Corner</option>
              </Select>
            </div>
            <div>
              <label htmlFor="wm-color" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Text Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="wm-color"
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="h-10 w-12 cursor-pointer rounded-lg border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900"
                />
                <span className="font-mono text-xs">{color}</span>
              </div>
            </div>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
              <span>Opacity</span>
              <span className="font-mono">{opacity}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={100}
              value={opacity}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="w-full accent-teal-700 dark:accent-teal-400"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
              <span>Font Scale</span>
              <span className="font-mono">{fontSize}</span>
            </div>
            <input
              type="range"
              min={14}
              max={72}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-full accent-teal-700 dark:accent-teal-400"
            />
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Watermarked Preview"
        actions={file && <DownloadButton variant="primary" label="Download PNG" onDownload={downloadImage} />}
      >
        {!file ? (
          <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <Stamp className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">Drop an image on the left to stamp a watermark locally.</p>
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
