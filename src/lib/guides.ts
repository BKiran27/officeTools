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
];

export function getGuideBySlug(slug: string): GuideItem | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
