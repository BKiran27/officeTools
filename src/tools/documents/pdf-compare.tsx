"use client";

import React, { useState } from "react";
import { GitCompare, Loader2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";
import { withBasePath } from "@/lib/asset-path";

interface PageDiff {
  page: number;
  leftChars: number;
  rightChars: number;
  pixelDiffPct: number;
  textChanged: boolean;
  addedSample: string[];
  removedSample: string[];
  diffImageUrl?: string;
}

export default function PdfCompareTool() {
  const [fileA, setFileA] = useState<File | null>(null);
  const [fileB, setFileB] = useState<File | null>(null);
  const [running, setRunning] = useState(false);
  const [diffs, setDiffs] = useState<PageDiff[]>([]);
  const [error, setError] = useState<string | null>(null);

  const compareNow = async () => {
    if (!fileA || !fileB) return;
    setRunning(true);
    setError(null);
    setDiffs([]);

    try {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = withBasePath("/pdf.worker.min.mjs");

      const docA = await pdfjsLib.getDocument({ data: new Uint8Array(await fileA.arrayBuffer()) }).promise;
      const docB = await pdfjsLib.getDocument({ data: new Uint8Array(await fileB.arrayBuffer()) }).promise;

      const totalPages = Math.max(docA.numPages, docB.numPages);
      const results: PageDiff[] = [];

      for (let p = 1; p <= totalPages; p++) {
        const pageA = p <= docA.numPages ? await docA.getPage(p) : null;
        const pageB = p <= docB.numPages ? await docB.getPage(p) : null;

        const textA = pageA
          ? (await pageA.getTextContent()).items.map((i) => ("str" in i ? i.str : "")).join(" ").trim()
          : "";
        const textB = pageB
          ? (await pageB.getTextContent()).items.map((i) => ("str" in i ? i.str : "")).join(" ").trim()
          : "";

        const wordsA = new Set(textA.split(/\s+/).filter(Boolean));
        const wordsB = new Set(textB.split(/\s+/).filter(Boolean));
        const addedSample = Array.from(wordsB).filter((w) => !wordsA.has(w)).slice(0, 12);
        const removedSample = Array.from(wordsA).filter((w) => !wordsB.has(w)).slice(0, 12);

        let pixelDiffPct = 0;
        let diffImageUrl: string | undefined;

        if (pageA && pageB) {
          const vpA = pageA.getViewport({ scale: 1 });
          const vpB = pageB.getViewport({ scale: 1 });
          const w = Math.min(800, Math.max(Math.round(vpA.width), Math.round(vpB.width)));
          const scaleA = w / vpA.width;
          const scaleB = w / vpB.width;
          const h = Math.max(Math.round(vpA.height * scaleA), Math.round(vpB.height * scaleB));

          const cA = document.createElement("canvas");
          const cB = document.createElement("canvas");
          const cOut = document.createElement("canvas");
          cA.width = cB.width = cOut.width = w;
          cA.height = cB.height = cOut.height = h;

          const ctxA = cA.getContext("2d")!;
          const ctxB = cB.getContext("2d")!;
          const ctxOut = cOut.getContext("2d")!;

          ctxA.fillStyle = "#ffffff";
          ctxA.fillRect(0, 0, w, h);
          ctxB.fillStyle = "#ffffff";
          ctxB.fillRect(0, 0, w, h);

          await pageA.render({ canvasContext: ctxA, viewport: pageA.getViewport({ scale: scaleA }) }).promise;
          await pageB.render({ canvasContext: ctxB, viewport: pageB.getViewport({ scale: scaleB }) }).promise;

          const imgA = ctxA.getImageData(0, 0, w, h);
          const imgB = ctxB.getImageData(0, 0, w, h);
          const outData = ctxOut.createImageData(w, h);
          let changed = 0;
          const totalPx = w * h;

          for (let i = 0; i < imgA.data.length; i += 4) {
            const dr = Math.abs(imgA.data[i] - imgB.data[i]);
            const dg = Math.abs(imgA.data[i + 1] - imgB.data[i + 1]);
            const db = Math.abs(imgA.data[i + 2] - imgB.data[i + 2]);
            if (dr + dg + db > 45) {
              changed++;
              outData.data[i] = 225;
              outData.data[i + 1] = 29;
              outData.data[i + 2] = 72;
              outData.data[i + 3] = 255;
            } else {
              outData.data[i] = Math.round((imgB.data[i] + 255) / 2);
              outData.data[i + 1] = Math.round((imgB.data[i + 1] + 255) / 2);
              outData.data[i + 2] = Math.round((imgB.data[i + 2] + 255) / 2);
              outData.data[i + 3] = 255;
            }
          }

          ctxOut.putImageData(outData, 0, 0);
          pixelDiffPct = (changed / totalPx) * 100;
          if (p <= 4) {
            diffImageUrl = cOut.toDataURL("image/png");
          }
        } else {
          pixelDiffPct = 100;
        }

        results.push({
          page: p,
          leftChars: textA.length,
          rightChars: textB.length,
          pixelDiffPct,
          textChanged: textA !== textB,
          addedSample,
          removedSample,
          diffImageUrl,
        });
      }

      setDiffs(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to compare PDF files.");
    } finally {
      setRunning(false);
    }
  };

  const reportText = diffs
    .map(
      (d) =>
        `Page ${d.page}: Visual Diff ${d.pixelDiffPct.toFixed(2)}% | Chars A=${d.leftChars}, B=${d.rightChars} | Added: [${d.addedSample.join(", ")}] | Removed: [${d.removedSample.join(", ")}]`
    )
    .join("\n");

  return (
    <ToolGrid>
      <ToolPanel
        title="Select Two PDFs"
        subtitle="Text & visual pixel diff locally"
        actions={
          <ResetButton
            onReset={() => {
              setFileA(null);
              setFileB(null);
              setDiffs([]);
              setError(null);
            }}
          />
        }
      >
        <div className="space-y-4">
          <FileDropzone
            accept=".pdf,application/pdf"
            label={fileA ? `Original: ${fileA.name}` : "Drop Original PDF (Version A)"}
            onFilesSelected={(f) => setFileA(f[0])}
          />
          <FileDropzone
            accept=".pdf,application/pdf"
            label={fileB ? `Revised: ${fileB.name}` : "Drop Revised PDF (Version B)"}
            onFilesSelected={(f) => setFileB(f[0])}
          />
          <Button onClick={compareNow} disabled={!fileA || !fileB || running} className="w-full">
            {running ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Comparing pages...</span>
              </>
            ) : (
              <>
                <GitCompare className="h-4 w-4" />
                <span>Compare PDFs</span>
              </>
            )}
          </Button>
          {error && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
              {error}
            </p>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Comparison Report"
        actions={
          diffs.length > 0 && (
            <DownloadButton label="Report (.txt)" onDownload={() => downloadText(reportText, "pdf-comparison-report.txt")} />
          )
        }
      >
        {diffs.length === 0 ? (
          <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-dashed border-zinc-200 p-6 text-center text-xs text-zinc-500 dark:border-zinc-800">
            Upload both PDF versions to inspect per-page text additions, removals, and red visual pixel-diff overlays.
          </div>
        ) : (
          <div className="max-h-[540px] space-y-4 overflow-y-auto pr-1">
            {diffs.map((d) => (
              <div key={d.page} className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">Page {d.page}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[11px] ${
                      d.pixelDiffPct > 0.1 || d.textChanged
                        ? "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
                        : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                    }`}
                  >
                    {d.pixelDiffPct.toFixed(2)}% pixel diff
                  </span>
                </div>
                {d.addedSample.length > 0 && (
                  <p className="mt-2 text-[11px] text-emerald-700 dark:text-emerald-300">
                    + Added words: {d.addedSample.join(", ")}
                  </p>
                )}
                {d.removedSample.length > 0 && (
                  <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400">
                    − Removed words: {d.removedSample.join(", ")}
                  </p>
                )}
                {d.diffImageUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={d.diffImageUrl}
                    alt={`Visual diff page ${d.page}`}
                    className="mt-2.5 w-full rounded-lg border border-zinc-200 dark:border-zinc-800"
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
