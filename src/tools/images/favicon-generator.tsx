"use client";

import React, { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { downloadBlob } from "@/lib/utils";

const ICON_SIZES = [16, 32, 48, 180, 192, 512];

async function renderPngSize(img: HTMLImageElement, size: number, bgColor: string): Promise<Uint8Array> {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  if (bgColor !== "transparent") {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, size, size);
  }
  const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight);
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);

  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG encode failed"))), "image/png")
  );
  return new Uint8Array(await blob.arrayBuffer());
}

function buildMultiResIco(entries: Array<{ size: number; pngBytes: Uint8Array }>): Uint8Array {
  const headerSize = 6 + entries.length * 16;
  const totalBytes =
    headerSize + entries.reduce((sum, entry) => sum + entry.pngBytes.length, 0);
  const out = new Uint8Array(totalBytes);
  const view = new DataView(out.buffer);

  // ICONDIR header
  view.setUint16(0, 0, true);
  view.setUint16(2, 1, true); // 1 = ICO
  view.setUint16(4, entries.length, true);

  let offset = headerSize;
  entries.forEach((entry, idx) => {
    const dirPos = 6 + idx * 16;
    out[dirPos] = entry.size >= 256 ? 0 : entry.size;
    out[dirPos + 1] = entry.size >= 256 ? 0 : entry.size;
    out[dirPos + 2] = 0;
    out[dirPos + 3] = 0;
    view.setUint16(dirPos + 4, 1, true); // color planes
    view.setUint16(dirPos + 6, 32, true); // bpp
    view.setUint32(dirPos + 8, entry.pngBytes.length, true);
    view.setUint32(dirPos + 12, offset, true);
    out.set(entry.pngBytes, offset);
    offset += entry.pngBytes.length;
  });

  return out;
}

const HEAD_SNIPPET = `<link rel="icon" href="/favicon.ico" sizes="any" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />`;

export default function FaviconGeneratorTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [appName, setAppName] = useState("My App");
  const [bgColor, setBgColor] = useState("transparent");
  const [generating, setGenerating] = useState(false);
  const [zipBlob, setZipBlob] = useState<Blob | null>(null);
  const [previews, setPreviews] = useState<Array<{ size: number; url: string }>>([]);

  const generatePack = async () => {
    if (!file) return;
    setGenerating(true);
    try {
      const objUrl = URL.createObjectURL(file);
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = () => reject(new Error("Could not decode image."));
        i.src = objUrl;
      });
      URL.revokeObjectURL(objUrl);

      const pngMap = new Map<number, Uint8Array>();
      const previewUrls: Array<{ size: number; url: string }> = [];

      for (const s of ICON_SIZES) {
        const bytes = await renderPngSize(img, s, bgColor);
        pngMap.set(s, bytes);
        if (s === 16 || s === 32 || s === 48 || s === 180) {
          const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "image/png" }));
          previewUrls.push({ size: s, url });
        }
      }

      const icoBytes = buildMultiResIco([
        { size: 16, pngBytes: pngMap.get(16)! },
        { size: 32, pngBytes: pngMap.get(32)! },
        { size: 48, pngBytes: pngMap.get(48)! },
      ]);

      const manifest = JSON.stringify(
        {
          name: appName || "My App",
          short_name: appName || "My App",
          icons: [
            { src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
            { src: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
          ],
          theme_color: bgColor === "transparent" ? "#0f766e" : bgColor,
          background_color: bgColor === "transparent" ? "#ffffff" : bgColor,
          display: "standalone",
        },
        null,
        2
      );

      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      zip.file("favicon.ico", icoBytes);
      zip.file("favicon-16x16.png", pngMap.get(16)!);
      zip.file("favicon-32x32.png", pngMap.get(32)!);
      zip.file("favicon-48x48.png", pngMap.get(48)!);
      zip.file("apple-touch-icon.png", pngMap.get(180)!);
      zip.file("android-chrome-192x192.png", pngMap.get(192)!);
      zip.file("android-chrome-512x512.png", pngMap.get(512)!);
      zip.file("site.webmanifest", manifest);
      zip.file("head-snippet.html", HEAD_SNIPPET);

      const blob = await zip.generateAsync({ type: "blob" });
      setZipBlob(blob);
      setPreviews(previewUrls);
      toast({ title: "Favicon & App Icon pack ready", variant: "success" });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Logo / App Icon Source"
        subtitle="Generates favicon.ico, PNGs (16–512 px), and site.webmanifest"
        actions={
          <ResetButton
            onReset={() => {
              setFile(null);
              setZipBlob(null);
              setPreviews([]);
            }}
          />
        }
      >
        <div className="space-y-4">
          <FileDropzone
            accept="image/*"
            label={file ? file.name : "Drop square logo (PNG, SVG, JPG, WebP)"}
            helperText="Recommended 512×512 px or larger for sharp multi-res scaling"
            onFilesSelected={(f) => {
              setFile(f[0]);
              setZipBlob(null);
            }}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                App Name (for webmanifest)
              </label>
              <Input value={appName} onChange={(e) => setAppName(e.target.value)} className="text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Padding Background
              </label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={bgColor === "transparent" ? "primary" : "outline"}
                  onClick={() => setBgColor("transparent")}
                >
                  Transparent
                </Button>
                <Input
                  type="color"
                  value={bgColor === "transparent" ? "#ffffff" : bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-9 w-12 p-1"
                  aria-label="Pick solid background color"
                />
              </div>
            </div>
          </div>

          <Button onClick={generatePack} disabled={!file || generating} className="w-full">
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Building ICO &amp; icons...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Generate Favicon Pack (.zip)</span>
              </>
            )}
          </Button>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Preview & HTML Tags"
        actions={
          zipBlob && (
            <DownloadButton label="Download ZIP Pack" onDownload={() => downloadBlob(zipBlob, "favicon-pack.zip")} />
          )
        }
      >
        <div className="space-y-4">
          {previews.length > 0 && (
            <div className="flex flex-wrap items-end gap-4 rounded-xl border border-zinc-200 p-4 checkerboard-bg dark:border-zinc-800">
              {previews.map((p) => (
                <div key={p.size} className="flex flex-col items-center gap-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.url}
                    alt={`${p.size}x${p.size}`}
                    style={{ width: Math.min(p.size, 64), height: Math.min(p.size, 64) }}
                    className="rounded border border-zinc-300/60"
                  />
                  <span className="rounded bg-white/90 px-1.5 py-0.5 font-mono text-[10px] text-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-300">
                    {p.size}×{p.size}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                HTML &lt;head&gt; Snippet
              </span>
              <CopyButton text={HEAD_SNIPPET} />
            </div>
            <pre className="overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-50 p-3 font-mono text-xs text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
              {HEAD_SNIPPET}
            </pre>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
