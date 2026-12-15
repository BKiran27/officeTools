"use client";

import React, { useEffect, useRef, useState } from "react";
import { Film, Loader2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";

// Pure TypeScript GIF89a encoder using 6x6x6 (216-color) web-safe palette + LZW compression
function build216Palette(): Uint8Array {
  const pal = new Uint8Array(256 * 3);
  let idx = 0;
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        pal[idx * 3] = Math.round((r * 255) / 5);
        pal[idx * 3 + 1] = Math.round((g * 255) / 5);
        pal[idx * 3 + 2] = Math.round((b * 255) / 5);
        idx++;
      }
    }
  }
  return pal;
}

function quantizeFrame(rgba: Uint8ClampedArray): Uint8Array {
  const n = rgba.length / 4;
  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const r = Math.round((rgba[i * 4] * 5) / 255);
    const g = Math.round((rgba[i * 4 + 1] * 5) / 255);
    const b = Math.round((rgba[i * 4 + 2] * 5) / 255);
    out[i] = r * 36 + g * 6 + b;
  }
  return out;
}

function lzwEncode(indices: Uint8Array, minCodeSize: number): number[] {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;
  let dict = new Map<string, number>();

  const resetDict = () => {
    dict = new Map();
    for (let i = 0; i < clearCode; i++) dict.set(String(i), i);
    codeSize = minCodeSize + 1;
    nextCode = eoiCode + 1;
  };
  resetDict();

  const bytes: number[] = [];
  let bitBuf = 0;
  let bitCount = 0;
  const emit = (code: number) => {
    bitBuf |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      bytes.push(bitBuf & 0xff);
      bitBuf >>= 8;
      bitCount -= 8;
    }
  };

  emit(clearCode);
  let prefix = String(indices[0] ?? 0);

  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const combined = `${prefix},${k}`;
    if (dict.has(combined)) {
      prefix = combined;
    } else {
      emit(dict.get(prefix)!);
      if (nextCode < 4096) {
        dict.set(combined, nextCode++);
        if (nextCode > (1 << codeSize) && codeSize < 12) codeSize++;
      } else {
        emit(clearCode);
        resetDict();
      }
      prefix = String(k);
    }
  }
  emit(dict.get(prefix)!);
  emit(eoiCode);
  if (bitCount > 0) bytes.push(bitBuf & 0xff);
  return bytes;
}

function encodeGif(frames: Uint8Array[], width: number, height: number, delayCs: number): Blob {
  const out: number[] = [];
  const writeStr = (s: string) => {
    for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
  };
  const write16 = (v: number) => {
    out.push(v & 0xff, (v >> 8) & 0xff);
  };

  writeStr("GIF89a");
  write16(width);
  write16(height);
  out.push(0xf7, 0x00, 0x00); // Global color table 256 colors (8-bit)
  const pal = build216Palette();
  for (let i = 0; i < pal.length; i++) out.push(pal[i]);

  // Netscape 2.0 loop block
  out.push(0x21, 0xff, 0x0b);
  writeStr("NETSCAPE2.0");
  out.push(0x03, 0x01);
  write16(0); // infinite loop
  out.push(0x00);

  for (const frame of frames) {
    out.push(0x21, 0xf9, 0x04, 0x00);
    write16(delayCs);
    out.push(0x00, 0x00);

    out.push(0x2c);
    write16(0);
    write16(0);
    write16(width);
    write16(height);
    out.push(0x00);

    const minCode = 8;
    out.push(minCode);
    const lzw = lzwEncode(frame, minCode);
    for (let off = 0; off < lzw.length; off += 255) {
      const chunk = lzw.slice(off, off + 255);
      out.push(chunk.length, ...chunk);
    }
    out.push(0x00);
  }

  out.push(0x3b);
  return new Blob([new Uint8Array(out)], { type: "image/gif" });
}

