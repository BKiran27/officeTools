"use client";

import React, { useState } from "react";
import { Send } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { CopyButton } from "@/components/ui/action-buttons";

export default function ApiRequestBuilderTool() {
  const [method, setMethod] = useState("GET");
  const [url, setUrl] = useState("https://jsonplaceholder.typicode.com/todos/1");
  const [headers, setHeaders] = useState('{\n  "Accept": "application/json"\n}');
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string>("");
  const [latency, setLatency] = useState<number | null>(null);
  const [responseText, setResponseText] = useState("");
  const [error, setError] = useState("");

  const sendRequest = async () => {
    setLoading(true);
    setError("");
    setStatus("");
    setResponseText("");
    setLatency(null);
    const start = performance.now();
    try {
      const parsedHeaders = headers.trim() ? JSON.parse(headers) : {};
      const opts: RequestInit = {
        method,
        headers: parsedHeaders,
      };
      if (method !== "GET" && method !== "HEAD" && body.trim()) {
        opts.body = body;
      }
      const res = await fetch(url, opts);
      const ms = Math.round(performance.now() - start);
      setLatency(ms);
      setStatus(`${res.status} ${res.statusText}`);
      const raw = await res.text();
      try {
        setResponseText(JSON.stringify(JSON.parse(raw), null, 2));
      } catch {
        setResponseText(raw);
      }
    } catch (e) {
      setError(
        e instanceof Error
          ? `${e.message}. Note: Browser requests require the target server to allow CORS.`
          : "Request failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolGrid>
      <ToolPanel title="HTTP Request" icon={<Send className="h-4 w-4" />}>
        <div className="space-y-3">
          <div className="flex gap-2">
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-bold dark:border-zinc-700 dark:bg-zinc-900"
            >
              {["GET", "POST", "PUT", "PATCH", "DELETE"].map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://api.example.com/resource"
              className="flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-mono dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>

          <label className="block text-xs text-zinc-600 dark:text-zinc-400">
            Headers (JSON)
            <textarea
              value={headers}
              onChange={(e) => setHeaders(e.target.value)}
              rows={4}
              spellCheck={false}
              className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>

          {method !== "GET" && (
            <label className="block text-xs text-zinc-600 dark:text-zinc-400">
              Request Body
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={5}
                placeholder='{"title": "hello"}'
                spellCheck={false}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>
          )}

          <button
            type="button"
            onClick={sendRequest}
            disabled={loading || !url.trim()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60 dark:bg-teal-600"
          >
            <Send className="h-4 w-4" />
            {loading ? "Sending..." : "Send Request"}
          </button>
          <p className="text-[11px] text-zinc-500">
            Requests run directly from your browser using fetch(). No proxy server is used.
          </p>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Response"
        icon={<Send className="h-4 w-4" />}
        actions={<CopyButton text={responseText} />}
      >
        <div className="space-y-3">
          {(status || latency !== null) && (
            <div className="flex flex-wrap gap-2 text-xs font-mono">
              {status && (
                <span className="rounded-md bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  {status}
                </span>
              )}
              {latency !== null && (
                <span className="rounded-md bg-zinc-100 px-2.5 py-1 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                  {latency} ms
                </span>
              )}
            </div>
          )}
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </div>
          )}
          <pre className="min-h-[280px] max-h-[420px] overflow-auto rounded-lg border border-zinc-200 bg-zinc-950 p-4 font-mono text-xs text-zinc-100 dark:border-zinc-800">
            {responseText || "// Response body will appear here"}
          </pre>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
