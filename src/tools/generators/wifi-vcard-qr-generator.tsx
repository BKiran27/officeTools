"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Wifi, Printer } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton, DownloadButton } from "@/components/ui/action-buttons";
import { downloadBlob, downloadText } from "@/lib/utils";

type Mode = "wifi" | "vcard" | "upi";

export default function WifiVcardQrGeneratorTool() {
  const [mode, setMode] = useState<Mode>("wifi");

  // Wi-Fi
  const [ssid, setSsid] = useState("Office_Guest_WiFi");
  const [wifiPass, setWifiPass] = useState("Welcome@2026");
  const [encryption, setEncryption] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [hidden, setHidden] = useState(false);

  // vCard
  const [fullName, setFullName] = useState("Aarav Mehta");
  const [org, setOrg] = useState("Northstar Consulting");
  const [title, setTitle] = useState("Product Architect");
  const [phone, setPhone] = useState("+91 98765 43210");
  const [email, setEmail] = useState("aarav@northstar.example");
  const [website, setWebsite] = useState("https://northstar.example");

  // UPI
  const [upiId, setUpiId] = useState("merchant@okicici");
  const [payeeName, setPayeeName] = useState("Northstar Studio");
  const [upiAmount, setUpiAmount] = useState("");
  const [upiNote, setUpiNote] = useState("Invoice Payment");

  const [pngUrl, setPngUrl] = useState("");
  const [svgStr, setSvgStr] = useState("");

  const payload = useMemo(() => {
    if (mode === "wifi") {
      const esc = (s: string) => s.replace(/([\\;,:"])/g, "\\$1");
      return `WIFI:T:${encryption};S:${esc(ssid)};P:${encryption === "nopass" ? "" : esc(wifiPass)};H:${hidden ? "true" : "false"};;`;
    }
    if (mode === "vcard") {
      return [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `FN:${fullName}`,
        org ? `ORG:${org}` : "",
        title ? `TITLE:${title}` : "",
        phone ? `TEL;TYPE=CELL:${phone}` : "",
        email ? `EMAIL:${email}` : "",
        website ? `URL:${website}` : "",
        "END:VCARD",
      ]
        .filter(Boolean)
        .join("\n");
    }
    const params = new URLSearchParams({
      pa: upiId.trim(),
      pn: payeeName.trim(),
      cu: "INR",
    });
    if (upiAmount.trim()) params.set("am", upiAmount.trim());
    if (upiNote.trim()) params.set("tn", upiNote.trim());
    return `upi://pay?${params.toString()}`;
  }, [mode, ssid, wifiPass, encryption, hidden, fullName, org, title, phone, email, website, upiId, payeeName, upiAmount, upiNote]);

  useEffect(() => {
    let active = true;
    void (async () => {
      const QRCode = (await import("qrcode")).default;
      const [png, svg] = await Promise.all([
        QRCode.toDataURL(payload, { width: 320, margin: 2 }),
        QRCode.toString(payload, { type: "svg", margin: 2 }),
      ]);
      if (!active) return;
      setPngUrl(png);
      setSvgStr(svg);
    })();
    return () => {
      active = false;
    };
  }, [payload]);

  const printCard = () => {
    if (!pngUrl) return;
    const win = window.open("", "_blank", "width=640,height=720");
    if (!win) return;
    const heading =
      mode === "wifi" ? `Guest Wi-Fi: ${ssid}` : mode === "vcard" ? fullName : `Scan & Pay (${payeeName})`;
    const sub =
      mode === "wifi"
        ? encryption === "nopass"
          ? "Open Network"
          : `Password: ${wifiPass}`
        : mode === "vcard"
          ? `${title}${org ? ` · ${org}` : ""}`
          : `UPI ID: ${upiId}${upiAmount ? ` · ₹${upiAmount}` : ""}`;
    win.document.write(`<!DOCTYPE html><html><body style="font-family:Inter,sans-serif;text-align:center;padding:48px;">
      <div style="border:2px solid #0f766e;border-radius:16px;padding:32px;display:inline-block;max-width:360px;">
        <h1 style="margin:0 0 8px;color:#0f766e;font-size:22px;">${heading.replace(/</g, "&lt;")}</h1>
        <img src="${pngUrl}" style="width:240px;height:240px;margin:16px auto;display:block;" />
        <p style="margin:0;font-size:15px;font-weight:600;">${sub.replace(/</g, "&lt;")}</p>
      </div>
    </body></html>`);
    win.document.close();
    win.print();
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Specialized QR & Contact Builder"
        actions={
          <div className="flex rounded-lg border border-zinc-200 p-0.5 dark:border-zinc-800">
            {(
              [
                ["wifi", "Wi-Fi"],
                ["vcard", "vCard"],
                ["upi", "UPI Pay"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  mode === id
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        }
      >
        {mode === "wifi" ? (
          <div className="space-y-3 text-xs">
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Network Name (SSID)</label>
              <Input value={ssid} onChange={(e) => setSsid(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Security</label>
                <Select value={encryption} onChange={(e) => setEncryption(e.target.value as "WPA" | "WEP" | "nopass")}>
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">No Password</option>
                </Select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Password</label>
                <Input
                  value={wifiPass}
                  disabled={encryption === "nopass"}
                  onChange={(e) => setWifiPass(e.target.value)}
                />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-zinc-600 dark:text-zinc-300 cursor-pointer">
              <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} className="accent-teal-600" />
              <span>Hidden SSID network</span>
            </label>
          </div>
        ) : mode === "vcard" ? (
          <div className="grid gap-3 text-xs sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Full Name</label>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Organization</label>
              <Input value={org} onChange={(e) => setOrg(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Job Title</label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Phone</label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Email</label>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Website</label>
              <Input value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>
          </div>
        ) : (
          <div className="grid gap-3 text-xs sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">UPI ID (VPA)</label>
              <Input value={upiId} onChange={(e) => setUpiId(e.target.value)} className="font-mono" />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Payee Name</label>
              <Input value={payeeName} onChange={(e) => setPayeeName(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Fixed Amount ₹ (optional)</label>
              <Input value={upiAmount} onChange={(e) => setUpiAmount(e.target.value)} placeholder="Leave blank for open amount" />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Note</label>
              <Input value={upiNote} onChange={(e) => setUpiNote(e.target.value)} />
            </div>
          </div>
        )}

        <div className="mt-4">
          <div className="mb-1 flex items-center justify-between text-xs text-zinc-500">
            <span>Encoded Payload</span>
            <CopyButton text={payload} />
          </div>
          <pre className="overflow-x-auto rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 font-mono text-[11px] dark:border-zinc-800 dark:bg-zinc-950">
            {payload}
          </pre>
        </div>
      </ToolPanel>

      <ToolPanel
        title="QR Card Preview"
        actions={
          <div className="flex flex-wrap gap-1.5">
            {mode === "vcard" && (
              <DownloadButton label=".vcf Contact" onDownload={() => downloadText(payload, `${fullName || "contact"}.vcf`)} />
            )}
            {svgStr && (
              <DownloadButton
                label="SVG"
                onDownload={() => downloadBlob(new Blob([svgStr], { type: "image/svg+xml" }), `officetools-${mode}-qr.svg`)}
              />
            )}
            <Button size="sm" onClick={printCard}>
              <Printer className="h-3.5 w-3.5" />
              <span>Print Card</span>
            </Button>
          </div>
        }
      >
        <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-200 bg-white p-6 text-zinc-900">
          <Wifi className="mb-1 h-5 w-5 text-teal-700" />
          <p className="text-sm font-bold">
            {mode === "wifi" ? `Wi-Fi: ${ssid}` : mode === "vcard" ? fullName : payeeName}
          </p>
          {pngUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={pngUrl} alt="QR preview" className="my-3 h-52 w-52 rounded-lg border border-zinc-100" />
          )}
          <p className="font-mono text-xs text-zinc-500">
            {mode === "wifi"
              ? encryption === "nopass"
                ? "Open Network"
                : `Pass: ${wifiPass}`
              : mode === "vcard"
                ? phone || email
                : upiId}
          </p>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
