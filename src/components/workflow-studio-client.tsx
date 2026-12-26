"use client";

import React, { useEffect, useState } from "react";
import {
  Workflow,
  Play,
  ArrowDown,
  Save,
  Trash2,
  CheckCircle2,
  Download,
  Loader2,
} from "lucide-react";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Input, Select } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";
import {
  downloadCsvFile,
  exportWorkbookXlsx,
  parseSpreadsheetFile,
} from "@/lib/spreadsheet-utils";
import { useToast } from "@/components/providers/toast-provider";

type PipelineKind = "pdf" | "image" | "spreadsheet";

interface SavedWorkflow {
  id: string;
  name: string;
  kind: PipelineKind;
  config: Record<string, string | number | boolean>;
}

const STORAGE_KEY = "officetools:saved-workflows";

export function WorkflowStudioClient() {
  const { toast } = useToast();
  const [kind, setKind] = useState<PipelineKind>("pdf");
  const [wfName, setWfName] = useState("Clean & Stamp PDF");
  const [files, setFiles] = useState<File[]>([]);
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [outName, setOutName] = useState("");
  const [outRows, setOutRows] = useState<string[][] | null>(null);
  const [saved, setSaved] = useState<SavedWorkflow[]>([]);

  // PDF nodes
  const [pdfStripMeta, setPdfStripMeta] = useState(true);
  const [pdfRotate, setPdfRotate] = useState(0);
  const [pdfWatermark, setPdfWatermark] = useState("CONFIDENTIAL");
  const [pdfAddNumbers, setPdfAddNumbers] = useState(true);

  // Image nodes
  const [imgMaxW, setImgMaxW] = useState(1400);
  const [imgGrayscale, setImgGrayscale] = useState(false);
  const [imgFormat, setImgFormat] = useState<"image/jpeg" | "image/webp" | "image/png">("image/webp");
  const [imgQuality, setImgQuality] = useState(80);

  // Spreadsheet nodes
  const [sheetTrim, setSheetTrim] = useState(true);
  const [sheetDropBlanks, setSheetDropBlanks] = useState(true);
  const [sheetDedupe, setSheetDedupe] = useState(true);
  const [sheetCase, setSheetCase] = useState<"keep" | "title" | "upper" | "lower">("keep");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setSaved(JSON.parse(raw) as SavedWorkflow[]);
    } catch { /* ignore */ }
  }, []);

  const persistSaved = (next: SavedWorkflow[]) => {
    setSaved(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };

  const saveWorkflow = () => {
    const config: Record<string, string | number | boolean> =
      kind === "pdf"
        ? { pdfStripMeta, pdfRotate, pdfWatermark, pdfAddNumbers }
        : kind === "image"
          ? { imgMaxW, imgGrayscale, imgFormat, imgQuality }
          : { sheetTrim, sheetDropBlanks, sheetDedupe, sheetCase };
    const item: SavedWorkflow = { id: String(Date.now()), name: wfName.trim() || `${kind.toUpperCase()} Pipeline`, kind, config };
    persistSaved([item, ...saved].slice(0, 12));
    toast({ title: `Saved workflow "${item.name}" locally`, variant: "success" });
  };

  const loadWorkflow = (wf: SavedWorkflow) => {
    setKind(wf.kind);
    setWfName(wf.name);
    setFiles([]);
    setOutBlob(null);
    setOutRows(null);
    setLogs([]);
    const c = wf.config;
    if (wf.kind === "pdf") {
      setPdfStripMeta(Boolean(c.pdfStripMeta));
      setPdfRotate(Number(c.pdfRotate) || 0);
      setPdfWatermark(String(c.pdfWatermark || ""));
      setPdfAddNumbers(Boolean(c.pdfAddNumbers));
    } else if (wf.kind === "image") {
      setImgMaxW(Number(c.imgMaxW) || 1400);
      setImgGrayscale(Boolean(c.imgGrayscale));
      setImgFormat((c.imgFormat as "image/jpeg" | "image/webp" | "image/png") || "image/webp");
      setImgQuality(Number(c.imgQuality) || 80);
    } else {
      setSheetTrim(Boolean(c.sheetTrim));
      setSheetDropBlanks(Boolean(c.sheetDropBlanks));
      setSheetDedupe(Boolean(c.sheetDedupe));
      setSheetCase((c.sheetCase as "keep" | "title" | "upper" | "lower") || "keep");
    }
  };

  const runPipeline = async () => {
    if (files.length === 0) return;
    setRunning(true);
    setLogs([]);
    setOutBlob(null);
    setOutRows(null);
    const nextLogs: string[] = [];

    try {
      if (kind === "pdf") {
        const file = files[0];
        nextLogs.push(`Loaded PDF: ${file.name} (${formatBytes(file.size)})`);
        const { PDFDocument, StandardFonts, degrees, rgb } = await import("pdf-lib");
        const doc = await PDFDocument.load(await file.arrayBuffer());
        const font = await doc.embedFont(StandardFonts.HelveticaBold);

        if (pdfStripMeta) {
          doc.setTitle("");
          doc.setAuthor("");
          doc.setSubject("");
          doc.setKeywords([]);
          doc.setCreator("officeTools");
          nextLogs.push("✓ Stripped PDF metadata fields");
        }
        const pages = doc.getPages();
        pages.forEach((p, idx) => {
          const { width, height } = p.getSize();
          if (pdfRotate > 0) {
            p.setRotation(degrees((p.getRotation().angle + pdfRotate) % 360));
          }
          if (pdfWatermark.trim()) {
            p.drawText(pdfWatermark.trim(), {
              x: width * 0.18,
              y: height * 0.5,
              size: Math.min(48, width * 0.08),
              font,
              color: rgb(0.06, 0.46, 0.43),
              opacity: 0.16,
              rotate: degrees(32),
            });
          }
          if (pdfAddNumbers) {
            p.drawText(`Page ${idx + 1} of ${pages.length}`, {
              x: width / 2 - 28,
              y: 18,
              size: 9,
              font,
              color: rgb(0.4, 0.4, 0.45),
            });
          }
        });
        if (pdfRotate > 0) nextLogs.push(`✓ Rotated ${pages.length} page(s) by ${pdfRotate}°`);
        if (pdfWatermark.trim()) nextLogs.push(`✓ Applied watermark "${pdfWatermark.trim()}"`);
        if (pdfAddNumbers) nextLogs.push(`✓ Added page numbers to ${pages.length} page(s)`);

        const outBytes = await doc.save({ useObjectStreams: true });
        const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
        setOutBlob(blob);
        setOutName(`${stripFileExtension(file.name)}-workflow.pdf`);
        nextLogs.push(`✓ Complete: ${formatBytes(blob.size)}`);
      } else if (kind === "image") {
        const JSZip = (await import("jszip")).default;
        const zip = new JSZip();
        let singleBlob: Blob | null = null;
        let singleName = "";
        const ext = imgFormat === "image/png" ? "png" : imgFormat === "image/webp" ? "webp" : "jpg";
        let totalIn = 0;
        let totalOut = 0;

        for (const f of files) {
          totalIn += f.size;
          const url = URL.createObjectURL(f);
          const img = await new Promise<HTMLImageElement>((resolve) => {
            const i = new Image();
            i.onload = () => resolve(i);
            i.src = url;
          });
          URL.revokeObjectURL(url);
          const scale = img.naturalWidth > imgMaxW ? imgMaxW / img.naturalWidth : 1;
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.naturalWidth * scale);
          canvas.height = Math.round(img.naturalHeight * scale);
          const ctx = canvas.getContext("2d")!;
          if (imgGrayscale) ctx.filter = "grayscale(100%)";
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          const blob = await new Promise<Blob>((resolve, reject) =>
            canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Encode failed"))), imgFormat, imgQuality / 100)
          );
          totalOut += blob.size;
          const newName = `${stripFileExtension(f.name)}.${ext}`;
          zip.file(newName, blob);
          singleBlob = blob;
          singleName = newName;
          nextLogs.push(`✓ ${f.name} (${formatBytes(f.size)}) → ${newName} (${formatBytes(blob.size)})`);
        }

        if (files.length === 1 && singleBlob) {
          setOutBlob(singleBlob);
          setOutName(singleName);
        } else {
          const zipBlob = await zip.generateAsync({ type: "blob" });
          setOutBlob(zipBlob);
          setOutName("officetools-images.zip");
        }
        nextLogs.push(`✓ Batch complete: ${formatBytes(totalIn)} → ${formatBytes(totalOut)}`);
      } else {
        const file = files[0];
        const parsed = await parseSpreadsheetFile(file);
        const firstSheet = parsed.sheetNames[0];
        const raw = parsed.sheets[firstSheet] || [];
        nextLogs.push(`Loaded ${file.name} (${raw.length} rows including header)`);
        const header = raw[0] || [];
        const seen = new Set<string>();
        const cleaned: string[][] = [header];

        for (const r of raw.slice(1)) {
          const cells = header.map((_, i) => {
            let v = String(r[i] ?? "");
            if (sheetTrim) v = v.trim().replace(/\s+/g, " ");
            if (sheetCase === "lower") v = v.toLowerCase();
            else if (sheetCase === "upper") v = v.toUpperCase();
            else if (sheetCase === "title") v = v.replace(/\w\S*/g, (t) => t[0].toUpperCase() + t.slice(1).toLowerCase());
            return v;
          });
          if (sheetDropBlanks && cells.every((c) => c === "")) continue;
          const key = cells.join("\u0001");
          if (sheetDedupe && seen.has(key)) continue;
          seen.add(key);
          cleaned.push(cells);
        }
        setOutRows(cleaned);
        setOutName(`${stripFileExtension(file.name)}-cleaned`);
        nextLogs.push(`✓ Complete: ${cleaned.length - 1} clean data rows ready for XLSX/CSV export.`);
      }
      setLogs(nextLogs);
      toast({ title: "Workflow executed successfully", variant: "success" });
    } catch (err) {
      nextLogs.push(`✗ Error: ${err instanceof Error ? err.message : "Pipeline failed"}`);
      setLogs(nextLogs);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-teal-500/25 bg-teal-500/10 px-3 py-1 text-xs font-medium text-teal-800 dark:text-teal-300">
            <Workflow className="h-3.5 w-3.5" />
            <span>Workflow Automation Studio</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
            Chain real browser steps into reusable pipelines
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Every node executes real local processing — zero fake steps, zero uploads.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Input value={wfName} onChange={(e) => setWfName(e.target.value)} className="h-9 w-48 text-xs" placeholder="Workflow name" />
          <Button size="sm" variant="outline" onClick={saveWorkflow}>
            <Save className="h-3.5 w-3.5" /><span>Save Pipeline</span>
          </Button>
        </div>
      </div>

      {/* Template Switcher */}
      <div className="mb-6 flex flex-wrap gap-2">
        {(
          [
            ["pdf", "PDF: Strip Meta → Rotate → Watermark → Number"],
            ["image", "Images: Batch Resize → Grayscale → Compress/ZIP"],
            ["spreadsheet", "Sheet: Trim → Drop Blanks → Dedupe → Export"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => { setKind(id); setFiles([]); setOutBlob(null); setOutRows(null); setLogs([]); }}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              kind === id
                ? "border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-200"
                : "border-zinc-200 bg-white text-zinc-600 hover:border-teal-500/40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        {/* Connected Pipeline Nodes */}
        <div className="space-y-2">
          {/* Step 1: Input */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/[0.08] dark:bg-zinc-900/80">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">Node 1 · Input</p>
            <FileDropzone
              accept={kind === "pdf" ? ".pdf,application/pdf" : kind === "image" ? "image/*" : ".xlsx,.xls,.ods,.csv"}
              multiple={kind === "image"}
              label={files.length > 0 ? `${files.length} file(s) queued` : kind === "pdf" ? "Drop PDF file" : kind === "image" ? "Drop one or more images" : "Drop Excel / CSV file"}
              onFilesSelected={setFiles}
            />
          </div>

          <div className="flex justify-center"><ArrowDown className="h-4 w-4 text-zinc-400" /></div>

          {/* Step 2: Transform Nodes */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 text-xs dark:border-white/[0.08] dark:bg-zinc-900/80">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">Node 2 · Operations</p>

            {kind === "pdf" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between"><span>Strip Title / Author / Keywords metadata</span><Switch checked={pdfStripMeta} onCheckedChange={setPdfStripMeta} /></div>
                <div className="flex items-center justify-between"><span>Add page numbers (&ldquo;Page X of Y&rdquo;)</span><Switch checked={pdfAddNumbers} onCheckedChange={setPdfAddNumbers} /></div>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div><label className="mb-1 block text-zinc-500">Rotate Pages</label><Select value={String(pdfRotate)} onChange={(e) => setPdfRotate(Number(e.target.value))}><option value="0">No rotation</option><option value="90">90° Clockwise</option><option value="180">180°</option><option value="270">270°</option></Select></div>
                  <div><label className="mb-1 block text-zinc-500">Watermark Text (optional)</label><Input value={pdfWatermark} onChange={(e) => setPdfWatermark(e.target.value)} /></div>
                </div>
              </div>
            )}

            {kind === "image" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="mb-1 block text-zinc-500">Max Width (px)</label><Input type="number" value={imgMaxW} onChange={(e) => setImgMaxW(Number(e.target.value) || 1400)} className="font-mono" /></div>
                  <div><label className="mb-1 block text-zinc-500">Output Format</label><Select value={imgFormat} onChange={(e) => setImgFormat(e.target.value as "image/jpeg" | "image/webp" | "image/png")}><option value="image/webp">WebP</option><option value="image/jpeg">JPEG</option><option value="image/png">PNG</option></Select></div>
                  <div><label className="mb-1 block text-zinc-500">Quality ({imgQuality}%)</label><input type="range" min={30} max={95} value={imgQuality} onChange={(e) => setImgQuality(Number(e.target.value))} className="w-full accent-teal-600" /></div>
                  <div className="flex items-center justify-between pt-3"><span>Grayscale</span><Switch checked={imgGrayscale} onCheckedChange={setImgGrayscale} /></div>
                </div>
              </div>
            )}

            {kind === "spreadsheet" && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between"><span>Trim extra spaces</span><Switch checked={sheetTrim} onCheckedChange={setSheetTrim} /></div>
                <div className="flex items-center justify-between"><span>Remove blank rows</span><Switch checked={sheetDropBlanks} onCheckedChange={setSheetDropBlanks} /></div>
                <div className="flex items-center justify-between"><span>Deduplicate rows</span><Switch checked={sheetDedupe} onCheckedChange={setSheetDedupe} /></div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span>Text case</span>
                  <Select value={sheetCase} onChange={(e) => setSheetCase(e.target.value as "keep" | "title" | "upper" | "lower")} className="w-36">
                    <option value="keep">Keep original</option><option value="title">Title Case</option><option value="upper">UPPERCASE</option><option value="lower">lowercase</option>
                  </Select>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-center"><ArrowDown className="h-4 w-4 text-zinc-400" /></div>

          <Button onClick={() => void runPipeline()} disabled={files.length === 0 || running} size="lg" className="w-full">
            {running ? <><Loader2 className="h-4 w-4 animate-spin" /><span>Executing Pipeline...</span></> : <><Play className="h-4 w-4" /><span>Run Pipeline Locally</span></>}
          </Button>
        </div>

        {/* Execution Log, Download & Saved Workflows */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/[0.08] dark:bg-zinc-900/80">
            <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Execution Log &amp; Output</h2>
            {logs.length === 0 ? (
              <p className="rounded-xl border border-dashed border-zinc-200 p-6 text-center text-xs text-zinc-500 dark:border-zinc-800">
                Queue file(s) on the left and click Run Pipeline Locally to execute every step in memory.
              </p>
            ) : (
              <ul className="space-y-1.5 font-mono text-[11px] text-zinc-700 dark:text-zinc-300">
                {logs.map((line, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            )}

            {outBlob && (
              <Button className="mt-4 w-full" onClick={() => downloadBlob(outBlob, outName)}>
                <Download className="h-4 w-4" /><span>Download {outName}</span>
              </Button>
            )}

            {outRows && (
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={() => downloadCsvFile(outRows, `${outName}.csv`)}><Download className="h-4 w-4" /><span>Export CSV</span></Button>
                <Button onClick={() => void exportWorkbookXlsx({ Cleaned: outRows }, `${outName}.xlsx`)}><Download className="h-4 w-4" /><span>Export XLSX</span></Button>
              </div>
            )}
          </div>

          {saved.length > 0 && (
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/[0.08] dark:bg-zinc-900/80">
              <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Saved Workflows ({saved.length})</h2>
              <ul className="space-y-2 text-xs">
                {saved.map((wf) => (
                  <li key={wf.id} className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 px-3 py-2 dark:border-zinc-800">
                    <button type="button" onClick={() => loadWorkflow(wf)} className="text-left font-medium text-zinc-900 hover:text-teal-700 dark:text-zinc-100 cursor-pointer">
                      {wf.name} <span className="ml-1 font-mono text-[10px] uppercase text-zinc-400">{wf.kind}</span>
                    </button>
                    <button type="button" onClick={() => persistSaved(saved.filter((x) => x.id !== wf.id))} aria-label="Delete workflow" className="text-rose-500 cursor-pointer">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
