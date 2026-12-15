"use client";

import React, { useEffect, useState } from "react";
import { Gauge, Loader2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { audioBufferToWavBlob } from "@/lib/audio-utils";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";

export default function AudioSpeedChangerTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
  const [speed, setSpeed] = useState(1.25);
  const [processing, setProcessing] = useState(false);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [outUrl, setOutUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (outUrl) URL.revokeObjectURL(outUrl);
    };
  }, [outUrl]);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    setFile(f);
    setOutBlob(null);
    const ctx = new AudioContext();
    const decoded = await ctx.decodeAudioData(await f.arrayBuffer());
    await ctx.close();
    setBuffer(decoded);
  };

  const renderSpeed = async () => {
    if (!buffer) return;
    setProcessing(true);
    try {
      const outLen = Math.max(1, Math.ceil(buffer.length / speed));
      const offline = new OfflineAudioContext(buffer.numberOfChannels, outLen, buffer.sampleRate);
      const src = offline.createBufferSource();
      src.buffer = buffer;
      src.playbackRate.value = speed;
      src.connect(offline.destination);
      src.start(0);
      const rendered = await offline.startRendering();
      const wav = audioBufferToWavBlob(rendered);
      if (outUrl) URL.revokeObjectURL(outUrl);
      setOutBlob(wav);
      setOutUrl(URL.createObjectURL(wav));
      toast({ title: `Exported at ${speed.toFixed(2)}× speed`, variant: "success" });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Audio & Playback Speed"
        subtitle={buffer ? `Original duration: ${buffer.duration.toFixed(2)}s` : "0.5× slow down to 2.0× speed up"}
        actions={
          file && (
            <ResetButton
              onReset={() => {
                if (outUrl) URL.revokeObjectURL(outUrl);
                setFile(null);
                setBuffer(null);
                setOutBlob(null);
                setOutUrl(null);
              }}
            />
          )
        }
      >
        <div className="space-y-4">
          {!file && (
            <FileDropzone
              accept="audio/*"
              onFilesSelected={handleFile}
              label="Drop an MP3, WAV, or OGG audio track"
            />
          )}

          <div>
            <div className="mb-1 flex justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
              <span>Playback Speed</span>
              <span className="font-mono">{speed.toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2}
              step={0.05}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="w-full accent-teal-700 dark:accent-teal-400"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {[0.75, 1, 1.25, 1.5, 2].map((preset) => (
              <Button
                key={preset}
                size="sm"
                variant={speed === preset ? "primary" : "outline"}
                onClick={() => setSpeed(preset)}
              >
                {preset}×
              </Button>
            ))}
          </div>

          <Button onClick={renderSpeed} disabled={!buffer || processing}>
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gauge className="h-4 w-4" />}
            <span>{processing ? "Rendering..." : "Export Adjusted WAV"}</span>
          </Button>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Processed Audio Output"
        actions={
          outBlob &&
          file && (
            <DownloadButton
              variant="primary"
              label="Download WAV"
              onDownload={() =>
                downloadBlob(outBlob, `${stripFileExtension(file.name)}-${speed}x.wav`)
              }
            />
          )
        }
      >
        {!outUrl || !outBlob ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <Gauge className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">Upload an audio clip and choose your target speed.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <audio controls src={outUrl} className="w-full" />
            <DownloadButton
              variant="primary"
              label={`Download WAV (${formatBytes(outBlob.size)})`}
              className="w-full"
              onDownload={() =>
                file && downloadBlob(outBlob, `${stripFileExtension(file.name)}-${speed}x.wav`)
              }
            />
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
