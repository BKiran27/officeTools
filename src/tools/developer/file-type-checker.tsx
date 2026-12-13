"use client";

import React, { useState } from "react";
import { FileSearch } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { ResetButton } from "@/components/ui/action-buttons";
import { formatBytes } from "@/lib/utils";

interface SignatureDef {
  label: string;
  mime: string;
  ext: string;
  bytes: number[];
}

const SIGNATURES: SignatureDef[] = [
  { label: "PDF Document", mime: "application/pdf", ext: "pdf", bytes: [0x25, 0x50, 0x44, 0x46] },
  { label: "PNG Image", mime: "image/png", ext: "png", bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { label: "JPEG Image", mime: "image/jpeg", ext: "jpg", bytes: [0xff, 0xd8, 0xff] },
  { label: "GIF Image", mime: "image/gif", ext: "gif", bytes: [0x47, 0x49, 0x46, 0x38] },
  { label: "ZIP / DOCX / XLSX / ODT Archive", mime: "application/zip", ext: "zip", bytes: [0x50, 0x4b, 0x03, 0x04] },
  { label: "GZIP Archive", mime: "application/gzip", ext: "gz", bytes: [0x1f, 0x8b] },
  { label: "SQLite 3 Database", mime: "application/vnd.sqlite3", ext: "sqlite", bytes: [0x53, 0x51, 0x4c, 0x69, 0x74, 0x65] },
  { label: "MP3 Audio (ID3)", mime: "audio/mpeg", ext: "mp3", bytes: [0x49, 0x44, 0x33] },
  { label: "FLAC Audio", mime: "audio/flac", ext: "flac", bytes: [0x66, 0x4c, 0x61, 0x43] },
  { label: "WebM / Matroska", mime: "video/webm", ext: "webm", bytes: [0x1a, 0x45, 0xdf, 0xa3] },
  { label: "Windows Executable (PE/EXE)", mime: "application/vnd.microsoft.portable-executable", ext: "exe", bytes: [0x4d, 0x5a] },
];

export default function FileTypeCheckerTool() {
  const [info, setInfo] = useState<{
    name: string;
    size: number;
    claimedMime: string;
    detectedLabel: string;
    detectedMime: string;
    hexHeader: string;
  } | null>(null);

  const inspect = async (files: File[]) => {
    const file = files[0];
    const slice = await file.slice(0, 32).arrayBuffer();
    const bytes = Array.from(new Uint8Array(slice));
    const hexHeader = bytes.slice(0, 16).map((b) => b.toString(16).padStart(2, "0").toUpperCase()).join(" ");

    let detectedLabel = "Unknown / Plain Text";
    let detectedMime = file.type || "application/octet-stream";

    // Check RIFF (WAV/WebP/AVI)
    if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) {
      const sub = String.fromCharCode(...bytes.slice(8, 12));
      if (sub === "WEBP") {
        detectedLabel = "WebP Image";
        detectedMime = "image/webp";
      } else if (sub === "WAVE") {
        detectedLabel = "WAV Audio";
        detectedMime = "audio/wav";
      } else {
        detectedLabel = `RIFF Container (${sub})`;
      }
    } else if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
      detectedLabel = "MP4 / MOV ISO Media";
      detectedMime = "video/mp4";
    } else {
      const match = SIGNATURES.find((sig) =>
        sig.bytes.every((val, idx) => bytes[idx] === val)
      );
      if (match) {
        detectedLabel = match.label;
        detectedMime = match.mime;
      }
    }

    setInfo({
      name: file.name,
      size: file.size,
      claimedMime: file.type || "(none)",
      detectedLabel,
      detectedMime,
      hexHeader,
    });
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Drop Any File to Inspect"
        subtitle="Reads first 32 magic bytes locally"
        actions={info && <ResetButton onReset={() => setInfo(null)} />}
      >
        <FileDropzone
          maxSizeBytes={500 * 1024 * 1024}
          onFilesSelected={inspect}
          label="Drop any file here (even without an extension)"
        />
      </ToolPanel>

      <ToolPanel title="Magic Bytes & Signature">
        {!info ? (
          <div className="flex h-full min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <FileSearch className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">Identify real file types regardless of renamed extensions.</p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 text-xs dark:divide-zinc-800 dark:border-zinc-800">
            <div className="flex justify-between gap-3 px-4 py-3">
              <span className="text-zinc-500">Detected Format</span>
              <span className="font-semibold text-teal-700 dark:text-teal-400">{info.detectedLabel}</span>
            </div>
            <div className="flex justify-between gap-3 px-4 py-3">
              <span className="text-zinc-500">Detected MIME</span>
              <span className="font-mono">{info.detectedMime}</span>
            </div>
            <div className="flex justify-between gap-3 px-4 py-3">
              <span className="text-zinc-500">File Name / Size</span>
              <span className="font-mono">{info.name} ({formatBytes(info.size)})</span>
            </div>
            <div className="px-4 py-3">
              <span className="block text-zinc-500">First 16 Bytes (Hex)</span>
              <code className="mt-1 block break-all font-mono text-zinc-900 dark:text-zinc-100">
                {info.hexHeader}
              </code>
            </div>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
