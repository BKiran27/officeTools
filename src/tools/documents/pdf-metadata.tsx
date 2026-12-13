"use client";

import React, { useState } from "react";
import { FileText, Loader2, CheckCircle2, Trash2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";

export default function PdfMetadataTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [subject, setSubject] = useState("");
  const [keywords, setKeywords] = useState("");
  const [creator, setCreator] = useState("");
  const [producer, setProducer] = useState("");
  const [saving, setSaving] = useState(false);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);

  const loadPdf = async (files: File[]) => {
    const selected = files[0];
    const buf = await selected.arrayBuffer();
    const { PDFDocument } = await import("pdf-lib");
    const doc = await PDFDocument.load(buf);
    setFile(selected);
    setBytes(buf);
    setTitle(doc.getTitle() || "");
    setAuthor(doc.getAuthor() || "");
    setSubject(doc.getSubject() || "");
    setKeywords(doc.getKeywords() || "");
    setCreator(doc.getCreator() || "");
    setProducer(doc.getProducer() || "");
    setOutBlob(null);
  };

  const saveMetadata = async (clearAll = false) => {
    if (!bytes) return;
    setSaving(true);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.load(bytes);

      if (clearAll) {
        doc.setTitle("");
        doc.setAuthor("");
        doc.setSubject("");
        doc.setKeywords([]);
        doc.setCreator("");
        doc.setProducer("");
        setTitle("");
        setAuthor("");
        setSubject("");
        setKeywords("");
        setCreator("");
        setProducer("");
      } else {
        doc.setTitle(title);
        doc.setAuthor(author);
        doc.setSubject(subject);
        doc.setKeywords(keywords.split(",").map((s) => s.trim()).filter(Boolean));
        doc.setCreator(creator);
        doc.setProducer(producer);
      }

      const out = await doc.save();
      const blob = new Blob([new Uint8Array(out)], { type: "application/pdf" });
      setOutBlob(blob);
      toast({
        title: clearAll ? "PDF metadata stripped" : "PDF metadata updated",
        variant: "success",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="PDF Metadata Editor"
        subtitle={file ? `${file.name} (${formatBytes(file.size)})` : "Inspect, edit, or strip PDF properties"}
        actions={file && <ResetButton onReset={() => { setFile(null); setBytes(null); setOutBlob(null); }} />}
      >
        {!file ? (
          <FileDropzone
            accept=".pdf,application/pdf"
            onFilesSelected={loadPdf}
            label="Drop a PDF file to view or edit metadata"
          />
        ) : (
          <div className="space-y-3">
            {[
              { label: "Title", val: title, set: setTitle },
              { label: "Author", val: author, set: setAuthor },
              { label: "Subject", val: subject, set: setSubject },
              { label: "Keywords (comma-separated)", val: keywords, set: setKeywords },
              { label: "Creator App", val: creator, set: setCreator },
              { label: "PDF Producer", val: producer, set: setProducer },
            ].map((field) => (
              <div key={field.label}>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  {field.label}
                </label>
                <Input value={field.val} onChange={(e) => field.set(e.target.value)} />
              </div>
            ))}

            <div className="flex flex-wrap gap-2 pt-2">
              <Button onClick={() => saveMetadata(false)} disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
                <span>Save Updated PDF</span>
              </Button>
              <Button variant="outline" onClick={() => saveMetadata(true)} disabled={saving}>
                <Trash2 className="h-4 w-4 text-rose-500" />
                <span>Strip All Metadata</span>
              </Button>
            </div>
          </div>
        )}
      </ToolPanel>

      <ToolPanel
        title="Updated PDF Output"
        actions={
          outBlob &&
          file && (
            <DownloadButton
              variant="primary"
              label="Download PDF"
              onDownload={() =>
                downloadBlob(outBlob, `${stripFileExtension(file.name)}-metadata.pdf`)
              }
            />
          )
        }
      >
        {!outBlob || !file ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <FileText className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">Edit properties or click Strip All Metadata to export.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/30">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">PDF saved</p>
                <p className="mt-0.5 text-xs text-emerald-800 dark:text-emerald-300">
                  {formatBytes(outBlob.size)}
                </p>
              </div>
            </div>
            <DownloadButton
              variant="primary"
              label="Download Updated PDF"
              className="w-full"
              onDownload={() =>
                downloadBlob(outBlob, `${stripFileExtension(file.name)}-metadata.pdf`)
              }
            />
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
