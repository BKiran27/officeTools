"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2, Volume2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { audioBufferToWavBlob } from "@/lib/audio-utils";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";

export default function AudioTrimmerTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(0);
  const [gainPct, setGainPct] = useState(100);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const waveCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    return () => {
      if (outUrl) URL.revokeObjectURL(outUrl);
    };
  }, [outUrl]);

  useEffect(() => {
    const canvas = waveCanvasRef.current;
    if (!canvas || !buffer) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const data = buffer.getChannelData(0);
    const step = Math.max(1, Math.floor(data.length / w));
    const amp = h / 2;

    const startX = (startSec / buffer.duration) * w;
    const endX = (endSec / buffer.duration) * w;

    ctx.fillStyle = "rgba(20, 184, 166, 0.14)";
    ctx.fillRect(startX, 0, Math.max(2, endX - startX), h);

    for (let x = 0; x < w; x++) {
      let min = 1;
      let max = -1;
      for (let j = 0; j < step; j++) {
        const datum = data[x * step + j] || 0;
        if (datum < min) min = datum;
        if (datum > max) max = datum;
      }
      ctx.fillStyle = x >= startX && x <= endX ? "#0d9488" : "#a1a1aa";
      ctx.fillRect(x, (1 + min) * amp, 1, Math.max(1, (max - min) * amp));
    }
  }, [buffer, startSec, endSec]);

  const handleFile = async (files: File[]) => {
    const selected = files[0];
    setFile(selected);
    setError(null);
    setOutBlob(null);
    setLoading(true);
    try {
      const ctx = new AudioContext();
      const arr = await selected.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arr);
      await ctx.close();
      setBuffer(decoded);
      setStartSec(0);
      setEndSec(Number(decoded.duration.toFixed(2)));
    } catch {
      setError("Unable to decode audio file in this browser.");
    } finally {
      setLoading(false);
    }
  };

  const trimAudio = async () => {
    if (!buffer) return;
    const s = Math.max(0, Math.min(startSec, buffer.duration - 0.05));
    const e = Math.max(s + 0.05, Math.min(endSec, buffer.duration));
    setProcessing(true);
    try {
      const frameStart = Math.floor(s * buffer.sampleRate);
      const frameEnd = Math.floor(e * buffer.sampleRate);
      const frameCount = Math.max(1, frameEnd - frameStart);
      const offline = new OfflineAudioContext(
        buffer.numberOfChannels,
        frameCount,
        buffer.sampleRate
      );
      const src = offline.createBufferSource();
      src.buffer = buffer;

      const gainNode = offline.createGain();
      gainNode.gain.value = gainPct / 100;

      src.connect(gainNode);
      gainNode.connect(offline.destination);
      src.start(0, s, e - s);

      const rendered = await offline.startRendering();
      const wavBlob = audioBufferToWavBlob(rendered);
      if (outUrl) URL.revokeObjectURL(outUrl);
      setOutBlob(wavBlob);
      setOutUrl(URL.createObjectURL(wavBlob));
      toast({ title: "Trimmed audio ready", variant: "success" });
    } finally {
      setProcessing(false);
    }
  };

  const resetAll = () => {
    if (outUrl) URL.revokeObjectURL(outUrl);
    setFile(null);
    setBuffer(null);
    setOutBlob(null);
    setOutUrl(null);
    setError(null);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Audio Source & Trim Range"
        subtitle={buffer ? `Duration: ${buffer.duration.toFixed(2)}s · ${buffer.sampleRate} Hz` : "MP3, WAV, OGG, M4A"}
        actions={file && <ResetButton onReset={resetAll} />}
      >
        <div className="space-y-4">
          {!file ? (
            <FileDropzone
              accept="audio/*"
              onFilesSelected={handleFile}
              label="Drop an audio file here to trim or adjust volume"
            />
          ) : loading ? (
            <div className="flex items-center gap-2 text-sm text-zinc-500">
              <Loader2 className="h-4 w-4 animate-spin text-teal-700" />
              <span>Decoding audio waveform...</span>
            </div>
          ) : (
            buffer && (
              <>
                <canvas
                  ref={waveCanvasRef}
                  width={540}
                  height={120}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950"
                />
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="aud-start" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Start (seconds)
                    </label>
                    <Input
                      id="aud-start"
                      type="number"
                      min={0}
                      max={buffer.duration}
                      step="0.1"
                      value={startSec}
                      onChange={(e) => setStartSec(parseFloat(e.target.value) || 0)}
                      className="font-mono"
                    />
                  </div>
                  <div>
                    <label htmlFor="aud-end" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      End (seconds)
                    </label>
                    <Input
                      id="aud-end"
                      type="number"
                      min={0.1}
                      max={buffer.duration}
                      step="0.1"
                      value={endSec}
                      onChange={(e) => setEndSec(parseFloat(e.target.value) || buffer.duration)}
                      className="font-mono"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    <label htmlFor="aud-gain">Volume Gain</label>
                    <span className="font-mono">{gainPct}%</span>
                  </div>
                  <input
                    id="aud-gain"
                    type="range"
                    min={10}
                    max={250}
                    value={gainPct}
                    onChange={(e) => setGainPct(Number(e.target.value))}
                    className="w-full accent-teal-700 dark:accent-teal-400"
                  />
                </div>

                <Button onClick={trimAudio} disabled={processing}>
                  {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Volume2 className="h-4 w-4" />}
                  <span>{processing ? "Rendering..." : "Trim & Export WAV"}</span>
                </Button>
              </>
            )
          )}

          {error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Trimmed Audio Output"
        subtitle={outBlob ? `${(endSec - startSec).toFixed(2)}s · ${formatBytes(outBlob.size)}` : "WAV preview & download"}
        actions={
          outBlob &&
          file && (
            <DownloadButton
              variant="primary"
              label="Download WAV"
              onDownload={() =>
                downloadBlob(outBlob, `${stripFileExtension(file.name)}-trimmed.wav`)
              }
            />
          )
        }
      >
        {!outUrl || !outBlob ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <Volume2 className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">
              Load an audio clip on the left, pick a start/end range, and export cleanly.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <audio controls src={outUrl} className="w-full" />
            <Button
              onClick={() =>
                file && downloadBlob(outBlob, `${stripFileExtension(file.name)}-trimmed.wav`)
              }
              className="w-full"
            >
              Download Trimmed WAV ({formatBytes(outBlob.size)})
            </Button>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
