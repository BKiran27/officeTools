"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, FilePlus2, Loader2, Trash2, CheckCircle2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { downloadBlob, formatBytes } from "@/lib/utils";

interface ImageQueueItem {
  id: string;
  file: File;
  previewUrl: string;
}

async function imageFileToPngOrJpgBytes(file: File): Promise<{ kind: "jpg" | "png"; bytes: ArrayBuffer }> {
  const mime = file.type.toLowerCase();
  if (mime === "image/jpeg" || mime === "image/jpg") {
    return { kind: "jpg", bytes: await file.arrayBuffer() };
  }
  if (mime === "image/png") {
    return { kind: "png", bytes: await file.arrayBuffer() };
  }

  // Convert WebP/GIF/BMP/SVG to PNG via Canvas
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Could not decode ${file.name}`));
      el.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    ctx.drawImage(img, 0, 0);
    const pngBlob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG conversion failed"))), "image/png")
    );
    return { kind: "png", bytes: await pngBlob.arrayBuffer() };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function ImagesToPdfTool() {
  const { toast } = useToast();
  const [items, setItems] = useState<ImageQueueItem[]>([]);
  const [pageSize, setPageSize] = useState<"a4" | "letter" | "fit">("a4");
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("portrait");
  const [margin, setMargin] = useState<number>(24);
  const [building, setBuilding] = useState(false);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFilesSelected = (files: File[]) => {
    setError(null);
    setPdfBlob(null);
    const added = files.map((file) => ({
      id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setItems((prev) => [...prev, ...added]);
  };

  const moveItem = (index: number, dir: -1 | 1) => {
    setPdfBlob(null);
    setItems((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const removeItem = (id: string) => {
    setPdfBlob(null);
    setItems((prev) => {
      const target = prev.find((x) => x.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((x) => x.id !== id);
    });
  };

  const generatePdf = async () => {
    if (items.length === 0) return;
    setError(null);
    setBuilding(true);

    try {
      const { PDFDocument, PageSizes } = await import("pdf-lib");
      const doc = await PDFDocument.create();

      for (const item of items) {
        const { kind, bytes } = await imageFileToPngOrJpgBytes(item.file);
        const embedded = kind === "jpg" ? await doc.embedJpg(bytes) : await doc.embedPng(bytes);

        let pageW: number;
        let pageH: number;

        if (pageSize === "fit") {
          pageW = embedded.width + margin * 2;
          pageH = embedded.height + margin * 2;
        } else {
          const base = pageSize === "a4" ? PageSizes.A4 : PageSizes.Letter;
          pageW = orientation === "portrait" ? base[0] : base[1];
          pageH = orientation === "portrait" ? base[1] : base[0];
        }

        const page = doc.addPage([pageW, pageH]);
        const availW = Math.max(10, pageW - margin * 2);
        const availH = Math.max(10, pageH - margin * 2);
        const scale = Math.min(availW / embedded.width, availH / embedded.height);
        const drawW = embedded.width * scale;
        const drawH = embedded.height * scale;

        page.drawImage(embedded, {
          x: (pageW - drawW) / 2,
          y: (pageH - drawH) / 2,
          width: drawW,
          height: drawH,
        });
      }

      const outBytes = await doc.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
      setPdfBlob(blob);
      toast({ title: "PDF created successfully", variant: "success" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create PDF.");
    } finally {
      setBuilding(false);
    }
  };

  const resetAll = () => {
    items.forEach((i) => URL.revokeObjectURL(i.previewUrl));
    setItems([]);
    setPdfBlob(null);
    setError(null);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Images & Page Layout"
        subtitle={items.length > 0 ? `${items.length} image(s) queued` : "JPG, PNG, WebP supported"}
        actions={items.length > 0 && <ResetButton onReset={resetAll} />}
      >
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="img-pdf-size" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Page Size
              </label>
              <Select
                id="img-pdf-size"
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as "a4" | "letter" | "fit")}
              >
                <option value="a4">A4</option>
                <option value="letter">US Letter</option>
                <option value="fit">Fit to Image</option>
              </Select>
            </div>
            <div>
              <label htmlFor="img-pdf-orient" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Orientation
              </label>
              <Select
                id="img-pdf-orient"
                value={orientation}
                disabled={pageSize === "fit"}
                onChange={(e) => setOrientation(e.target.value as "portrait" | "landscape")}
              >
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </Select>
            </div>
            <div>
              <label htmlFor="img-pdf-margin" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Margin
              </label>
              <Select
                id="img-pdf-margin"
                value={margin}
                onChange={(e) => setMargin(Number(e.target.value))}
              >
                <option value={0}>None (0 pt)</option>
                <option value={16}>Small (16 pt)</option>
                <option value={24}>Normal (24 pt)</option>
                <option value={48}>Wide (48 pt)</option>
              </Select>
            </div>
          </div>

          <FileDropzone
            accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
            multiple
            onFilesSelected={handleFilesSelected}
            label="Drop images here or click to browse"
          />

          {items.length > 0 && (
            <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-zinc-50/70 p-2 dark:border-zinc-800 dark:bg-zinc-950/60"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="h-10 w-10 shrink-0 rounded-md border border-zinc-200 object-cover dark:border-zinc-700"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {item.file.name}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Page {idx + 1} · {formatBytes(item.file.size)}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={() => moveItem(idx, -1)} disabled={idx === 0}>
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === items.length - 1}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => removeItem(item.id)}>
                      <Trash2 className="h-4 w-4 text-rose-500" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </div>
          )}

          <Button onClick={generatePdf} disabled={items.length === 0 || building}>
            {building && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{building ? "Building PDF..." : "Create PDF"}</span>
          </Button>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Generated PDF"
        subtitle="Ready for immediate download"
        actions={
          pdfBlob && (
            <DownloadButton
              variant="primary"
              label="Download PDF"
              onDownload={() => downloadBlob(pdfBlob, "images-combined.pdf")}
            />
          )
        }
      >
        {!pdfBlob ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <FilePlus2 className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              No PDF generated yet
            </p>
            <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
              Add images, choose your page layout, and click Create PDF.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/30">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">
                  PDF ready
                </p>
                <p className="mt-0.5 text-xs text-emerald-800 dark:text-emerald-300">
                  {items.length} page(s) · {formatBytes(pdfBlob.size)}
                </p>
              </div>
            </div>
            <Button onClick={() => downloadBlob(pdfBlob, "images-combined.pdf")} className="w-full">
              Download images-combined.pdf
            </Button>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
