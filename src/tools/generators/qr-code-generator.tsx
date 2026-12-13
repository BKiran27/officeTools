"use client";

import React, { useEffect, useState } from "react";
import { QrCode } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DownloadButton } from "@/components/ui/action-buttons";
import { downloadBlob, downloadText } from "@/lib/utils";

export default function QrCodeGeneratorTool() {
  const [preset, setPreset] = useState<"text" | "wifi" | "email">("text");
  const [textVal, setTextVal] = useState("https://officetools.app");
  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPass, setWifiPass] = useState("");
  const [wifiAuth, setWifiAuth] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [emailTo, setEmailTo] = useState("");
  const [emailSub, setEmailSub] = useState("");

  const [fgColor, setFgColor] = useState("#09090B");
  const [bgColor, setBgColor] = useState("#FFFFFF");
  const [size, setSize] = useState(512);
  const [ecLevel, setEcLevel] = useState<"L" | "M" | "Q" | "H">("M");

  const [svgMarkup, setSvgMarkup] = useState("");
  const [pngUrl, setPngUrl] = useState("");

  const payload =
    preset === "wifi"
      ? `WIFI:T:${wifiAuth};S:${wifiSsid};P:${wifiPass};;`
      : preset === "email"
        ? `mailto:${emailTo}?subject=${encodeURIComponent(emailSub)}`
        : textVal;

  useEffect(() => {
    let active = true;
    const build = async () => {
      if (!payload.trim()) {
        setSvgMarkup("");
        setPngUrl("");
        return;
      }

      const QRCode = (await import("qrcode")).default;
      const [svg, pngDataUrl] = await Promise.all([
        QRCode.toString(payload, {
          type: "svg",
          errorCorrectionLevel: ecLevel,
          margin: 2,
          color: { dark: fgColor, light: bgColor },
        }),
        QRCode.toDataURL(payload, {
          width: size,
          errorCorrectionLevel: ecLevel,
          margin: 2,
          color: { dark: fgColor, light: bgColor },
        }),
      ]);

      if (active) {
        setSvgMarkup(svg);
        setPngUrl(pngDataUrl);
      }
    };

    build().catch(() => {
      if (active) {
        setSvgMarkup("");
        setPngUrl("");
      }
    });
    return () => {
      active = false;
    };
  }, [payload, fgColor, bgColor, size, ecLevel]);

  const downloadPng = async () => {
    if (!pngUrl) return;
    const res = await fetch(pngUrl);
    const blob = await res.blob();
    downloadBlob(blob, "qrcode.png");
  };

  return (
    <ToolGrid>
      <ToolPanel title="QR Content & Styling" subtitle="URLs, text, Wi-Fi, or email">
        <div className="space-y-4">
          <Tabs value={preset} onValueChange={(v) => setPreset(v as typeof preset)}>
            <TabsList>
              <TabsTrigger value="text">URL / Text</TabsTrigger>
              <TabsTrigger value="wifi">Wi-Fi Network</TabsTrigger>
              <TabsTrigger value="email">Email</TabsTrigger>
            </TabsList>

            <TabsContent value="text">
              <Textarea
                value={textVal}
                onChange={(e) => setTextVal(e.target.value)}
                placeholder="Enter URL or text..."
                className="min-h-[110px] font-mono text-sm"
                aria-label="QR code text or URL"
              />
            </TabsContent>

            <TabsContent value="wifi" className="space-y-3">
              <Input
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                placeholder="Network Name (SSID)"
              />
              <Input
                value={wifiPass}
                onChange={(e) => setWifiPass(e.target.value)}
                placeholder="Wi-Fi Password"
                disabled={wifiAuth === "nopass"}
              />
              <Select
                value={wifiAuth}
                onChange={(e) => setWifiAuth(e.target.value as typeof wifiAuth)}
              >
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Open (No Password)</option>
              </Select>
            </TabsContent>

            <TabsContent value="email" className="space-y-3">
              <Input
                type="email"
                value={emailTo}
                onChange={(e) => setEmailTo(e.target.value)}
                placeholder="recipient@example.com"
              />
              <Input
                value={emailSub}
                onChange={(e) => setEmailSub(e.target.value)}
                placeholder="Email Subject"
              />
            </TabsContent>
          </Tabs>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="qr-fg" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Foreground Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="qr-fg"
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="h-10 w-12 cursor-pointer rounded-lg border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900"
                />
                <Input value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="font-mono text-xs" />
              </div>
            </div>
            <div>
              <label htmlFor="qr-bg" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Background Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="qr-bg"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-10 w-12 cursor-pointer rounded-lg border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900"
                />
                <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="font-mono text-xs" />
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="qr-size" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                PNG Resolution
              </label>
              <Select id="qr-size" value={size} onChange={(e) => setSize(Number(e.target.value))}>
                <option value={256}>256 × 256 px</option>
                <option value={512}>512 × 512 px</option>
                <option value={1024}>1024 × 1024 px</option>
              </Select>
            </div>
            <div>
              <label htmlFor="qr-ec" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Error Correction
              </label>
              <Select id="qr-ec" value={ecLevel} onChange={(e) => setEcLevel(e.target.value as typeof ecLevel)}>
                <option value="L">Low (7%)</option>
                <option value="M">Medium (15%)</option>
                <option value="Q">Quartile (25%)</option>
                <option value="H">High (30%)</option>
              </Select>
            </div>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="QR Code Preview"
        subtitle="Crisp vector SVG & high-res PNG"
        actions={
          svgMarkup && (
            <div className="flex items-center gap-2">
              <DownloadButton variant="primary" label="Download PNG" onDownload={downloadPng} />
              <DownloadButton
                label="Download SVG"
                onDownload={() => downloadText(svgMarkup, "qrcode.svg", "image/svg+xml")}
              />
            </div>
          )
        }
      >
        {!pngUrl ? (
          <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
            <QrCode className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm text-zinc-500">Enter text or URL on the left to generate a QR code.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-4 py-4">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pngUrl} alt="Generated QR code" className="h-60 w-60 object-contain" />
            </div>
            <p className="max-w-xs truncate font-mono text-xs text-zinc-500 dark:text-zinc-400">
              {payload}
            </p>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
