"use client";

import React, { useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Switch } from "@/components/ui/switch";
import { DownloadButton } from "@/components/ui/action-buttons";
import { downloadCsvFile, exportWorkbookXlsx } from "@/lib/spreadsheet-utils";

const OPTIONAL_FIELDS = [
  { key: "email", label: "Work Email", sample: "aarav@company.example" },
  { key: "phone", label: "Phone", sample: "+91 98765 43210" },
  { key: "joining", label: "Joining Date", sample: "2024-06-15" },
  { key: "ctc", label: "Annual CTC", sample: "1200000" },
  { key: "pan", label: "PAN (India)", sample: "ABCDE1234F" },
  { key: "uan", label: "UAN / PF Number", sample: "100123456789" },
  { key: "bank", label: "Bank Account / IFSC", sample: "HDFC0001234" },
];

export default function EmployeeDatabaseTemplateTool() {
  const [enabled, setEnabled] = useState<Record<string, boolean>>({
    email: true,
    phone: true,
    joining: true,
    ctc: true,
    pan: false,
    uan: false,
    bank: false,
  });

  const active = OPTIONAL_FIELDS.filter((f) => enabled[f.key]);
  const headers = ["Employee_ID", "Full_Name", "Department", "Designation", ...active.map((f) => f.label)];
  const sampleRow = ["EMP-001", "Aarav Mehta", "Engineering", "Senior Engineer", ...active.map((f) => f.sample)];
  const rows = [headers, sampleRow];

  return (
    <ToolGrid>
      <ToolPanel title="Customize HR Master Sheet" subtitle="Toggle fields to generate a ready-to-use XLSX / CSV template">
        <div className="space-y-2.5 text-xs">
          {OPTIONAL_FIELDS.map((f) => (
            <div key={f.key} className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2 dark:border-zinc-800">
              <span>{f.label}</span>
              <Switch checked={!!enabled[f.key]} onCheckedChange={(v) => setEnabled((p) => ({ ...p, [f.key]: v }))} />
            </div>
          ))}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Template Columns"
        actions={
          <>
            <DownloadButton label="CSV" onDownload={() => downloadCsvFile(rows, "employee-database-template.csv")} />
            <DownloadButton label="XLSX" onDownload={() => void exportWorkbookXlsx({ Employees: rows }, "employee-database-template.xlsx")} />
          </>
        }
      >
        <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-900">
              <tr>{headers.map((h) => <th key={h} className="whitespace-nowrap border-b border-zinc-200 px-2.5 py-2 text-left dark:border-zinc-800">{h}</th>)}</tr>
            </thead>
            <tbody className="font-mono text-[11px]">
              <tr>{sampleRow.map((c, i) => <td key={i} className="whitespace-nowrap px-2.5 py-2 text-zinc-600 dark:text-zinc-400">{c}</td>)}</tr>
            </tbody>
          </table>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
