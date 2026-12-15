"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

const TO_METERS = { m: 1, ft: 0.3048, cm: 0.01, in: 0.0254 };

export default function ConcreteVolumeCalculatorTool() {
  const [unit, setUnit] = useState<"m" | "ft" | "cm" | "in">("ft");
  const [length, setLength] = useState("20");
  const [width, setWidth] = useState("12");
  const [thickness, setThickness] = useState("0.5");

  const calc = useMemo(() => {
    const f = TO_METERS[unit];
    const l = Math.max(0, parseFloat(length) || 0) * f;
    const w = Math.max(0, parseFloat(width) || 0) * f;
    const t = Math.max(0, parseFloat(thickness) || 0) * f;

    const cubicMeters = l * w * t;
    const cubicYards = cubicMeters * 1.30795;
    const cubicFeet = cubicMeters * 35.3147;
    // Standard 1:2:4 concrete estimate (~6.4 bags of 50kg cement per m3 with dry factor)
    const cementBags50kg = Math.ceil(cubicMeters * 6.4);

    return { cubicMeters, cubicYards, cubicFeet, cementBags50kg };
  }, [unit, length, width, thickness]);

  return (
    <ToolGrid>
      <ToolPanel title="Slab / Footing Dimensions">
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Unit</label>
            <Select value={unit} onChange={(e) => setUnit(e.target.value as typeof unit)}>
              <option value="ft">Feet (ft)</option>
              <option value="m">Meters (m)</option>
              <option value="cm">Centimeters (cm)</option>
              <option value="in">Inches (in)</option>
            </Select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Length</label>
              <Input type="number" min={0} step="any" value={length} onChange={(e) => setLength(e.target.value)} className="font-mono" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Width</label>
              <Input type="number" min={0} step="any" value={width} onChange={(e) => setWidth(e.target.value)} className="font-mono" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Depth / Thick</label>
              <Input type="number" min={0} step="any" value={thickness} onChange={(e) => setThickness(e.target.value)} className="font-mono" />
            </div>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Concrete Volume & Cement Estimate" actions={<CopyButton text={`${calc.cubicMeters.toFixed(2)} m³`} />}>
        <div className="space-y-4">
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/70 dark:bg-teal-950/35">
            <p className="text-xs font-medium text-teal-800 dark:text-teal-300">Required Concrete Volume</p>
            <p className="mt-1 font-mono text-3xl font-bold text-teal-950 dark:text-teal-50">
              {calc.cubicMeters.toFixed(2)} m³
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
              <p className="text-xs text-zinc-500">Cubic Yards</p>
              <p className="mt-1 font-mono text-base font-bold">{calc.cubicYards.toFixed(2)}</p>
            </div>
            <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
              <p className="text-xs text-zinc-500">Cubic Feet</p>
              <p className="mt-1 font-mono text-base font-bold">{calc.cubicFeet.toFixed(1)}</p>
            </div>
            <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
              <p className="text-xs text-zinc-500">50kg Cement Bags</p>
              <p className="mt-1 font-mono text-base font-bold">{calc.cementBags50kg}</p>
            </div>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
