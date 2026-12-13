"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, ShieldCheck } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyButton } from "@/components/ui/action-buttons";

const WORDS = [
  "amber", "anchor", "atlas", "aurora", "badge", "bamboo", "beacon", "breeze",
  "bridge", "canyon", "cedar", "cipher", "cloud", "cobalt", "comet", "compass",
  "coral", "cosmos", "crisp", "crystal", "delta", "dune", "echo", "ember",
  "emerald", "falcon", "fiber", "fjord", "flame", "forest", "frost", "galaxy",
  "glacier", "granite", "harbor", "horizon", "indigo", "island", "jade", "jasper",
  "journal", "kestrel", "lantern", "lapis", "lemon", "linen", "lotus", "lunar",
  "maple", "meadow", "mercury", "mesa", "mint", "mist", "mosaic", "nebula",
  "nectar", "oak", "oasis", "obsidian", "olive", "onyx", "opal", "orbit",
  "orchid", "origami", "osprey", "otter", "pacific", "pebble", "phoenix", "pine",
  "pixel", "planet", "prism", "quartz", "quill", "raven", "redwood", "reef",
  "ridge", "river", "robin", "saffron", "sage", "sapphire", "sequoia", "shadow",
  "signal", "silver", "slate", "solar", "spruce", "starlight", "summit", "terra",
  "thistle", "timber", "topaz", "tundra", "valley", "velvet", "verdant", "voyage",
  "walnut", "willow", "zenith", "zephyr",
];

function secureRandomInt(max: number): number {
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / max) * max;
  let val = 0;
  do {
    crypto.getRandomValues(buf);
    val = buf[0];
  } while (val >= limit);
  return val % max;
}

