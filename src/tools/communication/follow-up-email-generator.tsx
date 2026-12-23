"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

export default function FollowUpEmailGeneratorTool() {
  const [scenario, setScenario] = useState<"interview" | "quote" | "meeting" | "cold">("quote");
  const [recipient, setRecipient] = useState("Rohan");
  const [context, setContext] = useState("our proposal sent on Monday");
  const [sender, setSender] = useState("Aarav Mehta");

  const email = useMemo(() => {
    const map = {
      interview: `Subject: Following up on our interview\n\nHi ${recipient},\n\nThank you again for taking the time to speak about the role (${context}). I remain very excited about the opportunity and would be happy to share any additional details.\n\nBest regards,\n${sender}`,
      quote: `Subject: Checking in on ${context}\n\nHi ${recipient},\n\nJust floating this to the top of your inbox — did you have a chance to review ${context}? Happy to hop on a quick call if you have questions.\n\nBest,\n${sender}`,
      meeting: `Subject: Quick follow-up from our meeting\n\nHi ${recipient},\n\nThanks for connecting regarding ${context}. Let me know if you'd like us to adjust the timeline or confirm next steps.\n\nRegards,\n${sender}`,
      cold: `Subject: Quick follow-up: ${context}\n\nHi ${recipient},\n\nSharing a brief follow-up on my earlier note about ${context}. If this isn't a priority right now, feel free to let me know.\n\nThanks,\n${sender}`,
    };
    return map[scenario];
  }, [scenario, recipient, context, sender]);

  return (
    <ToolGrid>
      <ToolPanel title="Follow-up Details">
        <div className="space-y-3 text-xs">
          <Select value={scenario} onChange={(e) => setScenario(e.target.value as "interview" | "quote" | "meeting" | "cold")}>
            <option value="quote">Quotation / Proposal Follow-up</option>
            <option value="interview">Job Interview Follow-up</option>
            <option value="meeting">Post-Meeting Follow-up</option>
            <option value="cold">Gentle Outreach Follow-up</option>
          </Select>
          <Input value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="Recipient Name" />
          <Input value={context} onChange={(e) => setContext(e.target.value)} placeholder="Context (e.g. proposal sent Monday)" />
          <Input value={sender} onChange={(e) => setSender(e.target.value)} placeholder="Your Name" />
        </div>
      </ToolPanel>
      <ToolPanel title="Ready-to-Send Follow-up" actions={<CopyButton text={email} />}>
        <pre className="whitespace-pre-wrap rounded-xl border border-zinc-200 bg-zinc-50 p-4 font-sans text-xs leading-relaxed dark:border-zinc-800 dark:bg-zinc-950">{email}</pre>
      </ToolPanel>
    </ToolGrid>
  );
}
