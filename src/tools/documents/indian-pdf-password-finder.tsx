"use client";

import React, { useMemo, useState } from "react";
import { KeyRound, CheckCircle2, Unlock } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { CopyButton } from "@/components/ui/action-buttons";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { withBasePath } from "@/lib/asset-path";

interface DocRule {
  id: string;
  name: string;
  issuer: string;
  formula: string;
  example: string;
  buildPassword: (v: { name: string; pan: string; dob: string; year: string; mobile: string }) => string;
}

const DOC_RULES: DocRule[] = [
  {
    id: "aadhaar",
    name: "e-Aadhaar (UIDAI)",
    issuer: "UIDAI",
    formula: "First 4 letters of Name in CAPS + Year of Birth (YYYY) — 8 characters",
    example: "Ravi Kumar born 1994 → RAVI1994",
    buildPassword: ({ name, year }) =>
      (name.replace(/[^A-Za-z]/g, "").slice(0, 4).toUpperCase() || "NAME") +
      (year.replace(/\D/g, "").slice(0, 4) || "YYYY"),
  },
  {
    id: "epan",
    name: "e-PAN Card (Protean / UTIITSL)",
    issuer: "Income Tax / Protean",
    formula: "Full Date of Birth in DDMMYYYY format (or Incorporation Date)",
    example: "15 Aug 1992 → 15081992",
    buildPassword: ({ dob }) => dob.replace(/\D/g, "").slice(0, 8) || "DDMMYYYY",
  },
  {
    id: "form26as",
    name: "Form 26AS / Form 16A (TRACES)",
    issuer: "TRACES",
    formula: "Date of Birth / Incorporation in DDMMYYYY format",
    example: "04 Nov 1989 → 04111989",
    buildPassword: ({ dob }) => dob.replace(/\D/g, "").slice(0, 8) || "DDMMYYYY",
  },
  {
    id: "form16b",
    name: "Form 16B / 16C / 16D / 16E (TRACES)",
    issuer: "TRACES Property / TDS",
    formula: "Date of Birth of deductor/buyer in DDMMYYYY format",
    example: "12 Jan 1985 → 12011985",
    buildPassword: ({ dob }) => dob.replace(/\D/g, "").slice(0, 8) || "DDMMYYYY",
  },
  {
    id: "ais",
    name: "AIS / TIS Statement (Income Tax Portal)",
    issuer: "Income Tax e-Filing",
    formula: "PAN in lowercase + Date of Birth in DDMMYYYY",
    example: "abcde1234f15081992",
    buildPassword: ({ pan, dob }) =>
      (pan.trim().toLowerCase() || "abcde1234f") + (dob.replace(/\D/g, "").slice(0, 8) || "DDMMYYYY"),
  },
  {
    id: "itrv",
    name: "ITR-V / ITR Acknowledgement",
    issuer: "Income Tax Dept",
    formula: "PAN in lowercase + Date of Birth in DDMMYYYY",
    example: "abcde1234f15081992",
    buildPassword: ({ pan, dob }) =>
      (pan.trim().toLowerCase() || "abcde1234f") + (dob.replace(/\D/g, "").slice(0, 8) || "DDMMYYYY"),
  },
  {
    id: "form16emp",
    name: "Form 16 (Employer / Part A & B)",
    issuer: "Employer Payroll",
    formula: "Usually First 4-5 letters of PAN in CAPS/lowercase or DDMMYYYY DOB (varies by payroll vendor)",
    example: "ABCDE1234F or 15081992",
    buildPassword: ({ pan, dob }) => pan.trim().toUpperCase() || dob.replace(/\D/g, "") || "ABCDE1234F",
  },
  {
    id: "nsdl-cas",
    name: "Depository CAS (NSDL / CDSL)",
    issuer: "NSDL / CDSL",
    formula: "PAN in UPPERCASE (CDSL) or Client ID + PIN / PAN in UPPERCASE (NSDL IDeAS)",
    example: "ABCDE1234F",
    buildPassword: ({ pan }) => pan.trim().toUpperCase() || "ABCDE1234F",
  },
  {
    id: "mf-cas",
    name: "Mutual Fund CAS (CAMS / KFintech / MFCentral)",
    issuer: "CAMS / KFintech",
    formula: "User-chosen password set during request (often PAN UPPERCASE on auto statements)",
    example: "ABCDE1234F",
    buildPassword: ({ pan }) => pan.trim().toUpperCase() || "ABCDE1234F",
  },
  {
    id: "hdfc-cc",
    name: "HDFC Bank Credit Card Statement",
    issuer: "HDFC Bank",
    formula: "First 4 letters of Name in CAPS + DDMM (Birth Date & Month) or YYYY",
    example: "RAVI1508",
    buildPassword: ({ name, dob }) =>
      (name.replace(/[^A-Za-z]/g, "").slice(0, 4).toUpperCase() || "NAME") +
      (dob.replace(/\D/g, "").slice(0, 4) || "DDMM"),
  },
  {
    id: "icici-cc",
    name: "ICICI Bank Credit Card Statement",
    issuer: "ICICI Bank",
    formula: "First 4 letters of Name in lowercase + DDMM (Birth Date & Month)",
    example: "ravi1508",
    buildPassword: ({ name, dob }) =>
      (name.replace(/[^A-Za-z]/g, "").slice(0, 4).toLowerCase() || "name") +
      (dob.replace(/\D/g, "").slice(0, 4) || "DDMM"),
  },
  {
    id: "bank-stmt",
    name: "Other Bank Account / Card Statement",
    issuer: "SBI / Axis / Kotak",
    formula: "SBI: Last 5 digits of mobile + DDMMYY; Axis: First 4 of Name CAPS + DDMM; Kotak: CRN",
    example: "54321150892",
    buildPassword: ({ mobile, dob }) =>
      (mobile.replace(/\D/g, "").slice(-5) || "54321") + (dob.replace(/\D/g, "").slice(0, 6) || "DDMMYY"),
  },
  {
    id: "epfo",
    name: "EPFO Passbook / UAN Card",
    issuer: "EPFO",
    formula: "UAN PDF files are typically unprotected; employer PF slips often use PAN or DDMMYYYY",
    example: "15081992",
    buildPassword: ({ dob }) => dob.replace(/\D/g, "").slice(0, 8) || "DDMMYYYY",
  },
  {
    id: "eepic",
    name: "e-EPIC (Digital Voter ID)",
    issuer: "ECI / Voters Portal",
    formula: "Downloaded directly unlocked (legacy portals used EPIC number / DOB)",
    example: "ABC1234567",
    buildPassword: ({ pan }) => pan.trim().toUpperCase() || "EPICNUMBER",
  },
];

