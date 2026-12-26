"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  FileSearch,
  ShieldCheck,
  ArrowRight,
  Download,
  Hash,
  Copy,
  Check,
  Trash2,
} from "lucide-react";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { ToolIcon } from "@/components/tool-icon";
import { matchToolsForFile, getCategoryById } from "@/lib/tools-registry";
import { savePendingFile } from "@/lib/file-handoff";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";
import { useToast } from "@/components/providers/toast-provider";

interface FileInspection {
  file: File;
  detectedType: string;
  magicHex: string;
  sha256: string;
  details: Array<[string, string]>;
  previewKind: "image" | "text" | "none";
  previewUrl?: string;
  previewText?: string;
}

function detectMagicType(bytes: Uint8Array, ext: string): string {
  const hex = Array.from(bytes.slice(0, 8)).map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  if (hex.startsWith("25504446")) return "PDF Document (%PDF)";
  if (hex.startsWith("89504E47")) return "PNG Image";
  if (hex.startsWith("FFD8FF")) return "JPEG Image";
  if (hex.startsWith("47494638")) return "GIF Image";
  if (hex.startsWith("52494646") && bytes.length >= 12) {
    const tag = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    if (tag === "WEBP") return "WebP Image";
    if (tag === "WAVE") return "WAV Audio";
  }
  if (hex.startsWith("504B0304")) {
    if (ext === "xlsx") return "Excel Workbook (OOXML / ZIP)";
    if (ext === "docx") return "Word Document (OOXML / ZIP)";
    if (ext === "pptx") return "PowerPoint Deck (OOXML / ZIP)";
    return "ZIP Archive";
  }
  if (hex.startsWith("494433") || hex.startsWith("FFFB")) return "MP3 Audio";
  if (hex.startsWith("D0CF11E0")) return "Legacy Office Compound File (.xls/.doc)";
  return ext ? `Text / ${ext.toUpperCase()} File` : "Unknown Binary";
}

