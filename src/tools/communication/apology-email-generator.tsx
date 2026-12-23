"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

export default function ApologyEmailGeneratorTool() {
  const [scenario, setScenario] = useState<"delay" | "billing" | "missed" | "typo">("delay");
  const [recipient, setRecipient] = useState("Rohan");
  const [issue, setIssue] = useState("the delayed delivery of your report");
  const [fix, setFix] = useState("we have prioritized it and will deliver the final file by 5:00 PM today");
  const [sender, setSender] = useState("Aarav Mehta");

  const email = useMemo(() => {
    const subj = {
      delay: "Apologies for the delay",
      billing: "Correction & apology regarding your invoice",
      missed: "Sorry we missed our connection",
      typo: "Quick correction on our previous email",
    };
    return `Subject: ${subj[scenario]}\n\nHi ${recipient},\n\nPlease accept my sincere apologies for ${issue}. I understand the inconvenience this may have caused.\n\nTo make this right, ${fix}.\n\nThank you for your patience and understanding.\n\nBest regards,\n${sender}`;
  }, [scenario, recipient, issue, fix, sender]);

  return (
    <ToolGrid>
      <ToolPanel title="Apology & Resolution">
        <div className="space-y-3 text-xs">
          <Select value={scenario} onChange={(e) => setScenario(e.target.value as "delay" | "billing" | "missed" | "typo")}>
            <option value="delay">Delayed Delivery / Deadline</option>
            <option value="billing">Billing / Invoice Error</option>
            <option value="missed">Missed Meeting / Call</option>
            <option value="typo">Miscommunication / Correction</option>
          </Select>
          <Input value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="Recipient" />
          <Input value={issue} onChange={(e) => setIssue(e.target.value)} placeholder="What happened" />
          <Input value={fix} onChange={(e) => setFix(e.target.value)} placeholder="How you are fixing it" />
          <Input value={sender} onChange={(e) => setSender(e.target.value)} placeholder="Your Name" />
        </div>
      </ToolPanel>
      <ToolPanel title="Ready-to-Send Apology Email" actions={<CopyButton text={email} />}>
        <pre className="whitespace-pre-wrap rounded-xl border border-zinc-200 bg-zinc-50 p-4 font-sans text-xs leading-relaxed dark:border-zinc-800 dark:bg-zinc-950">{email}</pre>
      </ToolPanel>
    </ToolGrid>
  );
}
