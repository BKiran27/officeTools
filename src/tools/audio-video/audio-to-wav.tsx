"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Music } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Switch } from "@/components/ui/switch";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { audioBufferToWavBlob } from "@/lib/audio-utils";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";

export default function AudioToWavTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [mono, setMono] = useState(false);
  const [converting, setConverting] = useState(false);
  const [info, setInfo] = useState<{ duration: number; sampleRate: number; channels: number } | null>(null);
  const [wavBlob, setWavBlob] = useState<Blob | null>(null);
  const [wavUrl, setWavUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (wavUrl) URL.revokeObjectURL(wavUrl);
    };
  }, [wavUrl]);

  const convertFile = async (selected: File, forceMono = mono) => {
    setError(null);
    setConverting(true);
    try {
      const ctx = new AudioContext();
      const buf = await selected.arrayBuffer();
      const decoded = await ctx.decodeAudioData(buf);
      await ctx.close();

      const blob = audioBufferToWavBlob(decoded, forceMono);
      if (wavUrl) URL.revokeObjectURL(wavUrl);
      setInfo({
        duration: decoded.duration,
        sampleRate: decoded.sampleRate,
        channels: forceMono ? 1 : decoded.numberOfChannels,
      });
      setWavBlob(blob);
      setWavUrl(URL.createObjectURL(blob));
      toast({ title: "Converted to 16-bit PCM WAV", variant: "success" });
    } catch {
      setError("Could not decode this audio format in your browser.");
    } finally {
      setConverting(false);
    }
  };

  const resetAll = () => {
    if (wavUrl) URL.revokeObjectURL(wavUrl);
    setFile(null);
    setInfo(null);
    setWavBlob(null);
    setWavUrl(null);
    setError(null);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Audio File Input"
        subtitle="Converts MP3, OGG, M4A, AAC, WebM, or FLAC to WAV"
        actions={file && <ResetButton onReset={resetAll} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept="audio/*"
            onFilesSelected={(files) => {
              setFile(files[0]);
              convertFile(files[0], mono);
            }}
            label="Drop an audio file to convert to WAV"
          />

          <Switch
            checked={mono}
            onCheckedChange={(val) => {
              setMono(val);
              if (file) convertFile(file, val);
            }}
            label="Downmix to Mono (1 channel)"
            description="Cuts WAV file size in half for voice recordings"
          />

          {converting && (
            <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              <Loader2 className="h-4 w-4 animate-spin text-teal-700" />
              <span>Encoding PCM WAV locally...</span>
            </div>
          )}

          {error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="WAV Output"
        subtitle={wavBlob && info ? `${info.duration.toFixed(2)}s · ${info.sampleRate} Hz · ${info.channels}ch` : "PCM WAV"}
        actions={
          wavBlob &&
          file && (
            <DownloadButton
              variant="primary"
              label="Download .wav"
              onDownload={() => downloadBlob(wavBlob, `${stripFileExtension(file.name)}.wav`)}
            />
          )
        }
      >
        {!wavUrl || !wavBlob ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <Music className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">Drop an audio file on the left to convert to WAV.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <audio controls src={wavUrl} className="w-full" />
            <DownloadButton
              variant="primary"
              label={`Download WAV (${formatBytes(wavBlob.size)})`}
              className="w-full"
              onDownload={() => file && downloadBlob(wavBlob, `${stripFileExtension(file.name)}.wav`)}
            />
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
