"use client";

import React, { useState } from "react";
import { FileText, Loader2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Textarea } from "@/components/ui/input";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { withBasePath } from "@/lib/asset-path";
import { downloadText, stripFileExtension } from "@/lib/utils";

export default function PdfTextExtractorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [pageCount, setPageCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const extract = async (files: File[]) => {
    const selected = files[0];
    setFile(selected);
    setLoading(true);
    setText("");
    try {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = withBasePath("/pdf.worker.min.mjs");
      const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await selected.arrayBuffer()) }).promise;
      setPageCount(pdf.numPages);

      const chunks: string[] = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items
          .map((item) => ("str" in item ? item.str : ""))
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();
        chunks.push(`--- Page ${i} ---\n${pageText}`);
      }
      setText(chunks.join("\n\n"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="PDF Input"
        subtitle={file ? `${file.name} · ${pageCount} pages` : "Extract selectable text from PDFs locally"}
        actions={file && <ResetButton onReset={() => { setFile(null); setText(""); setPageCount(0); }} />}
      >
        <FileDropzone
          accept=".pdf,application/pdf"
          onFilesSelected={extract}
          label="Drop a PDF file to extract all text"
        />
        {loading && (
          <div className="mt-4 flex items-center gap-2 text-sm text-zinc-500">
            <Loader2 className="h-4 w-4 animate-spin text-teal-700" />
            <span>Extracting text across pages...</span>
          </div>
        )}
      </ToolPanel>

      <ToolPanel
        title="Extracted Text"
        subtitle={text ? `${text.split(/\s+/).filter(Boolean).length} words` : "Plain text output"}
        actions={
          text &&
          file && (
            <div className="flex gap-2">
              <CopyButton text={text} />
              <DownloadButton
                label="Download .txt"
                onDownload={() => downloadText(text, `${stripFileExtension(file.name)}.txt`)}
              />
            </div>
          )
        }
      >
        {!text ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <FileText className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">Extracted text appears here for instant copying or .txt download.</p>
          </div>
        ) : (
          <Textarea
            readOnly
            value={text}
            className="min-h-[380px] bg-zinc-50 font-mono text-xs leading-relaxed dark:bg-zinc-950"
          />
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
