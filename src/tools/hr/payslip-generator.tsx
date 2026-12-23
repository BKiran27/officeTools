"use client";

import React, { useMemo, useState } from "react";
import { Printer } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function fmt(n: number): string {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

export default function PayslipGeneratorTool() {
  const [company, setCompany] = useState("Northstar Systems Pvt. Ltd.");
  const [empName, setEmpName] = useState("Priya Nair");
  const [empId, setEmpId] = useState("EMP-204");
  const [designation, setDesignation] = useState("Product Manager");
  const [payPeriod, setPayPeriod] = useState("December 2026");
  const [basic, setBasic] = useState(50000);
  const [hra, setHra] = useState(20000);
  const [allowances, setAllowances] = useState(15000);
  const [pf, setPf] = useState(1800);
  const [profTax, setProfTax] = useState(200);
  const [tds, setTds] = useState(3500);

  const calc = useMemo(() => {
    const gross = basic + hra + allowances;
    const deductions = pf + profTax + tds;
    return { gross, deductions, net: Math.max(0, gross - deductions) };
  }, [basic, hra, allowances, pf, profTax, tds]);

  const printPayslip = () => {
    const win = window.open("", "_blank", "width=820,height=720");
    if (!win) return;
    const e = (s: string) => s.replace(/</g, "&lt;");
    win.document.write(`<!DOCTYPE html><html><head><title>Payslip - ${e(empName)}</title>
<style>body{font-family:Inter,system-ui,sans-serif;max-width:740px;margin:32px auto;padding:0 24px;color:#18181b;}
table{width:100%;border-collapse:collapse;margin-top:18px;font-size:13px;}th,td{border:1px solid #d4d4d8;padding:8px 10px;}
th{background:#f0fdfa;text-align:left;}</style></head><body>
<h1 style="margin:0;color:#0f766e;">${e(company)}</h1>
<p style="margin:4px 0 18px;font-size:13px;color:#52525b;">SALARY SLIP — ${e(payPeriod)}</p>
<p style="font-size:13px;"><strong>Employee:</strong> ${e(empName)} (${e(empId)}) · <strong>Designation:</strong> ${e(designation)}</p>
<table>
  <tr><th>Earnings</th><th style="text-align:right;">Amount</th><th>Deductions</th><th style="text-align:right;">Amount</th></tr>
  <tr><td>Basic Salary</td><td style="text-align:right;">${fmt(basic)}</td><td>Provident Fund (PF)</td><td style="text-align:right;">${fmt(pf)}</td></tr>
  <tr><td>HRA</td><td style="text-align:right;">${fmt(hra)}</td><td>Professional Tax</td><td style="text-align:right;">${fmt(profTax)}</td></tr>
  <tr><td>Allowances</td><td style="text-align:right;">${fmt(allowances)}</td><td>Income Tax (TDS)</td><td style="text-align:right;">${fmt(tds)}</td></tr>
  <tr><th>Gross Earnings</th><th style="text-align:right;">${fmt(calc.gross)}</th><th>Total Deductions</th><th style="text-align:right;">${fmt(calc.deductions)}</th></tr>
</table>
<div style="margin-top:18px;padding:14px;background:#f0fdfa;border:1px solid #99f6e4;border-radius:8px;display:flex;justify-content:space-between;font-size:18px;font-weight:700;">
  <span>Net Pay (Take-Home)</span><span>${fmt(calc.net)}</span>
</div>
</body></html>`);
    win.document.close();
    win.print();
  };

  return (
    <ToolGrid>
      <ToolPanel title="Payroll & Employee Details" subtitle="Processed strictly in memory — never uploaded">
        <div className="space-y-3 text-xs">
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Company Name</label><Input value={company} onChange={(e) => setCompany(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Pay Period</label><Input value={payPeriod} onChange={(e) => setPayPeriod(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Employee Name</label><Input value={empName} onChange={(e) => setEmpName(e.target.value)} /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Employee ID</label><Input value={empId} onChange={(e) => setEmpId(e.target.value)} className="font-mono" /></div>
          </div>
          <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Designation</label><Input value={designation} onChange={(e) => setDesignation(e.target.value)} /></div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Basic (₹)</label><Input type="number" value={basic} onChange={(e) => setBasic(Number(e.target.value) || 0)} className="font-mono" /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">HRA (₹)</label><Input type="number" value={hra} onChange={(e) => setHra(Number(e.target.value) || 0)} className="font-mono" /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Allowances (₹)</label><Input type="number" value={allowances} onChange={(e) => setAllowances(Number(e.target.value) || 0)} className="font-mono" /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">PF (₹)</label><Input type="number" value={pf} onChange={(e) => setPf(Number(e.target.value) || 0)} className="font-mono" /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Prof. Tax (₹)</label><Input type="number" value={profTax} onChange={(e) => setProfTax(Number(e.target.value) || 0)} className="font-mono" /></div>
            <div><label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">TDS Tax (₹)</label><Input type="number" value={tds} onChange={(e) => setTds(Number(e.target.value) || 0)} className="font-mono" /></div>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Payslip Preview" actions={<Button size="sm" onClick={printPayslip}><Printer className="h-3.5 w-3.5" /><span>Print / Save PDF</span></Button>}>
        <div className="rounded-xl border border-zinc-200 bg-white p-5 text-zinc-900 text-xs">
          <p className="text-base font-bold text-teal-700">{company}</p>
          <p className="text-zinc-500">Payslip · {payPeriod}</p>
          <p className="mt-2 font-medium">{empName} <span className="font-mono text-zinc-500">({empId})</span> · {designation}</p>
          <div className="mt-4 grid grid-cols-2 gap-3 border-y border-zinc-200 py-3">
            <div className="space-y-1">
              <p className="font-semibold text-zinc-500">EARNINGS</p>
              <div className="flex justify-between"><span>Basic</span><span className="font-mono">{fmt(basic)}</span></div>
              <div className="flex justify-between"><span>HRA</span><span className="font-mono">{fmt(hra)}</span></div>
              <div className="flex justify-between"><span>Allowances</span><span className="font-mono">{fmt(allowances)}</span></div>
              <div className="flex justify-between border-t pt-1 font-bold"><span>Gross</span><span className="font-mono">{fmt(calc.gross)}</span></div>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-zinc-500">DEDUCTIONS</p>
              <div className="flex justify-between"><span>PF</span><span className="font-mono">{fmt(pf)}</span></div>
              <div className="flex justify-between"><span>Prof. Tax</span><span className="font-mono">{fmt(profTax)}</span></div>
              <div className="flex justify-between"><span>TDS</span><span className="font-mono">{fmt(tds)}</span></div>
              <div className="flex justify-between border-t pt-1 font-bold text-rose-600"><span>Total</span><span className="font-mono">{fmt(calc.deductions)}</span></div>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between rounded-lg bg-teal-50 px-4 py-3 text-base font-bold text-teal-900">
            <span>Net Pay</span>
            <span className="font-mono">{fmt(calc.net)}</span>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
