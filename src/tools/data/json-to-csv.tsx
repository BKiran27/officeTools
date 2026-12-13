"use client";

import React, { useEffect, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Select, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

const SAMPLE_JSON = `[
  { "id": 1, "name": "Alice", "contact": { "email": "alice@example.com" }, "active": true },
  { "id": 2, "name": "Bob", "contact": { "email": "bob@example.com" }, "active": false }
]`;

function flattenObject(obj: Record<string, unknown>, prefix = ""): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === "object" && !Array.isArray(v)) {
      Object.assign(out, flattenObject(v as Record<string, unknown>, key));
    } else if (Array.isArray(v)) {
      out[key] = JSON.stringify(v);
    } else {
      out[key] = v;
    }
  }
  return out;
}

export default function JsonToCsvTool() {
  const [jsonInput, setJsonInput] = useState(SAMPLE_JSON);
  const [delimiter, setDelimiter] = useState(",");
  const [flatten, setFlatten] = useState(true);
  const [includeHeaders, setIncludeHeaders] = useState(true);
  const [csvOutput, setCsvOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const convert = async () => {
      if (!jsonInput.trim()) {
        setCsvOutput("");
        setError(null);
        return;
      }

      try {
        const parsed = JSON.parse(jsonInput);
        const rows = Array.isArray(parsed) ? parsed : [parsed];
        if (rows.length === 0) {
          setCsvOutput("");
          setError(null);
          return;
        }
        const normalized = rows.map((row) =>
          row !== null && typeof row === "object" && !Array.isArray(row)
            ? flatten
              ? flattenObject(row as Record<string, unknown>)
              : (row as Record<string, unknown>)
            : { value: row }
        );

        const Papa = (await import("papaparse")).default;
        const csv = Papa.unparse(normalized, {
          delimiter,
          header: includeHeaders,
        });

        if (active) {
          setCsvOutput(csv);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Invalid JSON input");
          setCsvOutput("");
        }
      }
    };

    convert();
    return () => {
      active = false;
    };
  }, [jsonInput, delimiter, flatten, includeHeaders]);

  const handleFile = async (files: File[]) => {
    const text = await files[0].text();
    setJsonInput(text);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="JSON Input"
        actions={<ResetButton onReset={() => setJsonInput("")} disabled={!jsonInput} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept=".json,application/json"
            onFilesSelected={handleFile}
            label="Drop a .json file here"
            className="[&_label]:py-4"
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="j2c-delim" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Delimiter
              </label>
              <Select id="j2c-delim" value={delimiter} onChange={(e) => setDelimiter(e.target.value)}>
                <option value=",">Comma (,)</option>
                <option value=";">Semicolon (;)</option>
                <option value="&#9;">Tab (\t)</option>
              </Select>
            </div>
            <div className="flex flex-col justify-end">
              <Switch checked={includeHeaders} onCheckedChange={setIncludeHeaders} label="Include header row" />
            </div>
          </div>

          <Switch
            checked={flatten}
            onCheckedChange={setFlatten}
            label="Flatten nested objects"
            description="Converts { contact: { email } } to contact.email"
          />

          <Textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder="Paste a JSON array of objects..."
            className="min-h-[210px] font-mono text-xs"
            aria-label="JSON input"
          />

          {error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="CSV Output"
        subtitle="Excel & Google Sheets compatible"
        actions={
          <div className="flex items-center gap-2">
            <CopyButton text={csvOutput} />
            <DownloadButton
              label="Download .csv"
              disabled={!csvOutput}
              onDownload={() => downloadText(csvOutput, "converted.csv", "text/csv;charset=utf-8")}
            />
          </div>
        }
      >
        <Textarea
          readOnly
          value={csvOutput}
          placeholder="Converted CSV appears here..."
          className="min-h-[430px] bg-zinc-50 font-mono text-xs leading-relaxed dark:bg-zinc-950"
          aria-label="CSV output"
        />
      </ToolPanel>
    </ToolGrid>
  );
}
