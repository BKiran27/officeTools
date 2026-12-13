"use client";

import React, { useState } from "react";
import { RotateCw, Loader2, CheckCircle2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";

export default function PdfRotateTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [angle, setAngle] = useState<90 | 180 | 270>(90);
  const [scope, setScope] = useState<"all" | "range">("all");
  const [pageRange, setPageRange] = useState("1");
  const [processing, setProcessing] = useState(false);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const selected = files[0];
    setError(null);
    setOutBlob(null);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const buf = await selected.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      setFile(selected);
      setBytes(buf);
      setTotalPages(doc.getPageCount());
      setPageRange(`1-${doc.getPageCount()}`);
    } catch {
      setError("Could not read PDF. Ensure it is not password-protected.");
    }
  };

  const applyRotation = async () => {
    if (!bytes || !file) return;
    setError(null);
    setProcessing(true);

    try {
      const { PDFDocument, degrees } = await import("pdf-lib");
      const doc = await PDFDocument.load(bytes);
      const pages = doc.getPages();
      const targetIndices = new Set<number>();

      if (scope === "all") {
        pages.forEach((_, idx) => targetIndices.add(idx));
      } else {
        for (const part of pageRange.split(",").map((s) => s.trim()).filter(Boolean)) {
          if (part.includes("-")) {
            const [a, b] = part.split("-").map((n) => parseInt(n.trim(), 10));
            if (Number.isNaN(a) || Number.isNaN(b) || a < 1 || b > pages.length || a > b) {
              throw new Error(`Invalid range "${part}". Valid pages: 1–${pages.length}`);
            }
            for (let i = a; i <= b; i++) targetIndices.add(i - 1);
          } else {
            const n = parseInt(part, 10);
            if (Number.isNaN(n) || n < 1 || n > pages.length) {
              throw new Error(`Invalid page "${part}". Valid pages: 1–${pages.length}`);
            }
            targetIndices.add(n - 1);
          }
        }
      }

      targetIndices.forEach((idx) => {
        const page = pages[idx];
        const current = page.getRotation().angle;
        page.setRotation(degrees((current + angle) % 360));
      });

      const outBytes = await doc.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
      setOutBlob(blob);
      toast({ title: `Rotated ${targetIndices.size} page(s) by ${angle}°`, variant: "success" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to rotate PDF.");
    } finally {
      setProcessing(false);
    }
  };

  const resetAll = () => {
    setFile(null);
    setBytes(null);
    setOutBlob(null);
    setError(null);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="PDF & Rotation Angle"
        subtitle={file ? `${file.name} · ${totalPages} pages` : "Rotate pages losslessly"}
        actions={file && <ResetButton onReset={resetAll} />}
      >
        {!file ? (
          <FileDropzone
            accept=".pdf,application/pdf"
            onFilesSelected={handleFile}
            label="Drop a PDF file here to rotate pages"
          />
        ) : (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="rot-angle" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Rotation Angle
                </label>
                <Select
                  id="rot-angle"
                  value={angle}
                  onChange={(e) => setAngle(Number(e.target.value) as 90 | 180 | 270)}
                >
                  <option value={90}>90° Clockwise</option>
                  <option value={180}>180° Flip</option>
                  <option value={270}>90° Counter-Clockwise (270°)</option>
                </Select>
              </div>
              <div>
                <label htmlFor="rot-scope" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Pages
                </label>
                <Select
                  id="rot-scope"
                  value={scope}
                  onChange={(e) => setScope(e.target.value as "all" | "range")}
                >
                  <option value="all">All pages (1–{totalPages})</option>
                  <option value="range">Specific page range</option>
                </Select>
              </div>
            </div>

            {scope === "range" && (
              <div>
                <label htmlFor="rot-range" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Page numbers or ranges
                </label>
                <Input
                  id="rot-range"
                  value={pageRange}
                  onChange={(e) => setPageRange(e.target.value)}
                  placeholder="e.g. 1, 3-5"
                  className="font-mono"
                />
              </div>
            )}

            {error && (
              <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
                {error}
              </div>
            )}

            <Button onClick={applyRotation} disabled={processing}>
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCw className="h-4 w-4" />}
              <span>{processing ? "Rotating..." : "Rotate PDF"}</span>
            </Button>
          </div>
        )}
      </ToolPanel>

      <ToolPanel
        title="Rotated PDF Output"
        actions={
          outBlob &&
          file && (
            <DownloadButton
              variant="primary"
              label="Download Rotated PDF"
              onDownload={() =>
                downloadBlob(outBlob, `${stripFileExtension(file.name)}-rotated.pdf`)
              }
            />
          )
        }
      >
        {!outBlob ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <RotateCw className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">
              Select a PDF and click Rotate PDF to generate the updated document.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/30">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">
                  Rotation complete
                </p>
                <p className="mt-0.5 text-xs text-emerald-800 dark:text-emerald-300">
                  {totalPages} pages · {formatBytes(outBlob.size)}
                </p>
              </div>
            </div>
            <Button
              onClick={() =>
                file && downloadBlob(outBlob, `${stripFileExtension(file.name)}-rotated.pdf`)
              }
              className="w-full"
            >
              Download Rotated PDF
            </Button>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
