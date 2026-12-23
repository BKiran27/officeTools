"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { CopyButton, DownloadButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

export default function EmailSignatureGeneratorTool() {
  const [name, setName] = useState("Aarav Mehta");
  const [role, setRole] = useState("Product Manager");
  const [company, setCompany] = useState("Northstar Systems");
  const [phone, setPhone] = useState("+91 98765 43210");
  const [email, setEmail] = useState("aarav@northstar.example");
  const [website, setWebsite] = useState("https://northstar.example");
  const [accent, setAccent] = useState("#0f766e");

  const html = useMemo(() => {
    const e = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    return `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,sans-serif;color:#18181b;line-height:1.45;">
  <tr>
    <td style="padding-right:14px;border-right:3px solid ${accent};">
      <div style="font-size:16px;font-weight:700;color:#09090b;">${e(name)}</div>
      <div style="font-size:13px;color:${accent};font-weight:600;">${e(role)}</div>
      <div style="font-size:12px;color:#52525b;">${e(company)}</div>
    </td>
    <td style="padding-left:14px;font-size:12px;color:#3f3f46;">
      <div>${e(phone)}</div>
      <div><a href="mailto:${e(email)}" style="color:${accent};text-decoration:none;">${e(email)}</a></div>
      <div><a href="${e(website)}" style="color:${accent};text-decoration:none;">${e(website.replace(/^https?:\/\//, ""))}</a></div>
    </td>
  </tr>
</table>`;
  }, [name, role, company, phone, email, website, accent]);

  return (
    <ToolGrid>
      <ToolPanel title="Signature Details" subtitle="Gmail, Outlook & Apple Mail compatible HTML table">
        <div className="grid gap-3 text-xs sm:grid-cols-2">
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Full Name</label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Title / Role</label><Input value={role} onChange={(e) => setRole(e.target.value)} /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Company</label><Input value={company} onChange={(e) => setCompany(e.target.value)} /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Accent Color</label><Input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="h-9 p-1" /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Phone</label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Email</label><Input value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div className="sm:col-span-2"><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Website URL</label><Input value={website} onChange={(e) => setWebsite(e.target.value)} /></div>
        </div>
      </ToolPanel>

      <ToolPanel title="Live Preview & HTML" actions={<><CopyButton text={html} label="Copy HTML" /><DownloadButton label="Save .html" onDownload={() => downloadText(html, "email-signature.html")} /></>}>
        <div className="space-y-4">
          <div className="rounded-xl border border-zinc-200 bg-white p-6" dangerouslySetInnerHTML={{ __html: html }} />
          <pre className="max-h-48 overflow-auto rounded-xl border border-zinc-200 bg-zinc-50 p-3 font-mono text-[11px] dark:border-zinc-800 dark:bg-zinc-950">{html}</pre>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
