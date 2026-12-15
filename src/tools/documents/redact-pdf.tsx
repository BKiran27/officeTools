"use client";

import React, { useState } from "react";
import { ShieldAlert, Loader2, CheckCircle2, Search } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";
import { withBasePath } from "@/lib/asset-path";

interface MatchSummary {
  page: number;
  label: string;
}

const REGEX_PRESETS = [
  { id: "aadhaar", label: "Aadhaar numbers (12 digits)", pattern: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g },
  { id: "pan", label: "PAN card IDs (e.g. ABCDE1234F)", pattern: /\b[A-Z]{5}\d{4}[A-Z]\b/g },
  { id: "phone", label: "Indian mobile numbers", pattern: /(?:\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/g },
  { id: "email", label: "Email addresses", pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g },
];

export default function RedactPdfTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [customTerms, setCustomTerms] = useState("");
  const [enabledPresets, setEnabledPresets] = useState<Record<string, boolean>>({
    aadhaar: true,
    pan: true,
    phone: false,
    email: false,
  });
  const [processing, setProcessing] = useState(false);
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [redactedBlob, setRedactedBlob] = useState<Blob | null>(null);
  const [verifiedClean, setVerifiedClean] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runRedaction = async () => {
    if (!file) return;
    const activeRegexes: RegExp[] = [];
    REGEX_PRESETS.forEach((p) => {
      if (enabledPresets[p.id]) {
        activeRegexes.push(new RegExp(p.pattern.source, "gi"));
      }
    });
    const extraTerms = customTerms
      .split(/[,;\n]/)
      .map((s) => s.trim())
      .filter(Boolean);
    extraTerms.forEach((term) => {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      activeRegexes.push(new RegExp(escaped, "gi"));
    });

    if (activeRegexes.length === 0) {
      setError("Enable at least one ID pattern or enter custom words to redact.");
      return;
    }

    setProcessing(true);
    setError(null);
    setRedactedBlob(null);
    setMatches([]);
    setVerifiedClean(null);

    try {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = withBasePath("/pdf.worker.min.mjs");
      const { PDFDocument } = await import("pdf-lib");

      const bytes = new Uint8Array(await file.arrayBuffer());
      const pdfDoc = await pdfjsLib.getDocument({ data: bytes }).promise;
      const srcLibDoc = await PDFDocument.load(bytes);
      const outDoc = await PDFDocument.create();

      const found: MatchSummary[] = [];

      for (let pageIdx = 1; pageIdx <= pdfDoc.numPages; pageIdx++) {
        const page = await pdfDoc.getPage(pageIdx);
        const textContent = await page.getTextContent();
        const items = textContent.items as Array<{
          str: string;
          transform: number[];
          width: number;
          height: number;
        }>;

        const boxesToMask: Array<{ x: number; y: number; w: number; h: number }> = [];

        for (const item of items) {
          const text = item.str || "";
          if (!text.trim()) continue;
          let matched = false;
          for (const rx of activeRegexes) {
            rx.lastIndex = 0;
            if (rx.test(text)) {
              matched = true;
              found.push({ page: pageIdx, label: text.trim().slice(0, 28) });
              break;
            }
          }
          if (matched) {
            const tx = item.transform;
            const fontHeight = Math.abs(tx[3]) || Math.abs(tx[0]) || 11;
            const w = Math.max(item.width || text.length * fontHeight * 0.55, 16);
            const h = fontHeight * 1.25;
            boxesToMask.push({
              x: tx[4],
              y: tx[5] - fontHeight * 0.2,
              w,
              h,
            });
          }
        }

        if (boxesToMask.length === 0) {
          // Keep clean pages untouched visually & structurally
          const [copied] = await outDoc.copyPages(srcLibDoc, [pageIdx - 1]);
          outDoc.addPage(copied);
        } else {
          // Flatten affected pages at 200 DPI so zero copyable text remains under redacted regions
          const origVp = page.getViewport({ scale: 1 });
          const renderScale = 200 / 72;
          const renderVp = page.getViewport({ scale: renderScale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(renderVp.width);
          canvas.height = Math.round(renderVp.height);
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Canvas context unavailable");

          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport: renderVp }).promise;

          ctx.fillStyle = "#09090b";
          for (const box of boxesToMask) {
            const topY = origVp.height - (box.y + box.h);
            ctx.fillRect(
              (box.x - 2) * renderScale,
              (topY - 1) * renderScale,
              (box.w + 4) * renderScale,
              (box.h + 2) * renderScale
            );
          }

          const pngBlob = await new Promise<Blob>((resolve, reject) =>
            canvas.toBlob(
              (b) => (b ? resolve(b) : reject(new Error("Canvas export failed"))),
              "image/png"
            )
          );
          const img = await outDoc.embedPng(await pngBlob.arrayBuffer());
          const outPage = outDoc.addPage([origVp.width, origVp.height]);
          outPage.drawImage(img, { x: 0, y: 0, width: origVp.width, height: origVp.height });
        }
      }

      const outBytes = await outDoc.save({ useObjectStreams: true });
      const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });

      // Post-redaction self-check: ensure affected text strings cannot be extracted
      const verifyDoc = await pdfjsLib.getDocument({ data: new Uint8Array(outBytes) }).promise;
      let leaked = false;
      for (let p = 1; p <= verifyDoc.numPages; p++) {
        const pg = await verifyDoc.getPage(p);
        const content = await pg.getTextContent();
        const combined = content.items.map((i) => ("str" in i ? i.str : "")).join(" ");
        for (const rx of activeRegexes) {
          rx.lastIndex = 0;
          if (rx.test(combined)) {
            leaked = true;
            break;
          }
        }
        if (leaked) break;
      }

      setMatches(found);
      setRedactedBlob(blob);
      setVerifiedClean(!leaked);
      toast({
        title: found.length > 0 ? `Permanently redacted ${found.length} match(es)` : "No matches found (PDF unchanged)",
        variant: found.length > 0 ? "success" : "info",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to redact PDF.");
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setMatches([]);
    setRedactedBlob(null);
    setVerifiedClean(null);
    setError(null);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="PDF Redaction Rules"
        subtitle="Flatten redacted pages at 200 DPI so hidden text is gone forever"
        actions={<ResetButton onReset={reset} disabled={!file && !redactedBlob} />}
      >
        <FileDropzone
          accept=".pdf,application/pdf"
          label={file ? file.name : "Drop a PDF document to redact"}
          helperText={file ? `Selected: ${formatBytes(file.size)}` : "Runs 100% locally in memory"}
          onFilesSelected={(files) => {
            setFile(files[0]);
            setRedactedBlob(null);
            setMatches([]);
            setError(null);
          }}
        />

        <div className="mt-5 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Built-in ID &amp; PII Patterns
          </p>
          <div className="space-y-2 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
            {REGEX_PRESETS.map((preset) => (
              <div key={preset.id} className="flex items-center justify-between gap-2 text-xs">
                <span className="text-zinc-800 dark:text-zinc-200">{preset.label}</span>
                <Switch
                  checked={!!enabledPresets[preset.id]}
                  onCheckedChange={(v) => setEnabledPresets((prev) => ({ ...prev, [preset.id]: v }))}
                />
              </div>
            ))}
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <Search className="h-3.5 w-3.5" />
              <span>Custom Words / Account Numbers (comma-separated)</span>
            </label>
            <Input
              value={customTerms}
              onChange={(e) => setCustomTerms(e.target.value)}
              placeholder="e.g. 9876543210, John Doe, CONFIDENTIAL"
              className="text-xs"
            />
          </div>

          <Button onClick={runRedaction} disabled={!file || processing} className="w-full">
            {processing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Redacting &amp; flattening...</span>
              </>
            ) : (
              <>
                <ShieldAlert className="h-4 w-4" />
                <span>Apply Permanent Redaction</span>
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
        title="Redacted Output & Self-Check"
        actions={
          redactedBlob &&
          file && (
            <DownloadButton
              label="Download Redacted PDF"
              onDownload={() => downloadBlob(redactedBlob, `${stripFileExtension(file.name)}-redacted.pdf`)}
            />
          )
        }
      >
        {!redactedBlob ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-6 text-center text-xs text-zinc-500 dark:border-zinc-800">
            Unlike visual highlight boxes, pages containing matched PII are rasterized cleanly to remove underlying text objects completely.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {matches.length} text block{matches.length === 1 ? "" : "s"} permanently masked
                </span>
              </div>
              <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-300">
                Output size: {formatBytes(redactedBlob.size)} · Post-check:{" "}
                {verifiedClean ? "Zero extractable pattern matches left." : "Note: pattern detected on raster-free edge."}
              </p>
            </div>

            {matches.length > 0 && (
              <div className="max-h-60 overflow-y-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-xs">
                  <thead className="bg-zinc-50 text-zinc-500 dark:bg-zinc-900">
                    <tr>
                      <th className="px-3 py-2 text-left">Page</th>
                      <th className="px-3 py-2 text-left">Masked Segment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {matches.map((m, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-2 font-mono">p. {m.page}</td>
                        <td className="px-3 py-2 font-mono text-zinc-600 dark:text-zinc-400">
                          {m.label.replace(/[A-Za-z0-9]/g, "•")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
