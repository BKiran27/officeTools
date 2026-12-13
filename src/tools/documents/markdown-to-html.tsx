"use client";

import React, { useEffect, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { renderSanitizedMarkdown, wrapFullHtmlDocument } from "@/lib/markdown";
import { downloadText } from "@/lib/utils";

const SAMPLE_MD = `# Quarterly Project Update

Everything here is processed **100% locally** inside your browser.

## Highlights
- Zero server uploads
- GitHub-flavored tables & checklists
- Sanitized via DOMPurify

| Metric | Value | Status |
| --- | --- | --- |
| Latency | 0 ms network | Pass |
| Privacy | Client-only | Verified |
`;

export default function MarkdownToHtmlTool() {
  const [markdown, setMarkdown] = useState(SAMPLE_MD);
  const [fullDocument, setFullDocument] = useState(false);
  const [htmlFragment, setHtmlFragment] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    renderSanitizedMarkdown(markdown).then((html) => {
      if (active) {
        setHtmlFragment(html);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [markdown]);

  const outputCode = fullDocument ? wrapFullHtmlDocument(htmlFragment) : htmlFragment;

  const handleFile = async (files: File[]) => {
    const text = await files[0].text();
    setMarkdown(text);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Markdown Input"
        subtitle="Paste Markdown or load a .md file"
        actions={
          <div className="flex items-center gap-2">
            <ResetButton onReset={() => setMarkdown("")} />
          </div>
        }
      >
        <div className="space-y-3">
          <FileDropzone
            accept=".md,.markdown,.txt,text/markdown,text/plain"
            onFilesSelected={handleFile}
            label="Drop a .md file to load"
            className="[&_label]:py-4"
          />
          <Textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder="Write or paste Markdown here..."
            className="min-h-[320px] font-mono text-sm"
            aria-label="Markdown source"
          />
          <Switch
            checked={fullDocument}
            onCheckedChange={setFullDocument}
            label="Wrap in full HTML5 document"
            description="Include <!DOCTYPE html>, <head>, and clean base CSS"
          />
        </div>
      </ToolPanel>

      <ToolPanel
        title="HTML Output"
        subtitle={loading ? "Sanitizing..." : `${outputCode.length} characters`}
        actions={
          <div className="flex items-center gap-2">
            <CopyButton text={outputCode} />
            <DownloadButton
              label="Download .html"
              disabled={!outputCode}
              onDownload={() => downloadText(outputCode, "converted.html", "text/html;charset=utf-8")}
            />
          </div>
        }
      >
        <Tabs defaultValue="code">
          <TabsList>
            <TabsTrigger value="code">HTML Source</TabsTrigger>
            <TabsTrigger value="preview">Rendered Preview</TabsTrigger>
          </TabsList>
          <TabsContent value="code">
            <Textarea
              readOnly
              value={outputCode}
              aria-label="Generated HTML code"
              className="min-h-[390px] bg-zinc-50 font-mono text-xs dark:bg-zinc-950"
            />
          </TabsContent>
          <TabsContent value="preview">
            <div
              className="min-h-[390px] overflow-auto rounded-lg border border-zinc-200 bg-white p-5 text-sm leading-relaxed text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 [&_h1]:mb-3 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:mb-2 [&_h2]:mt-5 [&_h2]:text-xl [&_h2]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-3 [&_code]:rounded [&_code]:bg-zinc-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs dark:[&_code]:bg-zinc-800 [&_pre]:mb-3 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-zinc-100 [&_pre]:p-3 dark:[&_pre]:bg-zinc-900 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-zinc-200 [&_th]:bg-zinc-50 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left dark:[&_th]:border-zinc-800 dark:[&_th]:bg-zinc-900 [&_td]:border [&_td]:border-zinc-200 [&_td]:px-3 [&_td]:py-2 dark:[&_td]:border-zinc-800 [&_blockquote]:border-l-4 [&_blockquote]:border-teal-600 [&_blockquote]:pl-3 [&_blockquote]:text-zinc-600 dark:[&_blockquote]:text-zinc-400"
              dangerouslySetInnerHTML={{ __html: htmlFragment }}
            />
          </TabsContent>
        </Tabs>
      </ToolPanel>
    </ToolGrid>
  );
}
