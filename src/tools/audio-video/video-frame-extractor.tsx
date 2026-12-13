"use client";

import React, { useEffect, useRef, useState } from "react";
import { Camera, Film } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { canvasToBlob } from "@/lib/image-utils";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";

interface CapturedFrame {
  id: string;
  time: number;
  url: string;
  blob: Blob;
  ext: string;
}

export default function VideoFrameExtractorTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [format, setFormat] = useState<"image/png" | "image/jpeg">("image/png");
  const [frames, setFrames] = useState<CapturedFrame[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
      frames.forEach((f) => URL.revokeObjectURL(f.url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFile = (files: File[]) => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    frames.forEach((f) => URL.revokeObjectURL(f.url));
    const selected = files[0];
    setFile(selected);
    setVideoUrl(URL.createObjectURL(selected));
    setFrames([]);
  };

  const captureFrame = async () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await canvasToBlob(canvas, format, 0.92);
    const ext = format === "image/png" ? "png" : "jpg";
    const item: CapturedFrame = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: video.currentTime,
      url: URL.createObjectURL(blob),
      blob,
      ext,
    };
    setFrames((prev) => [item, ...prev]);
    toast({ title: `Captured frame at ${video.currentTime.toFixed(2)}s`, variant: "success" });
  };

  const resetAll = () => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    frames.forEach((f) => URL.revokeObjectURL(f.url));
    setFile(null);
    setVideoUrl(null);
    setFrames([]);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Video Player & Frame Capture"
        subtitle={file ? `${file.name} (${formatBytes(file.size)})` : "MP4, WebM, MOV supported"}
        actions={file && <ResetButton onReset={resetAll} />}
      >
        {!videoUrl ? (
          <FileDropzone
            accept="video/*"
            onFilesSelected={handleFile}
            label="Drop a video file here to capture thumbnails"
          />
        ) : (
          <div className="space-y-4">
            <video
              ref={videoRef}
              src={videoUrl}
              controls
              className="max-h-[340px] w-full rounded-xl border border-zinc-200 bg-black dark:border-zinc-800"
            />
            <div className="flex flex-wrap items-center gap-3">
              <Select
                value={format}
                onChange={(e) => setFormat(e.target.value as typeof format)}
                className="w-32"
                aria-label="Frame output format"
              >
                <option value="image/png">PNG</option>
                <option value="image/jpeg">JPG</option>
              </Select>
              <Button onClick={captureFrame}>
                <Camera className="h-4 w-4" />
                <span>Capture Current Frame</span>
              </Button>
            </div>
          </div>
        )}
      </ToolPanel>

      <ToolPanel
        title="Captured Frames"
        subtitle={`${frames.length} frame(s)`}
      >
        {frames.length === 0 ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <Film className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">
              Pause or scrub the video on the left and click Capture Current Frame.
            </p>
          </div>
        ) : (
          <div className="grid max-h-[460px] gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
            {frames.map((frame) => (
              <div
                key={frame.id}
                className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={frame.url} alt={`Frame at ${frame.time.toFixed(2)}s`} className="h-36 w-full object-cover" />
                <div className="flex items-center justify-between p-2.5 text-xs">
                  <span className="font-mono text-zinc-600 dark:text-zinc-400">
                    {frame.time.toFixed(2)}s · {formatBytes(frame.blob.size)}
                  </span>
                  <DownloadButton
                    label={frame.ext.toUpperCase()}
                    onDownload={() =>
                      downloadBlob(
                        frame.blob,
                        `${stripFileExtension(file?.name || "frame")}-${frame.time.toFixed(1)}s.${frame.ext}`
                      )
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
