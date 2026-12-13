"use client";

import React, { useEffect, useState } from "react";
import { Printer } from "lucide-react";
import { ToolPanel } from "@/components/tool-layout";
import { Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

const NOTEPAD_KEY = "officetools:notepad";

export default function OnlineNotepadTool() {
  const [text, setText] = useState("");
  const [savedAt, setSavedAt] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(NOTEPAD_KEY);
      if (stored !== null) setText(stored);
    } catch {
      // ignore
    }
  }, []);

  const handleChange = (val: string) => {
    setText(val);
    try {
      localStorage.setItem(NOTEPAD_KEY, val);
      setSavedAt(new Date().toLocaleTimeString());
    } catch {
      // ignore
    }
  };

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <ToolPanel
      title="Local Auto-Saving Notepad"
      subtitle={`${words} words · ${text.length} chars${savedAt ? ` · Saved locally at ${savedAt}` : " · Stored only in this browser"}`}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <CopyButton text={text} />
          <DownloadButton label=".txt" disabled={!text} onDownload={() => downloadText(text, "notes.txt")} />
          <DownloadButton
            label=".md"
            disabled={!text}
            onDownload={() => downloadText(text, "notes.md", "text/markdown")}
          />
          <Button size="sm" variant="outline" onClick={() => window.print()} disabled={!text}>
            <Printer className="h-3.5 w-3.5" />
            <span>Print</span>
          </Button>
          <ResetButton onReset={() => handleChange("")} disabled={!text} />
        </div>
      }
    >
      <Textarea
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Start typing notes, meeting minutes, or drafts... Everything auto-saves locally in your browser."
        className="min-h-[440px] text-base leading-relaxed"
        aria-label="Online notepad editor"
      />
    </ToolPanel>
  );
}
