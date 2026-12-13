"use client";

import React, { useState } from "react";
import { FileText, Loader2, Scissors } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";

function parsePageRanges(expr: string, totalPages: number): number[] {
  const pages = new Set<number>();
  const parts = expr
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  for (const part of parts) {
    if (part.includes("-")) {
      const [startStr, endStr] = part.split("-").map((s) => s.trim());
      const start = parseInt(startStr, 10);
      const end = parseInt(endStr, 10);
      if (Number.isNaN(start) || Number.isNaN(end) || start < 1 || end > totalPages || start > end) {
        throw new Error(`Invalid range "${part}". Valid pages are 1-${totalPages}.`);
      }
      for (let i = start; i <= end; i++) pages.add(i - 1);
    } else {
      const num = parseInt(part, 10);
      if (Number.isNaN(num) || num < 1 || num > totalPages) {
        throw new Error(`Invalid page "${part}". Valid pages are 1-${totalPages}.`);
      }
      pages.add(num - 1);
    }
  }

  return Array.from(pages).sort((a, b) => a - b);
}

interface SplitOutput {
  name: string;
  blob: Blob;
  pageCount: number;
}

export default function PdfSplitTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [mode, setMode] = useState<"range" | "all">("range");
  const [rangeText, setRangeText] = useState("1");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outputs, setOutputs] = useState<SplitOutput[]>([]);

  const handleFile = async (files: File[]) => {
    const selected = files[0];
    setError(null);
    setOutputs([]);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const buf = await selected.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      const count = doc.getPageCount();
      setFile(selected);
      setBytes(buf);
      setTotalPages(count);
      setRangeText(count > 1 ? `1-${Math.min(2, count)}` : "1");
    } catch {
      setError("Could not read PDF. Ensure it is not password-protected.");
    }
  };

  const handleSplit = async () => {
    if (!bytes || !file) return;
    setError(null);
    setProcessing(true);

    try {
      const { PDFDocument } = await import("pdf-lib");
      const src = await PDFDocument.load(bytes);
      const baseName = stripFileExtension(file.name);

      if (mode === "range") {
        const indices = parsePageRanges(rangeText, totalPages);
        if (indices.length === 0) {
          throw new Error("Enter at least one page number or range.");
        }
        const outDoc = await PDFDocument.create();
        const copied = await outDoc.copyPages(src, indices);
        copied.forEach((p) => outDoc.addPage(p));
        const outBytes = await outDoc.save();
        const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
        setOutputs([{ name: `${baseName}-extracted.pdf`, blob, pageCount: indices.length }]);
        toast({ title: `Extracted ${indices.length} page(s)`, variant: "success" });
      } else {
        const list: SplitOutput[] = [];
        for (let i = 0; i < totalPages; i++) {
          const outDoc = await PDFDocument.create();
          const [copied] = await outDoc.copyPages(src, [i]);
          outDoc.addPage(copied);
          const outBytes = await outDoc.save();
          const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
          list.push({
            name: `${baseName}-page-${i + 1}.pdf`,
            blob,
            pageCount: 1,
          });
        }
        setOutputs(list);
        toast({ title: `Split into ${list.length} PDF files`, variant: "success" });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to split PDF.");
    } finally {
      setProcessing(false);
    }
  };

  const downloadZip = async () => {
    if (outputs.length === 0) return;
    const JSZip = (await import("jszip")).default;
    const zip = new JSZip();
    for (const item of outputs) {
      zip.file(item.name, item.blob);
    }
    const zipBlob = await zip.generateAsync({ type: "blob" });
    downloadBlob(zipBlob, `${stripFileExtension(file?.name || "split")}-pages.zip`);
  };

  const resetAll = () => {
    setFile(null);
    setBytes(null);
    setTotalPages(0);
    setOutputs([]);
    setError(null);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Source PDF & Split Options"
        subtitle={file ? `${file.name} · ${totalPages} pages (${formatBytes(file.size)})` : "Select a PDF document"}
        actions={file && <ResetButton onReset={resetAll} />}
      >
        {!file ? (
          <FileDropzone
            accept=".pdf,application/pdf"
            onFilesSelected={handleFile}
            label="Drop a PDF file here or click to browse"
          />
        ) : (
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-3 dark:border-zinc-800 dark:bg-zinc-950/60">
              <FileText className="h-5 w-5 text-teal-700 dark:text-teal-400" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {file.name}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {totalPages} total pages · {formatBytes(file.size)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode("range")}
                className={`rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                  mode === "range"
                    ? "border-teal-700 bg-teal-50 text-teal-900 dark:border-teal-500 dark:bg-teal-950/50 dark:text-teal-200"
                    : "border-zinc-200 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }`}
              >
                Extract page range
                <span className="mt-0.5 block text-xs font-normal opacity-80">
                  Single PDF from chosen pages
                </span>
              </button>
              <button
                type="button"
                onClick={() => setMode("all")}
                className={`rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                  mode === "all"
                    ? "border-teal-700 bg-teal-50 text-teal-900 dark:border-teal-500 dark:bg-teal-950/50 dark:text-teal-200"
                    : "border-zinc-200 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }`}
              >
                Split all pages
                <span className="mt-0.5 block text-xs font-normal opacity-80">
                  One PDF per page ({totalPages})
                </span>
              </button>
            </div>

            {mode === "range" && (
              <div>
                <label htmlFor="page-range" className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  Pages to extract (1–{totalPages})
                </label>
                <Input
                  id="page-range"
                  value={rangeText}
                  onChange={(e) => setRangeText(e.target.value)}
                  placeholder="e.g. 1-3, 5, 8-10"
                  className="font-mono"
                />
                <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  Use commas and hyphens, e.g. <code>1-3, 5</code>
                </p>
              </div>
            )}

            <Button onClick={handleSplit} disabled={processing} className="w-full sm:w-auto">
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Scissors className="h-4 w-4" />}
              <span>{processing ? "Splitting..." : "Split PDF"}</span>
            </Button>
          </div>
        )}

        {error && (
          <div role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
            {error}
          </div>
        )}
      </ToolPanel>

      <ToolPanel
        title="Split Output"
        subtitle={outputs.length > 0 ? `${outputs.length} file(s) generated` : "Download extracted PDFs"}
        actions={
          outputs.length > 1 && (
            <DownloadButton variant="primary" label="Download All (ZIP)" onDownload={downloadZip} />
          )
        }
      >
        {outputs.length === 0 ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <Scissors className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              No split files yet
            </p>
            <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
              Upload a PDF and select either custom page ranges or split every page.
            </p>
          </div>
        ) : (
          <ul className="max-h-[400px] space-y-2 overflow-y-auto pr-1">
            {outputs.map((item) => (
              <li
                key={item.name}
                className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-950/60"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {item.name}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {item.pageCount} {item.pageCount === 1 ? "page" : "pages"} · {formatBytes(item.blob.size)}
                  </p>
                </div>
                <DownloadButton
                  label="Download"
                  onDownload={() => downloadBlob(item.blob, item.name)}
                />
              </li>
            ))}
          </ul>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
