export interface GuideItem {
  slug: string;
  title: string;
  summary: string;
  readTime: string;
  category: string;
  relatedTools: string[];
  sections: { heading: string; body: string[] }[];
}

export const GUIDES: GuideItem[] = [
  {
    slug: "reduce-pdf-or-image-to-100kb",
    title: "How to reduce a PDF or image to 100 KB or 200 KB for an online form",
    summary:
      "Hit strict upload limits on government, university, or HR portals without blurring text or uploading private scans to third-party servers.",
    readTime: "4 min read",
    category: "Documents & Images",
    relatedTools: ["pdf-compress", "image-compress", "exam-photo-resizer"],
    sections: [
      {
        heading: "1. Choose the right target format first",
        body: [
          "For photographs and ID scans, JPEG or WebP compresses 4–10x smaller than PNG because natural gradients do not need lossless pixel encoding.",
          "For multi-page scanned PDFs, reducing page render DPI from 300 DPI down to 120–150 DPI keeps text sharp on screen while cutting file size dramatically.",
        ],
      },
      {
        heading: "2. Use Target KB mode for exact portal caps",
        body: [
          "Instead of guessing quality sliders repeatedly, open our Image Compressor or Exam Photo & Signature Resizer and enter your target KB (such as 50 KB or 100 KB).",
          "officeTools runs a fast binary search over encoding quality directly in your browser Canvas so you land safely below the upload ceiling.",
        ],
      },
    ],
  },
  {
    slug: "exam-photo-and-signature-size-rules",
    title: "Photo and signature size rules for exam and application forms",
    summary:
      "Common pixel dimensions, aspect ratios, and KB limits (20–50 KB photos, 10–20 KB signatures) and how to prepare them locally.",
    readTime: "3 min read",
    category: "Images",
    relatedTools: ["exam-photo-resizer", "image-crop", "background-color-picker"],
    sections: [
      {
        heading: "Standard dimensions at a glance",
        body: [
          "Most national exam and passport portals ask for either 3.5 × 4.5 cm (approx. 413 × 531 px at 300 DPI or 200 × 230 px for lightweight web forms) for portrait photos and 140 × 60 px to 300 × 120 px for signatures.",
          "Ensure the background is plain white or light neutral—our Background Color Picker lets you replace transparent or off-white backgrounds cleanly.",
        ],
      },
      {
        heading: "Keep scans crisp at 10–20 KB",
        body: [
          "Crop tightly around the signature before resizing so wasted white margins do not consume resolution.",
          "Convert grayscale or high-contrast ink scans to JPEG at 75–85% quality to stay well inside 10–20 KB.",
        ],
      },
    ],
  },
  {
    slug: "remove-exif-gps-metadata-before-sharing",
    title: "Why you should strip EXIF and GPS metadata before sharing photos",
    summary:
      "Phone cameras embed exact GPS coordinates, device models, and timestamps inside JPG and TIFF files. Inspect and wipe them in seconds.",
    readTime: "3 min read",
    category: "Privacy",
    relatedTools: ["exif-viewer-remover", "image-compress", "hash-generator"],
    sections: [
      {
        heading: "What hides inside photo headers",
        body: [
          "Every modern smartphone writes EXIF, TIFF, and XMP segments containing camera make/model, lens aperture, capture timestamp, and often latitude/longitude within a few meters.",
          "Messaging apps sometimes strip this automatically, but email attachments, cloud links, and form uploads usually preserve original metadata intact.",
        ],
      },
      {
        heading: "Verify and strip locally",
        body: [
          "Drop your photo into the EXIF Viewer & Remover tool to inspect every embedded tag—including GPS alerts—then click Strip All Metadata to export a clean file.",
        ],
      },
    ],
  },
  {
    slug: "json-formatting-and-common-syntax-errors",
    title: "JSON formatting and validation: the rules and the common errors",
    summary:
      "Understand trailing commas, unquoted keys, and escaping rules—and spot exact line/column failures offline.",
    readTime: "4 min read",
    category: "Developer",
    relatedTools: ["json-formatter", "json-to-csv", "csv-to-json"],
    sections: [
      {
        heading: "Top 3 reasons JSON fails to parse",
        body: [
          "1) Trailing commas after the last property in an object or array. Unlike JavaScript objects, strict RFC 8259 JSON forbids trailing commas.",
          "2) Single quotes instead of double quotes around keys or string values.",
          "3) Unescaped newlines or backslashes inside string literals.",
        ],
      },
      {
        heading: "Inspect deeply nested payloads",
        body: [
          "Paste payloads into our JSON Formatter & Validator to validate syntax, sort keys alphabetically for clean diffs, or switch to the collapsible Tree Inspector.",
        ],
      },
    ],
  },
  {
    slug: "emi-vs-sip-compound-math-explained",
    title: "Loan EMI vs SIP compound returns: formulas and worked tips",
    summary:
      "See how monthly amortization splits principal and interest, and why starting an SIP early multiplies long-term returns.",
    readTime: "4 min read",
    category: "Calculators",
    relatedTools: ["loan-emi-calculator", "sip-calculator", "percentage-calculator"],
    sections: [
      {
        heading: "How EMI amortization works",
        body: [
          "In a reducing-balance loan, your monthly EMI stays fixed while the interest share is highest in early months and shrinks as principal is paid down.",
          "Export the month-by-month CSV schedule in the Loan / EMI Calculator to compare 10-year vs 15-year total interest.",
        ],
      },
      {
        heading: "Compounding in SIP investments",
        body: [
          "A Systematic Investment Plan compounds every monthly installment across the remaining horizon, turning consistent contributions into exponential wealth over 10–20 years.",
        ],
      },
    ],
  },
  {
    slug: "working-with-csv-and-excel-safely-offline",
    title: "Converting Excel, CSV, and JSON spreadsheets without cloud uploads",
    summary:
      "Handle sensitive payroll, customer lists, and financial exports completely offline inside your browser.",
    readTime: "3 min read",
    category: "Data",
    relatedTools: ["excel-to-csv", "csv-viewer-sorter", "csv-to-json"],
    sections: [
      {
        heading: "Why avoid online spreadsheet converters for confidential data",
        body: [
          "Uploading customer emails, salaries, or tax spreadsheets to remote converter servers exposes sensitive PII unnecessarily.",
          "officeTools parses .xlsx, .xls, .ods, and .csv files directly inside your browser tab using SheetJS and PapaParse—even with Wi-Fi turned off.",
        ],
      },
    ],
  },
  {
    slug: "redact-pdf-properly",
    title: "How to redact a PDF properly (and why black boxes are not enough)",
    summary:
      "Drawing a black shape in a PDF viewer hides text visually while leaving copyable characters intact underneath. Learn how real flattening removes sensitive IDs permanently.",
    readTime: "4 min read",
    category: "Documents & Privacy",
    relatedTools: ["redact-pdf", "id-masker", "pdf-metadata"],
    sections: [
      {
        heading: "1. Why vector overlays fail redaction checks",
        body: [
          "If someone places an opaque black annotation rectangle over an Aadhaar number, PAN, salary figure, or client address without removing underlying text streams, anyone can still Ctrl+A copy or extract the hidden strings with one command.",
        ],
      },
      {
        heading: "2. Flattening affected pages into pixels",
        body: [
          "Our PDF Redactor auto-detects Aadhaar numbers, PANs, emails, phone numbers, or custom search phrases, masks those exact coordinates cleanly, and rasterizes the redacted pages at 200 DPI into a flat PDF so zero hidden text remains underneath.",
        ],
      },
    ],
  },
  {
    slug: "gst-invoice-numbering-rules",
    title: "How to number GST invoices cleanly under Rule 46(b)",
    summary:
      "Format consecutive, unique, 16-character invoice numbers cleanly across financial years, and learn when CGST + SGST vs IGST applies.",
    readTime: "4 min read",
    category: "Invoices & Business",
    relatedTools: ["invoice-generator", "quotation-generator", "gst-vat-calculator"],
    sections: [
      {
        heading: "Keep numbers within 16 characters",
        body: [
          "Under CGST Rule 46(b), an invoice serial number cannot exceed 16 characters, may contain letters, digits, hyphens (-), and slashes (/), and must remain unique for a financial year (e.g., 26-27/INV/0042).",
        ],
      },
      {
        heading: "Intra-state vs Inter-state supply",
        body: [
          "Same state of supplier and recipient uses equal CGST + SGST halves. Inter-state, export, or SEZ supplies apply combined IGST. Switch seamlessly inside our Invoice Generator.",
        ],
      },
    ],
  },
  {
    slug: "old-vs-new-tax-regime-comparison",
    title: "Old vs New tax regime: when deductions beat lower slab rates",
    summary:
      "Compare Section 80C, 80D, HRA, and Home Loan interest against the streamlined New Regime standard deduction.",
    readTime: "5 min read",
    category: "Tax & Payroll",
    relatedTools: ["income-tax-regime-calculator", "salary-gratuity-calculator", "ppf-nps-ssy-calculator"],
    sections: [
      {
        heading: "Rule of thumb breakeven points",
        body: [
          "The New Tax Regime offers lower slab rates with fewer paperwork requirements and an enhanced standard deduction for salaried taxpayers. However, taxpayers claiming large HRA exemptions, full 80C + 80D limits, and Section 24(b) home loan interest can still come out ahead under the Old Regime.",
        ],
      },
    ],
  },
  {
    slug: "how-ppf-interest-is-calculated",
    title: "How PPF interest works (and why depositing before the 5th matters)",
    summary:
      "Public Provident Fund interest compounds annually but is calculated monthly on the lowest balance between the 5th and the last day of each month.",
    readTime: "3 min read",
    category: "Investments & Savings",
    relatedTools: ["ppf-nps-ssy-calculator", "fd-rd-calculator", "sip-calculator"],
    sections: [
      {
        heading: "The 5th-of-the-month rule",
        body: [
          "PPF earns interest for a month only on the minimum balance held between the close of the 5th day and the end of that month. Depositing on April 6 instead of April 4 forfeits a full month of interest on that contribution.",
        ],
      },
    ],
  },
  {
    slug: "volumetric-weight-and-cbm-explained",
    title: "Volumetric weight vs actual weight: CBM freight & courier sizing",
    summary:
      "Why bulky, light parcels are billed on dimensional weight — and how 5000 vs 6000 courier divisors and cubic meters (CBM) are computed.",
    readTime: "4 min read",
    category: "Freight & Logistics",
    relatedTools: ["cbm-calculator", "unit-converter", "profit-margin-breakeven-calculator"],
    sections: [
      {
        heading: "Chargeable weight = max(actual weight, volumetric weight)",
        body: [
          "Air couriers multiply L × W × H (in cm) and divide by 5000 (express) or 6000 (standard air cargo). Sea LCL consolidations bill on CBM (m³) or metric tonnes, whichever is higher.",
        ],
      },
    ],
  },
  {
    slug: "verify-digital-signature-on-pdfs",
    title: "How to fix 'Signature Not Verified' on official PDFs locally",
    summary:
      "Inspect PKCS#7 / CMS digital signatures inside e-Aadhaar, Form 16, GST certificates, or court orders offline and unlock password-protected official PDFs.",
    readTime: "4 min read",
    category: "Documents",
    relatedTools: ["pdf-signature-inspector", "bulk-pdf-signature-checker", "indian-pdf-password-finder"],
    sections: [
      {
        heading: "Checking embedded CMS bytes locally",
        body: [
          "Drop one document into the PDF Signature Inspector or audit up to 50 PDFs at once in the Bulk PDF Signature Checker. Need the password formula for TRACES, Protean e-PAN, or UIDAI e-Aadhaar? Check our Indian PDF Password Finder.",
        ],
      },
    ],
  },
];

export function getGuideBySlug(slug: string): GuideItem | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
