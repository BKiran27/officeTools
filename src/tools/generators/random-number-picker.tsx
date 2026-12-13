"use client";

import React, { useState } from "react";
import { Dices } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyButton } from "@/components/ui/action-buttons";

function cryptoRandInt(min: number, max: number): number {
  const range = max - min + 1;
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / range) * range;
  let val = 0;
  do {
    crypto.getRandomValues(buf);
    val = buf[0];
  } while (val >= limit);
  return min + (val % range);
}

export default function RandomNumberPickerTool() {
  const [tab, setTab] = useState<"number" | "list">("number");
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [qty, setQty] = useState(1);
  const [unique, setUnique] = useState(true);
  const [sortAsc, setSortAsc] = useState(false);

  const [listText, setListText] = useState("Alice\nBob\nCharlie\nDiana\nEvan\nFiona");
  const [results, setResults] = useState<string[]>([]);
  const [history, setHistory] = useState<string[][]>([]);

  const pickNumbers = () => {
    const lo = Math.min(min, max);
    const hi = Math.max(min, max);
    const span = hi - lo + 1;
    const count = Math.max(1, Math.min(100, unique ? Math.min(qty, span) : qty));

    const picked: number[] = [];
    const seen = new Set<number>();
    while (picked.length < count) {
      const val = cryptoRandInt(lo, hi);
      if (unique && seen.has(val)) continue;
      seen.add(val);
      picked.push(val);
    }
    if (sortAsc) picked.sort((a, b) => a - b);
    const strs = picked.map(String);
    setResults(strs);
    setHistory((prev) => [strs, ...prev].slice(0, 8));
  };

  const pickFromList = () => {
    const items = listText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) return;

    const count = Math.max(1, Math.min(items.length, qty));
    const pool = [...items];
    const picked: string[] = [];
    for (let i = 0; i < count; i++) {
      const idx = cryptoRandInt(0, pool.length - 1);
      picked.push(pool[idx]);
      if (unique) pool.splice(idx, 1);
    }
    setResults(picked);
    setHistory((prev) => [picked, ...prev].slice(0, 8));
  };

  return (
    <ToolGrid>
      <ToolPanel title="Picker Configuration" subtitle="Unbiased Web Crypto randomness">
        <Tabs value={tab} onValueChange={(v) => setTab(v as "number" | "list")}>
          <TabsList>
            <TabsTrigger value="number">Number Range</TabsTrigger>
            <TabsTrigger value="list">Name / List Picker</TabsTrigger>
          </TabsList>

          <TabsContent value="number" className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="rng-min" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Min
                </label>
                <Input
                  id="rng-min"
                  type="number"
                  value={min}
                  onChange={(e) => setMin(parseInt(e.target.value, 10) || 0)}
                  className="font-mono"
                />
              </div>
              <div>
                <label htmlFor="rng-max" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Max
                </label>
                <Input
                  id="rng-max"
                  type="number"
                  value={max}
                  onChange={(e) => setMax(parseInt(e.target.value, 10) || 0)}
                  className="font-mono"
                />
              </div>
              <div>
                <label htmlFor="rng-qty" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Pick Count
                </label>
                <Input
                  id="rng-qty"
                  type="number"
                  min={1}
                  max={100}
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="font-mono"
                />
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800">
              <Switch checked={unique} onCheckedChange={setUnique} label="No duplicate numbers" />
              <Switch checked={sortAsc} onCheckedChange={setSortAsc} label="Sort results ascending" />
            </div>

            <Button onClick={pickNumbers}>
              <Dices className="h-4 w-4" />
              <span>Pick Random Number{qty > 1 ? "s" : ""}</span>
            </Button>
          </TabsContent>

          <TabsContent value="list" className="space-y-4">
            <Textarea
              value={listText}
              onChange={(e) => setListText(e.target.value)}
              placeholder="Enter one name or option per line..."
              className="min-h-[170px] font-mono text-sm"
              aria-label="List of items to pick from"
            />
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor="list-qty" className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Winners:
                </label>
                <Input
                  id="list-qty"
                  type="number"
                  min={1}
                  max={50}
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="h-9 w-20 font-mono text-xs"
                />
              </div>
              <Button onClick={pickFromList}>
                <Dices className="h-4 w-4" />
                <span>Draw Winner{qty > 1 ? "s" : ""}</span>
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </ToolPanel>

      <ToolPanel
        title="Picked Result"
        actions={results.length > 0 && <CopyButton text={results.join(", ")} />}
      >
        {results.length === 0 ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <Dices className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">Click Pick on the left to draw a result.</p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2.5 rounded-xl border border-teal-200 bg-teal-50/70 p-5 dark:border-teal-800/70 dark:bg-teal-950/35">
              {results.map((r, i) => (
                <span
                  key={`${r}-${i}`}
                  className="inline-flex min-w-[3rem] items-center justify-center rounded-xl bg-white px-4 py-2.5 font-mono text-2xl font-bold text-teal-900 shadow-xs dark:bg-zinc-900 dark:text-teal-200"
                >
                  {r}
                </span>
              ))}
            </div>

            {history.length > 1 && (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Recent Draws
                </p>
                <ul className="space-y-1.5 text-xs font-mono text-zinc-600 dark:text-zinc-400">
                  {history.slice(1).map((h, idx) => (
                    <li key={idx} className="rounded-lg border border-zinc-200 px-3 py-1.5 dark:border-zinc-800">
                      {h.join(", ")}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
