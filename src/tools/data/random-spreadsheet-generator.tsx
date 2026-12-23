"use client";

import React, { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DownloadButton } from "@/components/ui/action-buttons";
import { downloadCsvFile, exportWorkbookXlsx, rowsToObjects } from "@/lib/spreadsheet-utils";
import { downloadText } from "@/lib/utils";

type Preset = "employees" | "sales" | "customers" | "inventory";

const FIRST = ["Aarav", "Priya", "Kabir", "Ananya", "Rohan", "Meera", "Vikram", "Neha", "Arjun", "Divya", "Karan", "Sanya"];
const LAST = ["Sharma", "Nair", "Patel", "Verma", "Rao", "Iyer", "Mehta", "Reddy", "Gupta", "Joshi"];
const DEPTS = ["Engineering", "Finance", "HR", "Sales", "Operations", "Support"];
const CITIES = ["Bengaluru", "Mumbai", "Hyderabad", "Pune", "Delhi", "Chennai"];
const PRODUCTS = ["Laptop Stand", "USB-C Dock", "Mechanical Keyboard", "Monitor Arm", "Desk Lamp", "Webcam HD"];

function randItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export default function RandomSpreadsheetGeneratorTool() {
  const [preset, setPreset] = useState<Preset>("employees");
  const [count, setCount] = useState(50);
  const [seedTick, setSeedTick] = useState(0);

  const rows = useMemo(() => {
    void seedTick;
    const n = Math.max(5, Math.min(2000, count));
    if (preset === "employees") {
      return [
        ["Employee_ID", "Name", "Department", "City", "Salary_INR", "Joining_Date", "Status"],
        ...Array.from({ length: n }, (_, i) => [
          `EMP-${String(1001 + i)}`,
          `${randItem(FIRST)} ${randItem(LAST)}`,
          randItem(DEPTS),
          randItem(CITIES),
          String(35000 + Math.floor(Math.random() * 115) * 1000),
          `202${Math.floor(Math.random() * 6)}-${String(1 + Math.floor(Math.random() * 12)).padStart(2, "0")}-${String(1 + Math.floor(Math.random() * 28)).padStart(2, "0")}`,
          Math.random() > 0.1 ? "Active" : "On Leave",
        ]),
      ];
    }
    if (preset === "sales") {
      return [
        ["Order_ID", "Customer", "Product", "Qty", "Unit_Price", "Total", "City"],
        ...Array.from({ length: n }, (_, i) => {
          const qty = 1 + Math.floor(Math.random() * 8);
          const price = 800 + Math.floor(Math.random() * 90) * 100;
          return [
            `ORD-${5001 + i}`,
            `${randItem(FIRST)} ${randItem(LAST)}`,
            randItem(PRODUCTS),
            String(qty),
            String(price),
            String(qty * price),
            randItem(CITIES),
          ];
        }),
      ];
    }
    if (preset === "inventory") {
      return [
        ["SKU", "Item", "Stock_Qty", "Reorder_Level", "Unit_Cost", "Warehouse"],
        ...Array.from({ length: n }, (_, i) => [
          `SKU-${String(100 + i)}`,
          `${randItem(PRODUCTS)} #${i + 1}`,
          String(Math.floor(Math.random() * 300)),
          String(20 + Math.floor(Math.random() * 30)),
          String(500 + Math.floor(Math.random() * 50) * 100),
          randItem(CITIES),
        ]),
      ];
    }
    return [
      ["Customer_ID", "Full_Name", "Email", "City", "Plan", "MRR_INR"],
      ...Array.from({ length: n }, (_, i) => {
        const fn = randItem(FIRST);
        const ln = randItem(LAST);
        return [
          `CUST-${2001 + i}`,
          `${fn} ${ln}`,
          `${fn.toLowerCase()}.${ln.toLowerCase()}${i}@example.com`,
          randItem(CITIES),
          randItem(["Free", "Pro", "Team", "Enterprise"]),
          String(randItem([0, 999, 2499, 9999])),
        ];
      }),
    ];
  }, [preset, count, seedTick]);

  return (
    <ToolGrid>
      <ToolPanel title="Dataset Generator Settings" subtitle="Create realistic test workbooks locally (5–2,000 rows)">
        <div className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Dataset Preset</label>
            <Select value={preset} onChange={(e) => setPreset(e.target.value as Preset)}>
              <option value="employees">Employee Roster (HR)</option>
              <option value="sales">Sales Orders &amp; Totals</option>
              <option value="customers">Customer CRM List</option>
              <option value="inventory">Warehouse Inventory SKUs</option>
            </Select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Number of Rows</label>
            <Input type="number" min={5} max={2000} value={count} onChange={(e) => setCount(Number(e.target.value) || 50)} className="font-mono" />
          </div>
          <Button onClick={() => setSeedTick((t) => t + 1)} className="w-full" variant="outline">
            <RefreshCw className="h-3.5 w-3.5" /><span>Regenerate Sample Data</span>
          </Button>
        </div>
      </ToolPanel>

      <ToolPanel
        title={`Generated Preview (${rows.length - 1} rows)`}
        actions={
          <>
            <DownloadButton label="CSV" onDownload={() => downloadCsvFile(rows, `sample-${preset}.csv`)} />
            <DownloadButton label="JSON" onDownload={() => downloadText(JSON.stringify(rowsToObjects(rows).records, null, 2), `sample-${preset}.json`)} />
            <DownloadButton label="XLSX" onDownload={() => void exportWorkbookXlsx({ [preset]: rows }, `sample-${preset}.xlsx`)} />
          </>
        }
      >
        <div className="max-h-[360px] overflow-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-zinc-50 dark:bg-zinc-900">
              <tr>{rows[0].map((h, i) => <th key={i} className="whitespace-nowrap border-b border-zinc-200 px-2.5 py-2 text-left dark:border-zinc-800">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 font-mono text-[11px] dark:divide-zinc-800">
              {rows.slice(1, 31).map((r, ri) => (
                <tr key={ri}>{r.map((c, ci) => <td key={ci} className="whitespace-nowrap px-2.5 py-1.5">{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
