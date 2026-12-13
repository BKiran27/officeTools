"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, FileText, Loader2, Trash2, CheckCircle2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { downloadBlob, formatBytes } from "@/lib/utils";

interface PdfQueueItem {
  id: string;
  file: File;
  bytes: ArrayBuffer;
  pageCount: number;
}

export default function PdfMergeTool() {
  const { toast } = useToast();
  const [items, setItems] = useState<PdfQueueItem[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [merging, setMerging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mergedResult, setMergedResult] = useState<{
    blob: Blob;
    pages: number;
    fileCount: number;
  } | null>(null);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setMergedResult(null);
    setLoadingFiles(true);

    try {
      const { PDFDocument } = await import("pdf-lib");
      const loaded: PdfQueueItem[] = [];

      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
        loaded.push({
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          file,
          bytes,
          pageCount: doc.getPageCount(),
        });
      }

      setItems((prev) => [...prev, ...loaded]);
      toast({
        title: `Added ${loaded.length} PDF${loaded.length > 1 ? "s" : ""}`,
        variant: "success",
      });
    } catch {
      setError("One or more PDFs could not be read (encrypted or corrupted files are not supported).");
    } finally {
      setLoadingFiles(false);
    }
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    setMergedResult(null);
    setItems((prev) => {
      const next = [...prev];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const removeItem = (id: string) => {
    setMergedResult(null);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleMerge = useCallback(async () => {
    if (items.length < 2) {
      setError("Please add at least 2 PDF files to merge.");
      return;
    }

    setError(null);
    setMerging(true);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const merged = await PDFDocument.create();

      for (const item of items) {
        const src = await PDFDocument.load(item.bytes);
        const copied = await merged.copyPages(src, src.getPageIndices());
        copied.forEach((page) => merged.addPage(page));
      }

      const outBytes = await merged.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
      setMergedResult({
        blob,
        pages: merged.getPageCount(),
        fileCount: items.length,
      });
      toast({ title: "PDFs merged locally", variant: "success" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to merge PDFs.");
    } finally {
      setMerging(false);
    }
  }, [items, toast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && items.length >= 2 && !merging) {
        e.preventDefault();
        handleMerge();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [items.length, merging, handleMerge]);

  const resetAll = () => {
    setItems([]);
    setMergedResult(null);
    setError(null);
  };

  const totalPages = items.reduce((sum, item) => sum + item.pageCount, 0);

  return (
    <ToolGrid>
      <ToolPanel
        title="Input PDFs"
        subtitle={items.length > 0 ? `${items.length} file(s) · ${totalPages} pages total` : "Drop two or more PDFs"}
        actions={
          items.length > 0 && <ResetButton onReset={resetAll} />
        }
      >
        <FileDropzone
          accept=".pdf,application/pdf"
          multiple
          onFilesSelected={handleFilesSelected}
          label="Drop PDF files here or click to browse"
          helperText="Reorder files below before merging · Processed locally"
        />

        {loadingFiles && (
          <div className="mt-4 flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
            <Loader2 className="h-4 w-4 animate-spin text-teal-700 dark:text-teal-400" />
            <span>Reading PDF pages...</span>
          </div>
        )}

        {error && (
          <div role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
            {error}
          </div>
        )}

        {items.length > 0 && (
          <ul className="mt-4 space-y-2" aria-label="Queued PDF files">
            {items.map((item, idx) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-950/60"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-teal-50 text-xs font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                    {idx + 1}
                  </span>
                  <FileText className="h-4 w-4 shrink-0 text-zinc-400" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {item.file.name}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {item.pageCount} {item.pageCount === 1 ? "page" : "pages"} · {formatBytes(item.file.size)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    aria-label={`Move ${item.file.name} up`}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === items.length - 1}
                    aria-label={`Move ${item.file.name} down`}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.file.name}`}
                  >
                    <Trash2 className="h-4 w-4 text-rose-500" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex items-center gap-3">
          <Button
            onClick={handleMerge}
            disabled={items.length < 2 || merging}
            className="w-full sm:w-auto"
          >
            {merging && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{merging ? "Merging PDFs..." : `Merge ${items.length || ""} PDFs`}</span>
          </Button>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Merged Output"
        subtitle="Ready to download locally"
        actions={
          mergedResult && (
            <DownloadButton
              variant="primary"
              label="Download Merged PDF"
              onDownload={() => downloadBlob(mergedResult.blob, "merged-document.pdf")}
            />
          )
        }
      >
        {!mergedResult ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <FileText className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              No merged PDF yet
            </p>
            <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
              Add at least two PDF files on the left, arrange their order, and click Merge PDFs.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/30">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">
                  Merge complete
                </p>
                <p className="mt-0.5 text-xs text-emerald-800 dark:text-emerald-300">
                  Combined {mergedResult.fileCount} files into {mergedResult.pages} pages ({formatBytes(mergedResult.blob.size)}).
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Files</p>
                <p className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                  {mergedResult.fileCount}
                </p>
              </div>
              <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Pages</p>
                <p className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                  {mergedResult.pages}
                </p>
              </div>
              <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Output Size</p>
                <p className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                  {formatBytes(mergedResult.blob.size)}
                </p>
              </div>
            </div>

            <Button
              onClick={() => downloadBlob(mergedResult.blob, "merged-document.pdf")}
              className="w-full"
            >
              Download merged-document.pdf
            </Button>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
