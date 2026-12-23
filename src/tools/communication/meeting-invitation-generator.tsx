"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Textarea } from "@/components/ui/input";
import { CopyButton, DownloadButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

function toIcsDate(date: string, time: string): string {
  return `${date.replace(/-/g, "")}T${time.replace(/:/g, "")}00`;
}

export default function MeetingInvitationGeneratorTool() {
  const [title, setTitle] = useState("Quarterly Business Review");
  const [date, setDate] = useState("2026-12-28");
  const [startTime, setStartTime] = useState("15:00");
  const [endTime, setEndTime] = useState("16:00");
  const [location, setLocation] = useState("Google Meet / Conference Room B");
  const [agenda, setAgenda] = useState("1. Q4 KPI highlights\n2. Q1 roadmap\n3. Open Q&A");

  const inviteText = `Invitation: ${title}\nDate: ${date}\nTime: ${startTime} – ${endTime}\nLocation / Link: ${location}\n\nAgenda:\n${agenda}\n\nPlease confirm your availability.`;

  const icsContent = useMemo(() => {
    return [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//officeTools//Meeting Invite//EN",
      "BEGIN:VEVENT",
      `DTSTART:${toIcsDate(date, startTime)}`,
      `DTEND:${toIcsDate(date, endTime)}`,
      `SUMMARY:${title}`,
      `LOCATION:${location}`,
      `DESCRIPTION:${agenda.replace(/\n/g, "\\n")}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
  }, [title, date, startTime, endTime, location, agenda]);

  return (
    <ToolGrid>
      <ToolPanel title="Meeting Details" subtitle="Generates email invite text + downloadable .ics file">
        <div className="space-y-3 text-xs">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Meeting Title" />
          <div className="grid grid-cols-3 gap-2">
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="font-mono" />
            <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="font-mono" />
            <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="font-mono" />
          </div>
          <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Room or Video Link" />
          <Textarea value={agenda} onChange={(e) => setAgenda(e.target.value)} className="min-h-[84px]" />
        </div>
      </ToolPanel>
      <ToolPanel title="Invite & Calendar File" actions={<><CopyButton text={inviteText} /><DownloadButton label="Save .ics" onDownload={() => downloadText(icsContent, "meeting-invite.ics")} /></>}>
        <pre className="whitespace-pre-wrap rounded-xl border border-zinc-200 bg-zinc-50 p-4 font-sans text-xs leading-relaxed dark:border-zinc-800 dark:bg-zinc-950">{inviteText}</pre>
      </ToolPanel>
    </ToolGrid>
  );
}
