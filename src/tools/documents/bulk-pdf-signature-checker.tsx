"use client";

import React, { useState } from "react";
import { ShieldCheck, ShieldAlert, Loader2 } from "lucide-react";
import { ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText, formatBytes } from "@/lib/utils";

interface BulkSigRow {
  fileName: string;
  size: number;
  pages: number;
  signed: boolean;
  signer: string;
  subFilter: string;
}

export default function BulkPdfSignatureCheckerTool() {
  const [rows, setRows] = useState<BulkSigRow[]>([]);
  const [scanning, setScanning] = useState(false);

  const handleFiles = async (files: File[]) => {
    setScanning(true);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const scanned: BulkSigRow[] = [];

      for (const file of files) {
        try {
          const buf = await file.arrayBuffer();
          const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
          const text = new TextDecoder("latin1").decode(new Uint8Array(buf));
          const signed = /\/ByteRange\s*\[/.test(text) || /\/Type\s*\/Sig\b/.test(text);
          const nameMatch = text.match(/\/Name\s*\(([^()]{2,80})\)/);
          const subMatch = text.match(/\/SubFilter\s*\/([A-Za-z0-9._-]+)/);
          scanned.push({
            fileName: file.name,
            size: file.size,
            pages: doc.getPageCount(),
            signed,
            signer: nameMatch?.[1]?.trim() || "—",
            subFilter: subMatch?.[1]?.trim() || "—",
          });
        } catch {
          scanned.push({
            fileName: file.name,
            size: file.size,
            pages: 0,
            signed: false,
            signer: "Unreadable PDF",
            subFilter: "—",
          });
        }
      }

      setRows((prev) => [...prev, ...scanned]);
    } finally {
      setScanning(false);
    }
  };

  const exportCsv = () => {
    const lines = ["File Name,Pages,Size Bytes,Signature Detected,Signer Name,SubFilter"];
    rows.forEach((r) => {
      lines.push(
        `"${r.fileName.replace(/"/g, '""')}",${r.pages},${r.size},${r.signed ? "Yes" : "No"},"${r.signer.replace(/"/g, '""')}","${r.subFilter}"`
      );
    });
    downloadText(lines.join("\n"), "pdf-signature-report.csv", "text/csv;charset=utf-8");
  };

  return (
    <div className="space-y-6">
      <ToolPanel
        title="Batch Upload PDFs"
        subtitle="Scan dozens of PDFs at once for embedded digital signatures"
        actions={rows.length > 0 && <ResetButton onReset={() => setRows([])} />}
      >
        <FileDropzone
          accept=".pdf,application/pdf"
          multiple
          onFilesSelected={handleFiles}
          label="Drop multiple PDF files here to check signatures in bulk"
        />
        {scanning && (
          <div className="mt-4 flex items-center gap-2 text-sm text-zinc-500">
            <Loader2 className="h-4 w-4 animate-spin text-teal-700" />
            <span>Scanning PDF signature dictionaries...</span>
          </div>
        )}
      </ToolPanel>

      <ToolPanel
        title="Signature Audit Table"
        subtitle={`${rows.filter((r) => r.signed).length} signed / ${rows.length} total`}
        actions={
          rows.length > 0 && (
            <DownloadButton variant="primary" label="Export CSV Report" onDownload={exportCsv} />
          )
        }
      >
        {rows.length === 0 ? (
          <p className="py-10 text-center text-sm text-zinc-500">
            Drop one or more PDF files above to inspect their signature fields together.
          </p>
        ) : (
          <div className="max-h-[420px] overflow-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-zinc-50 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                <tr>
                  <th className="border-b border-zinc-200 px-3 py-2.5 dark:border-zinc-800">File</th>
                  <th className="border-b border-zinc-200 px-3 py-2.5 dark:border-zinc-800">Pages</th>
                  <th className="border-b border-zinc-200 px-3 py-2.5 dark:border-zinc-800">Status</th>
                  <th className="border-b border-zinc-200 px-3 py-2.5 dark:border-zinc-800">Signer</th>
                  <th className="border-b border-zinc-200 px-3 py-2.5 dark:border-zinc-800">SubFilter</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {rows.map((r, i) => (
                  <tr key={`${r.fileName}-${i}`}>
                    <td className="px-3 py-2 font-medium text-zinc-900 dark:text-zinc-100">
                      {r.fileName} <span className="text-zinc-400">({formatBytes(r.size)})</span>
                    </td>
                    <td className="px-3 py-2 font-mono">{r.pages}</td>
                    <td className="px-3 py-2">
                      {r.signed ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                          <ShieldCheck className="h-3.5 w-3.5" /> Signed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                          <ShieldAlert className="h-3.5 w-3.5" /> Unsigned
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 font-mono">{r.signer}</td>
                    <td className="px-3 py-2 font-mono text-zinc-500">{r.subFilter}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ToolPanel>
    </div>
  );
}
