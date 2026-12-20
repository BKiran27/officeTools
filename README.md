<div align="center">

# officeTools

**110 free, fast office and productivity utilities that run 100% in your browser.**  
Zero file uploads · No sign-up · No ads · Offline PWA · Static export ready

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-Static_Export-0f766e?style=flat-square&logo=github)](https://bkiran27.github.io/officeTools/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-Static_Assets-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://officetools.basavakiran27.workers.dev/)

[Live Site (Cloudflare)](https://officetools.basavakiran27.workers.dev/) · [Live Site (GitHub Pages)](https://bkiran27.github.io/officeTools/) · [Report Bug](https://github.com/BKiran27/officeTools/issues) · [Request Tool](https://github.com/BKiran27/officeTools/issues)

</div>

---

## Why officeTools?

Most online converters upload private contracts, IDs, spreadsheets, and invoices to remote servers. **officeTools processes everything inside your browser tab** using Web APIs (`Canvas`, `Web Crypto`, `Web Audio`, `IndexedDB`, and lazily loaded `pdf-lib`, `pdfjs-dist`, `xlsx`, `jszip`, `exifr`, `qrcode`).

| Principle | How It Works |
| --- | --- |
| **Zero Uploads** | Files never leave device RAM. Open DevTools **Network** tab or toggle Airplane Mode to verify. |
| **Home Drop Box Handoff** | Drop any file on `/` and open a matched tool—the file transfers locally via `IndexedDB` (`src/lib/file-handoff.ts`). |
| **Instant Discovery** | Grouped category mega-menus, `Cmd/Ctrl + K` command palette, `/` quick focus, `?` shortcuts, pins & recents. |
| **Ergonomic Workspaces** | Consistent 2-panel tool layout with `50/50` / `Wide output` (`40/60`) split toggle, print stylesheet, and `Share` URLs. |
| **Browser Storage Control** | Built-in live storage inspector (`localStorage` + `IndexedDB`) inside `/privacy` and the footer settings modal. |
| **Offline PWA** | Pre-caches core static routes and self-hosted `/pdf.worker.min.mjs` for offline use (`output: "export"`). |

---

## Tool Directory (110 Tools across 8 Categories)

<details open>
<summary><strong>1. Documents &amp; PDFs (22 tools)</strong></summary>

- **Organize:** PDF Merge, PDF Split, PDF Rotate, PDF Page Organizer, PDF Compress (lossless & raster), PDF Viewer, PDF Text Extractor, CSV to PDF, PDF to Images, Images to PDF
- **Sign, Redact & Inspect:** PDF Sign, PDF Watermark, PDF Page Numbers, **PDF Redactor** (auto-detect Aadhaar/PAN/phone/email + 200 DPI flattening), **Compare PDF Files** (text & red pixel diff), PDF Metadata Viewer/Editor, PDF Signature Inspector, Bulk PDF Signature Audit (up to 50 files), **Indian PDF Password Finder** (14 official formats + local test)
- **Office & Markdown:** DOCX → TXT/HTML, Markdown → HTML, Live Markdown Preview & Editor

</details>

<details>
<summary><strong>2. Images &amp; 3D (16 tools)</strong></summary>

- **Compress & Size:** Image Compressor (Target KB & slider), Resize, Crop, Round Corners & Circle Avatar, Exam Photo & Signature Resizer (SSC/UPSC/NTA/PAN presets), Passport Photo Print Sheet (4×6 / A4 cut marks)
- **Edit, Mask & Compare:** ID / Aadhaar Masker, Format Converter (PNG/JPG/WebP), Image Filters & B&W, Watermark, Background Color Picker, **Compare Images** (swipe slider + side-by-side + pixel diff), **Photo Collage Maker** (2–9 images)
- **Inspect & Export:** EXIF Viewer & Metadata Remover, **Favicon & App Icon Pack** (`favicon.ico` + PNGs + `site.webmanifest`), **3D Model Viewer** (STL / OBJ)

</details>

<details>
<summary><strong>3. Audio &amp; Video (6 tools)</strong></summary>

- Audio Trimmer & Volume, Audio Merger, Audio Speed Changer, Audio → 16-bit PCM WAV, Video Frame Extractor, Video → Animated GIF

</details>

<details>
<summary><strong>4. Text &amp; Speech (14 tools)</strong></summary>

- **Count & Clean:** Word & Character Counter, Reading Time Estimator, Case Converter, Remove Duplicate Lines, Sort Lines, Find & Replace (regex), Text Cleaner
- **Extract & Edit:** Text Diff Checker, Email / URL / Phone Extractor, Online Notepad (`localStorage`), Text to Speech, Speech to Text, Subtitle Converter (SRT ↔ VTT), Lorem Ipsum Generator

</details>

<details>
<summary><strong>5. Developer Tools (19 tools)</strong></summary>

- **Format & Validate:** JSON Formatter & Tree Inspector, SQL Formatter, XML ↔ JSON, **YAML ↔ JSON Converter**, EDI / HL7 Viewer, Regex Tester + Cheat Sheet
- **Encode, Hash & Network:** Base64, URL Encoder, HTML Entities, UUID v4/v7, Hash Generator (SHA-256/384/512 + HMAC), JWT Decoder, Unix Timestamp, Cron Explainer, **IPv4 Subnet & CIDR Calculator**
- **Inspect & UI:** File Type Magic-Byte Checker, SEO Meta & Robots Generator, Color Converter (HEX/RGB/HSL + WCAG), **CSS Gradient & Box-Shadow Studio**

</details>

<details>
<summary><strong>6. Calculators &amp; Converters (18 tools)</strong></summary>

- **Finance & India Tax:** Loan / EMI Calculator + CSV, SIP & Compound Calculator, FD & RD Calculator, **PPF / SSY / NSC / EPF & NPS Calculator**, GST / VAT Calculator, Income Tax Regime Comparison (Old vs New), **In-Hand Salary & Gratuity Calculator**, **Margin, Break-Even & ROI Calculator**, Discount Calculator, Overtime & Salary Calculator
- **Everyday, Dates & Engineering:** Unit Converter, Percentage Calculator, Age Calculator, Date Difference Calculator, CBM Freight Calculator, 3D Print Cost Calculator, Concrete Volume Calculator, Tip Splitter

</details>

<details>
<summary><strong>7. Data &amp; Spreadsheets (4 tools)</strong></summary>

- CSV → JSON, JSON → CSV (with nested flattening), Interactive CSV Viewer & Sorter, Excel (`.xlsx` / `.xls` / `.ods`) → CSV / JSON

</details>

<details>
<summary><strong>8. Business, QR &amp; Policy Generators (11 tools)</strong></summary>

- **Business Documents:** Invoice Generator (Saved Business Profile, Logo upload, India CGST/SGST & IGST, lakh/crore numbering, Print/PDF), Quotation / PO Generator, **Rent & Payment Receipt Generator** (HRA / Credit & Debit Notes), Business & HR Letter Generator, **Privacy, Terms & Cookie Policy Builder** (DPDP / GDPR), Checklist Generator
- **Codes & IDs:** QR Code Generator (PNG/SVG), **Wi-Fi Card, vCard `.vcf` & UPI QR**, Code 128 Barcode Generator (PNG/SVG), Password & Passphrase Generator, Random Number & List Picker

</details>

---

## Guides, Info & Legal Routes

- **12 Practical Guides (`/guides`):** Reducing PDFs/photos to 100 KB, Indian exam photo/signature rules, EXIF/GPS privacy, proper PDF redaction, GST Rule 46(b) invoice numbering, Old vs New Tax Regime, PPF 5th-of-month rule, CBM & volumetric weight, offline spreadsheets, and more.
- **Transparency & Legal:** `/about`, `/how-we-build-tools`, `/editorial-policy`, `/privacy` (interactive storage inspector), `/terms`, `/contact`, and `/offline`.

---

## Local Development

```bash
git clone https://github.com/BKiran27/officeTools.git
cd officeTools
npm install
npm run dev       # http://localhost:3000
```

> **Windows PowerShell tip:** If execution policy blocks `.ps1` wrappers, run `npm.cmd` and `npx.cmd`.

### Quality Checks & Static Build

```bash
npm run typecheck # tsc --noEmit
npm run lint      # eslint .
npm run build     # Static HTML/JS export into ./out
```

---

## Hosting & Deployment

`officeTools` is configured with `output: "export"` and `trailingSlash: true` in [next.config.ts](next.config.ts), generating pure static assets in `out/`.

### Option 1: Cloudflare Workers Static Assets ($0 Free Plan)

Deployed live at **`https://officetools.basavakiran27.workers.dev/`** as a zero-cost, assets-only Worker (zero compute usage, free SSL/HTTPS):

```bash
# Build root-path static export and deploy with the official cf CLI
NEXT_PUBLIC_BASE_PATH="" npm run build
cf deploy ./out
```

*(On Windows PowerShell: `$env:NEXT_PUBLIC_BASE_PATH=""; npm.cmd run build; cf.cmd deploy ./out`)*

### Option 2: GitHub Pages (Automated via GitHub Actions)

The repository includes [.github/workflows/deploy.yml](.github/workflows/deploy.yml), which automatically builds with `NEXT_PUBLIC_BASE_PATH=/officeTools` and deploys `./out` on every push to `main`.

**One-time repository setup:**
1. Open **Settings → Pages** in your GitHub repository (`https://github.com/BKiran27/officeTools/settings/pages`).
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Re-run the latest workflow (or push a commit to `main`) — your site will go live at:  
   **`https://bkiran27.github.io/officeTools/`**

### Option 3: Vercel / Netlify

- **Vercel:** Import repo directly (`vercel.json` is preconfigured for `./out`).
- **Netlify:** Connect repo (`netlify.toml` publishes `./out` with `npm run build`).

---

## Project Architecture

```text
src/
├── app/                   # App Router pages (/, /category/[id], /tools/[slug], /guides, /privacy, sitemap.ts)
├── components/            # Shared shell (navbar, footer, command palette, tool-layout, storage inspector, file-dropzone)
├── hooks/                 # localStorage state hooks (pins, recents)
├── lib/                   # Tool registry (single source of truth), guides, file-handoff (IndexedDB), business profile
└── tools/                 # 110 standalone client-side implementations grouped by category
public/
├── sw.js                  # Offline PWA service worker
├── pdf.worker.min.mjs     # Self-hosted PDF.js worker (zero external CDN requests)
└── manifest.webmanifest   # PWA install metadata
```

### Add a New Tool in 3 Steps

1. **Create component:** Add `src/tools/<category>/<slug>.tsx` using `ToolGrid` / `ToolPanel` (lazy-load heavy packages via dynamic `import(...)`).
2. **Register metadata:** Add the `ToolMeta` entry in `TOOLS` inside [src/lib/tools-registry.ts](src/lib/tools-registry.ts).
3. **Map dynamic import:** Add `<slug>` to `TOOL_COMPONENTS` inside [src/components/tool-renderer.tsx](src/components/tool-renderer.tsx).

Category counts, search, `Cmd/Ctrl + K`, home dropzone matching, related tools, Open Graph metadata, and `sitemap.xml` update automatically.
