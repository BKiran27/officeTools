"use client";

import React, { useMemo, useState } from "react";
import { Search, Wand2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";

interface FormulaItem {
  id: string;
  name: string;
  category: string;
  syntax: string;
  example: string;
  description: string;
  keywords: string;
}

const FORMULA_LIBRARY: FormulaItem[] = [
  { id: "if", name: "IF", category: "Logical", syntax: "=IF(condition, value_if_true, value_if_false)", example: '=IF(B2>=50, "Pass", "Fail")', description: "Returns one value if a condition is true and another if false.", keywords: "condition check pass fail greater less" },
  { id: "ifs", name: "IFS", category: "Logical", syntax: "=IFS(cond1, val1, cond2, val2, TRUE, fallback)", example: '=IFS(B2>=90,"A",B2>=75,"B",TRUE,"C")', description: "Evaluates multiple conditions in order without nested IFs.", keywords: "multiple grade tier slab" },
  { id: "sumif", name: "SUMIF", category: "Math & Stats", syntax: "=SUMIF(range, criteria, sum_range)", example: '=SUMIF(A2:A100, "Sales", C2:C100)', description: "Adds values that meet a single condition.", keywords: "total sum condition category" },
  { id: "sumifs", name: "SUMIFS", category: "Math & Stats", syntax: "=SUMIFS(sum_range, range1, crit1, range2, crit2)", example: '=SUMIFS(C2:C100, A2:A100, "India", B2:B100, ">1000")', description: "Sums values matching multiple conditions simultaneously.", keywords: "total multiple filter sum" },
  { id: "countif", name: "COUNTIF", category: "Math & Stats", syntax: "=COUNTIF(range, criteria)", example: '=COUNTIF(D2:D200, "Paid")', description: "Counts cells matching a condition (text, number, or wildcard).", keywords: "count occurrences status duplicate" },
  { id: "countifs", name: "COUNTIFS", category: "Math & Stats", syntax: "=COUNTIFS(range1, crit1, range2, crit2)", example: '=COUNTIFS(A2:A200, "HR", D2:D200, "Active")', description: "Counts rows matching multiple criteria.", keywords: "count multiple criteria" },
  { id: "xlookup", name: "XLOOKUP", category: "Lookup", syntax: "=XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found])", example: '=XLOOKUP(E2, A2:A100, B2:B100, "Not Found")', description: "Modern lookup that searches left or right and handles missing matches gracefully.", keywords: "search find match replace vlookup" },
  { id: "vlookup", name: "VLOOKUP", category: "Lookup", syntax: "=VLOOKUP(lookup_value, table_array, col_index_num, FALSE)", example: "=VLOOKUP(E2, A2:D100, 3, FALSE)", description: "Classic vertical lookup in the first column of a table (FALSE = exact match).", keywords: "vertical lookup find column" },
  { id: "index-match", name: "INDEX + MATCH", category: "Lookup", syntax: "=INDEX(return_range, MATCH(lookup_value, lookup_range, 0))", example: "=INDEX(C2:C100, MATCH(E2, A2:A100, 0))", description: "Flexible two-way lookup compatible with all Excel versions (can look left).", keywords: "index match lookup left right" },
  { id: "datedif", name: "DATEDIF", category: "Date & Time", syntax: '=DATEDIF(start_date, end_date, "Y"|"M"|"D")', example: '=DATEDIF(A2, TODAY(), "Y")', description: "Calculates complete years, months, or days between two dates (ideal for age/tenure).", keywords: "age tenure difference years months days" },
  { id: "networkdays", name: "NETWORKDAYS", category: "Date & Time", syntax: "=NETWORKDAYS(start_date, end_date, [holidays])", example: "=NETWORKDAYS(A2, B2, $H$2:$H$12)", description: "Counts working weekdays excluding weekends and optional holiday ranges.", keywords: "working days business days weekends" },
  { id: "eomonth", name: "EOMONTH", category: "Date & Time", syntax: "=EOMONTH(start_date, months)", example: "=EOMONTH(A2, 0)", description: "Returns the last day of a month offset by N months (useful for due dates).", keywords: "end of month due date billing" },
  { id: "textjoin", name: "TEXTJOIN", category: "Text", syntax: "=TEXTJOIN(delimiter, ignore_empty, text1, ...)", example: '=TEXTJOIN(", ", TRUE, A2:C2)', description: "Joins multiple cells with a delimiter while skipping blank cells.", keywords: "combine merge concat join text" },
  { id: "trim-proper", name: "TRIM + PROPER", category: "Text", syntax: "=PROPER(TRIM(text))", example: "=PROPER(TRIM(A2))", description: "Strips extra spaces and capitalizes the first letter of each word.", keywords: "clean spaces capitalize name" },
  { id: "unique-count", name: "Count Unique Values", category: "Dynamic Arrays", syntax: "=COUNTA(UNIQUE(range))", example: "=COUNTA(UNIQUE(A2:A100))", description: "Counts distinct non-empty values in Excel 365 / Google Sheets.", keywords: "distinct unique count" },
  { id: "percent-change", name: "Percentage Change", category: "Math & Stats", syntax: "=(new_val - old_val) / old_val", example: "=IFERROR((C2-B2)/B2, 0)", description: "Calculates growth or decline percentage safely with IFERROR protection.", keywords: "growth variance percent change" },
];

type BuilderGoal = "if" | "sumif" | "countif" | "xlookup" | "vlookup" | "index-match";

export default function ExcelFormulaGeneratorTool() {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [goal, setGoal] = useState<BuilderGoal>("xlookup");
  const [arg1, setArg1] = useState("E2");
  const [arg2, setArg2] = useState("A2:A100");
  const [arg3, setArg3] = useState("B2:B100");
  const [arg4, setArg4] = useState("Not Found");

  const builtFormula = useMemo(() => {
    switch (goal) {
      case "if":
        return `=IF(${arg1 || "B2>=50"}, "${arg3 || "Yes"}", "${arg4 || "No"}")`;
      case "sumif":
        return `=SUMIF(${arg2 || "A2:A100"}, "${arg1 || "Sales"}", ${arg3 || "C2:C100"})`;
      case "countif":
        return `=COUNTIF(${arg2 || "A2:A100"}, "${arg1 || "Paid"}")`;
      case "xlookup":
        return `=XLOOKUP(${arg1 || "E2"}, ${arg2 || "A2:A100"}, ${arg3 || "B2:B100"}, "${arg4 || "Not Found"}")`;
      case "vlookup":
        return `=VLOOKUP(${arg1 || "E2"}, ${arg2 || "A2:D100"}, ${arg3 || "2"}, FALSE)`;
      case "index-match":
        return `=INDEX(${arg3 || "B2:B100"}, MATCH(${arg1 || "E2"}, ${arg2 || "A2:A100"}, 0))`;
    }
  }, [goal, arg1, arg2, arg3, arg4]);

  const categories = ["All", ...Array.from(new Set(FORMULA_LIBRARY.map((f) => f.category)))];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FORMULA_LIBRARY.filter((f) => {
      if (catFilter !== "All" && f.category !== catFilter) return false;
      if (!q) return true;
      return `${f.name} ${f.description} ${f.keywords} ${f.syntax}`.toLowerCase().includes(q);
    });
  }, [search, catFilter]);

  return (
    <ToolGrid>
      <ToolPanel title="Interactive Formula Builder" subtitle="Build Excel / Google Sheets formulas locally — no fake AI">
        <div className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Formula Pattern</label>
            <Select value={goal} onChange={(e) => setGoal(e.target.value as BuilderGoal)}>
              <option value="xlookup">XLOOKUP — Look up value (modern, safe)</option>
              <option value="vlookup">VLOOKUP — Classic vertical lookup</option>
              <option value="index-match">INDEX + MATCH — Left/right lookup</option>
              <option value="if">IF — Conditional true/false logic</option>
              <option value="sumif">SUMIF — Sum values matching criteria</option>
              <option value="countif">COUNTIF — Count matching rows</option>
            </Select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">
                {goal === "if" ? "Condition (e.g. B2>=50)" : goal === "sumif" || goal === "countif" ? "Match Criteria" : "Lookup Value Cell"}
              </label>
              <Input value={arg1} onChange={(e) => setArg1(e.target.value)} className="font-mono text-xs" />
            </div>
            {goal !== "if" && (
              <div>
                <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">
                  {goal === "vlookup" ? "Table Range (e.g. A2:D100)" : "Search / Criteria Range"}
                </label>
                <Input value={arg2} onChange={(e) => setArg2(e.target.value)} className="font-mono text-xs" />
              </div>
            )}
            {goal !== "countif" && (
              <div>
                <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">
                  {goal === "if" ? "Value If True" : goal === "vlookup" ? "Column Index #" : goal === "sumif" ? "Sum Range" : "Return Range"}
                </label>
                <Input value={arg3} onChange={(e) => setArg3(e.target.value)} className="font-mono text-xs" />
              </div>
            )}
            {(goal === "if" || goal === "xlookup") && (
              <div>
                <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">
                  {goal === "if" ? "Value If False" : "If Not Found Text"}
                </label>
                <Input value={arg4} onChange={(e) => setArg4(e.target.value)} className="font-mono text-xs" />
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 dark:border-teal-900/60 dark:bg-teal-950/30">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                <Wand2 className="h-3.5 w-3.5" />
                <span>Generated Formula</span>
              </p>
              <code className="mt-1 block break-all font-mono text-sm font-bold text-teal-950 dark:text-teal-100">
                {builtFormula}
              </code>
            </div>
            <CopyButton text={builtFormula} />
          </div>

          <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-3 dark:border-zinc-800 dark:bg-zinc-900/40">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Example Sheet Layout
            </p>
            <table className="w-full font-mono text-[11px]">
              <thead className="text-zinc-500">
                <tr className="border-b border-zinc-200 dark:border-zinc-700">
                  <th className="py-1 text-left">A (ID)</th>
                  <th className="py-1 text-left">B (Name)</th>
                  <th className="py-1 text-right">C (Amount)</th>
                  <th className="py-1 text-left pl-3">D (Status)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/60 dark:divide-zinc-800">
                <tr><td className="py-1">E101</td><td>Aarav</td><td className="text-right">12000</td><td className="pl-3">Paid</td></tr>
                <tr><td className="py-1">E102</td><td>Priya</td><td className="text-right">8500</td><td className="pl-3">Pending</td></tr>
                <tr><td className="py-1">E103</td><td>Kabir</td><td className="text-right">15400</td><td className="pl-3">Paid</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Searchable Formula Library" subtitle={`${filtered.length} ready-to-copy formulas`}>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Describe goal (e.g. working days, sum, unique)..."
                className="pl-8 text-xs"
              />
            </div>
            <Select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="w-auto text-xs">
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </div>

          <div className="max-h-[430px] space-y-2.5 overflow-y-auto pr-1">
            {filtered.map((item) => (
              <div key={item.id} className="rounded-xl border border-zinc-200 p-3 text-xs dark:border-zinc-800">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {item.name} <span className="ml-1 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-normal text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">{item.category}</span>
                    </p>
                    <p className="mt-1 text-zinc-600 dark:text-zinc-400">{item.description}</p>
                  </div>
                  <CopyButton text={item.example} label="Copy" />
                </div>
                <pre className="mt-2 overflow-x-auto rounded-lg bg-zinc-50 px-2.5 py-1.5 font-mono text-[11px] text-teal-800 dark:bg-zinc-950 dark:text-teal-300">
                  {item.example}
                </pre>
              </div>
            ))}
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