export default function VideoToGifTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(4);
  const [fps, setFps] = useState(8);
  const [gifWidth, setGifWidth] = useState(360);
  const [rendering, setRendering] = useState(false);
  const [progress, setProgress] = useState("");
  const [gifBlob, setGifBlob] = useState<Blob | null>(null);
  const [gifUrl, setGifUrl] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
      if (gifUrl) URL.revokeObjectURL(gifUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFile = (files: File[]) => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    if (gifUrl) URL.revokeObjectURL(gifUrl);
    const f = files[0];
    setFile(f);
    setVideoUrl(URL.createObjectURL(f));
    setGifBlob(null);
    setGifUrl(null);
  };

  const convertToGif = async () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;

    const s = Math.max(0, startSec);
    const e = Math.min(duration || 10, Math.max(s + 0.3, endSec));
    const totalFrames = Math.min(80, Math.max(2, Math.floor((e - s) * fps)));
    const targetW = gifWidth;
    const targetH = Math.max(16, Math.round((video.videoHeight / video.videoWidth) * targetW));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    setRendering(true);
    const frames: Uint8Array[] = [];

    try {
      for (let i = 0; i < totalFrames; i++) {
        setProgress(`Capturing frame ${i + 1}/${totalFrames}...`);
        const t = s + (i / fps);
        await new Promise<void>((resolve) => {
          const onSeeked = () => {
            video.removeEventListener("seeked", onSeeked);
            resolve();
          };
          video.addEventListener("seeked", onSeeked);
          video.currentTime = t;
        });
        ctx.drawImage(video, 0, 0, targetW, targetH);
        const imgData = ctx.getImageData(0, 0, targetW, targetH).data;
        frames.push(quantizeFrame(imgData));
      }

      setProgress("Encoding GIF89a...");
      const delayCs = Math.max(2, Math.round(100 / fps));
      const blob = encodeGif(frames, targetW, targetH, delayCs);
      if (gifUrl) URL.revokeObjectURL(gifUrl);
      setGifBlob(blob);
      setGifUrl(URL.createObjectURL(blob));
      toast({ title: `Created GIF (${totalFrames} frames)`, variant: "success" });
    } finally {
      setRendering(false);
      setProgress("");
    }
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Video Clip & GIF Settings"
        subtitle={file ? `${file.name} (${duration.toFixed(1)}s)` : "MP4 / WebM / MOV to Animated GIF"}
        actions={
          file && (
            <ResetButton
              onReset={() => {
                if (videoUrl) URL.revokeObjectURL(videoUrl);
                if (gifUrl) URL.revokeObjectURL(gifUrl);
                setFile(null);
                setVideoUrl(null);
                setGifBlob(null);
                setGifUrl(null);
              }}
            />
          )
        }
      >
        {!videoUrl ? (
          <FileDropzone
            accept="video/*"
            onFilesSelected={handleFile}
            label="Drop a video file here to convert a clip to GIF"
          />
        ) : (
          <div className="space-y-4">
            <video
              ref={videoRef}
              src={videoUrl}
              controls
              onLoadedMetadata={(e) => {
                const dur = e.currentTarget.duration;
                setDuration(dur);
                setEndSec(Math.min(5, Number(dur.toFixed(1))));
              }}
              className="max-h-[240px] w-full rounded-xl border border-zinc-200 bg-black dark:border-zinc-800"
            />

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Start (s)</label>
                <Input type="number" min={0} step="0.5" value={startSec} onChange={(e) => setStartSec(parseFloat(e.target.value) || 0)} className="font-mono text-xs" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">End (s)</label>
                <Input type="number" min={0.5} step="0.5" value={endSec} onChange={(e) => setEndSec(parseFloat(e.target.value) || 4)} className="font-mono text-xs" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">FPS</label>
                <Select value={fps} onChange={(e) => setFps(Number(e.target.value))}>
                  <option value={6}>6 fps</option>
                  <option value={8}>8 fps</option>
                  <option value={12}>12 fps</option>
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Width</label>
                <Select value={gifWidth} onChange={(e) => setGifWidth(Number(e.target.value))}>
                  <option value={280}>280 px</option>
                  <option value={360}>360 px</option>
                  <option value={480}>480 px</option>
                </Select>
              </div>
            </div>

            <Button onClick={convertToGif} disabled={rendering}>
              {rendering ? <Loader2 className="h-4 w-4 animate-spin" /> : <Film className="h-4 w-4" />}
              <span>{rendering ? progress || "Encoding..." : "Convert Clip to GIF"}</span>
            </Button>
          </div>
        )}
      </ToolPanel>

      <ToolPanel
        title="Animated GIF Preview"
        subtitle={gifBlob ? formatBytes(gifBlob.size) : "GIF89a output"}
        actions={
          gifBlob &&
          file && (
            <DownloadButton
              variant="primary"
              label="Download .gif"
              onDownload={() => downloadBlob(gifBlob, `${stripFileExtension(file.name)}.gif`)}
            />
          )
        }
      >
        {!gifUrl ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <Film className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">Pick start/end seconds and click Convert Clip to GIF.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={gifUrl} alt="Animated GIF preview" className="max-h-[340px] rounded-xl border border-zinc-200 object-contain dark:border-zinc-800" />
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
