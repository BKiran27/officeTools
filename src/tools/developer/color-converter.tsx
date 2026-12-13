"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";
import { rgbToHex, rgbToHsl } from "@/lib/image-utils";

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return {
      r: parseInt(clean[0] + clean[0], 16),
      g: parseInt(clean[1] + clean[1], 16),
      b: parseInt(clean[2] + clean[2], 16),
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }
  return null;
}

function relativeLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrastRatio(lum1: number, lum2: number): number {
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
}

export default function ColorConverterTool() {
  const [rgb, setRgb] = useState({ r: 15, g: 118, b: 110 });
  const [hexInput, setHexInput] = useState("#0F766E");

  const hex = useMemo(() => rgbToHex(rgb.r, rgb.g, rgb.b), [rgb]);
  const hsl = useMemo(() => rgbToHsl(rgb.r, rgb.g, rgb.b), [rgb]);

  const handleHexChange = (val: string) => {
    setHexInput(val);
    const parsed = hexToRgb(val);
    if (parsed) setRgb(parsed);
  };

  const handleRgbChange = (channel: "r" | "g" | "b", val: number) => {
    const clamped = Math.max(0, Math.min(255, val || 0));
    const next = { ...rgb, [channel]: clamped };
    setRgb(next);
    setHexInput(rgbToHex(next.r, next.g, next.b));
  };

  const lum = relativeLuminance(rgb.r, rgb.g, rgb.b);
  const onWhite = contrastRatio(lum, 1);
  const onBlack = contrastRatio(lum, 0);

  const formats = [
    { label: "HEX", value: hex },
    { label: "RGB", value: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` },
    { label: "HSL", value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
    { label: "CSS Var", value: `--color-accent: ${hex};` },
  ];

  const shades = [0.85, 0.6, 0.3, 0, -0.25, -0.5].map((factor) => {
    if (factor >= 0) {
      return rgbToHex(
        rgb.r + (255 - rgb.r) * factor,
        rgb.g + (255 - rgb.g) * factor,
        rgb.b + (255 - rgb.b) * factor
      );
    }
    const f = 1 + factor;
    return rgbToHex(rgb.r * f, rgb.g * f, rgb.b * f);
  });

  return (
    <ToolGrid>
      <ToolPanel title="Color Picker & Channels" subtitle="HEX, RGB, and HSL">
        <div className="space-y-5">
          <div className="flex items-center gap-4">
            <input
              type="color"
              aria-label="Pick color visually"
              value={hex}
              onChange={(e) => handleHexChange(e.target.value.toUpperCase())}
              className="h-16 w-20 cursor-pointer rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900"
            />
            <div className="flex-1">
              <label htmlFor="color-hex-in" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                HEX Code
              </label>
              <Input
                id="color-hex-in"
                value={hexInput}
                onChange={(e) => handleHexChange(e.target.value)}
                className="font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {(["r", "g", "b"] as const).map((ch) => (
              <div key={ch}>
                <label className="mb-1 block text-xs font-medium uppercase text-zinc-600 dark:text-zinc-400">
                  {ch} (0–255)
                </label>
                <Input
                  type="number"
                  min={0}
                  max={255}
                  value={rgb[ch]}
                  onChange={(e) => handleRgbChange(ch, parseInt(e.target.value, 10))}
                  className="font-mono"
                />
              </div>
            ))}
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Generated Tints &amp; Shades
            </p>
            <div className="grid grid-cols-6 gap-2">
              {shades.map((s, i) => (
                <button
                  key={`${s}-${i}`}
                  type="button"
                  onClick={() => handleHexChange(s)}
                  title={s}
                  className="group flex flex-col items-center gap-1 cursor-pointer"
                >
                  <span
                    className="h-10 w-full rounded-lg border border-black/10 transition-transform group-hover:scale-105"
                    style={{ backgroundColor: s }}
                  />
                  <span className="font-mono text-[10px] text-zinc-500">{s}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Converted Formats & WCAG Contrast" subtitle="Click any code to copy">
        <div className="space-y-4">
          <div className="space-y-2">
            {formats.map((f) => (
              <div
                key={f.label}
                className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="flex items-center gap-3">
                  <span className="w-16 text-xs font-semibold text-zinc-500">{f.label}</span>
                  <code className="font-mono text-sm text-zinc-900 dark:text-zinc-100">
                    {f.value}
                  </code>
                </div>
                <CopyButton text={f.value} />
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-zinc-200 bg-white p-4 text-zinc-900">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500">On White (#FFF)</span>
                <span className="font-mono text-xs font-bold">{onWhite.toFixed(2)}:1</span>
              </div>
              <p className="mt-2 text-lg font-bold" style={{ color: hex }}>
                Sample Heading
              </p>
              <p className="mt-1 text-xs">
                {onWhite >= 7 ? "AAA Pass" : onWhite >= 4.5 ? "AA Normal Pass" : onWhite >= 3 ? "AA Large Only" : "Low Contrast"}
              </p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-zinc-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-400">On Dark (#09090B)</span>
                <span className="font-mono text-xs font-bold">{onBlack.toFixed(2)}:1</span>
              </div>
              <p className="mt-2 text-lg font-bold" style={{ color: hex }}>
                Sample Heading
              </p>
              <p className="mt-1 text-xs text-zinc-300">
                {onBlack >= 7 ? "AAA Pass" : onBlack >= 4.5 ? "AA Normal Pass" : onBlack >= 3 ? "AA Large Only" : "Low Contrast"}
              </p>
            </div>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
