<div align="center">

# officeTools

### **167 free, fast office & productivity tools — 100% client-side, zero uploads.**

PDFs, Excel & spreadsheets, HR & payroll, meetings & Gantt timelines, business ops, email templates, images, audio/video, text, and developer utilities.  
Everything runs directly inside your browser tab. No sign-up. No ads. Works offline.

<p>
  <a href="https://officetools-app.pages.dev/">
    <img src="https://img.shields.io/badge/Live_Site-officetools--app.pages.dev-F38020?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Live on Cloudflare Pages" />
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/Tools-167_Client--Side-14b8a6?style=flat-square" alt="167 Client-Side Tools" />
  <img src="https://img.shields.io/badge/Next.js-15_App_Router-000000?style=flat-square&logo=nextdotjs" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/PWA-Offline_Ready-115e59?style=flat-square" alt="Offline PWA" />
  <img src="https://img.shields.io/badge/Cost-%240%2Fmonth-10b981?style=flat-square" alt="Zero Cost" />
</p>

[**Launch App**](https://officetools-app.pages.dev/) · [**Guides (12)**](https://officetools-app.pages.dev/guides/) · [**Privacy Inspector**](https://officetools-app.pages.dev/privacy/) · [**Report a Bug**](https://github.com/BKiran27/officeTools/issues) · [**Request a Tool**](https://github.com/BKiran27/officeTools/issues)

</div>

---

## Live Deployments

| Platform | URL | Deployment | Cost |
| --- | --- | --- | --- |
| **Cloudflare Pages** *(Primary)* | **[officetools-app.pages.dev](https://officetools-app.pages.dev/)** | Auto-deploys on every push to `main` | **$0** |

---

## How Zero-Upload Privacy Works

Most online converters upload contracts, IDs, spreadsheets, and invoices to third-party servers. **officeTools never uploads a single byte of your data.**

```mermaid
flowchart LR
    File["Your File / Text"] --> Browser["Browser Tab RAM"]
    Browser --> APIs["Web APIs & Local JS\n(Canvas, Web Crypto, PDF.js, pdf-lib, SheetJS)"]
    APIs --> Output["Instant Download / Copy / Print"]
    Browser -. "Optional local only" .-> Storage["localStorage / IndexedDB\n(Pins, Recents, Profiles, Drop Box)"]
```

**Verify it yourself in 5 seconds:**
1. Open [officetools-app.pages.dev](https://officetools-app.pages.dev/) and open DevTools (`F12`) → **Network**.
2. Turn on **Airplane Mode** (or disable Wi-Fi).
3. Merge a PDF, compress an image, format JSON, or convert an Excel file — every tool continues working with **zero network requests**.

---

## Key Features

- **Universal Home Drop Box (`IndexedDB` Handoff):** Drop any file on `/` to see compatible tools; clicking a match transfers the file directly into the tool in browser memory (`10 min` auto-expiry).
- **Command Palette & Keyboard Flow:** `Cmd/Ctrl + K` instant tool search, `/` quick hero focus, `?` shortcut modal, pinned favourites, and compact recently used history.
- **Unified Split-Pane Workspace:** Every tool shares a responsive 2-panel layout with a `50/50` ↔ `Wide output` (`40/60`) toggle, one-click `Share` link, `Pin tool`, and clean `@media print` output for calculators & business documents.
- **Saved Business Profiles:** Store company name, GSTIN/Tax ID, logo, address, currency, and notes locally for repeatable invoices, quotes, and receipts.
- **Interactive Browser Storage Inspector:** Inspect exact byte usage and selectively erase `localStorage` preferences or `IndexedDB` pending files directly on `/privacy/`.
- **Accessible & Theme-Aware:** Full **System / Light / Dark** themes, WCAG 2.1 AA contrast & keyboard navigation, reduced-motion support, and self-hosted `/pdf.worker.min.mjs`.

---

## Complete Tool Catalog (167 Tools Across 11 Categories)

| Category | Count | Highlights |
| --- | :---: | --- |
| **Documents & PDFs** | **22** | Merge, Split, Rotate, Organize, Compress, Redact (Aadhaar/PAN/Email), Compare, Sign, Watermark, Page Numbers, Metadata, Signature Checker & Bulk Audit, Indian PDF Password Finder (14 formats), DOCX, Markdown |
| **Excel & Spreadsheets** | **18** | Formula Generator & Library, Data Cleaner, Workbook Comparison, Sheet Merger, Excel → PDF/JSON, JSON → Excel, Column Splitter/Merger, Bulk Find & Replace, Formatter, Mock Data Generator, CSV Chart Visualizer (SVG), Pivot Table Helper, CSV ↔ JSON/Viewer |
| **HR & Employees** | **12** | Employee ID Card (Front/Back), Payslip Generator, Attendance Recovery Calculator, Leave Balance, Rotating Shift Scheduler, Work Experience, Notice Period / Buyout, Onboarding Checklist, Interview Scorecard, Performance Appraisal, HR Database Template, Working Days |
| **Meetings & Teams** | **12** | Meeting Agenda, Meeting Minutes (**real DOCX**/PDF/MD), Action Item Tracker, Project Gantt Timeline, Work Hours Timecard, Deadline Calculator, Kanban Task Board, Decision Matrix, RACI Matrix, RAG Status Report, Team Randomizer, Pomodoro Timer |
| **Business & Generators** | **21** | GST Invoices (Saved Profile, Logo, CGST/SGST/IGST), Quotation, Rent (HRA) & Payment Receipts, Expense Tracker, Budget Planner, Cash Flow Runway, Business Card (vCard QR), Org Chart Maker, Business Proposal, Purchase Requisition, Delivery Challan (Rule 55), Work Order, Payment Reminder, QR / Wi-Fi / vCard / UPI, Barcode, Password, Random Picker |
| **Email & Communication** | **9** | HTML Email Signature, Professional Email, Follow-up Email, Meeting Invite (**`.ics`** export), Business Announcement, Internal Memo, Printable Office Notice, Thank You Email, Apology Email |
| **Images & 3D** | **16** | Compress (Target KB), Resize, Crop, Round Corners, Exam Photo & Signature Resizer, Passport Photo Print Sheet, ID Masker, Format Converter, Filters, Watermark, Compare Images Slider, Photo Collage, EXIF Remover, Favicon/ICO Pack, 3D STL/OBJ Viewer |
| **Audio & Video** | **6** | Audio Trimmer & Volume, Audio Merger, Speed Changer, Audio → 16-bit WAV, Video Frame Extractor, Video → Animated GIF |
| **Text & Speech** | **14** | Word Counter, Reading Time, Case Converter, Dedupe, Sort, Find & Replace, Text Cleaner, Diff Checker, Email/URL/Phone Extractor, Online Notepad, Text to Speech, Speech to Text, Subtitle SRT ↔ VTT, Lorem Ipsum |
| **Developer** | **19** | JSON Formatter & Tree, SQL Formatter, XML ↔ JSON, YAML ↔ JSON, EDI/HL7 Viewer, Regex Tester + Cheat Sheet, Base64, URL & HTML Entities, UUID v4/v7, SHA-256/512 & HMAC, JWT Decoder, Unix Timestamp, Cron Explainer, IPv4 Subnet/CIDR, File Magic Bytes, SEO Meta & Robots, Color + WCAG, CSS Gradient & Shadow Studio |
| **Calculators & Converters** | **18** | Loan/EMI + CSV, SIP & Compound, FD & RD, PPF/SSY/NSC/EPF/NPS, GST/VAT, Old vs New Tax Regime, In-Hand Salary & Gratuity, Margin/Break-Even/ROI, Discount, Overtime, Unit Converter, Percentage, Age, Date Difference, CBM Freight, 3D Print Cost, Concrete Volume, Tip Splitter |

<details>
<summary><strong>Expand full list by category</strong></summary>

#### Documents & PDFs (22)
`pdf-merge` · `pdf-split` · `pdf-rotate` · `pdf-page-organizer` · `pdf-compress` · `pdf-sign` · `pdf-watermark` · `pdf-page-numbers` · `pdf-signature-inspector` · `bulk-pdf-signature-checker` · `pdf-viewer` · `pdf-text-extractor` · `csv-to-pdf` · `pdf-metadata` · `pdf-to-images` · `images-to-pdf` · `docx-converter` · `markdown-to-html` · `markdown-preview` · `redact-pdf` · `indian-pdf-password-finder` · `pdf-compare`

#### Images & 3D (16)
`image-compress` · `image-resize` · `exam-photo-resizer` · `passport-photo-sheet` · `id-masker` · `image-convert` · `image-crop` · `image-round-corners` · `image-filters` · `image-watermark` · `exif-viewer-remover` · `background-color-picker` · `stl-obj-viewer` · `compare-images` · `favicon-generator` · `photo-collage-maker`

#### Audio & Video (6)
`audio-trimmer` · `audio-merger` · `audio-to-wav` · `audio-speed-changer` · `video-frame-extractor` · `video-to-gif`

#### Text & Speech (14)
`word-counter` · `reading-time-estimator` · `case-converter` · `remove-duplicate-lines` · `sort-lines` · `find-and-replace` · `text-cleaner` · `text-diff` · `text-extractor` · `online-notepad` · `text-to-speech` · `speech-to-text` · `subtitle-converter` · `lorem-ipsum`

#### Developer (19)
`json-formatter` · `xml-to-json` · `sql-formatter` · `edi-hl7-viewer` · `file-type-checker` · `base64` · `url-encoder` · `html-entities` · `uuid-generator` · `hash-generator` · `jwt-decoder` · `unix-timestamp` · `cron-explainer` · `regex-tester` · `seo-meta-generator` · `color-converter` · `yaml-json-converter` · `ipv4-subnet-calculator` · `css-gradient-shadow-generator`

#### Calculators & Converters (18)
`unit-converter` · `percentage-calculator` · `age-calculator` · `date-difference-calculator` · `loan-emi-calculator` · `sip-calculator` · `fd-rd-calculator` · `gst-vat-calculator` · `income-tax-regime-calculator` · `discount-calculator` · `overtime-salary-calculator` · `cbm-calculator` · `three-d-print-calculator` · `concrete-volume-calculator` · `tip-splitter` · `ppf-nps-ssy-calculator` · `salary-gratuity-calculator` · `profit-margin-breakeven-calculator`

#### Data & Spreadsheets (4)
`csv-to-json` · `json-to-csv` · `csv-viewer-sorter` · `excel-to-csv`

#### Business, QR & Policy Generators (11)
`invoice-generator` · `quotation-generator` · `business-letter-generator` · `checklist-generator` · `qr-code-generator` · `barcode-generator` · `password-generator` · `random-number-picker` · `wifi-vcard-qr-generator` · `receipt-voucher-generator` · `privacy-terms-policy-generator`

</details>

---

## Guides & Transparency

- **12 Guides (`/guides/`):** Target-KB compression, exam photo & signature rules, EXIF/GPS privacy, proper PDF redaction, GST Rule 46(b) invoice numbering, Old vs New tax regime, PPF 5th-of-month rule, CBM & volumetric weight, offline spreadsheets, and signature verification.
- **Info & Trust Pages:** `/about/` · `/how-we-build-tools/` · `/editorial-policy/` · `/privacy/` · `/terms/` · `/contact/` · `/offline/`

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, `output: "export"`, `trailingSlash: true`)
- **Language & Styling:** TypeScript 5, Tailwind CSS v4, Radix UI primitives, `lucide-react`
- **Lazy-Loaded Client Engines:** `pdf-lib`, `pdfjs-dist` (self-hosted worker), `xlsx`, `papaparse`, `jszip`, `exifr`, `qrcode`, `marked`, `dompurify`
- **Fonts:** Inter (UI) & JetBrains Mono (code/data)

---

## Quick Start

```bash
git clone https://github.com/BKiran27/officeTools.git
cd officeTools
npm install
npm run dev        # http://localhost:3000
```

> **Windows PowerShell note:** If script execution policy blocks `.ps1` wrappers, use `npm.cmd` and `npx.cmd`.

### Quality Checks & Static Export

```bash
npm run typecheck  # TypeScript check (tsc --noEmit)
npm run lint       # ESLint check (eslint .)
npm run build      # Export all 254 static pages into ./out
```

---

## Hosting Configuration

`officeTools` builds to pure static files in `out/` ([next.config.ts](next.config.ts)), so it runs anywhere at **$0/month**:

| Host | Build Command | Output Dir | Env Vars |
| --- | --- | --- | --- |
| **Cloudflare Pages** *(Primary)* | `NEXT_PUBLIC_BASE_PATH="" npm run build` | `out` | `NEXT_PUBLIC_BASE_PATH=""` |
| **Vercel** | Preconfigured in [vercel.json](vercel.json) | `out` | — |
| **Netlify** | Preconfigured in [netlify.toml](netlify.toml) | `out` | — |

---

## Project Structure

```text
officeTools/
├── .github/workflows/deploy.yml   # Automated GitHub Pages build & deploy
├── public/
│   ├── manifest.webmanifest       # PWA install metadata
│   ├── pdf.worker.min.mjs         # Self-hosted PDF.js worker (offline safe)
│   └── sw.js                      # Service worker caching strategy
└── src/
    ├── app/                       # App Router pages, dynamic [slug] routes, OG images, sitemap.ts
    ├── components/                # Navbar, footer, command palette, tool-layout, storage inspector, dropzone
    ├── hooks/                     # localStorage preferences (pinned tools, recents)
    ├── lib/                       # tools-registry.ts, guides.ts, file-handoff.ts (IndexedDB), business-profile.ts
    └── tools/                     # 110 standalone client-side tools grouped by category
```

---

## Add a New Tool in 3 Steps

1. **Create the tool:** Add `src/tools/<category>/<slug>.tsx` using `ToolGrid` / `ToolPanel` (import heavy libraries dynamically with `await import(...)`).
2. **Register metadata:** Add its `ToolMeta` entry to `TOOLS` in [src/lib/tools-registry.ts](src/lib/tools-registry.ts).
3. **Wire the dynamic import:** Add `<slug>` to `TOOL_COMPONENTS` in [src/components/tool-renderer.tsx](src/components/tool-renderer.tsx).

Home counts, category grids, search, `Cmd/Ctrl + K`, Home Drop Box matching, related tools, Open Graph images, and `sitemap.xml` update automatically.

---

<div align="center">

Built by [**BKiran27**](https://github.com/BKiran27) · Free, fast, private office tools for everyone.  
If **officeTools** saves you time, consider giving the repo a ⭐!

</div>
