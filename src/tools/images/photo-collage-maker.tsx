"use client";

import React, { useEffect, useState } from "react";
import { LayoutGrid, ArrowUp, ArrowDown, Trash2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Select, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadBlob } from "@/lib/utils";

interface LoadedImg {
  id: string;
  name: string;
  img: HTMLImageElement;
}

export default function PhotoCollageMakerTool() {
  const [photos, setPhotos] = useState<LoadedImg[]>([]);
  const [cols, setCols] = useState(2);
  const [gap, setGap] = useState(16);
  const [radius, setRadius] = useState(16);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [previewUrl, setPreviewUrl] = useState("");
  const [outBlob, setOutBlob] = useState<Blob | null>(null);

  const handleAddFiles = async (files: File[]) => {
    const loaded: LoadedImg[] = [];
    for (const file of files.slice(0, 9 - photos.length)) {
      const url = URL.createObjectURL(file);
      const img = await new Promise<HTMLImageElement>((resolve) => {
        const i = new Image();
        i.onload = () => {
          URL.revokeObjectURL(url);
          resolve(i);
        };
        i.src = url;
      });
      loaded.push({ id: `${Date.now()}-${Math.random()}`, name: file.name, img });
    }
    setPhotos((prev) => [...prev, ...loaded].slice(0, 9));
  };

  useEffect(() => {
    if (photos.length === 0) {
      setPreviewUrl("");
      setOutBlob(null);
      return;
    }

    const count = photos.length;
    const effectiveCols = Math.min(cols, count);
    const rows = Math.ceil(count / effectiveCols);
    const cellSize = 480;
    const width = effectiveCols * cellSize + (effectiveCols + 1) * gap;
    const height = rows * cellSize + (rows + 1) * gap;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);

    photos.forEach((p, idx) => {
      const col = idx % effectiveCols;
      const row = Math.floor(idx / effectiveCols);
      const x = gap + col * (cellSize + gap);
      const y = gap + row * (cellSize + gap);

      ctx.save();
      ctx.beginPath();
      const r = Math.min(radius, cellSize / 2);
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + cellSize, y, x + cellSize, y + cellSize, r);
      ctx.arcTo(x + cellSize, y + cellSize, x, y + cellSize, r);
      ctx.arcTo(x, y + cellSize, x, y, r);
      ctx.arcTo(x, y, x + cellSize, y, r);
      ctx.closePath();
      ctx.clip();

      // Cover crop inside cell
      const scale = Math.max(cellSize / p.img.naturalWidth, cellSize / p.img.naturalHeight);
      const drawW = p.img.naturalWidth * scale;
      const drawH = p.img.naturalHeight * scale;
      ctx.drawImage(
        p.img,
        x + (cellSize - drawW) / 2,
        y + (cellSize - drawH) / 2,
        drawW,
        drawH
      );
      ctx.restore();
    });

    canvas.toBlob((blob) => {
      if (blob) {
        setOutBlob(blob);
        setPreviewUrl(canvas.toDataURL("image/png"));
      }
    }, "image/png");
  }, [photos, cols, gap, radius, bgColor]);

  const move = (idx: number, dir: -1 | 1) => {
    const next = [...photos];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setPhotos(next);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Photos & Grid Layout"
        subtitle="Combine 2 to 9 images offline"
        actions={<ResetButton onReset={() => setPhotos([])} disabled={photos.length === 0} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept="image/*"
            multiple
            label={photos.length > 0 ? `Add more (${photos.length}/9)` : "Drop up to 9 photos"}
            onFilesSelected={handleAddFiles}
          />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Columns</label>
              <Select value={String(cols)} onChange={(e) => setCols(Number(e.target.value))}>
                <option value="1">1 Col</option>
                <option value="2">2 Cols</option>
                <option value="3">3 Cols</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Spacing ({gap}px)</label>
              <Input type="number" min={0} max={64} value={gap} onChange={(e) => setGap(Number(e.target.value) || 0)} className="font-mono text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Radius ({radius}px)</label>
              <Input type="number" min={0} max={80} value={radius} onChange={(e) => setRadius(Number(e.target.value) || 0)} className="font-mono text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Canvas Bg</label>
              <Input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-9 p-1" />
            </div>
          </div>

          {photos.length > 0 && (
            <ul className="max-h-52 space-y-1.5 overflow-y-auto">
              {photos.map((p, idx) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-1.5 text-xs dark:border-zinc-800"
                >
                  <span className="truncate font-medium">{idx + 1}. {p.name}</span>
                  <div className="flex items-center gap-1">
                    <Button size="icon" variant="ghost" onClick={() => move(idx, -1)} disabled={idx === 0} aria-label="Move up">
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => move(idx, 1)} disabled={idx === photos.length - 1} aria-label="Move down">
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => setPhotos((prev) => prev.filter((x) => x.id !== p.id))} aria-label="Remove photo">
                      <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Collage Output"
        actions={
          outBlob && (
            <DownloadButton label="Download PNG" onDownload={() => downloadBlob(outBlob, "officetools-collage.png")} />
          )
        }
      >
        {!previewUrl ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-6 text-center text-xs text-zinc-500 dark:border-zinc-800">
            <LayoutGrid className="mb-2 h-8 w-8 text-zinc-400" />
            <span>Add 2 or more photos to build a crisp high-resolution collage.</span>
          </div>
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={previewUrl} alt="Photo collage preview" className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800" />
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
