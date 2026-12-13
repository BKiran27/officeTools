"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Printer } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { renderSanitizedMarkdown, wrapFullHtmlDocument } from "@/lib/markdown";
import { downloadText } from "@/lib/utils";

const INITIAL_DOC = `# Meeting Notes — Product Sync

**Date:** Today · **Mode:** Offline Draft

## Agenda
- [x] Finalize client-side PDF toolkit
- [x] Verify accessibility contrast (WCAG AA)
- [ ] Prepare release checklist

> "Fast, calm software feels effortless because the details are right."

\`\`\`ts
const privacy = "100% local";
console.log(privacy);
\`\`\`
`;

export default function MarkdownPreviewTool() {
  const [text, setText] = useState(INITIAL_DOC);
  const [rendered, setRendered] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let active = true;
    renderSanitizedMarkdown(text).then((html) => {
      if (active) setRendered(html);
    });
    return () => {
      active = false;
    };
  }, [text]);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const mins = Math.max(1, Math.ceil(words / 200));
    return { words, chars: text.length, mins };
  }, [text]);

  const insertSnippet = (before: string, after = "") => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = text.slice(start, end) || "text";
    const updated = `${text.slice(0, start)}${before}${selected}${after}${text.slice(end)}`;
    setText(updated);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    }, 0);
  };

  const handlePrint = () => {
    const win = window.open("", "_blank", "width=840,height=900");
    if (!win) return;
    win.document.write(wrapFullHtmlDocument(rendered, "Markdown Document"));
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Markdown Editor"
        subtitle={`${stats.words} words · ~${stats.mins} min read`}
        actions={<ResetButton onReset={() => setText("")} />}
      >
        <div className="mb-3 flex flex-wrap gap-1.5 border-b border-zinc-200 pb-3 dark:border-zinc-800">
          <Button size="sm" variant="outline" onClick={() => insertSnippet("**", "**")}>
            Bold
          </Button>
          <Button size="sm" variant="outline" onClick={() => insertSnippet("*", "*")}>
            Italic
          </Button>
          <Button size="sm" variant="outline" onClick={() => insertSnippet("## ", "")}>
            H2
          </Button>
          <Button size="sm" variant="outline" onClick={() => insertSnippet("[", "](https://)")}>
            Link
          </Button>
          <Button size="sm" variant="outline" onClick={() => insertSnippet("- [ ] ", "")}>
            Checklist
          </Button>
          <Button size="sm" variant="outline" onClick={() => insertSnippet("```\n", "\n```")}>
            Code
          </Button>
        </div>

        <Textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Start typing Markdown..."
          className="min-h-[420px] font-mono text-sm leading-relaxed"
          aria-label="Markdown editor"
        />
      </ToolPanel>

      <ToolPanel
        title="Live Preview"
        subtitle="GitHub-flavored Markdown"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <CopyButton text={text} label="Copy MD" />
            <DownloadButton
              label=".md"
              onDownload={() => downloadText(text, "document.md", "text/markdown;charset=utf-8")}
            />
            <DownloadButton
              label=".html"
              onDownload={() =>
                downloadText(wrapFullHtmlDocument(rendered), "document.html", "text/html;charset=utf-8")
              }
            />
            <Button size="sm" variant="outline" onClick={handlePrint}>
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </Button>
          </div>
        }
      >
        {!text.trim() ? (
          <div className="flex min-h-[420px] items-center justify-center rounded-lg border border-dashed border-zinc-200 text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            Start typing Markdown on the left to preview it here.
          </div>
        ) : (
          <article
            className="min-h-[420px] max-h-[520px] overflow-auto rounded-lg border border-zinc-200 bg-white p-6 text-base leading-relaxed text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 [&_h1]:mb-4 [&_h1]:border-b [&_h1]:border-zinc-200 [&_h1]:pb-2 [&_h1]:text-2xl [&_h1]:font-bold dark:[&_h1]:border-zinc-800 [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:text-lg [&_h3]:font-semibold [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-3 [&_a]:text-teal-700 [&_a]:underline dark:[&_a]:text-teal-400 [&_code]:rounded [&_code]:bg-zinc-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-sm dark:[&_code]:bg-zinc-800 [&_pre]:mb-4 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-zinc-100 [&_pre]:p-4 dark:[&_pre]:bg-zinc-900 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_blockquote]:mb-4 [&_blockquote]:border-l-4 [&_blockquote]:border-teal-600 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-zinc-600 dark:[&_blockquote]:text-zinc-400 [&_table]:mb-4 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-zinc-200 [&_th]:bg-zinc-50 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left dark:[&_th]:border-zinc-800 dark:[&_th]:bg-zinc-900 [&_td]:border [&_td]:border-zinc-200 [&_td]:px-3 [&_td]:py-2 dark:[&_td]:border-zinc-800"
            dangerouslySetInnerHTML={{ __html: rendered }}
          />
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
