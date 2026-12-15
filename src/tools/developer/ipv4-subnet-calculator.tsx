"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

function ipToInt(ip: string): number | null {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) return null;
  let val = 0;
  for (const part of parts) {
    if (!/^\d+$/.test(part)) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    val = (val << 8) | n;
  }
  return val >>> 0;
}

function intToIp(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
}

function intToBinary(n: number): string {
  return [24, 16, 8, 0]
    .map((shift) => ((n >>> shift) & 255).toString(2).padStart(8, "0"))
    .join(".");
}

function classifyIp(ipInt: number): string {
  const first = (ipInt >>> 24) & 255;
  const second = (ipInt >>> 16) & 255;
  if (first === 10) return "Private (RFC 1918 · Class A)";
  if (first === 172 && second >= 16 && second <= 31) return "Private (RFC 1918 · Class B)";
  if (first === 192 && second === 168) return "Private (RFC 1918 · Class C)";
  if (first === 127) return "Loopback (127.0.0.0/8)";
  if (first === 169 && second === 254) return "Link-Local (APIPA)";
  if (first >= 224 && first <= 239) return "Multicast (Class D)";
  if (first < 128) return "Public (Class A)";
  if (first < 192) return "Public (Class B)";
  return "Public (Class C)";
}

export default function Ipv4SubnetCalculatorTool() {
  const [ipStr, setIpStr] = useState("192.168.10.25");
  const [cidr, setCidr] = useState(24);

  const info = useMemo(() => {
    const ip = ipToInt(ipStr);
    if (ip === null) return null;
    const mask = cidr === 0 ? 0 : (~0 << (32 - cidr)) >>> 0;
    const wildcard = ~mask >>> 0;
    const network = (ip & mask) >>> 0;
    const broadcast = (network | wildcard) >>> 0;
    const totalAddresses = Math.pow(2, 32 - cidr);
    const usableHosts = cidr >= 31 ? (cidr === 32 ? 1 : 2) : Math.max(0, totalAddresses - 2);
    const firstUsable = cidr >= 31 ? network : (network + 1) >>> 0;
    const lastUsable = cidr >= 31 ? broadcast : (broadcast - 1) >>> 0;

    return {
      network: `${intToIp(network)}/${cidr}`,
      networkIp: intToIp(network),
      broadcast: intToIp(broadcast),
      netmask: intToIp(mask),
      wildcard: intToIp(wildcard),
      firstUsable: intToIp(firstUsable),
      lastUsable: intToIp(lastUsable),
      totalAddresses: totalAddresses.toLocaleString(),
      usableHosts: usableHosts.toLocaleString(),
      ipClass: classifyIp(ip),
      ipBinary: intToBinary(ip),
      maskBinary: intToBinary(mask),
    };
  }, [ipStr, cidr]);

  const summaryText = info
    ? `CIDR: ${info.network}\nNetmask: ${info.netmask}\nWildcard: ${info.wildcard}\nUsable Range: ${info.firstUsable} - ${info.lastUsable}\nBroadcast: ${info.broadcast}\nUsable Hosts: ${info.usableHosts}`
    : "";

  return (
    <ToolGrid>
      <ToolPanel title="IPv4 Address & CIDR Prefix" subtitle="Instant subnetting, wildcard masks, and binary view">
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                IPv4 Address
              </label>
              <Input
                value={ipStr}
                onChange={(e) => setIpStr(e.target.value)}
                placeholder="192.168.1.1"
                className="font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                CIDR Prefix (/{cidr})
              </label>
              <Select value={String(cidr)} onChange={(e) => setCidr(Number(e.target.value))}>
                {Array.from({ length: 33 }, (_, i) => (
                  <option key={i} value={i}>
                    /{i} ({intToIp(i === 0 ? 0 : (~0 << (32 - i)) >>> 0)})
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {["10.0.0.1/8", "172.16.0.10/16", "192.168.1.50/24", "192.168.10.25/26", "10.20.30.5/30"].map(
              (preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    const [pIp, pCidr] = preset.split("/");
                    setIpStr(pIp);
                    setCidr(Number(pCidr));
                  }}
                  className="rounded-lg border border-zinc-200 px-2.5 py-1 font-mono text-xs text-zinc-600 hover:border-teal-500/40 hover:text-teal-700 dark:border-zinc-800 dark:text-zinc-400 cursor-pointer"
                >
                  {preset}
                </button>
              )
            )}
          </div>

          {!info && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
              Enter a valid IPv4 address (four octets between 0 and 255).
            </p>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Subnet Breakdown"
        actions={info && <CopyButton text={summaryText} />}
      >
        {info && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {[
                ["Network CIDR", info.network],
                ["Subnet Mask", info.netmask],
                ["Broadcast IP", info.broadcast],
                ["Wildcard Mask", info.wildcard],
                ["First Usable IP", info.firstUsable],
                ["Last Usable IP", info.lastUsable],
                ["Usable Hosts", info.usableHosts],
                ["IP Scope", info.ipClass],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg border border-zinc-200 px-3 py-2 dark:border-zinc-800">
                  <p className="text-[11px] text-zinc-500">{k}</p>
                  <p className="mt-0.5 font-mono font-semibold text-zinc-900 dark:text-zinc-100">{v}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 font-mono text-[11px] text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
              <div>IP Bin:   {info.ipBinary}</div>
              <div>Mask Bin: {info.maskBinary}</div>
            </div>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