export function SmartFileClient() {
  const { toast } = useToast();
  const [inspection, setInspection] = useState<FileInspection | null>(null);
  const [busy, setBusy] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);

  const inspectFile = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setBusy(true);
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() || "";
      const headBuf = await file.slice(0, 16).arrayBuffer();
      const headBytes = new Uint8Array(headBuf);
      const magicHex = Array.from(headBytes.slice(0, 10))
        .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
        .join(" ");
      const detectedType = detectMagicType(headBytes, ext);

      // Compute real SHA-256 fingerprint locally
      const fullBuf = await file.arrayBuffer();
      const hashBuf = await crypto.subtle.digest("SHA-256", fullBuf);
      const sha256 = Array.from(new Uint8Array(hashBuf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");

      const details: Array<[string, string]> = [
        ["File Name", file.name],
        ["File Size", formatBytes(file.size)],
        ["Reported MIME", file.type || "application/octet-stream"],
        ["Detected Signature", detectedType],
        ["Magic Bytes", magicHex || "—"],
      ];

      let previewKind: FileInspection["previewKind"] = "none";
      let previewUrl: string | undefined;
      let previewText: string | undefined;

      if (file.type.startsWith("image/") || ["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(ext)) {
        previewKind = "image";
        previewUrl = URL.createObjectURL(file);
        const dims = await new Promise<{ w: number; h: number } | null>((resolve) => {
          const img = new Image();
          img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
          img.onerror = () => resolve(null);
          img.src = previewUrl!;
        });
        if (dims) details.push(["Dimensions", `${dims.w} × ${dims.h} px`]);
      } else if (ext === "pdf" || detectedType.startsWith("PDF")) {
        try {
          const { PDFDocument } = await import("pdf-lib");
          const pdf = await PDFDocument.load(fullBuf, { ignoreEncryption: true });
          details.push(["PDF Pages", String(pdf.getPageCount())]);
          details.push(["PDF Title", pdf.getTitle() || "(not set)"]);
          details.push(["PDF Author", pdf.getAuthor() || "(not set)"]);
        } catch {
          details.push(["PDF Info", "Protected or unreadable structure"]);
        }
      } else if (["xlsx", "xls", "ods", "csv"].includes(ext)) {
        try {
          const XLSX = await import("xlsx");
          const wb = XLSX.read(fullBuf, { type: "array" });
          const firstSheet = wb.SheetNames[0];
          const rows = firstSheet ? XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[firstSheet], { header: 1 }) : [];
          details.push(["Worksheets", wb.SheetNames.join(", ")]);
          details.push(["Rows (Sheet 1)", String(rows.length)]);
          previewKind = "text";
          previewText = rows.slice(0, 6).map((r) => (Array.isArray(r) ? r.join(" | ") : "")).join("\n");
        } catch { /* ignore */ }
      } else if (["txt", "md", "json", "xml", "yaml", "yml", "html", "css", "js", "ts", "sql", "srt", "vtt"].includes(ext)) {
        const text = await file.slice(0, 4000).text();
        previewKind = "text";
        previewText = text;
        details.push(["Line Count (sample)", String(text.split("\n").length)]);
      }

      await savePendingFile(file);
      setInspection({ file, detectedType, magicHex, sha256, details, previewKind, previewUrl, previewText });
      toast({ title: "File analyzed locally — ready to hand off to any tool", variant: "success" });
    } finally {
      setBusy(false);
    }
  };

  const quickStripAndCompressImage = async () => {
    if (!inspection || inspection.previewKind !== "image" || !inspection.previewUrl) return;
    const img = await new Promise<HTMLImageElement>((resolve) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.src = inspection.previewUrl!;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (blob) {
          downloadBlob(blob, `${stripFileExtension(inspection.file.name)}-clean.jpg`);
          toast({ title: `Saved metadata-free JPEG (${formatBytes(blob.size)})`, variant: "success" });
        }
      },
      "image/jpeg",
      0.82
    );
  };

  const matchedTools = inspection ? matchToolsForFile(inspection.file.name) : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-teal-500/25 bg-teal-500/10 px-3 py-1 text-xs font-medium text-teal-800 dark:text-teal-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Universal Smart File Engine</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
            Drop any file. Inspect, verify &amp; route locally.
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Detects true magic-byte signatures, computes SHA-256 checksums, previews metadata, and passes your file directly to compatible tools via IndexedDB.
          </p>
        </div>
        {inspection && (
          <Button variant="outline" size="sm" onClick={() => setInspection(null)}>
            <Trash2 className="h-3.5 w-3.5" /><span>Clear file</span>
          </Button>
        )}
      </div>

      <FileDropzone
        label={busy ? "Inspecting file signature locally..." : inspection ? `Loaded: ${inspection.file.name}` : "Drop any PDF, image, Excel, CSV, JSON, audio, video, or archive"}
        helperText="100% browser memory — zero bytes uploaded anywhere"
        onFilesSelected={(f) => void inspectFile(f)}
      />

      {inspection && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Metadata & Preview */}
          <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/[0.08] dark:bg-zinc-900/80">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                <FileSearch className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                <span>Inspection Report</span>
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                <ShieldCheck className="h-3 w-3" /> Local only
              </span>
            </div>

            <dl className="divide-y divide-zinc-100 text-xs dark:divide-zinc-800">
              {inspection.details.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2">
                  <dt className="text-zinc-500">{k}</dt>
                  <dd className="text-right font-mono font-medium text-zinc-900 dark:text-zinc-100 break-all">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs dark:border-zinc-800 dark:bg-zinc-950">
              <div className="mb-1 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 font-semibold text-zinc-600 dark:text-zinc-400">
                  <Hash className="h-3.5 w-3.5" /> SHA-256 Fingerprint
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(inspection.sha256);
                    setCopiedHash(true);
                    setTimeout(() => setCopiedHash(false), 1600);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 hover:underline dark:text-teal-400 cursor-pointer"
                >
                  {copiedHash ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedHash ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <p className="break-all font-mono text-[11px] text-zinc-700 dark:text-zinc-300">{inspection.sha256}</p>
            </div>

            {inspection.previewKind === "image" && inspection.previewUrl && (
              <div className="space-y-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={inspection.previewUrl} alt="File preview" className="max-h-56 w-full rounded-xl border border-zinc-200 object-contain checkerboard-bg dark:border-zinc-800" />
                <Button size="sm" variant="outline" onClick={() => void quickStripAndCompressImage()} className="w-full">
                  <Download className="h-3.5 w-3.5" /><span>Quick Action: Strip EXIF &amp; Save Clean JPEG (82%)</span>
                </Button>
              </div>
            )}
            {inspection.previewKind === "text" && inspection.previewText && (
              <pre className="max-h-48 overflow-auto rounded-xl border border-zinc-200 bg-zinc-50 p-3 font-mono text-[11px] text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
                {inspection.previewText}
              </pre>
            )}
          </div>

          {/* Smart Suggested Tools */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/[0.08] dark:bg-zinc-900/80">
            <h2 className="mb-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Open directly in compatible tools ({matchedTools.length})
            </h2>
            <p className="mb-4 text-xs text-zinc-500">
              Click any tool below — your file transfers automatically via local IndexedDB (no re-uploading).
            </p>
            {matchedTools.length === 0 ? (
              <p className="rounded-xl border border-dashed border-zinc-200 p-6 text-center text-xs text-zinc-500 dark:border-zinc-800">
                No extension-specific tool matched directly. Try <Link href="/tools/hash-generator" className="text-teal-600 underline">Hash Generator</Link> or <Link href="/tools/file-type-checker" className="text-teal-600 underline">File Type Checker</Link>.
              </p>
            ) : (
              <div className="grid max-h-[420px] gap-2 overflow-y-auto pr-1">
                {matchedTools.map((tool) => {
                  const cat = getCategoryById(tool.category);
                  return (
                    <Link
                      key={tool.slug}
                      href={`/tools/${tool.slug}?handoff=1`}
                      onClick={() => void savePendingFile(inspection.file)}
                      className="group flex items-center gap-3 rounded-xl border border-zinc-200 p-3 transition-colors hover:border-teal-500/40 hover:bg-teal-50/40 dark:border-zinc-800 dark:hover:bg-teal-950/20"
                    >
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${cat?.iconBoxClass || ""}`}>
                        <ToolIcon name={tool.icon} className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-zinc-900 group-hover:text-teal-700 dark:text-zinc-100 dark:group-hover:text-teal-400">
                          {tool.name}
                        </p>
                        <p className="truncate text-[11px] text-zinc-500">{tool.description}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-teal-600" />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
