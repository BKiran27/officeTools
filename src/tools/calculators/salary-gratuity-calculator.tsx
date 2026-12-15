"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

function estimateNewRegimeAnnualTax(taxableSalaryAfterStdDed: number): number {
  if (taxableSalaryAfterStdDed <= 1200000) return 0; // Section 87A rebate up to ₹12L under New Regime
  const slabs: Array<[number, number, number]> = [
    [0, 400000, 0],
    [400000, 800000, 0.05],
    [800000, 1200000, 0.1],
    [1200000, 1600000, 0.15],
    [1600000, 2000000, 0.2],
    [2000000, 2400000, 0.25],
    [2400000, Infinity, 0.3],
  ];
  let tax = 0;
  for (const [low, high, rate] of slabs) {
    if (taxableSalaryAfterStdDed > low) {
      tax += (Math.min(taxableSalaryAfterStdDed, high) - low) * rate;
    }
  }
  return tax * 1.04; // 4% Health & Education Cess
}

function fmtInr(n: number): string {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

export default function SalaryGratuityCalculatorTool() {
  const [tab, setTab] = useState<"salary" | "gratuity">("salary");

  // Salary inputs
  const [annualCtc, setAnnualCtc] = useState(1200000);
  const [basicPct, setBasicPct] = useState(40);
  const [pfCapMode, setPfCapMode] = useState<"12pct" | "capped1800" | "zero">("capped1800");
  const [profTaxMonthly, setProfTaxMonthly] = useState(200);

  // Gratuity & Leave Encashment inputs
  const [lastBasicDa, setLastBasicDa] = useState(50000);
  const [serviceYears, setServiceYears] = useState(7);
  const [extraMonths, setExtraMonths] = useState(7);
  const [unusedLeaves, setUnusedLeaves] = useState(45);

  const salaryBreakdown = useMemo(() => {
    const basicAnnual = annualCtc * (basicPct / 100);
    const employerPfAnnual =
      pfCapMode === "zero"
        ? 0
        : pfCapMode === "capped1800"
          ? Math.min(1800 * 12, basicAnnual * 0.12)
          : basicAnnual * 0.12;
    const employeePfAnnual = employerPfAnnual;
    const grossSalaryAnnual = Math.max(0, annualCtc - employerPfAnnual);
    const taxableNewRegime = Math.max(0, grossSalaryAnnual - 75000); // ₹75,000 standard deduction
    const annualIncomeTax = estimateNewRegimeAnnualTax(taxableNewRegime);
    const annualProfTax = profTaxMonthly * 12;
    const netAnnual = Math.max(0, grossSalaryAnnual - employeePfAnnual - annualIncomeTax - annualProfTax);

    return {
      basicMonthly: basicAnnual / 12,
      grossMonthly: grossSalaryAnnual / 12,
      employerPfMonthly: employerPfAnnual / 12,
      employeePfMonthly: employeePfAnnual / 12,
      monthlyTax: annualIncomeTax / 12,
      monthlyNet: netAnnual / 12,
      annualNet: netAnnual,
    };
  }, [annualCtc, basicPct, pfCapMode, profTaxMonthly]);

  const gratuityResult = useMemo(() => {
    // Payment of Gratuity Act: >6 months counts as +1 completed year
    const roundedYears = extraMonths > 6 ? serviceYears + 1 : serviceYears;
    const gratuity = roundedYears >= 5 ? (lastBasicDa * 15 * roundedYears) / 26 : 0;
    const leaveEncashment = (lastBasicDa / 30) * unusedLeaves;
    return { roundedYears, gratuity, leaveEncashment, combined: gratuity + leaveEncashment };
  }, [lastBasicDa, serviceYears, extraMonths, unusedLeaves]);

  const copySummary =
    tab === "salary"
      ? `Annual CTC: ${fmtInr(annualCtc)}\nMonthly Gross: ${fmtInr(salaryBreakdown.grossMonthly)}\nEmployee PF: -${fmtInr(salaryBreakdown.employeePfMonthly)}\nEst. Income Tax (New Regime): -${fmtInr(salaryBreakdown.monthlyTax)}\nEst. Monthly In-Hand: ${fmtInr(salaryBreakdown.monthlyNet)}`
      : `Completed Years (rounded): ${gratuityResult.roundedYears}\nGratuity: ${fmtInr(gratuityResult.gratuity)}\nLeave Encashment: ${fmtInr(gratuityResult.leaveEncashment)}\nTotal Settlement: ${fmtInr(gratuityResult.combined)}`;

  return (
    <ToolGrid>
      <ToolPanel
        title="Compensation Inputs"
        actions={
          <div className="flex rounded-lg border border-zinc-200 p-0.5 dark:border-zinc-800">
            {(
              [
                ["salary", "CTC → In-Hand"],
                ["gratuity", "Gratuity & Leave"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  tab === id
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
        {tab === "salary" ? (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Annual CTC (₹)
                </label>
                <Input
                  type="number"
                  min={0}
                  value={annualCtc}
                  onChange={(e) => setAnnualCtc(Math.max(0, Number(e.target.value) || 0))}
                  className="font-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Basic Share (% of CTC)
                </label>
                <Input
                  type="number"
                  min={20}
                  max={80}
                  value={basicPct}
                  onChange={(e) => setBasicPct(Math.max(10, Math.min(90, Number(e.target.value) || 40)))}
                  className="font-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  EPF Deduction Rule
                </label>
                <Select value={pfCapMode} onChange={(e) => setPfCapMode(e.target.value as "12pct" | "capped1800" | "zero")}>
                  <option value="capped1800">₹1,800/month statutory cap</option>
                  <option value="12pct">12% of Basic pay</option>
                  <option value="zero">No PF (₹0)</option>
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Professional Tax (₹/month)
                </label>
                <Input
                  type="number"
                  min={0}
                  value={profTaxMonthly}
                  onChange={(e) => setProfTaxMonthly(Math.max(0, Number(e.target.value) || 0))}
                  className="font-mono text-xs"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Last Drawn Monthly Basic + DA (₹)
                </label>
                <Input
                  type="number"
                  min={0}
                  value={lastBasicDa}
                  onChange={(e) => setLastBasicDa(Math.max(0, Number(e.target.value) || 0))}
                  className="font-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Earned Unused Leave Days
                </label>
                <Input
                  type="number"
                  min={0}
                  value={unusedLeaves}
                  onChange={(e) => setUnusedLeaves(Math.max(0, Number(e.target.value) || 0))}
                  className="font-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Completed Years
                </label>
                <Input
                  type="number"
                  min={0}
                  value={serviceYears}
                  onChange={(e) => setServiceYears(Math.max(0, Number(e.target.value) || 0))}
                  className="font-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Extra Months (0–11)
                </label>
                <Input
                  type="number"
                  min={0}
                  max={11}
                  value={extraMonths}
                  onChange={(e) => setExtraMonths(Math.max(0, Math.min(11, Number(e.target.value) || 0)))}
                  className="font-mono text-xs"
                />
              </div>
            </div>
            <p className="text-xs text-zinc-500">
              Under the Payment of Gratuity Act, 5+ years of continuous service qualifies, and &gt;6 extra months rounds up to the next full year (`15 / 26` formula).
            </p>
          </div>
        )}
      </ToolPanel>

      <ToolPanel
        title={tab === "salary" ? "Estimated Monthly Take-Home" : "Settlement Breakdown"}
        actions={<CopyButton text={copySummary} />}
      >
        {tab === "salary" ? (
          <div className="space-y-3">
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-900/60 dark:bg-teal-950/30">
              <p className="text-xs text-teal-800 dark:text-teal-300">Monthly In-Hand Salary</p>
              <p className="mt-1 font-mono text-2xl font-bold text-teal-900 dark:text-teal-100">
                {fmtInr(salaryBreakdown.monthlyNet)}
              </p>
              <p className="mt-1 text-xs text-teal-700 dark:text-teal-400">
                Annual net pay: {fmtInr(salaryBreakdown.annualNet)} (New Regime w/ ₹75k std deduction &amp; 87A rebate)
              </p>
            </div>

            <div className="space-y-2 rounded-xl border border-zinc-200 p-3 text-xs dark:border-zinc-800">
              <div className="flex justify-between">
                <span className="text-zinc-500">Gross Salary / month</span>
                <span className="font-mono font-semibold">{fmtInr(salaryBreakdown.grossMonthly)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Employee PF / month</span>
                <span className="font-mono text-rose-600">-{fmtInr(salaryBreakdown.employeePfMonthly)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Professional Tax / month</span>
                <span className="font-mono text-rose-600">-{fmtInr(profTaxMonthly)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Estimated TDS Tax / month</span>
                <span className="font-mono text-rose-600">-{fmtInr(salaryBreakdown.monthlyTax)}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-900/60 dark:bg-teal-950/30">
              <p className="text-xs text-teal-800 dark:text-teal-300">Gratuity Payable</p>
              <p className="mt-1 font-mono text-2xl font-bold text-teal-900 dark:text-teal-100">
                {fmtInr(gratuityResult.gratuity)}
              </p>
              <p className="mt-1 text-xs text-teal-700 dark:text-teal-400">
                Counted service: {gratuityResult.roundedYears} years{" "}
                {gratuityResult.roundedYears < 5 ? "(Below 5-year statutory threshold)" : ""}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
                <p className="text-zinc-500">Leave Encashment</p>
                <p className="mt-1 font-mono text-base font-bold">{fmtInr(gratuityResult.leaveEncashment)}</p>
              </div>
              <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
                <p className="text-zinc-500">Combined Total</p>
                <p className="mt-1 font-mono text-base font-bold text-emerald-700 dark:text-emerald-400">
                  {fmtInr(gratuityResult.combined)}
                </p>
              </div>
            </div>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}
