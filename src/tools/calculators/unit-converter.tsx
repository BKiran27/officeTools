"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyButton } from "@/components/ui/action-buttons";

type UnitCategory = "length" | "weight" | "temperature" | "data" | "time";

interface UnitDef {
  id: string;
  label: string;
  factor?: number; // relative to base unit
}

const UNIT_GROUPS: Record<UnitCategory, { label: string; base: string; units: UnitDef[] }> = {
  length: {
    label: "Length",
    base: "m",
    units: [
      { id: "mm", label: "Millimeter (mm)", factor: 0.001 },
      { id: "cm", label: "Centimeter (cm)", factor: 0.01 },
      { id: "m", label: "Meter (m)", factor: 1 },
      { id: "km", label: "Kilometer (km)", factor: 1000 },
      { id: "in", label: "Inch (in)", factor: 0.0254 },
      { id: "ft", label: "Foot (ft)", factor: 0.3048 },
      { id: "yd", label: "Yard (yd)", factor: 0.9144 },
      { id: "mi", label: "Mile (mi)", factor: 1609.344 },
    ],
  },
  weight: {
    label: "Weight / Mass",
    base: "kg",
    units: [
      { id: "mg", label: "Milligram (mg)", factor: 0.000001 },
      { id: "g", label: "Gram (g)", factor: 0.001 },
      { id: "kg", label: "Kilogram (kg)", factor: 1 },
      { id: "t", label: "Metric Ton (t)", factor: 1000 },
      { id: "oz", label: "Ounce (oz)", factor: 0.028349523125 },
      { id: "lb", label: "Pound (lb)", factor: 0.45359237 },
    ],
  },
  temperature: {
    label: "Temperature",
    base: "C",
    units: [
      { id: "C", label: "Celsius (°C)" },
      { id: "F", label: "Fahrenheit (°F)" },
      { id: "K", label: "Kelvin (K)" },
    ],
  },
  data: {
    label: "Data Storage",
    base: "B",
    units: [
      { id: "bit", label: "Bit (b)", factor: 0.125 },
      { id: "B", label: "Byte (B)", factor: 1 },
      { id: "KB", label: "Kilobyte (KB · 10³)", factor: 1e3 },
      { id: "KiB", label: "Kibibyte (KiB · 2¹⁰)", factor: 1024 },
      { id: "MB", label: "Megabyte (MB · 10⁶)", factor: 1e6 },
      { id: "MiB", label: "Mebibyte (MiB · 2²⁰)", factor: 1024 ** 2 },
      { id: "GB", label: "Gigabyte (GB · 10⁹)", factor: 1e9 },
      { id: "GiB", label: "Gibibyte (GiB · 2³⁰)", factor: 1024 ** 3 },
      { id: "TB", label: "Terabyte (TB · 10¹²)", factor: 1e12 },
    ],
  },
  time: {
    label: "Time",
    base: "s",
    units: [
      { id: "ms", label: "Millisecond (ms)", factor: 0.001 },
      { id: "s", label: "Second (s)", factor: 1 },
      { id: "min", label: "Minute (min)", factor: 60 },
      { id: "hr", label: "Hour (hr)", factor: 3600 },
      { id: "day", label: "Day (d)", factor: 86400 },
      { id: "wk", label: "Week (wk)", factor: 604800 },
      { id: "yr", label: "Year (365d)", factor: 31536000 },
    ],
  },
};

function convertValue(val: number, category: UnitCategory, fromId: string, toId: string): number {
  if (Number.isNaN(val)) return 0;
  if (category === "temperature") {
    let celsius = val;
    if (fromId === "F") celsius = ((val - 32) * 5) / 9;
    else if (fromId === "K") celsius = val - 273.15;

    if (toId === "C") return celsius;
    if (toId === "F") return (celsius * 9) / 5 + 32;
    return celsius + 273.15;
  }

  const units = UNIT_GROUPS[category].units;
  const fromUnit = units.find((u) => u.id === fromId);
  const toUnit = units.find((u) => u.id === toId);
  if (!fromUnit?.factor || !toUnit?.factor) return 0;
  return (val * fromUnit.factor) / toUnit.factor;
}

function formatResult(num: number): string {
  if (!Number.isFinite(num)) return "0";
  if (Math.abs(num) >= 1e9 || (num !== 0 && Math.abs(num) < 1e-6)) {
    return num.toExponential(6);
  }
  return parseFloat(num.toPrecision(8)).toString();
}

export default function UnitConverterTool() {
  const [category, setCategory] = useState<UnitCategory>("length");
  const [value, setValue] = useState("10");
  const [fromUnit, setFromUnit] = useState("km");
  const [toUnit, setToUnit] = useState("mi");

  const handleCategoryChange = (next: UnitCategory) => {
    setCategory(next);
    const list = UNIT_GROUPS[next].units;
    setFromUnit(list[0]?.id || "");
    setToUnit(list[Math.min(1, list.length - 1)]?.id || "");
  };

  const numVal = parseFloat(value);
  const converted = useMemo(
    () => convertValue(numVal, category, fromUnit, toUnit),
    [numVal, category, fromUnit, toUnit]
  );

  const allEquivalents = useMemo(() => {
    return UNIT_GROUPS[category].units.map((u) => ({
      ...u,
      value: formatResult(convertValue(numVal, category, fromUnit, u.id)),
    }));
  }, [numVal, category, fromUnit]);

  const swap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const resultStr = formatResult(converted);

  return (
    <ToolGrid>
      <ToolPanel title="Conversion Input" subtitle="Instant unit conversion">
        <div className="space-y-4">
          <Tabs value={category} onValueChange={(v) => handleCategoryChange(v as UnitCategory)}>
            <TabsList>
              {(Object.keys(UNIT_GROUPS) as UnitCategory[]).map((key) => (
                <TabsTrigger key={key} value={key}>
                  {UNIT_GROUPS[key].label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div>
            <label htmlFor="unit-val" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Value
            </label>
            <Input
              id="unit-val"
              type="number"
              step="any"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="h-12 font-mono text-lg"
            />
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
            <div>
              <label htmlFor="unit-from" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                From
              </label>
              <Select id="unit-from" value={fromUnit} onChange={(e) => setFromUnit(e.target.value)}>
                {UNIT_GROUPS[category].units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </Select>
            </div>

            <Button variant="outline" size="icon" onClick={swap} aria-label="Swap units">
              <ArrowLeftRight className="h-4 w-4" />
            </Button>

            <div>
              <label htmlFor="unit-to" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                To
              </label>
              <Select id="unit-to" value={toUnit} onChange={(e) => setToUnit(e.target.value)}>
                {UNIT_GROUPS[category].units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/70 dark:bg-teal-950/35">
            <div>
              <p className="text-xs font-medium text-teal-800 dark:text-teal-300">Result</p>
              <p className="mt-1 font-mono text-2xl font-bold text-teal-950 dark:text-teal-50">
                {resultStr} <span className="text-base font-medium">{toUnit}</span>
              </p>
            </div>
            <CopyButton text={resultStr} />
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="All Equivalent Units" subtitle={UNIT_GROUPS[category].label}>
        <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {allEquivalents.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between px-4 py-2.5 text-sm"
            >
              <span className="text-zinc-600 dark:text-zinc-400">{item.label}</span>
              <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
