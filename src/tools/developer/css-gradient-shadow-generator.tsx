"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

export default function CssGradientShadowGeneratorTool() {
  const [tab, setTab] = useState<"gradient" | "shadow">("gradient");

  // Gradient state
  const [gradType, setGradType] = useState<"linear" | "radial">("linear");
  const [angle, setAngle] = useState(135);
  const [color1, setColor1] = useState("#0f766e");
  const [color2, setColor2] = useState("#14b8a6");
  const [color3, setColor3] = useState("#0284c7");
  const [useThird, setUseThird] = useState(false);

  // Shadow state
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(12);
  const [blur, setBlur] = useState(32);
  const [spread, setSpread] = useState(-6);
  const [shadowOpacity, setShadowOpacity] = useState(0.18);
  const [shadowHex, setShadowHex] = useState("#09090b");
  const [inset, setInset] = useState(false);

  const gradientCss = useMemo(() => {
    const stops = useThird ? `${color1}, ${color2}, ${color3}` : `${color1}, ${color2}`;
    return gradType === "linear"
      ? `linear-gradient(${angle}deg, ${stops})`
      : `radial-gradient(circle at center, ${stops})`;
  }, [gradType, angle, color1, color2, color3, useThird]);

  const shadowCss = useMemo(() => {
    const clean = shadowHex.replace("#", "");
    const r = parseInt(clean.slice(0, 2) || "00", 16);
    const g = parseInt(clean.slice(2, 4) || "00", 16);
    const b = parseInt(clean.slice(4, 6) || "00", 16);
    return `${inset ? "inset " : ""}${offsetX}px ${offsetY}px ${blur}px ${spread}px rgba(${r}, ${g}, ${b}, ${shadowOpacity})`;
  }, [offsetX, offsetY, blur, spread, shadowOpacity, shadowHex, inset]);

  const codeSnippet =
    tab === "gradient"
      ? `background: ${gradientCss};`
      : `box-shadow: ${shadowCss};`;

  return (
    <ToolGrid>
      <ToolPanel
        title="CSS Visual Controls"
        actions={
          <div className="flex rounded-lg border border-zinc-200 p-0.5 dark:border-zinc-800">
            {(
              [
                ["gradient", "Gradient"],
                ["shadow", "Box Shadow"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  tab === id
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        }
      >
        {tab === "gradient" ? (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Type</label>
                <Select value={gradType} onChange={(e) => setGradType(e.target.value as "linear" | "radial")}>
                  <option value="linear">Linear Gradient</option>
                  <option value="radial">Radial Gradient</option>
                </Select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">
                  Angle ({angle}deg)
                </label>
                <Input
                  type="range"
                  min={0}
                  max={360}
                  disabled={gradType === "radial"}
                  value={angle}
                  onChange={(e) => setAngle(Number(e.target.value))}
                  className="accent-teal-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Start</label>
                <Input type="color" value={color1} onChange={(e) => setColor1(e.target.value)} className="h-10 p-1" />
              </div>
              <div>
                <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">End / Mid</label>
                <Input type="color" value={color2} onChange={(e) => setColor2(e.target.value)} className="h-10 p-1" />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400">
                  <input type="checkbox" checked={useThird} onChange={(e) => setUseThird(e.target.checked)} className="accent-teal-600" />
                  <span>3rd Stop</span>
                </label>
                <Input type="color" disabled={!useThird} value={color3} onChange={(e) => setColor3(e.target.value)} className="h-10 p-1 disabled:opacity-40" />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            {(
              [
                ["Offset X", offsetX, -60, 60, setOffsetX, "px"],
                ["Offset Y", offsetY, -60, 60, setOffsetY, "px"],
                ["Blur Radius", blur, 0, 100, setBlur, "px"],
                ["Spread Radius", spread, -30, 40, setSpread, "px"],
              ] as Array<[string, number, number, number, React.Dispatch<React.SetStateAction<number>>, string]>
            ).map(([label, val, min, max, setter, unit]) => (
              <div key={label}>
                <div className="mb-1 flex justify-between font-medium text-zinc-600 dark:text-zinc-400">
                  <span>{label}</span>
                  <span className="font-mono">{val}{unit}</span>
                </div>
                <input
                  type="range"
                  min={min}
                  max={max}
                  value={val}
                  onChange={(e) => setter(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>
            ))}
            <div className="grid grid-cols-3 items-center gap-3 pt-1">
              <div>
                <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Color</label>
                <Input type="color" value={shadowHex} onChange={(e) => setShadowHex(e.target.value)} className="h-9 p-1" />
              </div>
              <div>
                <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Opacity ({shadowOpacity})</label>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={shadowOpacity}
                  onChange={(e) => setShadowOpacity(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>
              <label className="mt-4 inline-flex items-center gap-2 font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer">
                <input type="checkbox" checked={inset} onChange={(e) => setInset(e.target.checked)} className="accent-teal-600" />
                <span>Inset</span>
              </label>
            </div>
          </div>
        )}
      </ToolPanel>

      <ToolPanel title="Live Preview & CSS" actions={<CopyButton text={codeSnippet} />}>
        <div className="space-y-4">
          <div className="flex min-h-[240px] items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100 p-6 dark:border-zinc-800 dark:bg-zinc-900">
            {tab === "gradient" ? (
              <div
                className="h-44 w-full rounded-xl shadow-md"
                style={{ background: gradientCss }}
              />
            ) : (
              <div
                className="flex h-36 w-56 items-center justify-center rounded-2xl border border-zinc-200 bg-white text-xs font-semibold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                style={{ boxShadow: shadowCss }}
              >
                Shadow Card
              </div>
            )}
          </div>

          <pre className="overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-50 p-3 font-mono text-xs text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
            {codeSnippet}
          </pre>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
