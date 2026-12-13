"use client";

import React, { useEffect, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Select, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

const SAMPLE_CSV = `name,role,department,active,score
Alice,Engineer,Platform,true,98
Bob,Designer,Product,true,92
Carol,Analyst,Finance,false,87`;

export default function CsvToJsonTool() {
  const [csvInput, setCsvInput] = useState(SAMPLE_CSV);
  const [delimiter, setDelimiter] = useState<string>("");
  const [hasHeader, setHasHeader] = useState(true);
  const [dynamicTyping, setDynamicTyping] = useState(true);
  const [minify, setMinify] = useState(false);
  const [jsonOutput, setJsonOutput] = useState("");
  const [rowCount, setRowCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const parse = async () => {
      if (!csvInput.trim()) {
        setJsonOutput("");
        setRowCount(0);
        setError(null);
        return;
      }

      const Papa = (await import("papaparse")).default;
      const result = Papa.parse(csvInput, {
        header: hasHeader,
        delimiter: delimiter || undefined,
        dynamicTyping,
        skipEmptyLines: true,
      });

      if (!active) return;

      if (result.errors.length > 0 && result.data.length === 0) {
        setError(result.errors[0].message);
        setJsonOutput("");
      } else {
        setError(null);
        setRowCount(result.data.length);
        setJsonOutput(JSON.stringify(result.data, null, minify ? undefined : 2));
      }
    };

    parse();
    return () => {
      active = false;
    };
  }, [csvInput, delimiter, hasHeader, dynamicTyping, minify]);

  const handleFile = async (files: File[]) => {
    const content = await files[0].text();
    setCsvInput(content);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="CSV / TSV Input"
        actions={<ResetButton onReset={() => setCsvInput("")} disabled={!csvInput} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
            onFilesSelected={handleFile}
            label="Drop a .csv or .tsv file here"
            className="[&_label]:py-4"
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="csv-delim" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Delimiter
              </label>
              <Select id="csv-delim" value={delimiter} onChange={(e) => setDelimiter(e.target.value)}>
                <option value="">Auto-detect</option>
                <option value=",">Comma (,)</option>
                <option value="&#9;">Tab (\t)</option>
                <option value=";">Semicolon (;)</option>
                <option value="|">Pipe (|)</option>
              </Select>
            </div>
            <div className="flex flex-col justify-end gap-2">
              <Switch checked={hasHeader} onCheckedChange={setHasHeader} label="First row is header" />
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800">
            <Switch
              checked={dynamicTyping}
              onCheckedChange={setDynamicTyping}
              label="Parse numbers & booleans"
            />
            <Switch checked={minify} onCheckedChange={setMinify} label="Minify JSON output" />
          </div>

          <Textarea
            value={csvInput}
            onChange={(e) => setCsvInput(e.target.value)}
            placeholder="Paste CSV text here..."
            className="min-h-[200px] font-mono text-xs"
            aria-label="CSV input"
          />

          {error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="JSON Output"
        subtitle={`${rowCount} row(s) parsed`}
        actions={
          <div className="flex items-center gap-2">
            <CopyButton text={jsonOutput} />
            <DownloadButton
              label="Download .json"
              disabled={!jsonOutput}
              onDownload={() => downloadText(jsonOutput, "converted.json", "application/json")}
            />
          </div>
        }
      >
        <Textarea
          readOnly
          value={jsonOutput}
          placeholder="Converted JSON appears here..."
          className="min-h-[430px] bg-zinc-50 font-mono text-xs leading-relaxed dark:bg-zinc-950"
          aria-label="JSON output"
        />
      </ToolPanel>
    </ToolGrid>
  );
}
