"use client";

import React, { useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select, Textarea } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

export default function BusinessAnnouncementGeneratorTool() {
  const [type, setType] = useState<"hire" | "holiday" | "policy" | "launch">("launch");
  const [headline, setHeadline] = useState("Introducing Our New Office Productivity Suite");
  const [date, setDate] = useState("Effective December 24, 2026");
  const [details, setDetails] = useState("All teams now have access to faster local browser tools for spreadsheets, HR, meetings, and documents.");
  const [sender, setSender] = useState("Leadership Team");

  const labelMap = { hire: "TEAM UPDATE", holiday: "OFFICE HOLIDAY", policy: "POLICY UPDATE", launch: "ANNOUNCEMENT" };
  const text = `[${labelMap[type]}] ${headline}\n${date}\n\nDear Team,\n\n${details}\n\nPlease reach out if you have any questions.\n\nBest regards,\n${sender}`;

  return (
    <ToolGrid>
      <ToolPanel title="Announcement Details">
        <div className="space-y-3 text-xs">
          <Select value={type} onChange={(e) => setType(e.target.value as "hire" | "holiday" | "policy" | "launch")}>
            <option value="launch">Product / Milestone Launch</option>
            <option value="hire">New Team Member Welcome</option>
            <option value="holiday">Office Holiday Notice</option>
            <option value="policy">Policy / Process Update</option>
          </Select>
          <Input value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Headline" />
          <Input value={date} onChange={(e) => setDate(e.target.value)} placeholder="Effective date" />
          <Textarea value={details} onChange={(e) => setDetails(e.target.value)} className="min-h-[90px]" />
          <Input value={sender} onChange={(e) => setSender(e.target.value)} placeholder="Signed by" />
        </div>
      </ToolPanel>
      <ToolPanel title="Formatted Announcement" actions={<CopyButton text={text} />}>
        <pre className="whitespace-pre-wrap rounded-xl border border-zinc-200 bg-zinc-50 p-4 font-sans text-xs leading-relaxed dark:border-zinc-800 dark:bg-zinc-950">{text}</pre>
      </ToolPanel>
    </ToolGrid>
  );
}
