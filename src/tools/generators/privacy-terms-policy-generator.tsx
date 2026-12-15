"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Select } from "@/components/ui/input";
import { CopyButton, DownloadButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

type PolicyType = "privacy" | "terms" | "cookies";

export default function PrivacyTermsPolicyGeneratorTool() {
  const [policyType, setPolicyType] = useState<PolicyType>("privacy");
  const [siteName, setSiteName] = useState("Acme Studio");
  const [siteUrl, setSiteUrl] = useState("https://acmestudio.example");
  const [contactEmail, setContactEmail] = useState("privacy@acmestudio.example");
  const [jurisdiction, setJurisdiction] = useState<"india-dpdp" | "gdpr" | "general">("india-dpdp");
  const [collectsEmails, setCollectsEmails] = useState(true);
  const [usesCookies, setUsesCookies] = useState(false);

  const markdown = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    if (policyType === "privacy") {
      return `# Privacy Policy — ${siteName}

**Effective Date:** ${today}  
**Website:** ${siteUrl}  
**Contact:** ${contactEmail}

## 1. Information We Collect
${
  collectsEmails
    ? "- Information you voluntarily provide via forms or account registration (such as your name and email address)."
    : "- We do not require account sign-up or collect personal contact details by default."
}
${usesCookies ? "- Standard functional or analytics cookies to remember preferences." : "- We do not set advertising or cross-site tracking cookies."}

## 2. How We Use Information
We use collected data solely to operate **${siteName}**, respond to inquiries, improve reliability, and comply with legal obligations.

## 3. Compliance (${jurisdiction === "india-dpdp" ? "India DPDP Act" : jurisdiction === "gdpr" ? "EU / UK GDPR" : "International Standards"})
${
  jurisdiction === "india-dpdp"
    ? "In accordance with India's Digital Personal Data Protection (DPDP) Act, you may request access, correction, or erasure of your personal data or withdraw consent at any time by writing to " + contactEmail + "."
    : jurisdiction === "gdpr"
      ? "Under the GDPR, you have the right to access, rectify, export, restrict, or delete your personal data by emailing " + contactEmail + "."
      : "You may request deletion or update of any personal information you shared by contacting " + contactEmail + "."
}`;
    }

    if (policyType === "terms") {
      return `# Terms of Use — ${siteName}

**Effective Date:** ${today}  
**Website:** ${siteUrl}

## 1. Acceptance of Terms
By accessing **${siteName}** (${siteUrl}), you agree to comply with these Terms of Use and applicable laws.

## 2. Acceptable Use
You may use this website for lawful personal or internal business purposes. Automated scraping, abuse, or interference with service availability is prohibited.

## 3. Disclaimer of Warranties
All materials and tools are provided on an "as-is" and "as-available" basis without warranties of any kind. You remain responsible for verifying outputs and maintaining backups of your files.

## 4. Contact
Questions regarding these terms may be sent to ${contactEmail}.`;
    }

    return `# Cookie Policy — ${siteName}

**Effective Date:** ${today}

## 1. How Cookies & Local Storage Are Used
${
  usesCookies
    ? `${siteName} uses strictly necessary functional cookies and optional preference storage to keep your session responsive.`
    : `${siteName} does not place advertising or tracking cookies. Minimal browser storage may be used locally solely for theme or preference settings.`
}

## 2. Managing Preferences
You can inspect, block, or delete cookies and site storage anytime through your browser settings. Contact: ${contactEmail}.`;
  }, [policyType, siteName, siteUrl, contactEmail, jurisdiction, collectsEmails, usesCookies]);

  return (
    <ToolGrid>
      <ToolPanel title="Website & Compliance Details" subtitle="Privacy Policy (DPDP / GDPR) · Terms · Cookie Policy">
        <div className="space-y-3 text-xs">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Policy Document</label>
              <Select value={policyType} onChange={(e) => setPolicyType(e.target.value as PolicyType)}>
                <option value="privacy">Privacy Policy</option>
                <option value="terms">Terms &amp; Conditions</option>
                <option value="cookies">Cookie Policy</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Framework</label>
              <Select value={jurisdiction} onChange={(e) => setJurisdiction(e.target.value as "india-dpdp" | "gdpr" | "general")}>
                <option value="india-dpdp">India DPDP Act + General</option>
                <option value="gdpr">EU / UK GDPR</option>
                <option value="general">Global Standard</option>
              </Select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Business / Site Name</label>
              <Input value={siteName} onChange={(e) => setSiteName(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Website URL</label>
              <Input value={siteUrl} onChange={(e) => setSiteUrl(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-400">Privacy Contact Email</label>
            <Input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
          </div>

          <div className="flex flex-wrap gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-zinc-700 dark:text-zinc-300 cursor-pointer">
              <input type="checkbox" checked={collectsEmails} onChange={(e) => setCollectsEmails(e.target.checked)} className="accent-teal-600" />
              <span>Collects form/account emails</span>
            </label>
            <label className="inline-flex items-center gap-2 text-zinc-700 dark:text-zinc-300 cursor-pointer">
              <input type="checkbox" checked={usesCookies} onChange={(e) => setUsesCookies(e.target.checked)} className="accent-teal-600" />
              <span>Uses analytics/session cookies</span>
            </label>
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Generated Policy (Markdown)"
        actions={
          <>
            <CopyButton text={markdown} />
            <DownloadButton label="Save .md" onDownload={() => downloadText(markdown, `${policyType}-policy.md`)} />
          </>
        }
      >
        <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap rounded-xl border border-zinc-200 bg-zinc-50 p-4 font-mono text-xs text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
          {markdown}
        </pre>
      </ToolPanel>
    </ToolGrid>
  );
}
