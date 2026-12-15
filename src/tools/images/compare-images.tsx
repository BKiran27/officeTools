"use client";

import React, { useEffect, useState } from "react";
import { Columns2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { ResetButton } from "@/components/ui/action-buttons";

type ViewMode = "slider" | "side-by-side" | "diff";

function readImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not load "${file.name}"`));
    };
    img.src = url;
  });
}

export default function CompareImagesTool() {
  const [fileA, setFileA] = useState<File | null>(null);
  const [fileB, setFileB] = useState<File | null>(null);
  const [urlA, setUrlA] = useState<string>("");
  const [urlB, setUrlB] = useState<string>("");
  const [diffUrl, setDiffUrl] = useState<string>("");
  const [diffPct, setDiffPct] = useState<number | null>(null);
  const [slider, setSlider] = useState(50);
  const [mode, setMode] = useState<ViewMode>("slider");

  useEffect(() => {
    if (!fileA || !fileB) return;
    let active = true;
    void (async () => {
      const [imgA, imgB] = await Promise.all([readImage(fileA), readImage(fileB)]);
      if (!active) return;

      const w = Math.min(900, Math.max(imgA.naturalWidth, imgB.naturalWidth));
      const h = Math.min(900, Math.max(imgA.naturalHeight, imgB.naturalHeight));

      const cA = document.createElement("canvas");
      const cB = document.createElement("canvas");
      const cDiff = document.createElement("canvas");
      cA.width = cB.width = cDiff.width = w;
      cA.height = cB.height = cDiff.height = h;

      const ctxA = cA.getContext("2d")!;
      const ctxB = cB.getContext("2d")!;
      const ctxDiff = cDiff.getContext("2d")!;

      ctxA.drawImage(imgA, 0, 0, w, h);
      ctxB.drawImage(imgB, 0, 0, w, h);

      const dA = ctxA.getImageData(0, 0, w, h);
      const dB = ctxB.getImageData(0, 0, w, h);
      const out = ctxDiff.createImageData(w, h);
      let changed = 0;

      for (let i = 0; i < dA.data.length; i += 4) {
        const diff =
          Math.abs(dA.data[i] - dB.data[i]) +
          Math.abs(dA.data[i + 1] - dB.data[i + 1]) +
          Math.abs(dA.data[i + 2] - dB.data[i + 2]);
        if (diff > 36) {
          changed++;
          out.data[i] = 225;
          out.data[i + 1] = 29;
          out.data[i + 2] = 72;
          out.data[i + 3] = 255;
        } else {
          out.data[i] = Math.round(dB.data[i] * 0.45 + 140);
          out.data[i + 1] = Math.round(dB.data[i + 1] * 0.45 + 140);
          out.data[i + 2] = Math.round(dB.data[i + 2] * 0.45 + 140);
          out.data[i + 3] = 255;
        }
      }
      ctxDiff.putImageData(out, 0, 0);

      setUrlA(cA.toDataURL("image/png"));
      setUrlB(cB.toDataURL("image/png"));
      setDiffUrl(cDiff.toDataURL("image/png"));
      setDiffPct((changed / (w * h)) * 100);
    })();
    return () => {
      active = false;
    };
  }, [fileA, fileB]);

  const reset = () => {
    setFileA(null);
    setFileB(null);
    setUrlA("");
    setUrlB("");
    setDiffUrl("");
    setDiffPct(null);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Upload Two Images"
        subtitle="Swipe, side-by-side, and red pixel-diff inspection"
        actions={<ResetButton onReset={reset} disabled={!fileA && !fileB} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept="image/*"
            label={fileA ? `Image A: ${fileA.name}` : "Drop Before / Image A"}
            onFilesSelected={(f) => setFileA(f[0])}
          />
          <FileDropzone
            accept="image/*"
            label={fileB ? `Image B: ${fileB.name}` : "Drop After / Image B"}
            onFilesSelected={(f) => setFileB(f[0])}
          />

          {diffPct !== null && (
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-900/60">
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                Pixel Similarity: {(100 - diffPct).toFixed(2)}%
              </p>
              <p className="mt-0.5 text-zinc-500">
                Changed pixels: {diffPct.toFixed(2)}% (red overlay highlights deviations)
              </p>
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Visual Comparison"
        actions={
          <div className="flex items-center gap-1 rounded-lg border border-zinc-200 p-0.5 dark:border-zinc-800">
            {(
              [
                ["slider", "Slider"],
                ["side-by-side", "Side by side"],
                ["diff", "Pixel diff"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  mode === id
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        }
      >
        {!urlA || !urlB ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-6 text-center text-xs text-zinc-500 dark:border-zinc-800">
            <Columns2 className="mb-2 h-8 w-8 text-zinc-400" />
            <span>Drop Image A and Image B to inspect compression artifacts or UI edits.</span>
          </div>
        ) : mode === "slider" ? (
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-xl border border-zinc-200 checkerboard-bg dark:border-zinc-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={urlB} alt="Image B" className="block w-full select-none" />
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${slider}%` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={urlA}
                  alt="Image A"
                  className="block h-full max-w-none select-none"
                  style={{ width: `${slider > 0 ? 10000 / slider : 100}%` }}
                />
              </div>
              <div
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-teal-500 shadow"
                style={{ left: `${slider}%` }}
              />
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="font-mono text-zinc-500">A ({slider}%)</span>
              <input
                type="range"
                min={0}
                max={100}
                value={slider}
                onChange={(e) => setSlider(Number(e.target.value))}
                className="flex-1 accent-teal-600"
              />
              <span className="font-mono text-zinc-500">B ({100 - slider}%)</span>
            </div>
          </div>
        ) : mode === "side-by-side" ? (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="mb-1 text-xs font-medium text-zinc-500">Image A</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={urlA} alt="Image A" className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800" />
            </div>
            <div>
              <p className="mb-1 text-xs font-medium text-zinc-500">Image B</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={urlB} alt="Image B" className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800" />
            </div>
          </div>
        ) : (
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={diffUrl} alt="Pixel diff map" className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800" />
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
