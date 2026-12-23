"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select, Textarea } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

export default function ProfessionalEmailGeneratorTool() {
  const [purpose, setPurpose] = useState<"request" | "update" | "intro" | "leave">("request");
  const [tone, setTone] = useState<"formal" | "warm" | "concise">("formal");
  const [recipient, setRecipient] = useState("Priya");
  const [sender, setSender] = useState("Aarav Mehta");
  const [topic, setTopic] = useState("Q1 budget approval");
  const [details, setDetails] = useState("Please share your review before Friday afternoon so we can finalize the schedule.");

  const email = useMemo(() => {
    const greet = tone === "warm" ? `Hi ${recipient},` : `Dear ${recipient},`;
    const sign = tone === "warm" ? `Warm regards,\n${sender}` : tone === "concise" ? `Thanks,\n${sender}` : `Sincerely,\n${sender}`;
    const subjectMap = {
      request: `Request: ${topic}`,
      update: `Status Update: ${topic}`,
      intro: `Introduction — ${topic}`,
      leave: `Leave Request: ${topic}`,
    };
    const bodyMap = {
      request: `I hope this message finds you well. I am writing regarding ${topic}.\n\n${details}`,
      update: `Here is a quick progress update regarding ${topic}.\n\n${details}`,
      intro: `I wanted to reach out and introduce myself regarding ${topic}.\n\n${details}`,
      leave: `I would like to formally request time off regarding ${topic}.\n\n${details}`,
    };
    return `Subject: ${subjectMap[purpose]}\n\n${greet}\n\n${bodyMap[purpose]}\n\n${sign}`;
  }, [purpose, tone, recipient, sender, topic, details]);

  return (
    <ToolGrid>
      <ToolPanel title="Email Builder" subtitle="Reusable template composer — zero server calls">
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Purpose</label><Select value={purpose} onChange={(e) => setPurpose(e.target.value as "request" | "update" | "intro" | "leave")}><option value="request">Request / Approval</option><option value="update">Status Update</option><option value="intro">Introduction</option><option value="leave">Leave Request</option></Select></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Tone</label><Select value={tone} onChange={(e) => setTone(e.target.value as "formal" | "warm" | "concise")}><option value="formal">Formal</option><option value="warm">Warm &amp; Friendly</option><option value="concise">Concise</option></Select></div>
            <Input value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="Recipient Name" />
            <Input value={sender} onChange={(e) => setSender(e.target.value)} placeholder="Your Name" />
          </div>
          <Input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Subject / Topic" />
          <Textarea value={details} onChange={(e) => setDetails(e.target.value)} className="min-h-[96px]" />
        </div>
      </ToolPanel>
      <ToolPanel title="Composed Email" actions={<CopyButton text={email} />}>
        <pre className="whitespace-pre-wrap rounded-xl border border-zinc-200 bg-zinc-50 p-4 font-sans text-xs leading-relaxed dark:border-zinc-800 dark:bg-zinc-950">{email}</pre>
      </ToolPanel>
    </ToolGrid>
  );
}
