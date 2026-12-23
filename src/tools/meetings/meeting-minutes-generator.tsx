"use client";

import React, { useState } from "react";
import { FileDown, Plus, Printer, Trash2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/action-buttons";
import { downloadBlob } from "@/lib/utils";

interface ActionItem {
  id: string;
  task: string;
  owner: string;
  due: string;
}

export default function MeetingMinutesGeneratorTool() {
  const [title, setTitle] = useState("Weekly Engineering Standup");
  const [dateTime, setDateTime] = useState("2026-12-23 10:30 AM");
  const [participants, setParticipants] = useState("Aarav, Priya, Kabir, Meera");
  const [objective, setObjective] = useState("Review sprint deliverables and unblock release checklist.");
  const [discussion, setDiscussion] = useState("Finalized API schema freeze.\nReviewed mobile responsive QA issues.");
  const [decisions, setDecisions] = useState("Proceed with release candidate build on Friday.\nAdopt automated spreadsheet validation.");
  const [nextMeeting, setNextMeeting] = useState("2026-12-30 10:30 AM");
  const [actions, setActions] = useState<ActionItem[]>([
    { id: "1", task: "Publish QA regression checklist", owner: "Priya", due: "2026-12-26" },
    { id: "2", task: "Verify Excel export formatting", owner: "Aarav", due: "2026-12-27" },
  ]);

  const markdown = `# Minutes of Meeting: ${title}
**Date & Time:** ${dateTime}
**Participants:** ${participants}
**Objective:** ${objective}

## Discussion Points
${discussion.split("\n").filter(Boolean).map((l) => `- ${l}`).join("\n")}

## Decisions Made
${decisions.split("\n").filter(Boolean).map((l) => `- ${l}`).join("\n")}

## Action Items
${actions.map((a) => `- **${a.task}** — ${a.owner} (Due: ${a.due})`).join("\n")}

**Next Meeting:** ${nextMeeting}`;

  const exportDocx = async () => {
    const { Document, Packer, Paragraph, HeadingLevel, TextRun } = await import("docx");
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({ text: `Minutes of Meeting: ${title}`, heading: HeadingLevel.HEADING_1 }),
            new Paragraph({ children: [new TextRun({ text: "Date & Time: ", bold: true }), new TextRun(dateTime)] }),
            new Paragraph({ children: [new TextRun({ text: "Participants: ", bold: true }), new TextRun(participants)] }),
            new Paragraph({ children: [new TextRun({ text: "Objective: ", bold: true }), new TextRun(objective)] }),
            new Paragraph({ text: "Discussion Points", heading: HeadingLevel.HEADING_2 }),
            ...discussion.split("\n").filter(Boolean).map((line) => new Paragraph({ text: line, bullet: { level: 0 } })),
            new Paragraph({ text: "Decisions Made", heading: HeadingLevel.HEADING_2 }),
            ...decisions.split("\n").filter(Boolean).map((line) => new Paragraph({ text: line, bullet: { level: 0 } })),
            new Paragraph({ text: "Action Items", heading: HeadingLevel.HEADING_2 }),
            ...actions.map((a) => new Paragraph({ text: `${a.task} — Owner: ${a.owner} (Due: ${a.due})`, bullet: { level: 0 } })),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "Next Meeting: ", bold: true }), new TextRun(nextMeeting)] }),
          ],
        },
      ],
    });
    const blob = await Packer.toBlob(doc);
    downloadBlob(blob, `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-mom.docx`);
  };

  return (
    <ToolGrid>
      <ToolPanel title="Meeting Minutes Builder" subtitle="Export real Word (.docx) or printable PDF locally">
        <div className="space-y-3 text-xs">
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Meeting Title</label><Input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Date &amp; Time</label><Input value={dateTime} onChange={(e) => setDateTime(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Participants</label><Input value={participants} onChange={(e) => setParticipants(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Next Meeting</label><Input value={nextMeeting} onChange={(e) => setNextMeeting(e.target.value)} /></div>
          </div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Objective</label><Input value={objective} onChange={(e) => setObjective(e.target.value)} /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Discussion Points (one per line)</label><Textarea value={discussion} onChange={(e) => setDiscussion(e.target.value)} className="min-h-[68px]" /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Decisions Made (one per line)</label><Textarea value={decisions} onChange={(e) => setDecisions(e.target.value)} className="min-h-[60px]" /></div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold uppercase tracking-wider text-zinc-500">Action Items</span>
              <Button size="sm" variant="outline" onClick={() => setActions((p) => [...p, { id: String(Date.now()), task: "Follow-up task", owner: "TBD", due: "" }])}><Plus className="h-3.5 w-3.5" /><span>Add Action</span></Button>
            </div>
            {actions.map((a) => (
              <div key={a.id} className="grid grid-cols-[1fr_90px_115px_auto] items-center gap-2">
                <Input value={a.task} onChange={(e) => setActions((p) => p.map((x) => (x.id === a.id ? { ...x, task: e.target.value } : x)))} />
                <Input value={a.owner} onChange={(e) => setActions((p) => p.map((x) => (x.id === a.id ? { ...x, owner: e.target.value } : x)))} />
                <Input type="date" value={a.due} onChange={(e) => setActions((p) => p.map((x) => (x.id === a.id ? { ...x, due: e.target.value } : x)))} className="font-mono" />
                <Button size="icon" variant="ghost" onClick={() => setActions((p) => p.filter((x) => x.id !== a.id))}><Trash2 className="h-3.5 w-3.5 text-rose-500" /></Button>
              </div>
            ))}
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Minutes Preview & Export"
        actions={
          <div className="flex flex-wrap gap-1.5">
            <CopyButton text={markdown} />
            <Button size="sm" variant="outline" onClick={() => void exportDocx()}><FileDown className="h-3.5 w-3.5" /><span>DOCX</span></Button>
            <Button size="sm" onClick={() => window.print()}><Printer className="h-3.5 w-3.5" /><span>PDF / Print</span></Button>
          </div>
        }
      >
        <pre className="whitespace-pre-wrap rounded-xl border border-zinc-200 bg-zinc-50 p-4 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950">{markdown}</pre>
      </ToolPanel>
    </ToolGrid>
  );
}