export default function PasswordGeneratorTool() {
  const [mode, setMode] = useState<"chars" | "passphrase">("chars");
  const [length, setLength] = useState(18);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [noAmbiguous, setNoAmbiguous] = useState(false);

  const [wordCount, setWordCount] = useState(5);
  const [separator, setSeparator] = useState("-");
  const [capitalizeWords, setCapitalizeWords] = useState(true);

  const [batchCount, setBatchCount] = useState(1);
  const [passwords, setPasswords] = useState<string[]>([]);

  const generate = useCallback(() => {
    const out: string[] = [];
    for (let b = 0; b < batchCount; b++) {
      if (mode === "passphrase") {
        const chosen = Array.from({ length: wordCount }, () => {
          const w = WORDS[secureRandomInt(WORDS.length)];
          return capitalizeWords ? w.charAt(0).toUpperCase() + w.slice(1) : w;
        });
        out.push(chosen.join(separator || "-"));
      } else {
        let pool = "";
        if (upper) pool += noAmbiguous ? "ABCDEFGHJKLMNPQRSTUVWXYZ" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        if (lower) pool += noAmbiguous ? "abcdefghijkmnopqrstuvwxyz" : "abcdefghijklmnopqrstuvwxyz";
        if (digits) pool += noAmbiguous ? "23456789" : "0123456789";
        if (symbols) pool += "!@#$%^&*()-_=+[]{};:,.?";
        if (!pool) pool = "abcdefghijklmnopqrstuvwxyz0123456789";

        let pw = "";
        for (let i = 0; i < length; i++) {
          pw += pool[secureRandomInt(pool.length)];
        }
        out.push(pw);
      }
    }
    setPasswords(out);
  }, [
    mode,
    length,
    upper,
    lower,
    digits,
    symbols,
    noAmbiguous,
    wordCount,
    separator,
    capitalizeWords,
    batchCount,
  ]);

  useEffect(() => {
    generate();
  }, [generate]);

  const entropy = useMemo(() => {
    if (mode === "passphrase") {
      return Math.round(wordCount * Math.log2(WORDS.length));
    }
    let poolSize = 0;
    if (upper) poolSize += noAmbiguous ? 24 : 26;
    if (lower) poolSize += noAmbiguous ? 25 : 26;
    if (digits) poolSize += noAmbiguous ? 8 : 10;
    if (symbols) poolSize += 22;
    if (poolSize === 0) poolSize = 36;
    return Math.round(length * Math.log2(poolSize));
  }, [mode, wordCount, upper, lower, digits, symbols, noAmbiguous, length]);

  const strength =
    entropy >= 90
      ? { label: "Very Strong", color: "bg-emerald-600 dark:bg-emerald-400", pct: 100 }
      : entropy >= 65
        ? { label: "Strong", color: "bg-teal-600 dark:bg-teal-400", pct: 78 }
        : entropy >= 45
          ? { label: "Moderate", color: "bg-amber-500", pct: 52 }
          : { label: "Weak", color: "bg-rose-500", pct: 28 };

  const primary = passwords[0] || "";

  return (
    <ToolGrid>
      <ToolPanel title="Password Rules" subtitle="Cryptographically random via Web Crypto">
        <div className="space-y-4">
          <Tabs value={mode} onValueChange={(v) => setMode(v as "chars" | "passphrase")}>
            <TabsList>
              <TabsTrigger value="chars">Random Characters</TabsTrigger>
              <TabsTrigger value="passphrase">Memorable Passphrase</TabsTrigger>
            </TabsList>
          </Tabs>

          {mode === "chars" ? (
            <>
              <div>
                <div className="mb-1 flex justify-between text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  <label htmlFor="pw-len">Length</label>
                  <span className="font-mono">{length} characters</span>
                </div>
                <input
                  id="pw-len"
                  type="range"
                  min={8}
                  max={64}
                  value={length}
                  onChange={(e) => setLength(Number(e.target.value))}
                  className="w-full accent-teal-700 dark:accent-teal-400"
                />
              </div>

              <div className="space-y-2.5 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
                <Switch checked={upper} onCheckedChange={setUpper} label="Uppercase (A–Z)" />
                <Switch checked={lower} onCheckedChange={setLower} label="Lowercase (a–z)" />
                <Switch checked={digits} onCheckedChange={setDigits} label="Numbers (0–9)" />
                <Switch checked={symbols} onCheckedChange={setSymbols} label="Symbols (!@#$%...)" />
                <Switch
                  checked={noAmbiguous}
                  onCheckedChange={setNoAmbiguous}
                  label="Exclude ambiguous characters (0, O, 1, l, I)"
                />
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div>
                <div className="mb-1 flex justify-between text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  <label htmlFor="pw-words">Words</label>
                  <span className="font-mono">{wordCount} words</span>
                </div>
                <input
                  id="pw-words"
                  type="range"
                  min={3}
                  max={10}
                  value={wordCount}
                  onChange={(e) => setWordCount(Number(e.target.value))}
                  className="w-full accent-teal-700 dark:accent-teal-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pw-sep" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Separator
                  </label>
                  <Input
                    id="pw-sep"
                    value={separator}
                    maxLength={3}
                    onChange={(e) => setSeparator(e.target.value)}
                    className="font-mono"
                  />
                </div>
                <div className="flex items-end pb-1">
                  <Switch
                    checked={capitalizeWords}
                    onCheckedChange={setCapitalizeWords}
                    label="Capitalize words"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="pw-batch" className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Count:
              </label>
              <Input
                id="pw-batch"
                type="number"
                min={1}
                max={25}
                value={batchCount}
                onChange={(e) => setBatchCount(Math.max(1, Math.min(25, parseInt(e.target.value, 10) || 1)))}
                className="h-9 w-20 font-mono text-xs"
              />
            </div>
            <Button onClick={generate}>
              <RefreshCw className="h-4 w-4" />
              <span>Generate</span>
            </Button>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Generated Password"
        subtitle={`${entropy} bits of entropy`}
        actions={<CopyButton text={passwords.join("\n")} label={batchCount > 1 ? "Copy All" : "Copy"} />}
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <p className="break-all font-mono text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {primary}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-300">
                <ShieldCheck className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                Strength: <strong>{strength.label}</strong>
              </span>
              <span className="font-mono text-zinc-500">~{entropy} bits</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <div
                className={`h-full transition-all duration-200 ${strength.color}`}
                style={{ width: `${strength.pct}%` }}
              />
            </div>
          </div>

          {passwords.length > 1 && (
            <Textarea
              readOnly
              value={passwords.join("\n")}
              className="min-h-[180px] bg-zinc-50 font-mono text-xs dark:bg-zinc-950"
              aria-label="Batch passwords"
            />
          )}
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