export default function IndianPdfPasswordFinderTool() {
  const [selectedId, setSelectedId] = useState("aadhaar");
  const [name, setName] = useState("");
  const [pan, setPan] = useState("");
  const [dob, setDob] = useState("");
  const [mobile, setMobile] = useState("");
  const [testResult, setTestResult] = useState<string | null>(null);
  const [testingFile, setTestingFile] = useState<File | null>(null);

  const activeRule = useMemo(
    () => DOC_RULES.find((r) => r.id === selectedId) || DOC_RULES[0],
    [selectedId]
  );

  const generated = useMemo(() => {
    const cleanDob = dob.replace(/\D/g, "");
    const year = cleanDob.length >= 8 ? cleanDob.slice(4, 8) : cleanDob.slice(0, 4);
    return activeRule.buildPassword({ name, pan, dob, year, mobile });
  }, [activeRule, name, pan, dob, mobile]);

  const testPdfOpen = async () => {
    if (!testingFile) return;
    setTestResult("Checking password locally...");
    try {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = withBasePath("/pdf.worker.min.mjs");
      const bytes = new Uint8Array(await testingFile.arrayBuffer());
      const doc = await pdfjsLib.getDocument({ data: bytes, password: generated }).promise;
      setTestResult(`Success! Password "${generated}" opened this PDF (${doc.numPages} page${doc.numPages === 1 ? "" : "s"}).`);
    } catch {
      setTestResult(`Password "${generated}" did not open this PDF. Double-check DOB/name spelling on the card.`);
    }
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Indian Document Password Builder"
        subtitle="14 official document formats · Inputs stay in memory only"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Document Type (14 Presets)
            </label>
            <Select value={selectedId} onChange={(e) => { setSelectedId(e.target.value); setTestResult(null); }}>
              {DOC_RULES.map((rule) => (
                <option key={rule.id} value={rule.id}>
                  {rule.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 text-xs dark:border-teal-900/60 dark:bg-teal-950/30">
            <p className="font-semibold text-teal-900 dark:text-teal-200">{activeRule.issuer} Rule</p>
            <p className="mt-1 text-teal-800 dark:text-teal-300">{activeRule.formula}</p>
            <p className="mt-1 font-mono text-[11px] text-teal-700 dark:text-teal-400">
              Example: {activeRule.example}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Full Name (as printed)
              </label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ravi Kumar" className="text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                DOB (DDMMYYYY)
              </label>
              <Input value={dob} onChange={(e) => setDob(e.target.value)} placeholder="e.g. 15081994" className="font-mono text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                PAN (10 chars, optional)
              </label>
              <Input value={pan} onChange={(e) => setPan(e.target.value)} placeholder="e.g. ABCDE1234F" className="font-mono text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Mobile (last 5 digits if bank PDF)
              </label>
              <Input value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="e.g. 9876543210" className="font-mono text-xs" />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-zinc-500">Generated Password</p>
              <p className="mt-0.5 font-mono text-lg font-bold text-zinc-900 dark:text-zinc-100">{generated}</p>
            </div>
            <CopyButton text={generated} />
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Test Against Your Locked PDF" subtitle="Verifies locally without uploading">
        <FileDropzone
          accept=".pdf,application/pdf"
          label={testingFile ? testingFile.name : "Drop locked PDF to test password"}
          helperText="Optional: test your generated password directly inside this tab"
          onFilesSelected={(files) => {
            setTestingFile(files[0]);
            setTestResult(null);
          }}
        />

        <Button
          onClick={testPdfOpen}
          disabled={!testingFile}
          className="mt-4 w-full"
        >
          <Unlock className="h-4 w-4" />
          <span>Test Password on PDF</span>
        </Button>

        {testResult && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-200">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
            <span>{testResult}</span>
          </div>
        )}

        <div className="mt-6 space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            <KeyRound className="h-3.5 w-3.5" />
            <span>All 14 Covered Formats</span>
          </p>
          <div className="grid max-h-60 gap-1.5 overflow-y-auto pr-1 text-xs">
            {DOC_RULES.map((rule) => (
              <button
                key={rule.id}
                type="button"
                onClick={() => setSelectedId(rule.id)}
                className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2 text-left transition-colors hover:border-teal-500/40 dark:border-zinc-800 cursor-pointer"
              >
                <span className="font-medium text-zinc-900 dark:text-zinc-100">{rule.name}</span>
                <span className="font-mono text-[11px] text-zinc-500">{rule.issuer}</span>
              </button>
            ))}
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
