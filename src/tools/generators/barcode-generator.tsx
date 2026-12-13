"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { DownloadButton } from "@/components/ui/action-buttons";
import { downloadBlob, downloadText } from "@/lib/utils";

// Code 128B encoding table (values 0-106)
const CODE128_PATTERNS = [
  "212222","222122","222221","121223","121322","131222","122213","122312","132212","221213",
  "221312","231212","112232","122132","122231","113222","123122","123221","223211","221132",
  "221231","213212","223112","312131","311222","321122","321221","312212","322112","322211",
  "212123","212321","232121","111323","131123","131321","112313","132113","132311","211313",
  "231113","231311","112133","112331","132131","113123","113321","133121","313121","211331",
  "231131","213113","213311","213131","311123","311321","331121","312113","312311","332111",
  "314111","221411","431111","111224","111422","121124","121421","141122","141221","112214",
  "112412","122114","122411","142112","142211","241211","221114","413111","241112","134111",
  "111242","121142","121241","114212","124112","124211","411212","421112","421211","212141",
  "214121","412121","111143","111341","131141","114113","114311","411113","411311","113141",
  "114131","311141","411131","211412","211214","211232","2331112",
];

function buildCode128Bars(text: string): number[] {
  const clean = text.replace(/[^\x20-\x7e]/g, "");
  const startCode = 104; // Start B
  const codes = [startCode];
  let checksum = startCode;
  for (let i = 0; i < clean.length; i++) {
    const val = clean.charCodeAt(i) - 32;
    codes.push(val);
    checksum += val * (i + 1);
  }
  codes.push(checksum % 103);
  codes.push(106); // Stop

  const widths: number[] = [];
  for (const c of codes) {
    const pat = CODE128_PATTERNS[c] || "";
    for (const ch of pat) widths.push(Number(ch));
  }
  return widths;
}

export default function BarcodeGeneratorTool() {
  const [value, setValue] = useState("OFFICETOOLS-2026");
  const [barColor, setBarColor] = useState("#09090B");
  const [bgColor, setBgColor] = useState("#FFFFFF");
  const [showText, setShowText] = useState(true);

  const svgMarkup = useMemo(() => {
    if (!value.trim()) return "";
    const widths = buildCode128Bars(value.trim());
    const moduleW = 2;
    const quiet = 20;
    const totalModules = widths.reduce((a, b) => a + b, 0);
    const svgW = totalModules * moduleW + quiet * 2;
    const barH = 90;
    const svgH = showText ? 132 : 114;

    let x = quiet;
    const rects: string[] = [];
    widths.forEach((w, idx) => {
      const px = w * moduleW;
      if (idx % 2 === 0) {
        rects.push(`<rect x="${x}" y="12" width="${px}" height="${barH}" fill="${barColor}"/>`);
      }
      x += px;
    });

    const escaped = value.trim().replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const label = showText
      ? `<text x="${svgW / 2}" y="122" text-anchor="middle" font-family="monospace" font-size="14" font-weight="600" fill="${barColor}">${escaped}</text>`
      : "";

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgW} ${svgH}" width="${svgW}" height="${svgH}">
  <rect width="100%" height="100%" fill="${bgColor}"/>
  ${rects.join("\n  ")}
  ${label}
</svg>`;
  }, [value, barColor, bgColor, showText]);

  const downloadPng = () => {
    if (!svgMarkup) return;
    const svgBlob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width * 2;
      canvas.height = img.height * 2;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((b) => {
          if (b) downloadBlob(b, "barcode.png");
          URL.revokeObjectURL(url);
        }, "image/png");
      }
    };
    img.src = url;
  };

  return (
    <ToolGrid>
      <ToolPanel title="Barcode Value & Styling" subtitle="Code 128 (alphanumeric)">
        <div className="space-y-4">
          <div>
            <label htmlFor="bc-val" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Barcode Content (ASCII text / SKU / Serial)
            </label>
            <Input
              id="bc-val"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="e.g. SKU-10294-A"
              className="font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Bar Color</label>
              <input
                type="color"
                value={barColor}
                onChange={(e) => setBarColor(e.target.value)}
                className="h-10 w-14 cursor-pointer rounded-lg border border-zinc-200 p-1"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Background</label>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-10 w-14 cursor-pointer rounded-lg border border-zinc-200 p-1"
              />
            </div>
          </div>

          <Switch checked={showText} onCheckedChange={setShowText} label="Show human-readable text below bars" />
        </div>
      </ToolPanel>

      <ToolPanel
        title="Barcode Preview"
        actions={
          svgMarkup && (
            <div className="flex gap-2">
              <DownloadButton variant="primary" label="Download PNG" onDownload={downloadPng} />
              <DownloadButton
                label="Download SVG"
                onDownload={() => downloadText(svgMarkup, "barcode.svg", "image/svg+xml")}
              />
            </div>
          )
        }
      >
        {!svgMarkup ? (
          <p className="py-12 text-center text-sm text-zinc-500">Enter text on the left to generate a Code 128 barcode.</p>
        ) : (
          <div className="flex items-center justify-center rounded-xl border border-zinc-200 bg-white p-6">
            <div dangerouslySetInnerHTML={{ __html: svgMarkup }} className="max-w-full overflow-x-auto" />
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
