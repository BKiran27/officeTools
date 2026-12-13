"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

const TO_METERS: Record<"cm" | "mm" | "m" | "in", number> = {
  cm: 0.01,
  mm: 0.001,
  m: 1,
  in: 0.0254,
};

export default function CbmCalculatorTool() {
  const [unit, setUnit] = useState<"cm" | "mm" | "m" | "in">("cm");
  const [length, setLength] = useState("60");
  const [width, setWidth] = useState("40");
  const [height, setHeight] = useState("40");
  const [qty, setQty] = useState("10");

  const calc = useMemo(() => {
    const f = TO_METERS[unit];
    const l = Math.max(0, parseFloat(length) || 0) * f;
    const w = Math.max(0, parseFloat(width) || 0) * f;
    const h = Math.max(0, parseFloat(height) || 0) * f;
    const count = Math.max(1, parseInt(qty, 10) || 1);

    const perBoxCbm = l * w * h;
    const totalCbm = perBoxCbm * count;
    const totalCuFt = totalCbm * 35.3146667;
    const airVolKg = (totalCbm * 1_000_000) / 6000; // IATA 1 CBM = 166.67 kg
    const courierVolKg = (totalCbm * 1_000_000) / 5000; // Express 1:5000

    return { perBoxCbm, totalCbm, totalCuFt, airVolKg, courierVolKg };
  }, [unit, length, width, height, qty]);

  return (
    <ToolGrid>
      <ToolPanel title="Carton / Package Dimensions">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Unit</label>
              <Select value={unit} onChange={(e) => setUnit(e.target.value as typeof unit)}>
                <option value="cm">Centimeters (cm)</option>
                <option value="mm">Millimeters (mm)</option>
                <option value="m">Meters (m)</option>
                <option value="in">Inches (in)</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Carton Quantity</label>
              <Input type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} className="font-mono" />
            </div>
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
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Height</label>
              <Input type="number" min={0} step="any" value={height} onChange={(e) => setHeight(e.target.value)} className="font-mono" />
            </div>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Shipment Volume & Volumetric Weight" actions={<CopyButton text={`${calc.totalCbm.toFixed(4)} CBM`} />}>
        <div className="space-y-4">
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/70 dark:bg-teal-950/35">
            <p className="text-xs font-medium text-teal-800 dark:text-teal-300">Total Shipment Volume</p>
            <p className="mt-1 font-mono text-3xl font-bold text-teal-950 dark:text-teal-50">
              {calc.totalCbm.toFixed(4)} m³ (CBM)
            </p>
            <p className="mt-1 font-mono text-xs text-teal-800 dark:text-teal-300">
              {calc.totalCuFt.toFixed(2)} ft³ · {calc.perBoxCbm.toFixed(4)} CBM per carton
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800">
              <p className="text-xs text-zinc-500">Air Freight Vol. Weight (÷6000)</p>
              <p className="mt-1 font-mono text-lg font-bold">{calc.airVolKg.toFixed(2)} kg</p>
            </div>
            <div className="rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800">
              <p className="text-xs text-zinc-500">Courier Vol. Weight (÷5000)</p>
              <p className="mt-1 font-mono text-lg font-bold">{calc.courierVolKg.toFixed(2)} kg</p>
            </div>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
