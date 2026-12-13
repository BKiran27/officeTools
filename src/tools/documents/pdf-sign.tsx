"use client";

import React, { useRef, useState } from "react";
import { PenTool, Eraser, CheckCircle2, Loader2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { useToast } from "@/components/providers/toast-provider";
import { downloadBlob, formatBytes, stripFileExtension } from "@/lib/utils";

export default function PdfSignTool() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [targetPage, setTargetPage] = useState(1);
  const [placement, setPlacement] = useState<"bottom-right" | "bottom-left" | "center">("bottom-right");
  const [sigMode, setSigMode] = useState<"draw" | "type">("draw");
  const [typedName, setTypedName] = useState("Jane Doe");
  const [sigColor, setSigColor] = useState("#0F172A");
  const [signing, setSigning] = useState(false);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);

  const padRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  const handleFile = async (files: File[]) => {
    const selected = files[0];
    const { PDFDocument } = await import("pdf-lib");
    const buf = await selected.arrayBuffer();
    const doc = await PDFDocument.load(buf);
    setFile(selected);
    setBytes(buf);
    setTotalPages(doc.getPageCount());
    setTargetPage(doc.getPageCount());
    setOutBlob(null);
  };

  const getPadCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = padRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = padRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const pt = getPadCoords(e);
    drawingRef.current = true;
    canvas.setPointerCapture(e.pointerId);
    ctx.strokeStyle = sigColor;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !padRef.current) return;
    const ctx = padRef.current.getContext("2d");
    if (!ctx) return;
    const pt = getPadCoords(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const endDraw = () => {
    drawingRef.current = false;
  };

  const clearPad = () => {
    const canvas = padRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
  };

  const applySignature = async () => {
    if (!bytes || !file) return;
    setSigning(true);
    try {
      let sigCanvas = padRef.current;
      if (sigMode === "type") {
        const temp = document.createElement("canvas");
        temp.width = 480;
        temp.height = 140;
        const ctx = temp.getContext("2d");
        if (ctx) {
          ctx.fillStyle = sigColor;
          ctx.font = "italic 54px Georgia, 'Times New Roman', serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(typedName || "Signature", 240, 70);
        }
        sigCanvas = temp;
      }

      if (!sigCanvas) return;
      const pngBlob = await new Promise<Blob>((resolve, reject) =>
        sigCanvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Signature capture failed"))), "image/png")
      );
      const pngBytes = await pngBlob.arrayBuffer();

      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.load(bytes);
      const pngImg = await doc.embedPng(pngBytes);
      const pageIdx = Math.max(0, Math.min(doc.getPageCount() - 1, targetPage - 1));
      const page = doc.getPages()[pageIdx];
      const { width, height } = page.getSize();

      const sigW = Math.min(180, width * 0.28);
      const sigH = (pngImg.height / pngImg.width) * sigW;
      const margin = 36;

      const x =
        placement === "bottom-left"
          ? margin
          : placement === "center"
            ? (width - sigW) / 2
            : width - sigW - margin;
      const y = placement === "center" ? (height - sigH) / 2 : margin;

      page.drawImage(pngImg, { x, y, width: sigW, height: sigH });
      const outBytes = await doc.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
      setOutBlob(blob);
      toast({ title: `Signature stamped on page ${pageIdx + 1}`, variant: "success" });
    } finally {
      setSigning(false);
    }
  };

  const resetAll = () => {
    setFile(null);
    setBytes(null);
    setOutBlob(null);
    clearPad();
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="PDF & Signature Pad"
        subtitle={file ? `${file.name} · ${totalPages} pages` : "Draw or type a signature locally"}
        actions={file && <ResetButton onReset={resetAll} />}
      >
        <div className="space-y-4">
          {!file && (
            <FileDropzone
              accept=".pdf,application/pdf"
              onFilesSelected={handleFile}
              label="Drop a PDF file to sign"
            />
          )}

          <Tabs value={sigMode} onValueChange={(v) => setSigMode(v as "draw" | "type")}>
            <TabsList>
              <TabsTrigger value="draw">Draw Signature</TabsTrigger>
              <TabsTrigger value="type">Type Signature</TabsTrigger>
            </TabsList>

            <TabsContent value="draw" className="space-y-2">
              <div className="rounded-xl border border-zinc-200 bg-white p-2 dark:border-zinc-700">
                <canvas
                  ref={padRef}
                  width={480}
                  height={160}
                  onPointerDown={startDraw}
                  onPointerMove={moveDraw}
                  onPointerUp={endDraw}
                  className="w-full cursor-crosshair touch-none rounded-lg bg-zinc-50"
                />
              </div>
              <div className="flex items-center justify-between">
                <Button size="sm" variant="outline" onClick={clearPad}>
                  <Eraser className="h-3.5 w-3.5" />
                  <span>Clear Pad</span>
                </Button>
                <div className="flex items-center gap-2 text-xs">
                  <span>Ink:</span>
                  <input
                    type="color"
                    value={sigColor}
                    onChange={(e) => setSigColor(e.target.value)}
                    aria-label="Signature ink color"
                    className="h-7 w-9 cursor-pointer rounded border border-zinc-200 p-0.5"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="type" className="space-y-3">
              <Input
                value={typedName}
                onChange={(e) => setTypedName(e.target.value)}
                placeholder="Type your full name..."
              />
              <div className="flex items-center justify-center rounded-xl border border-zinc-200 bg-white p-6">
                <span className="font-serif text-3xl italic" style={{ color: sigColor }}>
                  {typedName || "Signature"}
                </span>
              </div>
            </TabsContent>
          </Tabs>

          {file && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="sig-page" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Page (1–{totalPages})
                </label>
                <Input
                  id="sig-page"
                  type="number"
                  min={1}
                  max={totalPages}
                  value={targetPage}
                  onChange={(e) => setTargetPage(parseInt(e.target.value, 10) || 1)}
                  className="font-mono"
                />
              </div>
              <div>
                <label htmlFor="sig-pos" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Placement
                </label>
                <Select
                  id="sig-pos"
                  value={placement}
                  onChange={(e) => setPlacement(e.target.value as typeof placement)}
                >
                  <option value="bottom-right">Bottom Right</option>
                  <option value="bottom-left">Bottom Left</option>
                  <option value="center">Center</option>
                </Select>
              </div>
            </div>
          )}

          <Button onClick={applySignature} disabled={!file || signing}>
            {signing ? <Loader2 className="h-4 w-4 animate-spin" /> : <PenTool className="h-4 w-4" />}
            <span>{signing ? "Signing..." : "Apply Signature to PDF"}</span>
          </Button>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Signed PDF Output"
        actions={
          outBlob &&
          file && (
            <DownloadButton
              variant="primary"
              label="Download Signed PDF"
              onDownload={() =>
                downloadBlob(outBlob, `${stripFileExtension(file.name)}-signed.pdf`)
              }
            />
          )
        }
      >
        {!outBlob || !file ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <PenTool className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">
              Upload a PDF, draw or type your signature, and click Apply Signature to PDF.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/30">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">
                  PDF signed locally
                </p>
                <p className="mt-0.5 text-xs text-emerald-800 dark:text-emerald-300">
                  Signature placed on page {targetPage} · {formatBytes(outBlob.size)}
                </p>
              </div>
            </div>
            <Button
              onClick={() =>
                downloadBlob(outBlob, `${stripFileExtension(file.name)}-signed.pdf`)
              }
              className="w-full"
            >
              Download Signed PDF
            </Button>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
