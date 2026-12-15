"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { DownloadButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

type Scheme = "ppf" | "ssy" | "nsc" | "epf" | "nps";

const SCHEME_DEFAULTS: Record<Scheme, { label: string; rate: number; years: number; note: string }> = {
  ppf: {
    label: "PPF (Public Provident Fund)",
    rate: 7.1,
    years: 15,
    note: "15-year lock-in · EEE tax-free returns · Deposit before 5th of the month for maximum monthly interest.",
  },
  ssy: {
    label: "Sukanya Samriddhi Yojana (SSY)",
    rate: 8.2,
    years: 21,
    note: "Deposits run for 15 years; account matures at 21 years from opening (or marriage after age 18).",
  },
  nsc: {
    label: "NSC (National Savings Certificate)",
    rate: 7.7,
    years: 5,
    note: "5-year fixed lump-sum investment compounded annually.",
  },
  epf: {
    label: "EPF (Employees' Provident Fund)",
    rate: 8.25,
    years: 20,
    note: "Monthly employee + employer contributions compounded annually.",
  },
  nps: {
    label: "NPS (National Pension System)",
    rate: 10.0,
    years: 25,
    note: "Illustrative market-linked corpus; shows 60% lump sum + 40% annuity split at retirement.",
  },
};

function fmtInr(n: number): string {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

export default function PpfNpsSsyCalculatorTool() {
  const [scheme, setScheme] = useState<Scheme>("ppf");
  const [annualOrMonthly, setAnnualOrMonthly] = useState(150000);
  const [rate, setRate] = useState(7.1);
  const [years, setYears] = useState(15);

  const selectScheme = (s: Scheme) => {
    setScheme(s);
    setRate(SCHEME_DEFAULTS[s].rate);
    setYears(SCHEME_DEFAULTS[s].years);
    if (s === "epf" || s === "nps") {
      setAnnualOrMonthly(12000);
    } else {
      setAnnualOrMonthly(150000);
    }
  };

  const calc = useMemo(() => {
    const r = Math.max(0, rate) / 100;
    const rows: Array<{ year: number; invested: number; interest: number; balance: number }> = [];
    let balance = 0;
    let totalInvested = 0;

    if (scheme === "nsc") {
      totalInvested = annualOrMonthly;
      balance = annualOrMonthly;
      for (let y = 1; y <= years; y++) {
        const interest = balance * r;
        balance += interest;
        rows.push({ year: y, invested: totalInvested, interest, balance });
      }
    } else if (scheme === "ssy") {
      for (let y = 1; y <= years; y++) {
        const deposit = y <= 15 ? annualOrMonthly : 0;
        totalInvested += deposit;
        const interest = (balance + deposit) * r;
        balance += deposit + interest;
        rows.push({ year: y, invested: totalInvested, interest, balance });
      }
    } else if (scheme === "epf" || scheme === "nps") {
      const monthlyRate = r / 12;
      for (let y = 1; y <= years; y++) {
        let yearInterest = 0;
        for (let m = 0; m < 12; m++) {
          totalInvested += annualOrMonthly;
          const intM = (balance + annualOrMonthly) * monthlyRate;
          yearInterest += intM;
          balance += annualOrMonthly + intM;
        }
        rows.push({ year: y, invested: totalInvested, interest: yearInterest, balance });
      }
    } else {
      // PPF annual compounding
      for (let y = 1; y <= years; y++) {
        totalInvested += annualOrMonthly;
        const interest = (balance + annualOrMonthly) * r;
        balance += annualOrMonthly + interest;
        rows.push({ year: y, invested: totalInvested, interest, balance });
      }
    }

    const totalInterest = Math.max(0, balance - totalInvested);
    return { rows, totalInvested, totalInterest, maturity: balance };
  }, [scheme, annualOrMonthly, rate, years]);

  const csvData = [
    "Year,Total Invested,Annual Interest,Closing Balance",
    ...calc.rows.map(
      (r) => `${r.year},${Math.round(r.invested)},${Math.round(r.interest)},${Math.round(r.balance)}`
    ),
  ].join("\n");

  const meta = SCHEME_DEFAULTS[scheme];

  return (
    <ToolGrid>
      <ToolPanel title="Small Savings & Retirement Scheme" subtitle="PPF · Sukanya Samriddhi · NSC · EPF · NPS">
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Scheme</label>
            <Select value={scheme} onChange={(e) => selectScheme(e.target.value as Scheme)}>
              {Object.entries(SCHEME_DEFAULTS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </Select>
          </div>

          <p className="rounded-xl border border-teal-200 bg-teal-50/70 p-3 text-xs text-teal-900 dark:border-teal-900/60 dark:bg-teal-950/30 dark:text-teal-200">
            {meta.note}
          </p>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                {scheme === "nsc"
                  ? "Lump Sum (₹)"
                  : scheme === "epf" || scheme === "nps"
                    ? "Monthly Contribution (₹)"
                    : "Yearly Investment (₹)"}
              </label>
              <Input
                type="number"
                min={0}
                value={annualOrMonthly}
                onChange={(e) => setAnnualOrMonthly(Math.max(0, Number(e.target.value) || 0))}
                className="font-mono text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Interest / Return (% p.a.)
              </label>
              <Input
                type="number"
                step="0.05"
                min={0}
                value={rate}
                onChange={(e) => setRate(Math.max(0, Number(e.target.value) || 0))}
                className="font-mono text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Tenure (Years)
              </label>
              <Input
                type="number"
                min={1}
                max={45}
                value={years}
                onChange={(e) => setYears(Math.max(1, Math.min(45, Number(e.target.value) || 1)))}
                className="font-mono text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
              <p className="text-[11px] text-zinc-500">Total Invested</p>
              <p className="mt-1 font-mono text-sm font-bold">{fmtInr(calc.totalInvested)}</p>
            </div>
            <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
              <p className="text-[11px] text-zinc-500">Interest / Gain</p>
              <p className="mt-1 font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400">
                {fmtInr(calc.totalInterest)}
              </p>
            </div>
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3 dark:border-teal-900/60 dark:bg-teal-950/30">
              <p className="text-[11px] text-teal-800 dark:text-teal-300">Maturity Corpus</p>
              <p className="mt-1 font-mono text-sm font-bold text-teal-900 dark:text-teal-200">
                {fmtInr(calc.maturity)}
              </p>
            </div>
          </div>

          {scheme === "nps" && (
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs dark:border-zinc-800 dark:bg-zinc-900/50">
              <p>
                <strong>60% Tax-Free Lump Sum:</strong> {fmtInr(calc.maturity * 0.6)} ·{" "}
                <strong>40% Annuity Reserve:</strong> {fmtInr(calc.maturity * 0.4)} (Est.{" "}
                {fmtInr((calc.maturity * 0.4 * 0.06) / 12)}/mo pension at 6% annuity)
              </p>
            </div>
          )}
        </div>
      </ToolPanel>

      <ToolPanel
        title="Year-by-Year Growth Schedule"
        actions={
          <DownloadButton label="Export CSV" onDownload={() => downloadText(csvData, `${scheme}-schedule.csv`)} />
        }
      >
        <div className="max-h-[360px] overflow-y-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-zinc-50 text-zinc-500 dark:bg-zinc-900">
              <tr>
                <th className="px-3 py-2 text-left">Year</th>
                <th className="px-3 py-2 text-right">Invested</th>
                <th className="px-3 py-2 text-right">Interest</th>
                <th className="px-3 py-2 text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 font-mono dark:divide-zinc-800">
              {calc.rows.map((r) => (
                <tr key={r.year}>
                  <td className="px-3 py-2">Yr {r.year}</td>
                  <td className="px-3 py-2 text-right">{fmtInr(r.invested)}</td>
                  <td className="px-3 py-2 text-right text-emerald-700 dark:text-emerald-400">
                    +{fmtInr(r.interest)}
                  </td>
                  <td className="px-3 py-2 text-right font-semibold">{fmtInr(r.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
