"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { CopyButton, ResetButton } from "@/components/ui/action-buttons";
import { formatBytes } from "@/lib/utils";

type Algo = "SHA-256" | "SHA-512" | "SHA-384" | "SHA-1";
const ALGOS: Algo[] = ["SHA-256", "SHA-512", "SHA-384", "SHA-1"];

function toHex(buf: ArrayBuffer, upper: boolean): string {
  const hex = Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
  return upper ? hex.toUpperCase() : hex;
}

export default function HashGeneratorTool() {
  const [text, setText] = useState("officeTools local hash verification");
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number; buffer: ArrayBuffer } | null>(null);
  const [hmacKey, setHmacKey] = useState("");
  const [uppercase, setUppercase] = useState(false);
  const [compareHash, setCompareHash] = useState("");
  const [hashes, setHashes] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    const compute = async () => {
      const data = fileInfo ? fileInfo.buffer : new TextEncoder().encode(text).buffer;
      const results: Record<string, string> = {};

      for (const algo of ALGOS) {
        if (hmacKey) {
          const key = await crypto.subtle.importKey(
            "raw",
            new TextEncoder().encode(hmacKey),
            { name: "HMAC", hash: algo },
            false,
            ["sign"]
          );
          const sig = await crypto.subtle.sign("HMAC", key, data);
          results[algo] = toHex(sig, uppercase);
        } else {
          const digest = await crypto.subtle.digest(algo, data);
          results[algo] = toHex(digest, uppercase);
        }
      }

      if (active) setHashes(results);
    };

    compute();
    return () => {
      active = false;
    };
  }, [text, fileInfo, hmacKey, uppercase]);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    const buffer = await f.arrayBuffer();
    setFileInfo({ name: f.name, size: f.size, buffer });
  };

  const resetAll = () => {
    setFileInfo(null);
    setText("");
    setHmacKey("");
    setCompareHash("");
  };

  const normalizedCompare = compareHash.trim().toLowerCase();
  const matchedAlgo = normalizedCompare
    ? ALGOS.find((a) => (hashes[a] || "").toLowerCase() === normalizedCompare)
    : undefined;

  return (
    <ToolGrid>
      <ToolPanel
        title="Text or File Input"
        subtitle={fileInfo ? `File: ${fileInfo.name} (${formatBytes(fileInfo.size)})` : "Compute digests via SubtleCrypto"}
        actions={<ResetButton onReset={resetAll} />}
      >
        <div className="space-y-4">
          <FileDropzone
            maxSizeBytes={250 * 1024 * 1024}
            onFilesSelected={handleFile}
            label="Drop any file to hash (or type text below)"
            className="[&_label]:py-4"
          />

          {!fileInfo && (
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type or paste text to hash..."
              className="min-h-[160px] font-mono text-xs"
              aria-label="Text to hash"
            />
          )}

          <div>
            <label htmlFor="hmac-secret" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Optional HMAC Secret Key
            </label>
            <Input
              id="hmac-secret"
              value={hmacKey}
              onChange={(e) => setHmacKey(e.target.value)}
              placeholder="Leave empty for standard digest"
              className="font-mono text-xs"
            />
          </div>

          <Switch checked={uppercase} onCheckedChange={setUppercase} label="Uppercase hex output" />
        </div>
      </ToolPanel>

      <ToolPanel title="Cryptographic Digests" subtitle={hmacKey ? "HMAC mode active" : "Standard Web Crypto hashes"}>
        <div className="space-y-3">
          {ALGOS.map((algo) => (
            <div
              key={algo}
              className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/60"
            >
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  {hmacKey ? `HMAC-${algo}` : algo}
                </span>
                <CopyButton text={hashes[algo] || ""} />
              </div>
              <p className="break-all font-mono text-xs text-zinc-900 dark:text-zinc-100">
                {hashes[algo] || "Calculating..."}
              </p>
            </div>
          ))}

          <div className="pt-2">
            <label htmlFor="verify-checksum" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Verify Against Expected Checksum
            </label>
            <Input
              id="verify-checksum"
              value={compareHash}
              onChange={(e) => setCompareHash(e.target.value)}
              placeholder="Paste expected SHA-256 / SHA-512 hash to verify..."
              className="font-mono text-xs"
            />
            {normalizedCompare && (
              <div
                className={`mt-2 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                  matchedAlgo
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-300"
                    : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300"
                }`}
              >
                {matchedAlgo ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Match confirmed ({matchedAlgo})</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 shrink-0" />
                    <span>Checksum does not match any computed digest</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
