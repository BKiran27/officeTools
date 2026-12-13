"use client";

import React, { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Music, Trash2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { audioBufferToWavBlob } from "@/lib/audio-utils";
import { downloadBlob, formatBytes } from "@/lib/utils";

interface AudioTrackItem {
  id: string;
  file: File;
  buffer: AudioBuffer;
}

export default function AudioMergerTool() {
  const { toast } = useToast();
  const [tracks, setTracks] = useState<AudioTrackItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [merging, setMerging] = useState(false);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [outUrl, setOutUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (outUrl) URL.revokeObjectURL(outUrl);
    };
  }, [outUrl]);

  const handleFiles = async (files: File[]) => {
    setLoading(true);
    setOutBlob(null);
    try {
      const ctx = new AudioContext();
      const loaded: AudioTrackItem[] = [];
      for (const f of files) {
        const decoded = await ctx.decodeAudioData(await f.arrayBuffer());
        loaded.push({
          id: `${f.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          file: f,
          buffer: decoded,
        });
      }
      await ctx.close();
      setTracks((prev) => [...prev, ...loaded]);
      toast({ title: `Loaded ${loaded.length} audio clip(s)`, variant: "success" });
    } catch {
      toast({ title: "Unsupported audio file", variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const move = (idx: number, dir: -1 | 1) => {
    setOutBlob(null);
    setTracks((prev) => {
      const next = [...prev];
      const tgt = idx + dir;
      if (tgt < 0 || tgt >= next.length) return prev;
      [next[idx], next[tgt]] = [next[tgt], next[idx]];
      return next;
    });
  };

  const mergeAll = async () => {
    if (tracks.length < 2) return;
    setMerging(true);
    try {
      const sampleRate = tracks[0].buffer.sampleRate;
      const channels = Math.max(...tracks.map((t) => Math.min(2, t.buffer.numberOfChannels)));
      const totalDuration = tracks.reduce((sum, t) => sum + t.buffer.duration, 0);
      const totalFrames = Math.max(1, Math.ceil(totalDuration * sampleRate));

      const offline = new OfflineAudioContext(channels, totalFrames, sampleRate);
      let cursor = 0;
      for (const t of tracks) {
        const src = offline.createBufferSource();
        src.buffer = t.buffer;
        src.connect(offline.destination);
        src.start(cursor);
        cursor += t.buffer.duration;
      }

      const rendered = await offline.startRendering();
      const wav = audioBufferToWavBlob(rendered);
      if (outUrl) URL.revokeObjectURL(outUrl);
      setOutBlob(wav);
      setOutUrl(URL.createObjectURL(wav));
      toast({ title: "Audio tracks merged into WAV", variant: "success" });
    } finally {
      setMerging(false);
    }
  };

  const resetAll = () => {
    if (outUrl) URL.revokeObjectURL(outUrl);
    setTracks([]);
    setOutBlob(null);
    setOutUrl(null);
  };

  const totalSec = tracks.reduce((s, t) => s + t.buffer.duration, 0);

  return (
    <ToolGrid>
      <ToolPanel
        title="Audio Clips Queue"
        subtitle={tracks.length > 0 ? `${tracks.length} clip(s) · ${totalSec.toFixed(1)}s total` : "MP3, WAV, OGG, M4A"}
        actions={tracks.length > 0 && <ResetButton onReset={resetAll} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept="audio/*"
            multiple
            onFilesSelected={handleFiles}
            label="Drop two or more audio files to join sequentially"
          />

          {loading && (
            <div className="flex items-center gap-2 text-sm text-zinc-500">
              <Loader2 className="h-4 w-4 animate-spin text-teal-700" />
              <span>Decoding audio clips...</span>
            </div>
          )}

          {tracks.length > 0 && (
            <ul className="space-y-2">
              {tracks.map((t, idx) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950/60"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{t.file.name}</p>
                    <p className="text-xs text-zinc-500">
                      {t.buffer.duration.toFixed(2)}s · {formatBytes(t.file.size)}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button size="icon" variant="ghost" onClick={() => move(idx, -1)} disabled={idx === 0}>
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => move(idx, 1)} disabled={idx === tracks.length - 1}>
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => setTracks((p) => p.filter((x) => x.id !== t.id))}>
                      <Trash2 className="h-4 w-4 text-rose-500" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <Button onClick={mergeAll} disabled={tracks.length < 2 || merging}>
            {merging ? <Loader2 className="h-4 w-4 animate-spin" /> : <Music className="h-4 w-4" />}
            <span>{merging ? "Merging..." : "Merge Audio Clips"}</span>
          </Button>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Merged WAV Output"
        actions={
          outBlob && (
            <DownloadButton
              variant="primary"
              label="Download WAV"
              onDownload={() => downloadBlob(outBlob, "merged-audio.wav")}
            />
          )
        }
      >
        {!outUrl || !outBlob ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <Music className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">Add 2+ audio tracks and click Merge Audio Clips.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <audio controls src={outUrl} className="w-full" />
            <DownloadButton
              variant="primary"
              label={`Download merged-audio.wav (${formatBytes(outBlob.size)})`}
              className="w-full"
              onDownload={() => downloadBlob(outBlob, "merged-audio.wav")}
            />
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
