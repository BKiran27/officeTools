"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Textarea } from "@/components/ui/input";
import { CopyButton, ResetButton } from "@/components/ui/action-buttons";

const SAMPLE_HL7 = `MSH|^~\\&|EHR|CLINIC|LAB|HOSP|202612151030||ORM^O01|MSG0001|P|2.5
PID|1||100234^^^HOSP||DOE^JANE||19920514|F
PV1|1|O|OPD^101^A
ORC|NW|ORD9981
OBR|1|ORD9981||CBC^Complete Blood Count`;

const X12_NAMES: Record<string, string> = {
  ISA: "Interchange Control Header",
  GS: "Functional Group Header",
  ST: "Transaction Set Header",
  BEG: "Beginning Segment for Purchase Order",
  PO1: "Baseline Item Data",
  CTT: "Transaction Totals",
  SE: "Transaction Set Trailer",
  GE: "Functional Group Trailer",
  IEA: "Interchange Control Trailer",
};

const HL7_NAMES: Record<string, string> = {
  MSH: "Message Header",
  PID: "Patient Identification",
  PV1: "Patient Visit",
  ORC: "Common Order",
  OBR: "Observation Request",
  OBX: "Observation / Result",
  EVN: "Event Type",
};

export default function EdiHl7ViewerTool() {
  const [raw, setRaw] = useState(SAMPLE_HL7);

  const parsed = useMemo(() => {
    const trimmed = raw.trim();
    if (!trimmed) return { format: "Unknown", segments: [] as { id: string; desc: string; fields: string[] }[] };

    const isX12 = trimmed.startsWith("ISA");
    const isHl7 = trimmed.startsWith("MSH");

    if (isX12) {
      const elemSep = trimmed[3] || "*";
      const segTerm = trimmed.includes("~") ? "~" : "\n";
      const segs = trimmed
        .split(segTerm)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((seg) => {
          const parts = seg.split(elemSep);
          const id = parts[0] || "";
          return { id, desc: X12_NAMES[id] || "EDI Segment", fields: parts.slice(1) };
        });
      return { format: "ANSI X12 EDI", segments: segs };
    }

    const lines = trimmed.split(/\r?\n/).filter(Boolean);
    const sep = isHl7 && trimmed[3] ? trimmed[3] : "|";
    const segs = lines.map((line) => {
      const parts = line.split(sep);
      const id = parts[0] || "";
      return { id, desc: HL7_NAMES[id] || X12_NAMES[id] || "Segment", fields: parts.slice(1) };
    });

    return { format: isHl7 ? "HL7 v2" : "Delimited Message", segments: segs };
  }, [raw]);

  return (
    <ToolGrid>
      <ToolPanel
        title="EDI X12 or HL7 Message"
        subtitle={`Detected: ${parsed.format}`}
        actions={<ResetButton onReset={() => setRaw("")} disabled={!raw} />}
      >
        <Textarea
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          placeholder="Paste HL7 v2 (MSH|...) or X12 EDI (ISA*...) message..."
          className="min-h-[340px] font-mono text-xs leading-relaxed"
        />
      </ToolPanel>

      <ToolPanel
        title="Parsed Segment Inspector"
        subtitle={`${parsed.segments.length} segment(s)`}
        actions={<CopyButton text={JSON.stringify(parsed.segments, null, 2)} label="Copy JSON" />}
      >
        <div className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
          {parsed.segments.length === 0 ? (
            <p className="py-12 text-center text-sm text-zinc-500">Paste an HL7 or EDI payload on the left.</p>
          ) : (
            parsed.segments.map((seg, i) => (
              <div key={`${seg.id}-${i}`} className="rounded-xl border border-zinc-200 p-3 text-xs dark:border-zinc-800">
                <div className="mb-2 flex items-center justify-between">
                  <span className="rounded bg-teal-50 px-2 py-0.5 font-mono font-bold text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                    {seg.id}
                  </span>
                  <span className="text-zinc-500">{seg.desc}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {seg.fields.map((f, fIdx) => (
                    <span
                      key={fIdx}
                      className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] dark:border-zinc-800 dark:bg-zinc-950"
                    >
                      <span className="text-zinc-400">{fIdx + 1}:</span> {f || "∅"}
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
