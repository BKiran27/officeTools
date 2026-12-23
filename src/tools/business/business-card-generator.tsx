"use client";

import React, { useEffect, useState } from "react";
import { Printer } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const THEMES = {
  teal: { bg: "#0f766e", fg: "#ffffff", accent: "#99f6e4" },
  obsidian: { bg: "#09090b", fg: "#fafafa", accent: "#14b8a6" },
  crisp: { bg: "#ffffff", fg: "#09090b", accent: "#0f766e" },
};

export default function BusinessCardGeneratorTool() {
  const [name, setName] = useState("Aarav Mehta");
  const [title, setTitle] = useState("Founder & Director");
  const [company, setCompany] = useState("Northstar Systems");
  const [phone, setPhone] = useState("+91 98765 43210");
  const [email, setEmail] = useState("aarav@northstar.example");
  const [website, setWebsite] = useState("northstar.example");
  const [themeKey, setThemeKey] = useState<keyof typeof THEMES>("obsidian");
  const [qrUrl, setQrUrl] = useState("");

  useEffect(() => {
    let active = true;
    const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nORG:${company}\nTITLE:${title}\nTEL:${phone}\nEMAIL:${email}\nURL:${website}\nEND:VCARD`;
    void import("qrcode").then((QRCode) => QRCode.default.toDataURL(vcard, { width: 120, margin: 1 }).then((u) => { if (active) setQrUrl(u); }));
    return () => { active = false; };
  }, [name, title, company, phone, email, website]);

  const t = THEMES[themeKey];

  return (
    <ToolGrid>
      <ToolPanel title="Card Details" subtitle="Includes scannable vCard QR code">
        <div className="grid gap-3 text-xs sm:grid-cols-2">
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Name</label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Title</label><Input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Company</label><Input value={company} onChange={(e) => setCompany(e.target.value)} /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Theme</label><Select value={themeKey} onChange={(e) => setThemeKey(e.target.value as keyof typeof THEMES)}><option value="obsidian">Obsidian Dark</option><option value="teal">Teal Brand</option><option value="crisp">Minimal White</option></Select></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Phone</label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Email</label><Input value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div className="sm:col-span-2"><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Website</label><Input value={website} onChange={(e) => setWebsite(e.target.value)} /></div>
        </div>
      </ToolPanel>

      <ToolPanel title="Card Preview (3.5 × 2 in)" actions={<Button size="sm" onClick={() => window.print()}><Printer className="h-3.5 w-3.5" /><span>Print Card</span></Button>}>
        <div className="mx-auto flex h-[200px] w-full max-w-[350px] items-center justify-between rounded-2xl border border-zinc-200 p-6 shadow-lg" style={{ background: t.bg, color: t.fg }}>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: t.accent }}>{company}</p>
            <p className="mt-2 text-lg font-bold leading-tight">{name}</p>
            <p className="text-xs opacity-80">{title}</p>
            <div className="mt-4 space-y-0.5 text-[11px] opacity-85 font-mono">
              <p>{phone}</p>
              <p>{email}</p>
              <p>{website}</p>
            </div>
          </div>
          {qrUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={qrUrl} alt="vCard QR" className="h-20 w-20 rounded-lg bg-white p-1" />
          )}
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
