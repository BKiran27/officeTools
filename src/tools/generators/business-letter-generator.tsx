"use client";

import React, { useMemo, useState } from "react";
import { Printer } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton, DownloadButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

type LetterTemplate = "offer" | "experience" | "resignation" | "business";

export default function BusinessLetterGeneratorTool() {
  const [template, setTemplate] = useState<LetterTemplate>("offer");
  const [company, setCompany] = useState("Acme Technologies Inc.");
  const [recipient, setRecipient] = useState("Alex Morgan");
  const [role, setRole] = useState("Senior Product Engineer");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [extra, setExtra] = useState("$125,000 per year");
  const [sender, setSender] = useState("Jordan Lee, Head of People");

  const body = useMemo(() => {
    switch (template) {
      case "offer":
        return `${date}\n\nDear ${recipient},\n\nWe are pleased to offer you the position of ${role} at ${company}, starting on a mutually agreed date.\n\nCompensation & Terms: ${extra}.\n\nPlease sign and return a copy of this letter to confirm your acceptance. We look forward to welcoming you to the team.\n\nSincerely,\n${sender}\n${company}`;
      case "experience":
        return `${date}\n\nTO WHOM IT MAY CONCERN\n\nThis is to certify that ${recipient} was employed with ${company} in the capacity of ${role} (${extra}).\n\nDuring their tenure, they demonstrated strong professionalism, ownership, and technical competence. We wish them every success in future endeavors.\n\nSincerely,\n${sender}\n${company}`;
      case "resignation":
        return `${date}\n\nDear ${sender},\n\nPlease accept this letter as formal notification that I am resigning from my position as ${role} at ${company}. My final working day will be ${extra}.\n\nI am grateful for the opportunities and support provided during my time here and will ensure a smooth handover of all responsibilities.\n\nSincerely,\n${recipient}`;
      case "business":
        return `${date}\n\nDear ${recipient},\n\nOn behalf of ${company}, I am writing regarding ${role}.\n\nSummary: ${extra}.\n\nPlease let us know a convenient time to discuss next steps.\n\nBest regards,\n${sender}\n${company}`;
    }
  }, [template, company, recipient, role, date, extra, sender]);

  const printLetter = () => {
    const win = window.open("", "_blank", "width=760,height=900");
    if (!win) return;
    win.document.write(`<!DOCTYPE html><html><head><title>Letter</title><style>body{font-family:Georgia,serif;max-width:660px;margin:56px auto;padding:0 24px;line-height:1.7;color:#18181b;white-space:pre-wrap;font-size:15px}</style></head><body>${body.replace(/</g, "&lt;")}</body></html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <ToolGrid>
      <ToolPanel title="Letter Template & Fields">
        <div className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Template</label>
            <Select value={template} onChange={(e) => setTemplate(e.target.value as LetterTemplate)}>
              <option value="offer">Job Offer Letter</option>
              <option value="experience">Experience / Relieving Certificate</option>
              <option value="resignation">Resignation Letter</option>
              <option value="business">Formal Business Letter</option>
            </Select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Company / Org</label>
              <Input value={company} onChange={(e) => setCompany(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Date</label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="font-mono text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Recipient / Employee</label>
              <Input value={recipient} onChange={(e) => setRecipient(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Role / Subject</label>
              <Input value={role} onChange={(e) => setRole(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              {template === "offer"
                ? "Salary / Compensation Details"
                : template === "experience"
                  ? "Employment Period (e.g. Jan 2023 – Dec 2026)"
                  : template === "resignation"
                    ? "Last Working Date"
                    : "Key Message / Summary"}
            </label>
            <Input value={extra} onChange={(e) => setExtra(e.target.value)} />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Sender / Signatory</label>
            <Input value={sender} onChange={(e) => setSender(e.target.value)} />
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Formatted Letter Preview"
        actions={
          <div className="flex flex-wrap gap-2">
            <CopyButton text={body} />
            <DownloadButton label=".txt" onDownload={() => downloadText(body, `${template}-letter.txt`)} />
            <Button size="sm" onClick={printLetter}>
              <Printer className="h-3.5 w-3.5" />
              <span>Print / PDF</span>
            </Button>
          </div>
        }
      >
        <div className="min-h-[360px] whitespace-pre-wrap rounded-xl border border-zinc-200 bg-white p-6 font-serif text-sm leading-relaxed text-zinc-900">
          {body}
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
