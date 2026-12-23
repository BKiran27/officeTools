"use client";

import React, { useRef, useState } from "react";
import { ImagePlus, Printer } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const THEMES = {
  teal: { header: "#0f766e", accent: "#14b8a6", light: "#f0fdfa" },
  slate: { header: "#0f172a", accent: "#334155", light: "#f8fafc" },
  indigo: { header: "#312e81", accent: "#6366f1", light: "#eef2ff" },
};

export default function EmployeeIdCardGeneratorTool() {
  const [company, setCompany] = useState("Northstar Systems");
  const [name, setName] = useState("Aarav Mehta");
  const [empId, setEmpId] = useState("NS-1042");
  const [dept, setDept] = useState("Engineering");
  const [designation, setDesignation] = useState("Senior Developer");
  const [joiningDate, setJoiningDate] = useState("2024-06-15");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [phone, setPhone] = useState("+91 98765 43210");
  const [address, setAddress] = useState("120 MG Road, Bengaluru 560001");
  const [themeKey, setThemeKey] = useState<keyof typeof THEMES>("teal");
  const [photoUrl, setPhotoUrl] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const photoRef = useRef<HTMLInputElement>(null);
  const logoRef = useRef<HTMLInputElement>(null);

  const theme = THEMES[themeKey];

  const handleImg = (e: React.ChangeEvent<HTMLInputElement>, setter: (s: string) => void) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === "string") setter(reader.result); };
    reader.readAsDataURL(f);
    e.target.value = "";
  };

  const printCards = () => {
    const win = window.open("", "_blank", "width=820,height=640");
    if (!win) return;
    const esc = (s: string) => s.replace(/</g, "&lt;");
    win.document.write(`<!DOCTYPE html><html><head><title>${esc(empId)} ID Card</title>
<style>body{font-family:Inter,system-ui,sans-serif;display:flex;gap:32px;justify-content:center;padding:48px;background:#fff;}
.card{width:240px;height:380px;border:1px solid #d4d4d8;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;background:#fff;}</style>
</head><body>
<div class="card">
  <div>
    <div style="background:${theme.header};color:#fff;padding:16px;text-align:center;">
      ${logoUrl ? `<img src="${logoUrl}" style="max-height:24px;margin:0 auto 6px;display:block;"/>` : ""}
      <strong style="font-size:14px;">${esc(company)}</strong>
    </div>
    <div style="text-align:center;padding:18px 16px 8px;">
      ${photoUrl ? `<img src="${photoUrl}" style="width:92px;height:92px;border-radius:50%;object-fit:cover;border:3px solid ${theme.accent};margin:0 auto;display:block;"/>` : `<div style="width:92px;height:92px;border-radius:50%;background:${theme.light};border:3px solid ${theme.accent};margin:0 auto;display:flex;align-items:center;justify-content:center;color:${theme.header};font-weight:700;font-size:28px;">${esc(name.slice(0, 1))}</div>`}
      <h2 style="margin:12px 0 2px;font-size:17px;">${esc(name)}</h2>
      <p style="margin:0;color:${theme.header};font-size:12px;font-weight:600;">${esc(designation)}</p>
      <p style="margin:4px 0 0;font-size:11px;color:#52525b;">${esc(dept)}</p>
    </div>
  </div>
  <div style="background:${theme.light};padding:12px 16px;font-size:11px;border-top:2px solid ${theme.accent};">
    <div><strong>ID:</strong> ${esc(empId)}</div>
    <div><strong>Joined:</strong> ${esc(joiningDate)}</div>
    <div><strong>Blood:</strong> ${esc(bloodGroup)}</div>
  </div>
</div>
<div class="card" style="padding:20px;box-sizing:border-box;">
  <div>
    <div style="border-bottom:2px solid ${theme.accent};padding-bottom:8px;font-weight:700;color:${theme.header};font-size:13px;">EMPLOYEE INFORMATION</div>
    <p style="font-size:11px;margin:14px 0 4px;color:#52525b;">Emergency Contact</p>
    <p style="font-size:12px;font-weight:600;margin:0;">${esc(phone)}</p>
    <p style="font-size:11px;margin:14px 0 4px;color:#52525b;">Office Address</p>
    <p style="font-size:11px;margin:0;">${esc(address)}</p>
  </div>
  <div style="font-size:10px;color:#71717a;border-top:1px solid #e4e4e7;padding-top:10px;text-align:center;">
    This card is the property of ${esc(company)}. If found, please return to HR.
  </div>
</div>
</body></html>`);
    win.document.close();
    win.print();
  };

  return (
    <ToolGrid>
      <ToolPanel title="Employee ID Details" subtitle="Front & Back printable badge designer (100% local)">
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-2">
            <input ref={photoRef} type="file" accept="image/*" className="sr-only" onChange={(e) => handleImg(e, setPhotoUrl)} />
            <input ref={logoRef} type="file" accept="image/*" className="sr-only" onChange={(e) => handleImg(e, setLogoUrl)} />
            <Button size="sm" variant="outline" onClick={() => photoRef.current?.click()}>
              <ImagePlus className="h-3.5 w-3.5" /><span>{photoUrl ? "Change Photo" : "Upload Photo"}</span>
            </Button>
            <Button size="sm" variant="outline" onClick={() => logoRef.current?.click()}>
              <ImagePlus className="h-3.5 w-3.5" /><span>{logoUrl ? "Change Logo" : "Upload Logo"}</span>
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Company</label><Input value={company} onChange={(e) => setCompany(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Card Theme</label><Select value={themeKey} onChange={(e) => setThemeKey(e.target.value as keyof typeof THEMES)}><option value="teal">Teal Executive</option><option value="slate">Slate Dark</option><option value="indigo">Indigo Corporate</option></Select></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Employee Name</label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Employee ID</label><Input value={empId} onChange={(e) => setEmpId(e.target.value)} className="font-mono" /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Department</label><Input value={dept} onChange={(e) => setDept(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Designation</label><Input value={designation} onChange={(e) => setDesignation(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Joining Date</label><Input type="date" value={joiningDate} onChange={(e) => setJoiningDate(e.target.value)} className="font-mono" /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Blood Group</label><Input value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Emergency Contact</label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Office Address</label><Input value={address} onChange={(e) => setAddress(e.target.value)} /></div>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Front & Back Preview" actions={<Button size="sm" onClick={printCards}><Printer className="h-3.5 w-3.5" /><span>Print / Save PDF</span></Button>}>
        <div className="flex flex-wrap justify-center gap-4">
          <div className="flex h-[340px] w-[216px] flex-col justify-between overflow-hidden rounded-xl border border-zinc-200 bg-white text-zinc-900 shadow-sm">
            <div>
              <div className="p-3.5 text-center text-white" style={{ background: theme.header }}>
                {logoUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={logoUrl} alt="Logo" className="mx-auto mb-1 max-h-5" />
                )}
                <p className="text-xs font-bold">{company}</p>
              </div>
              <div className="px-3 pt-4 text-center">
                {photoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={photoUrl} alt={name} className="mx-auto h-20 w-20 rounded-full object-cover" style={{ border: `3px solid ${theme.accent}` }} />
                ) : (
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full text-2xl font-bold" style={{ background: theme.light, color: theme.header, border: `3px solid ${theme.accent}` }}>
                    {name.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <p className="mt-2.5 text-sm font-bold">{name}</p>
                <p className="text-[11px] font-semibold" style={{ color: theme.header }}>{designation}</p>
                <p className="text-[10px] text-zinc-500">{dept}</p>
              </div>
            </div>
            <div className="px-3.5 py-2.5 text-[10px]" style={{ background: theme.light, borderTop: `2px solid ${theme.accent}` }}>
              <p><strong>ID:</strong> {empId}</p>
              <p><strong>Joined:</strong> {joiningDate} · <strong>Blood:</strong> {bloodGroup}</p>
            </div>
          </div>

          <div className="flex h-[340px] w-[216px] flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 text-zinc-900 shadow-sm">
            <div className="text-[11px]">
              <p className="border-b-2 pb-1.5 text-xs font-bold" style={{ borderColor: theme.accent, color: theme.header }}>BACK DETAILS</p>
              <p className="mt-3 text-[10px] text-zinc-500">Emergency Contact</p>
              <p className="font-mono font-semibold">{phone}</p>
              <p className="mt-3 text-[10px] text-zinc-500">Office Address</p>
              <p>{address}</p>
            </div>
            <p className="border-t border-zinc-200 pt-2 text-center text-[9px] text-zinc-500">
              Property of {company}. If found, please return to HR.
            </p>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
