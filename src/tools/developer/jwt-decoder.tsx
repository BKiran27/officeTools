"use client";

import React, { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Textarea } from "@/components/ui/input";
import { CopyButton, ResetButton } from "@/components/ui/action-buttons";

const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEyMyIsIm5hbWUiOiJBbGljZSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc2MDAwMDAwMCwiZXhwIjoxODkwMDAwMDAwfQ.signature_placeholder";

function decodeBase64UrlJson(segment: string): Record<string, unknown> {
  let b64 = segment.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4 !== 0) b64 += "=";
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const json = new TextDecoder("utf-8").decode(bytes);
  return JSON.parse(json);
}

export default function JwtDecoderTool() {
  const [token, setToken] = useState(SAMPLE_JWT);

  const decoded = useMemo(() => {
    const clean = token.trim();
    if (!clean) return null;
    const parts = clean.split(".");
    if (parts.length !== 3) {
      return { error: "JWT must have 3 dot-separated parts (header.payload.signature)." };
    }
    try {
      const header = decodeBase64UrlJson(parts[0]);
      const payload = decodeBase64UrlJson(parts[1]);
      const exp = typeof payload.exp === "number" ? payload.exp * 1000 : null;
      const isExpired = exp !== null ? Date.now() > exp : null;
      return {
        error: null,
        headerStr: JSON.stringify(header, null, 2),
        payloadStr: JSON.stringify(payload, null, 2),
        signature: parts[2],
        expStr: exp ? new Date(exp).toUTCString() : null,
        isExpired,
      };
    } catch {
      return { error: "Unable to Base64URL-decode JWT header or payload." };
    }
  }, [token]);

  return (
    <ToolGrid>
      <ToolPanel
        title="Encoded JWT Token"
        subtitle="Decoded 100% offline — tokens never leave your browser"
        actions={<ResetButton onReset={() => setToken("")} disabled={!token} />}
      >
        <div className="space-y-4">
          <Textarea
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste eyJ... JWT string here"
            className="min-h-[240px] break-all font-mono text-xs leading-relaxed"
            aria-label="Encoded JWT"
          />

          {decoded?.error && (
            <div role="alert" className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{decoded.error}</span>
            </div>
          )}

          {decoded && !decoded.error && decoded.expStr && (
            <div
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                decoded.isExpired
                  ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-300"
                  : "border-emerald-200 bg-emerald-50/70 text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/30 dark:text-emerald-300"
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                {decoded.isExpired ? "Expired on " : "Valid until "}
                {decoded.expStr}
              </span>
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel title="Decoded Header & Claims">
        {!decoded || decoded.error ? (
          <p className="py-12 text-center text-sm text-zinc-500">
            Paste a valid JWT on the left to inspect its header and claims.
          </p>
        ) : (
          <div className="space-y-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">HEADER</span>
                <CopyButton text={decoded.headerStr || ""} />
              </div>
              <pre className="overflow-x-auto rounded-lg border border-zinc-200 bg-zinc-50 p-3 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950">
                {decoded.headerStr}
              </pre>
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">PAYLOAD (CLAIMS)</span>
                <CopyButton text={decoded.payloadStr || ""} />
              </div>
              <pre className="overflow-x-auto rounded-lg border border-zinc-200 bg-zinc-50 p-3 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950">
                {decoded.payloadStr}
              </pre>
            </div>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
