"use client";

import React, { useState } from "react";
import { ShieldCheck, ShieldAlert, FileCheck2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { CopyButton, ResetButton } from "@/components/ui/action-buttons";
import { formatBytes } from "@/lib/utils";

interface SignatureSummary {
  fileName: string;
  fileSize: number;
  pageCount: number;
  hasSignatureDict: boolean;
  byteRangeCount: number;
  signerNames: string[];
  reasons: string[];
  subFilters: string[];
  timestamps: string[];
}

function extractMatches(raw: string, regex: RegExp): string[] {
  const hits = new Set<string>();
  let m: RegExpExecArray | null;
  let guard = 0;
  while ((m = regex.exec(raw)) !== null && guard < 30) {
    if (m[1]) hits.add(m[1].trim());
    guard++;
  }
  return Array.from(hits);
}

export default function PdfSignatureInspectorTool() {
  const [summary, setSummary] = useState<SignatureSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const inspectPdf = async (files: File[]) => {
    const file = files[0];
    setError(null);
    setSummary(null);

    try {
      const buf = await file.arrayBuffer();
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.load(buf, { ignoreEncryption: true });

      const text = new TextDecoder("latin1").decode(new Uint8Array(buf));
      const byteRangeMatches = text.match(/\/ByteRange\s*\[/g) || [];
      const hasSig = /\/Type\s*\/Sig\b/.test(text) || /\/FT\s*\/Sig\b/.test(text);

      const signerNames = extractMatches(text, /\/Name\s*\(([^()]{2,80})\)/g);
      const reasons = extractMatches(text, /\/Reason\s*\(([^()]{2,120})\)/g);
      const subFilters = extractMatches(text, /\/SubFilter\s*\/([A-Za-z0-9._-]+)/g);
      const timestamps = extractMatches(text, /\/M\s*\((D:[^()]{8,30})\)/g);

      setSummary({
        fileName: file.name,
        fileSize: file.size,
        pageCount: doc.getPageCount(),
        hasSignatureDict: hasSig || byteRangeMatches.length > 0,
        byteRangeCount: byteRangeMatches.length,
        signerNames,
        reasons,
        subFilters,
        timestamps,
      });
    } catch {
      setError("Could not inspect PDF. Ensure it is a valid PDF file.");
    }
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Signed PDF Input"
        subtitle="Inspect PKCS#7 / Adobe / e-Aadhaar / Form-16 signature dictionaries"
        actions={summary && <ResetButton onReset={() => setSummary(null)} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept=".pdf,application/pdf"
            onFilesSelected={inspectPdf}
            label="Drop any signed PDF here to inspect signature metadata"
          />

          {error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 text-xs leading-relaxed text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
            <p className="font-semibold text-zinc-800 dark:text-zinc-200">
              About browser signature inspection
            </p>
            <p className="mt-1">
              This tool scans the PDF&apos;s cryptographic <code>/Sig</code> dictionary, <code>/ByteRange</code>, signer <code>/Name</code>, and SubFilter (e.g. <code>adbe.pkcs7.detached</code>) locally. For legal root-CA trust chain validation, always open official documents in Adobe Acrobat Reader with trusted certificates enabled.
            </p>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Signature Inspection Report"
        actions={summary && <CopyButton text={JSON.stringify(summary, null, 2)} label="Copy JSON" />}
      >
        {!summary ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <FileCheck2 className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">Drop a PDF on the left to inspect embedded signature dictionaries.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              className={`flex items-start gap-3 rounded-xl border p-4 ${
                summary.hasSignatureDict
                  ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-800/70 dark:bg-emerald-950/30"
                  : "border-amber-200 bg-amber-50/70 dark:border-amber-800/70 dark:bg-amber-950/30"
              }`}
            >
              {summary.hasSignatureDict ? (
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
              )}
              <div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {summary.hasSignatureDict
                    ? `Digital signature field detected (${summary.byteRangeCount} ByteRange)`
                    : "No embedded PKCS#7 digital signature detected"}
                </p>
                <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                  {summary.fileName} · {summary.pageCount} pages · {formatBytes(summary.fileSize)}
                </p>
              </div>
            </div>

            <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 text-xs dark:divide-zinc-800 dark:border-zinc-800">
              <div className="flex justify-between gap-4 px-4 py-3">
                <span className="font-medium text-zinc-500">Signer Name(s)</span>
                <span className="font-mono text-right">{summary.signerNames.join(", ") || "—"}</span>
              </div>
              <div className="flex justify-between gap-4 px-4 py-3">
                <span className="font-medium text-zinc-500">SubFilter Standard</span>
                <span className="font-mono text-right">{summary.subFilters.join(", ") || "—"}</span>
              </div>
              <div className="flex justify-between gap-4 px-4 py-3">
                <span className="font-medium text-zinc-500">Reason</span>
                <span className="font-mono text-right">{summary.reasons.join(", ") || "—"}</span>
              </div>
              <div className="flex justify-between gap-4 px-4 py-3">
                <span className="font-medium text-zinc-500">Timestamp(s)</span>
                <span className="font-mono text-right">{summary.timestamps.join(", ") || "—"}</span>
              </div>
            </div>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
