"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

export default function ThankYouEmailGeneratorTool() {
  const [occasion, setOccasion] = useState<"interview" | "client" | "referral" | "team">("interview");
  const [recipient, setRecipient] = useState("Priya");
  const [detail, setDetail] = useState("the Senior Product discussion");
  const [sender, setSender] = useState("Aarav Mehta");

  const email = useMemo(() => {
    const map = {
      interview: `Subject: Thank you for speaking with me!\n\nHi ${recipient},\n\nThank you so much for your time during ${detail}. I really enjoyed learning about the team's goals and look forward to the next steps.\n\nWarm regards,\n${sender}`,
      client: `Subject: Thank you for partnering with us\n\nHi ${recipient},\n\nThank you for trusting us with ${detail}. We're excited to deliver great results and are here anytime you need support.\n\nBest regards,\n${sender}`,
      referral: `Subject: Thank you for the introduction!\n\nHi ${recipient},\n\nI truly appreciate you connecting me regarding ${detail}. Your kindness and support mean a lot.\n\nGratefully,\n${sender}`,
      team: `Subject: Huge thank you for ${detail}\n\nHi ${recipient},\n\nI just wanted to send a quick note of appreciation for your incredible effort on ${detail}. It made a real difference for the whole team.\n\nCheers,\n${sender}`,
    };
    return map[occasion];
  }, [occasion, recipient, detail, sender]);

  return (
    <ToolGrid>
      <ToolPanel title="Thank You Email Settings">
        <div className="space-y-3 text-xs">
          <Select value={occasion} onChange={(e) => setOccasion(e.target.value as "interview" | "client" | "referral" | "team")}>
            <option value="interview">After an Interview</option>
            <option value="client">New Client / Order</option>
            <option value="referral">Referral / Introduction</option>
            <option value="team">Team Appreciation</option>
          </Select>
          <Input value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="Recipient" />
          <Input value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="Specific detail" />
          <Input value={sender} onChange={(e) => setSender(e.target.value)} placeholder="Your Name" />
        </div>
      </ToolPanel>
      <ToolPanel title="Composed Thank You Note" actions={<CopyButton text={email} />}>
        <pre className="whitespace-pre-wrap rounded-xl border border-zinc-200 bg-zinc-50 p-4 font-sans text-xs leading-relaxed dark:border-zinc-800 dark:bg-zinc-950">{email}</pre>
      </ToolPanel>
    </ToolGrid>
  );
}
