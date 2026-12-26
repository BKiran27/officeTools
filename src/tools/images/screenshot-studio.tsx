"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Upload, Frame, Image as ImageIcon, ClipboardPaste } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { cn } from "@/lib/utils";

type FrameStyle = "none" | "macos-dark" | "macos-light" | "browser";
type AspectPreset = "auto" | "16:9" | "4:3" | "1:1" | "1200x675";

interface BgPreset {
  id: string;
  label: string;
  css: string;
  stops: [string, string, string?];
  angle?: number;
}

const BG_PRESETS: BgPreset[] = [
  { id: "ocean", label: "Teal Slate", css: "linear-gradient(135deg,#0f766e,#115e59,#1e293b)", stops: ["#0f766e", "#115e59", "#1e293b"] },
  { id: "aurora", label: "Aurora", css: "linear-gradient(135deg,#6366f1,#a855f7,#ec4899)", stops: ["#6366f1", "#a855f7", "#ec4899"] },
  { id: "sunset", label: "Sunset", css: "linear-gradient(135deg,#f97316,#ef4444,#db2777)", stops: ["#f97316", "#ef4444", "#db2777"] },
  { id: "mint", label: "Fresh Mint", css: "linear-gradient(135deg,#10b981,#14b8a6,#0ea5e9)", stops: ["#10b981", "#14b8a6", "#0ea5e9"] },
  { id: "midnight", label: "Midnight", css: "linear-gradient(135deg,#0f172a,#1e293b,#334155)", stops: ["#0f172a", "#1e293b", "#334155"] },
  { id: "peach", label: "Warm Peach", css: "linear-gradient(135deg,#fde68a,#fca5a5,#f9a8d4)", stops: ["#fde68a", "#fca5a5", "#f9a8d4"] },
  { id: "sky", label: "Soft Sky", css: "linear-gradient(135deg,#e0f2fe,#c7d2fe,#fae8ff)", stops: ["#e0f2fe", "#c7d2fe", "#fae8ff"] },
  { id: "paper", label: "Clean Paper", css: "#f4f4f5", stops: ["#f4f4f5", "#f4f4f5"] },
  { id: "charcoal", label: "Charcoal", css: "#18181b", stops: ["#18181b", "#18181b"] },
];

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export default function ScreenshotStudioTool() {
  const { toast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState("screenshot");
  const [bgId, setBgId] = useState("ocean");
  const [customBg, setCustomBg] = useState("#0f766e");
  const [useCustomBg, setUseCustomBg] = useState(false);
  const [padding, setPadding] = useState(64);
  const [radius, setRadius] = useState(14);
  const [shadow, setShadow] = useState(32);
  const [frame, setFrame] = useState<FrameStyle>("macos-dark");
  const [windowTitle, setWindowTitle] = useState("officetools-app.pages.dev");
  const [aspect, setAspect] = useState<AspectPreset>("auto");

  const loadImageFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) {
        toast({ title: "Please choose an image file", variant: "error" });
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          setImgEl(img);
          setFileName(file.name.replace(/\.[^.]+$/, "") || "screenshot");
          toast({ title: "Screenshot loaded", variant: "success" });
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    },
    [toast]
  );

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const blob = item.getAsFile();
          if (blob) {
            loadImageFile(blob);
            break;
          }
        }
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [loadImageFile]);

  const renderToCanvas = useCallback(
    (canvas: HTMLCanvasElement, scale = 1) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const srcW = imgEl ? imgEl.naturalWidth : 960;
      const srcH = imgEl ? imgEl.naturalHeight : 540;
      const barH = frame === "none" ? 0 : frame === "browser" ? 44 : 36;
      const pad = padding;

      let outW = srcW + pad * 2;
      let outH = srcH + barH + pad * 2;

      if (aspect === "16:9") {
        const target = 16 / 9;
        if (outW / outH < target) outW = Math.round(outH * target);
        else outH = Math.round(outW / target);
      } else if (aspect === "4:3") {
        const target = 4 / 3;
        if (outW / outH < target) outW = Math.round(outH * target);
        else outH = Math.round(outW / target);
      } else if (aspect === "1:1") {
        const side = Math.max(outW, outH);
        outW = side;
        outH = side;
      } else if (aspect === "1200x675") {
        outW = 1200;
        outH = 675;
      }

      canvas.width = Math.round(outW * scale);
      canvas.height = Math.round(outH * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);

      // Background fill
      if (useCustomBg) {
        ctx.fillStyle = customBg;
        ctx.fillRect(0, 0, outW, outH);
      } else {
        const preset = BG_PRESETS.find((b) => b.id === bgId) || BG_PRESETS[0];
        const grad = ctx.createLinearGradient(0, 0, outW, outH);
        grad.addColorStop(0, preset.stops[0]);
        if (preset.stops[2]) {
          grad.addColorStop(0.5, preset.stops[1]);
          grad.addColorStop(1, preset.stops[2]);
        } else {
          grad.addColorStop(1, preset.stops[1]);
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, outW, outH);
      }

      // Compute inner frame size (fit inside outW/outH with padding for fixed aspect ratios)
      const availW = Math.max(100, outW - pad * 2);
      const availH = Math.max(100, outH - pad * 2 - barH);
      const fit = aspect === "1200x675" ? Math.min(availW / srcW, availH / srcH, 1.5) : 1;
      const drawW = Math.round(srcW * fit);
      const drawH = Math.round(srcH * fit);
      const frameW = drawW;
      const frameH = drawH + barH;
      const x = Math.round((outW - frameW) / 2);
      const y = Math.round((outH - frameH) / 2);

      // Shadow
      ctx.save();
      if (shadow > 0) {
        ctx.shadowColor = "rgba(0,0,0,0.42)";
        ctx.shadowBlur = shadow * 1.4;
        ctx.shadowOffsetY = Math.round(shadow * 0.45);
      }
      drawRoundedRect(ctx, x, y, frameW, frameH, radius);
      ctx.fillStyle = frame === "macos-dark" ? "#1e1e22" : "#ffffff";
      ctx.fill();
      ctx.restore();

      // Clip contents to rounded rect
      ctx.save();
      drawRoundedRect(ctx, x, y, frameW, frameH, radius);
      ctx.clip();

      // Window chrome bar
      if (frame !== "none") {
        ctx.fillStyle =
          frame === "macos-dark"
            ? "#26262b"
            : frame === "browser"
              ? "#f4f4f5"
              : "#f1f5f9";
        ctx.fillRect(x, y, frameW, barH);

        // Traffic lights
        const dotY = y + barH / 2;
        const colors = ["#ff5f57", "#febc2e", "#28c840"];
        colors.forEach((c, idx) => {
          ctx.beginPath();
          ctx.arc(x + 18 + idx * 18, dotY, 5.5, 0, Math.PI * 2);
          ctx.fillStyle = c;
          ctx.fill();
        });

        if (frame === "browser") {
          const pillW = Math.min(360, Math.max(120, frameW - 180));
          const pillX = x + (frameW - pillW) / 2;
          const pillY = y + 9;
          drawRoundedRect(ctx, pillX, pillY, pillW, 26, 6);
          ctx.fillStyle = "#e4e4e7";
          ctx.fill();
          ctx.fillStyle = "#52525b";
          ctx.font = "12px Inter, system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(windowTitle || "localhost:3000", x + frameW / 2, pillY + 13, pillW - 16);
        } else if (windowTitle.trim()) {
          ctx.fillStyle = frame === "macos-dark" ? "#a1a1aa" : "#64748b";
          ctx.font = "12px Inter, system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(windowTitle, x + frameW / 2, dotY, frameW - 140);
        }
      }

      // Draw screenshot or placeholder
      if (imgEl) {
        ctx.drawImage(imgEl, x, y + barH, drawW, drawH);
      } else {
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(x, y + barH, drawW, drawH);
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        drawRoundedRect(ctx, x + 48, y + barH + 48, drawW - 96, drawH - 96, 12);
        ctx.fill();
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "600 26px Inter, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Paste (Ctrl+V) or upload a screenshot", x + drawW / 2, y + barH + drawH / 2 - 14);
        ctx.fillStyle = "#64748b";
        ctx.font = "15px Inter, system-ui, sans-serif";
        ctx.fillText("Processed locally · Exports crisp 2× PNG", x + drawW / 2, y + barH + drawH / 2 + 22);
      }
      ctx.restore();
    },
    [aspect, bgId, customBg, frame, imgEl, padding, radius, shadow, useCustomBg, windowTitle]
  );

  useEffect(() => {
    if (canvasRef.current) {
      renderToCanvas(canvasRef.current, 1);
    }
  }, [renderToCanvas]);

  const handleDownload = () => {
    const outCanvas = document.createElement("canvas");
    renderToCanvas(outCanvas, imgEl ? 2 : 1);
    const link = document.createElement("a");
    link.download = `${fileName}-polished.png`;
    link.href = outCanvas.toDataURL("image/png");
    link.click();
    toast({ title: "Polished screenshot downloaded (2× PNG)", variant: "success" });
  };

  const handleReset = () => {
    setImgEl(null);
    setBgId("ocean");
    setUseCustomBg(false);
    setPadding(64);
    setRadius(14);
    setShadow(32);
    setFrame("macos-dark");
    setAspect("auto");
    setWindowTitle("officetools-app.pages.dev");
  };

  return (
    <ToolGrid>
      <ToolPanel title="Mockup Controls" icon={<Frame className="h-4 w-4" />}>
        <div className="space-y-5">
          {/* Upload / Paste */}
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) loadImageFile(f);
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-teal-700 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              <Upload className="h-4 w-4" />
              Upload Screenshot
            </button>
            <button
              type="button"
              onClick={() =>
                toast({
                  title: "Press Ctrl+V (or Cmd+V)",
                  description: "Paste any screenshot directly from your clipboard.",
                  variant: "info",
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <ClipboardPaste className="h-3.5 w-3.5" />
              Paste
            </button>
          </div>

          {/* Background Presets */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Background
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-zinc-500">
                <input
                  type="color"
                  value={customBg}
                  onChange={(e) => {
                    setCustomBg(e.target.value);
                    setUseCustomBg(true);
                  }}
                  className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent"
                />
                Custom
              </label>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {BG_PRESETS.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  title={bg.label}
                  onClick={() => {
                    setBgId(bg.id);
                    setUseCustomBg(false);
                  }}
                  style={{ background: bg.css }}
                  className={cn(
                    "h-8 rounded-lg border transition-transform hover:scale-105",
                    !useCustomBg && bgId === bg.id
                      ? "border-white ring-2 ring-teal-500"
                      : "border-zinc-300/60 dark:border-zinc-700"
                  )}
                  aria-label={bg.label}
                />
              ))}
            </div>
          </div>

          {/* Frame Chrome */}
          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Window Frame
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["macos-dark", "macOS Dark"],
                  ["macos-light", "macOS Light"],
                  ["browser", "Browser URL"],
                  ["none", "None"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFrame(id)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                    frame === id
                      ? "border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-500 dark:bg-teal-950/50 dark:text-teal-300"
                      : "border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-400"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            {frame !== "none" && (
              <input
                type="text"
                value={windowTitle}
                onChange={(e) => setWindowTitle(e.target.value)}
                placeholder="Window title or URL"
                className="mt-2 w-full rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
              />
            )}
          </div>

          {/* Aspect Ratio */}
          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Aspect Ratio
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(["auto", "16:9", "4:3", "1:1", "1200x675"] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAspect(preset)}
                  className={cn(
                    "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                    aspect === preset
                      ? "border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-500 dark:bg-teal-950/50 dark:text-teal-300"
                      : "border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-400"
                  )}
                >
                  {preset === "1200x675" ? "X Post" : preset}
                </button>
              ))}
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-3">
            <label className="block text-xs">
              <div className="mb-1 flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Padding</span>
                <span className="font-mono">{padding}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={120}
                value={padding}
                onChange={(e) => setPadding(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
            </label>
            <label className="block text-xs">
              <div className="mb-1 flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Corner Radius</span>
                <span className="font-mono">{radius}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={36}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
            </label>
            <label className="block text-xs">
              <div className="mb-1 flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Drop Shadow</span>
                <span className="font-mono">{shadow}</span>
              </div>
              <input
                type="range"
                min={0}
                max={60}
                value={shadow}
                onChange={(e) => setShadow(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
            </label>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Live Preview"
        icon={<ImageIcon className="h-4 w-4" />}
        actions={
          <div className="flex items-center gap-2">
            <ResetButton onReset={handleReset} />
            <DownloadButton onDownload={handleDownload} label="Export 2× PNG" variant="primary" />
          </div>
        }
      >
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) loadImageFile(f);
          }}
          className="flex min-h-[340px] items-center justify-center overflow-hidden rounded-xl border border-dashed border-zinc-300 bg-zinc-100/70 p-3 dark:border-zinc-700 dark:bg-zinc-950/60"
        >
          <canvas
            ref={canvasRef}
            className="max-h-[520px] w-auto max-w-full rounded-lg shadow-sm"
          />
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
