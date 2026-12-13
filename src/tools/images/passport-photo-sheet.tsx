"use client";

import React, { useEffect, useRef, useState } from "react";
import { Grid2X2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Select } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { canvasToBlob, loadImageElement } from "@/lib/image-utils";
import { downloadBlob, stripFileExtension } from "@/lib/utils";

const SHEETS = {
  "4x6": { label: "4×6 inch Photo Paper (8 copies)", w: 1800, h: 1200, cols: 4, rows: 2 },
  a4: { label: "A4 Print Sheet (20 copies)", w: 2480, h: 3508, cols: 4, rows: 5 },
};

export default function PassportPhotoSheetTool() {
  const [file, setFile] = useState<File | null>(null);
  const [sheet, setSheet] = useState<"4x6" | "a4">("4x6");
  const [cutLines, setCutLines] = useState(true);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const renderSheet = () => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return;

    const cfg = SHEETS[sheet];
    canvas.width = cfg.w;
    canvas.height = cfg.h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, cfg.w, cfg.h);

    const gap = 36;
    const marginX = 72;
    const marginY = 72;
    const cellW = Math.floor((cfg.w - marginX * 2 - gap * (cfg.cols - 1)) / cfg.cols);
    const cellH = Math.floor((cfg.h - marginY * 2 - gap * (cfg.rows - 1)) / cfg.rows);

    for (let r = 0; r < cfg.rows; r++) {
      for (let c = 0; c < cfg.cols; c++) {
        const x = marginX + c * (cellW + gap);
        const y = marginY + r * (cellH + gap);

        // Cover crop inside passport slot
        const scale = Math.max(cellW / img.naturalWidth, cellH / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;

        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, cellW, cellH);
        ctx.clip();
        ctx.drawImage(img, x + (cellW - dw) / 2, y + (cellH - dh) / 2, dw, dh);
        ctx.restore();

        if (cutLines) {
          ctx.strokeStyle = "#d4d4d8";
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, cellW, cellH);
        }
      }
    }
  };

  useEffect(() => {
    renderSheet();
  });

  const handleFile = async (files: File[]) => {
    const selected = files[0];
    const { img } = await loadImageElement(selected);
    imgRef.current = img;
    setFile(selected);
    renderSheet();
  };

  const downloadSheet = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !file) return;
    const blob = await canvasToBlob(canvas, "image/jpeg", 0.94);
    downloadBlob(blob, `${stripFileExtension(file.name)}-sheet-${sheet}.jpg`);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Passport Photo & Sheet Size"
        actions={file && <ResetButton onReset={() => { setFile(null); imgRef.current = null; }} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept="image/*"
            onFilesSelected={handleFile}
            label="Drop your passport photo to tile on a printable sheet"
          />

          <div>
            <label htmlFor="ps-sheet" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Print Paper Size
            </label>
            <Select id="ps-sheet" value={sheet} onChange={(e) => setSheet(e.target.value as typeof sheet)}>
              <option value="4x6">{SHEETS["4x6"].label}</option>
              <option value="a4">{SHEETS.a4.label}</option>
            </Select>
          </div>

          <Switch checked={cutLines} onCheckedChange={setCutLines} label="Draw light scissor cut borders" />
        </div>
      </ToolPanel>

      <ToolPanel
        title="Printable Sheet Preview"
        actions={file && <DownloadButton variant="primary" label="Download Print JPG" onDownload={downloadSheet} />}
      >
        {!file ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <Grid2X2 className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">Upload a portrait photo to create a 300-DPI print sheet.</p>
          </div>
        ) : (
          <div className="flex max-h-[420px] items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 p-3 dark:border-zinc-800 dark:bg-zinc-950">
            <canvas ref={canvasRef} className="max-h-[380px] max-w-full rounded border border-zinc-300 object-contain shadow-sm" />
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
