"use client";

import React, { useState } from "react";
import { Printer } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function DeliveryChallanGeneratorTool() {
  const [challanNo, setChallanNo] = useState("DC-26-27/008");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [copyType, setCopyType] = useState("ORIGINAL FOR CONSIGNEE");
  const [consignor, setConsignor] = useState("Northstar Logistics Pvt. Ltd.");
  const [consignorGstin, setConsignorGstin] = useState("29ABCDE1234F1Z5");
  const [consignee, setConsignee] = useState("Metro Warehouse Co.");
  const [consigneeGstin, setConsigneeGstin] = useState("27XYZAB5678G1Z2");
  const [vehicleNo, setVehicleNo] = useState("KA-01-AB-4321");
  const [reason, setReason] = useState("Job Work / Stock Transfer");
  const [itemsText, setItemsText] = useState("8471 | Industrial Printer | 4 Nos | ₹18,000");

  return (
    <ToolGrid>
      <ToolPanel title="Delivery Challan Details" subtitle="CGST Rule 55 format (GSTIN, HSN, Vehicle & Copy label)">
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-3 gap-2">
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Challan #</label><Input value={challanNo} onChange={(e) => setChallanNo(e.target.value)} className="font-mono" /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Date</label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="font-mono" /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Copy Label</label><Select value={copyType} onChange={(e) => setCopyType(e.target.value)}><option>ORIGINAL FOR CONSIGNEE</option><option>DUPLICATE FOR TRANSPORTER</option><option>TRIPLICATE FOR CONSIGNOR</option></Select></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input value={consignor} onChange={(e) => setConsignor(e.target.value)} placeholder="Consignor Name" />
            <Input value={consignorGstin} onChange={(e) => setConsignorGstin(e.target.value)} placeholder="Consignor GSTIN" className="font-mono" />
            <Input value={consignee} onChange={(e) => setConsignee(e.target.value)} placeholder="Consignee Name" />
            <Input value={consigneeGstin} onChange={(e) => setConsigneeGstin(e.target.value)} placeholder="Consignee GSTIN" className="font-mono" />
            <Input value={vehicleNo} onChange={(e) => setVehicleNo(e.target.value)} placeholder="Vehicle / E-way Ref" className="font-mono" />
            <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for transport" />
          </div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Items (HSN | Description | Qty | Value)</label><Textarea value={itemsText} onChange={(e) => setItemsText(e.target.value)} className="min-h-[80px] font-mono text-xs" /></div>
        </div>
      </ToolPanel>

      <ToolPanel title="Challan Preview" actions={<Button size="sm" onClick={() => window.print()}><Printer className="h-3.5 w-3.5" /><span>Print / PDF</span></Button>}>
        <div className="rounded-xl border border-zinc-200 bg-white p-5 text-xs text-zinc-900">
          <div className="flex items-start justify-between border-b-2 border-teal-700 pb-3">
            <div><p className="text-base font-bold text-teal-700">DELIVERY CHALLAN</p><p className="font-mono text-[11px] text-zinc-500">#{challanNo} · {date}</p></div>
            <span className="rounded border border-teal-600 px-2 py-0.5 text-[10px] font-semibold text-teal-700">{copyType}</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-4">
            <div><p className="text-[10px] font-semibold uppercase text-zinc-400">Consignor</p><p className="font-bold">{consignor}</p><p className="font-mono text-[11px]">GSTIN: {consignorGstin}</p></div>
            <div><p className="text-[10px] font-semibold uppercase text-zinc-400">Consignee</p><p className="font-bold">{consignee}</p><p className="font-mono text-[11px]">GSTIN: {consigneeGstin}</p></div>
          </div>
          <p className="mt-3 text-[11px] text-zinc-600"><strong>Vehicle:</strong> {vehicleNo} · <strong>Reason:</strong> {reason}</p>
          <pre className="mt-3 whitespace-pre-wrap rounded-lg border border-zinc-200 bg-zinc-50 p-3 font-mono text-[11px]">{itemsText}</pre>
          <p className="mt-3 text-[10px] text-zinc-500">Not a Tax Invoice. Goods moved for stated purpose only. Verify applicability under current GST rules.</p>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
