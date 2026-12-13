"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { CopyButton, DownloadButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

interface AmortRow {
  month: number;
  emi: number;
  principal: number;
  interest: number;
  balance: number;
}

export default function LoanEmiCalculatorTool() {
  const [principal, setPrincipal] = useState(250000);
  const [annualRate, setAnnualRate] = useState(6.5);
  const [tenureVal, setTenureVal] = useState(15);
  const [tenureUnit, setTenureUnit] = useState<"years" | "months">("years");

  const summary = useMemo(() => {
    const p = Math.max(0, principal || 0);
    const months = Math.max(1, tenureUnit === "years" ? Math.round((tenureVal || 1) * 12) : Math.round(tenureVal || 1));
    const r = Math.max(0, annualRate || 0) / 12 / 100;

    let emi = 0;
    if (r === 0) {
      emi = p / months;
    } else {
      const pow = Math.pow(1 + r, months);
      emi = (p * r * pow) / (pow - 1);
    }

    const schedule: AmortRow[] = [];
    let balance = p;
    for (let m = 1; m <= months; m++) {
      const interest = balance * r;
      const prinPaid = Math.min(balance, emi - interest);
      balance = Math.max(0, balance - prinPaid);
      schedule.push({
        month: m,
        emi,
        principal: prinPaid,
        interest,
        balance,
      });
    }

    const totalPayment = emi * months;
    const totalInterest = Math.max(0, totalPayment - p);
    const principalPct = totalPayment > 0 ? Math.round((p / totalPayment) * 100) : 100;

    return { emi, totalPayment, totalInterest, principalPct, months, schedule };
  }, [principal, annualRate, tenureVal, tenureUnit]);

  const fmt = (n: number) =>
    n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const exportCsv = () => {
    const lines = ["Month,Payment,Principal,Interest,Remaining Balance"];
    summary.schedule.forEach((row) => {
      lines.push(
        `${row.month},${row.emi.toFixed(2)},${row.principal.toFixed(2)},${row.interest.toFixed(2)},${row.balance.toFixed(2)}`
      );
    });
    downloadText(lines.join("\n"), "amortization-schedule.csv", "text/csv;charset=utf-8");
  };

  return (
    <ToolGrid>
      <ToolPanel title="Loan Parameters" subtitle="Monthly EMI & interest projection">
        <div className="space-y-4">
          <div>
            <label htmlFor="loan-principal" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Loan Amount (Principal)
            </label>
            <Input
              id="loan-principal"
              type="number"
              min={0}
              step="1000"
              value={principal}
              onChange={(e) => setPrincipal(parseFloat(e.target.value) || 0)}
              className="font-mono text-base"
            />
          </div>

          <div>
            <label htmlFor="loan-rate" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Annual Interest Rate (% p.a.)
            </label>
            <Input
              id="loan-rate"
              type="number"
              min={0}
              max={100}
              step="0.1"
              value={annualRate}
              onChange={(e) => setAnnualRate(parseFloat(e.target.value) || 0)}
              className="font-mono text-base"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="loan-tenure" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Loan Tenure
              </label>
              <Input
                id="loan-tenure"
                type="number"
                min={1}
                max={600}
                value={tenureVal}
                onChange={(e) => setTenureVal(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="font-mono text-base"
              />
            </div>
            <div>
              <label htmlFor="loan-unit" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Unit
              </label>
              <Select
                id="loan-unit"
                value={tenureUnit}
                onChange={(e) => setTenureUnit(e.target.value as "years" | "months")}
              >
                <option value="years">Years</option>
                <option value="months">Months</option>
              </Select>
            </div>
          </div>

          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/70 dark:bg-teal-950/35">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-teal-800 dark:text-teal-300">
                  Monthly Payment (EMI)
                </p>
                <p className="mt-1 font-mono text-3xl font-bold text-teal-950 dark:text-teal-50">
                  {fmt(summary.emi)}
                </p>
              </div>
              <CopyButton text={summary.emi.toFixed(2)} />
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex justify-between text-xs">
                <span>Principal ({summary.principalPct}%)</span>
                <span>Interest ({100 - summary.principalPct}%)</span>
              </div>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-amber-400/80">
                <div
                  className="bg-teal-700 dark:bg-teal-400"
                  style={{ width: `${summary.principalPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
              <p className="text-xs text-zinc-500">Total Interest</p>
              <p className="mt-1 font-mono text-base font-semibold text-amber-700 dark:text-amber-400">
                {fmt(summary.totalInterest)}
              </p>
            </div>
            <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
              <p className="text-xs text-zinc-500">Total Payment ({summary.months} mo)</p>
              <p className="mt-1 font-mono text-base font-semibold text-zinc-900 dark:text-zinc-100">
                {fmt(summary.totalPayment)}
              </p>
            </div>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Amortization Schedule"
        subtitle={`${summary.months} monthly installments`}
        actions={<DownloadButton label="Export CSV" onDownload={exportCsv} />}
      >
        <div className="max-h-[430px] overflow-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-right font-mono text-xs">
            <thead className="sticky top-0 bg-zinc-50 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
              <tr>
                <th className="border-b border-zinc-200 px-3 py-2 text-left dark:border-zinc-800">Mo</th>
                <th className="border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">Principal</th>
                <th className="border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">Interest</th>
                <th className="border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {summary.schedule.slice(0, 360).map((row) => (
                <tr key={row.month}>
                  <td className="px-3 py-2 text-left text-zinc-500">{row.month}</td>
                  <td className="px-3 py-2 text-zinc-900 dark:text-zinc-100">{fmt(row.principal)}</td>
                  <td className="px-3 py-2 text-amber-700 dark:text-amber-400">{fmt(row.interest)}</td>
                  <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">{fmt(row.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
