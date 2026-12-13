"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight, RotateCw, Trash2, Loader2, CheckCircle2, Layers } from "lucide-react";
import { ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { withBasePath } from "@/lib/asset-path";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";

interface PageThumb {
  id: string;
  origIndex: number;
  rotation: number;
  thumbUrl: string;
}

export default function PdfPageOrganizerTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [rawBytes, setRawBytes] = useState<ArrayBuffer | null>(null);
  const [pages, setPages] = useState<PageThumb[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);

  const loadPdf = async (files: File[]) => {
    const selected = files[0];
    setFile(selected);
    setOutBlob(null);
    setLoading(true);
    try {
      const buf = await selected.arrayBuffer();
      setRawBytes(buf);

      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = withBasePath("/pdf.worker.min.mjs");
      const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buf.slice(0)) }).promise;

      const list: PageThumb[] = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const vp = page.getViewport({ scale: 0.45 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.floor(vp.width));
        canvas.height = Math.max(1, Math.floor(vp.height));
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;
        }
        list.push({
          id: `p-${i}-${Math.random().toString(36).slice(2, 6)}`,
          origIndex: i - 1,
          rotation: 0,
          thumbUrl: canvas.toDataURL("image/jpeg", 0.78),
        });
      }
      setPages(list);
    } finally {
      setLoading(false);
    }
  };

  const movePage = (idx: number, dir: -1 | 1) => {
    setOutBlob(null);
    setPages((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const rotatePage = (idx: number) => {
    setOutBlob(null);
    setPages((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, rotation: (p.rotation + 90) % 360 } : p))
    );
  };

  const deletePage = (idx: number) => {
    setOutBlob(null);
    setPages((prev) => prev.filter((_, i) => i !== idx));
  };

  const saveOrganized = async () => {
    if (!rawBytes || pages.length === 0) return;
    setSaving(true);
    try {
      const { PDFDocument, degrees } = await import("pdf-lib");
      const src = await PDFDocument.load(rawBytes);
      const out = await PDFDocument.create();
      const copied = await out.copyPages(
        src,
        pages.map((p) => p.origIndex)
      );
      copied.forEach((page, i) => {
        if (pages[i].rotation !== 0) {
          const cur = page.getRotation().angle;
          page.setRotation(degrees((cur + pages[i].rotation) % 360));
        }
        out.addPage(page);
      });

      const outBytes = await out.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
      setOutBlob(blob);
      toast({ title: `Saved ${pages.length} organized page(s)`, variant: "success" });
    } finally {
      setSaving(false);
    }
  };

  const resetAll = () => {
    setFile(null);
    setRawBytes(null);
    setPages([]);
    setOutBlob(null);
  };

  return (
    <ToolPanel
      title="Visual PDF Page Organizer"
      subtitle={file ? `${file.name} · ${pages.length} active page(s)` : "Reorder, rotate, or delete individual PDF pages"}
      actions={
        file && (
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={saveOrganized} disabled={pages.length === 0 || saving}>
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Layers className="h-3.5 w-3.5" />}
              <span>{saving ? "Building..." : "Save Organized PDF"}</span>
            </Button>
            {outBlob && (
              <DownloadButton
                variant="primary"
                label={`Download (${formatBytes(outBlob.size)})`}
                onDownload={() =>
                  downloadBlob(outBlob, `${stripFileExtension(file.name)}-organized.pdf`)
                }
              />
            )}
            <ResetButton onReset={resetAll} />
          </div>
        )
      }
    >
      {!file ? (
        <FileDropzone
          accept=".pdf,application/pdf"
          onFilesSelected={loadPdf}
          label="Drop a PDF file here to reorder, rotate, or delete pages"
        />
      ) : loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-zinc-500">
          <Loader2 className="h-5 w-5 animate-spin text-teal-700" />
          <span>Rendering page thumbnails locally...</span>
        </div>
      ) : (
        <div className="space-y-4">
          {outBlob && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/30 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Reorganized PDF ready ({pages.length} pages · {formatBytes(outBlob.size)}).</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {pages.map((p, idx) => (
              <div
                key={p.id}
                className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-zinc-50/70 p-2.5 dark:border-zinc-800 dark:bg-zinc-950/60"
              >
                <div className="flex h-44 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-white p-1 dark:border-zinc-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.thumbUrl}
                    alt={`Page ${p.origIndex + 1}`}
                    style={{ transform: `rotate(${p.rotation}deg)` }}
                    className="max-h-40 max-w-full object-contain transition-transform duration-150"
                  />
                </div>

                <div className="mt-2 flex items-center justify-between text-xs text-zinc-500">
                  <span className="font-mono font-semibold text-zinc-800 dark:text-zinc-200">
                    #{idx + 1} (orig {p.origIndex + 1})
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between gap-1">
                  <Button size="icon" variant="outline" onClick={() => movePage(idx, -1)} disabled={idx === 0} title="Move left">
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="icon" variant="outline" onClick={() => movePage(idx, 1)} disabled={idx === pages.length - 1} title="Move right">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="icon" variant="outline" onClick={() => rotatePage(idx)} title="Rotate 90°">
                    <RotateCw className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => deletePage(idx)} title="Delete page">
                    <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </ToolPanel>
  );
}
