"use client";

import React, { useState } from "react";
import { FileText, Loader2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Textarea } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText, stripFileExtension } from "@/lib/utils";

export default function DocxConverterTool() {
  const [file, setFile] = useState<File | null>(null);
  const [plainText, setPlainText] = useState("");
  const [htmlText, setHtmlText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parseDocx = async (files: File[]) => {
    const selected = files[0];
    setFile(selected);
    setError(null);
    setLoading(true);
    try {
      const JSZip = (await import("jszip")).default;
      const zip = await JSZip.loadAsync(await selected.arrayBuffer());
      const docXmlFile = zip.file("word/document.xml");
      if (!docXmlFile) {
        throw new Error("word/document.xml not found inside this .docx archive.");
      }
      const xmlStr = await docXmlFile.async("string");
      const xml = new DOMParser().parseFromString(xmlStr, "application/xml");
      const paragraphs = Array.from(xml.getElementsByTagName("w:p"));

      const lines: string[] = [];
      const htmlParts: string[] = [];

      for (const p of paragraphs) {
        const pStyle = p.getElementsByTagName("w:pStyle")[0]?.getAttribute("w:val") || "";
        const runs = Array.from(p.getElementsByTagName("w:r"));
        let lineTxt = "";
        let lineHtml = "";

        for (const r of runs) {
          const texts = Array.from(r.getElementsByTagName("w:t"))
            .map((t) => t.textContent || "")
            .join("");
          if (!texts) continue;
          const bold = r.getElementsByTagName("w:b").length > 0;
          const italic = r.getElementsByTagName("w:i").length > 0;
          lineTxt += texts;
          let chunk = texts.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
          if (bold) chunk = `<strong>${chunk}</strong>`;
          if (italic) chunk = `<em>${chunk}</em>`;
          lineHtml += chunk;
        }

        if (lineTxt.trim()) {
          lines.push(lineTxt);
          if (/heading1/i.test(pStyle)) htmlParts.push(`<h1>${lineHtml}</h1>`);
          else if (/heading2/i.test(pStyle)) htmlParts.push(`<h2>${lineHtml}</h2>`);
          else if (/heading3/i.test(pStyle)) htmlParts.push(`<h3>${lineHtml}</h3>`);
          else htmlParts.push(`<p>${lineHtml}</p>`);
        }
      }

      setPlainText(lines.join("\n\n"));
      setHtmlText(htmlParts.join("\n"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to parse .docx file.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Word (.docx) Input"
        subtitle="Extracts text & clean semantic HTML offline"
        actions={file && <ResetButton onReset={() => { setFile(null); setPlainText(""); setHtmlText(""); }} />}
      >
        <div className="space-y-4">
          <FileDropzone
            accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onFilesSelected={parseDocx}
            label="Drop a .docx Word document here"
          />

          {loading && (
            <div className="flex items-center gap-2 text-sm text-zinc-500">
              <Loader2 className="h-4 w-4 animate-spin text-teal-700" />
              <span>Parsing document XML...</span>
            </div>
          )}

          {error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Extracted Text & HTML"
        actions={
          plainText &&
          file && (
            <div className="flex items-center gap-2">
              <CopyButton text={plainText} label="Copy TXT" />
              <DownloadButton
                label=".txt"
                onDownload={() => downloadText(plainText, `${stripFileExtension(file.name)}.txt`)}
              />
              <DownloadButton
                label=".html"
                onDownload={() =>
                  downloadText(htmlText, `${stripFileExtension(file.name)}.html`, "text/html")
                }
              />
            </div>
          )
        }
      >
        {!plainText ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <FileText className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">Drop a .docx file on the left to extract TXT or HTML.</p>
          </div>
        ) : (
          <Tabs defaultValue="txt">
            <TabsList>
              <TabsTrigger value="txt">Plain Text</TabsTrigger>
              <TabsTrigger value="html">HTML Markup</TabsTrigger>
            </TabsList>
            <TabsContent value="txt">
              <Textarea readOnly value={plainText} className="min-h-[360px] bg-zinc-50 text-sm dark:bg-zinc-950" />
            </TabsContent>
            <TabsContent value="html">
              <Textarea readOnly value={htmlText} className="min-h-[360px] bg-zinc-50 font-mono text-xs dark:bg-zinc-950" />
            </TabsContent>
          </Tabs>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
