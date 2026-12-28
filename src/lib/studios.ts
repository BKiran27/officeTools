import type { CategoryId } from "@/lib/tools-registry";

export interface ProductStudio {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  icon: string;
  accentClass: string;
  categoryIds: CategoryId[];
  featuredSlugs: string[];
  workflowTitle: string;
  workflowSteps: { label: string; slug: string }[];
}

export const PRODUCT_STUDIOS: ProductStudio[] = [
  {
    id: "document-studio",
    name: "Document Studio",
    shortName: "Documents",
    tagline: "PDF processing, editing, signing & document workflows.",
    description:
      "Merge, split, compress, redact, watermark, sign, inspect, and convert PDFs, DOCX files, and Markdown — entirely inside browser memory.",
    icon: "FileText",
    accentClass: "border-rose-200/80 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300",
    categoryIds: ["documents"],
    featuredSlugs: ["pdf-merge", "pdf-compress", "images-to-pdf", "redact-pdf", "pdf-sign", "pdf-compare"],
    workflowTitle: "Prepare PDF for submission",
    workflowSteps: [
      { label: "Merge files", slug: "pdf-merge" },
      { label: "Compress", slug: "pdf-compress" },
      { label: "Add page numbers", slug: "pdf-page-numbers" },
      { label: "Sign PDF", slug: "pdf-sign" },
    ],
  },
  {
    id: "image-studio",
    name: "Image Studio",
    shortName: "Images",
    tagline: "Optimization, resizing, mockups, privacy & 3D preview.",
    description:
      "Polish screenshots into 2× PNG mockups, hit exact target KB limits, create passport sheets, mask IDs, strip EXIF/GPS metadata, and convert formats.",
    icon: "Image",
    accentClass: "border-sky-200/80 bg-sky-50 text-sky-700 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-300",
    categoryIds: ["images"],
    featuredSlugs: ["screenshot-studio", "image-compress", "exam-photo-resizer", "passport-photo-sheet", "exif-viewer-remover", "id-masker"],
    workflowTitle: "Publish-ready image pipeline",
    workflowSteps: [
      { label: "Crop & frame", slug: "image-crop" },
      { label: "Strip EXIF", slug: "exif-viewer-remover" },
      { label: "Compress KB", slug: "image-compress" },
    ],
  },
  {
    id: "media-studio",
    name: "Media Studio",
    shortName: "Media",
    tagline: "Client-side audio & video trimming, conversion & GIFs.",
    description:
      "Trim and merge audio tracks, adjust playback speed, convert audio to 16-bit WAV, extract crisp video frames, and turn clips into animated GIFs.",
    icon: "Film",
    accentClass: "border-fuchsia-200/80 bg-fuchsia-50 text-fuchsia-700 dark:border-fuchsia-800/60 dark:bg-fuchsia-950/40 dark:text-fuchsia-300",
    categoryIds: ["audio-video"],
    featuredSlugs: ["audio-trimmer", "audio-merger", "audio-to-wav", "video-frame-extractor", "video-to-gif", "audio-speed-changer"],
    workflowTitle: "Quick clip turnaround",
    workflowSteps: [
      { label: "Trim audio", slug: "audio-trimmer" },
      { label: "Convert to WAV", slug: "audio-to-wav" },
      { label: "Video → GIF", slug: "video-to-gif" },
    ],
  },
  {
    id: "data-studio",
    name: "Data Studio",
    shortName: "Data",
    tagline: "Excel, CSV, JSON cleaning, comparison & visualization.",
    description:
      "Clean messy workbooks, compare two Excel files cell-by-cell, merge sheets, generate formulas, build quick pivot summaries, and visualize CSV charts.",
    icon: "Table2",
    accentClass: "border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300",
    categoryIds: ["data-spreadsheets"],
    featuredSlugs: ["excel-data-cleaner", "excel-formula-generator", "excel-comparison-tool", "excel-sheet-merger", "csv-data-visualizer", "pivot-table-helper"],
    workflowTitle: "Clean & visualize spreadsheet",
    workflowSteps: [
      { label: "Clean rows", slug: "excel-data-cleaner" },
      { label: "Compare diff", slug: "excel-comparison-tool" },
      { label: "Visualize CSV", slug: "csv-data-visualizer" },
    ],
  },
  {
    id: "business-studio",
    name: "Business Studio",
    shortName: "Business",
    tagline: "GST invoices, HR, meetings, emails & operations.",
    description:
      "Run everyday office operations locally: GST invoices, payslips, employee ID cards, Gantt timelines, meeting minutes (DOCX/PDF), budgets, and email templates.",
    icon: "Briefcase",
    accentClass: "border-amber-200/80 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300",
    categoryIds: ["generators", "hr-employee", "meetings-teams", "communication", "text-writing"],
    featuredSlugs: ["invoice-generator", "payslip-generator", "employee-id-card-generator", "meeting-minutes-generator", "project-timeline-maker", "email-signature-generator"],
    workflowTitle: "Client billing & follow-up",
    workflowSteps: [
      { label: "Quotation", slug: "quotation-generator" },
      { label: "GST Invoice", slug: "invoice-generator" },
      { label: "Follow-up Email", slug: "follow-up-email-generator" },
    ],
  },
  {
    id: "developer-studio",
    name: "Developer & STEM Studio",
    shortName: "Dev & STEM",
    tagline: "Code utilities, engineering simulations & student planners.",
    description:
      "Format JSON/SQL/XML, generate TypeScript interfaces, test live CORS APIs, simulate logic gates & K-maps, visualize sorting & Fourier waves, and plan CGPA.",
    icon: "Code2",
    accentClass: "border-indigo-200/80 bg-indigo-50 text-indigo-700 dark:border-indigo-800/60 dark:bg-indigo-950/40 dark:text-indigo-300",
    categoryIds: ["developer", "engineering-lab", "student-hub", "calculators-converters"],
    featuredSlugs: ["json-formatter", "json-to-typescript", "api-request-builder", "kmap-boolean-solver", "logic-gate-simulator", "cgpa-sgpa-calculator"],
    workflowTitle: "Inspect & type an API response",
    workflowSteps: [
      { label: "Send Request", slug: "api-request-builder" },
      { label: "Format JSON", slug: "json-formatter" },
      { label: "Generate TS", slug: "json-to-typescript" },
    ],
  },
];
