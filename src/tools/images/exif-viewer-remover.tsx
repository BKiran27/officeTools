"use client";

import React, { useState } from "react";
import { ShieldAlert, ShieldCheck, Loader2, MapPin } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { canvasToBlob, loadImageElement } from "@/lib/image-utils";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";

interface ExifEntry {
  key: string;
  value: string;
}

export default function ExifViewerRemoverTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [scanning, setScanning] = useState(false);
  const [entries, setEntries] = useState<ExifEntry[]>([]);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [stripping, setStripping] = useState(false);
  const [cleanBlob, setCleanBlob] = useState<Blob | null>(null);
  const [cleanMime, setCleanMime] = useState<string>("image/jpeg");

  const inspectFile = async (files: File[]) => {
    const selected = files[0];
    setFile(selected);
    setEntries([]);
    setGpsCoords(null);
    setCleanBlob(null);
    setScanning(true);

    try {
      const exifr = (await import("exifr")).default;
      const [allData, gps] = await Promise.all([
        exifr.parse(selected, { tiff: true, exif: true, gps: true, xmp: true, iptc: true }).catch(() => null),
        exifr.gps(selected).catch(() => null),
      ]);

      if (gps && typeof gps.latitude === "number" && typeof gps.longitude === "number") {
        setGpsCoords({ lat: gps.latitude, lon: gps.longitude });
      }

      if (allData && typeof allData === "object") {
        const rows: ExifEntry[] = Object.entries(allData)
          .filter(([, val]) => val !== undefined && val !== null && typeof val !== "function")
          .map(([k, val]) => ({
            key: k,
            value:
              val instanceof Date
                ? val.toISOString()
                : Array.isArray(val) || val instanceof Uint8Array
                  ? Array.from(val).slice(0, 12).join(", ")
                  : typeof val === "object"
                    ? JSON.stringify(val)
                    : String(val),
          }));
        setEntries(rows);
      }
    } finally {
      setScanning(false);
    }
  };

  const stripMetadata = async () => {
    if (!file) return;
    setStripping(true);
    try {
      const { img, objectUrl } = await loadImageElement(file);
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const targetMime =
          file.type === "image/png"
            ? "image/png"
            : file.type === "image/webp"
              ? "image/webp"
              : "image/jpeg";

        if (targetMime === "image/jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);
        const blob = await canvasToBlob(canvas, targetMime, 0.94);
        setCleanBlob(blob);
        setCleanMime(targetMime);
        toast({ title: "All EXIF & GPS metadata removed", variant: "success" });
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    } finally {
      setStripping(false);
    }
  };

  const resetAll = () => {
    setFile(null);
    setEntries([]);
    setGpsCoords(null);
    setCleanBlob(null);
  };

  const jsonSummary = JSON.stringify(
    Object.fromEntries(entries.map((e) => [e.key, e.value])),
    null,
    2
  );
  const outExt = cleanMime === "image/png" ? "png" : cleanMime === "image/webp" ? "webp" : "jpg";

  return (
    <ToolGrid>
      <ToolPanel
        title="Photo Metadata Scanner"
        subtitle={file ? `${file.name} (${formatBytes(file.size)})` : "Inspect EXIF, camera & GPS tags"}
        actions={file && <ResetButton onReset={resetAll} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept="image/jpeg,image/png,image/webp,image/tiff"
            onFilesSelected={inspectFile}
            label="Drop a photo to inspect & strip metadata"
          />

          {scanning && (
            <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              <Loader2 className="h-4 w-4 animate-spin text-teal-700 dark:text-teal-400" />
              <span>Reading EXIF segments locally...</span>
            </div>
          )}

          {file && !scanning && (
            <>
              {gpsCoords && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                  <div>
                    <p className="font-semibold">GPS location embedded in this photo</p>
                    <p className="mt-0.5 font-mono text-xs">
                      Lat: {gpsCoords.lat.toFixed(6)}, Lon: {gpsCoords.lon.toFixed(6)}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <Button onClick={stripMetadata} disabled={stripping}>
                  {stripping ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                  <span>Strip All Metadata</span>
                </Button>
                {cleanBlob && (
                  <DownloadButton
                    variant="outline"
                    label={`Download Clean .${outExt} (${formatBytes(cleanBlob.size)})`}
                    onDownload={() =>
                      downloadBlob(cleanBlob, `${stripFileExtension(file.name)}-clean.${outExt}`)
                    }
                  />
                )}
              </div>

              {cleanBlob && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/30 dark:text-emerald-300">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>
                    Clean copy generated with 0 EXIF/GPS/XMP tags ({formatBytes(cleanBlob.size)}).
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Detected Metadata Tags"
        subtitle={file ? `${entries.length} tag(s) found` : "EXIF / TIFF / GPS / XMP"}
        actions={entries.length > 0 && <CopyButton text={jsonSummary} label="Copy JSON" />}
      >
        {!file ? (
          <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <ShieldAlert className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              No image scanned yet
            </p>
            <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
              Photos taken on phones often contain GPS coordinates, camera serials, and timestamps.
            </p>
          </div>
        ) : entries.length === 0 && !scanning ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-8 text-center dark:border-emerald-800/50 dark:bg-emerald-950/20">
            <ShieldCheck className="mb-3 h-10 w-10 text-emerald-600 dark:text-emerald-400" />
            <p className="text-sm font-medium text-emerald-900 dark:text-emerald-100">
              No EXIF or GPS metadata detected
            </p>
            <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">
              This image already appears clean of standard EXIF tags.
            </p>
          </div>
        ) : (
          <div className="max-h-[440px] overflow-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-zinc-50 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                <tr>
                  <th className="border-b border-zinc-200 px-3 py-2 font-semibold dark:border-zinc-800">
                    Tag
                  </th>
                  <th className="border-b border-zinc-200 px-3 py-2 font-semibold dark:border-zinc-800">
                    Value
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {entries.map((entry) => (
                  <tr key={entry.key}>
                    <td className="px-3 py-2 font-mono font-medium text-zinc-800 dark:text-zinc-200">
                      {entry.key}
                    </td>
                    <td className="break-all px-3 py-2 font-mono text-zinc-600 dark:text-zinc-400">
                      {entry.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
