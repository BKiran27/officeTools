<div align="center">

# officeTools

**110 free, fast office and productivity tools that run 100% in your browser.**  
Zero uploads · No sign-up · No ads · Offline PWA · Static export

[![Live on Cloudflare Pages](https://img.shields.io/badge/Live-officetools--app.pages.dev-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://officetools-app.pages.dev/)
[![GitHub Pages](https://img.shields.io/badge/Mirror-GitHub_Pages-0f766e?style=flat-square&logo=github)](https://bkiran27.github.io/officeTools/)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

**[Open Live App](https://officetools-app.pages.dev/)** · **[Browse Guides](https://officetools-app.pages.dev/guides/)** · **[Privacy Inspector](https://officetools-app.pages.dev/privacy/)** · **[Report Bug](https://github.com/BKiran27/officeTools/issues)** · **[Request Tool](https://github.com/BKiran27/officeTools/issues)**

</div>

---

## Live Deployments ($0 Cost)

| Environment | URL | Deploy Trigger |
| --- | --- | --- |
| **Primary (Cloudflare Pages)** | [https://officetools-app.pages.dev/](https://officetools-app.pages.dev/) | Auto-builds on every push to `main` |
| **Backup (GitHub Pages)** | [https://bkiran27.github.io/officeTools/](https://bkiran27.github.io/officeTools/) | Automated via [deploy.yml](.github/workflows/deploy.yml) |

---

## Why officeTools?

Most online converters upload private contracts, IDs, spreadsheets, and invoices to remote servers. **officeTools processes everything directly inside your browser tab** using standard Web APIs (`Canvas`, `Web Crypto`, `Web Audio`, `IndexedDB`) and lazily loaded client-side libraries (`pdf-lib`, `pdfjs-dist`, `xlsx`, `jszip`, `exifr`, `qrcode`).

| Feature | How It Works |
| --- | --- |
| **Zero File Uploads** | Files stay in browser memory. Open DevTools → **Network** or enable Airplane Mode to verify. |
| **Universal Drop Box Handoff** | Drop any file on `/` and jump straight into a matching tool—transferred locally via `IndexedDB` (`10 min` TTL). |
| **Fast Global UX** | Category mega-menus, `Cmd/Ctrl + K` command palette, `/` quick focus, `?` shortcuts, pins & recent history. |
| **Ergonomic Workspaces** | Consistent 2-panel tool layout with `50/50` / `Wide output` (`40/60`) split toggle, print stylesheet, and `Share` URLs. |
| **Live Storage Inspector** | Inspect and selectively erase local browser data (`localStorage` + `IndexedDB`) directly on `/privacy/`. |
| **Offline PWA** | Pre-caches core static routes and self-hosted `/pdf.worker.min.mjs` with zero external CDN worker requests. |
| **Full Light / Dark / System** | Accessible WCAG 2.1 AA theme system with smooth micro-interactions and reduced-motion support. |

---

## All 110 Tools Across 8 Categories

<details open>
<summary><strong>1. Documents &amp; PDFs — 22 tools</strong></summary>

- **Organize:** PDF Merge, PDF Split, PDF Rotate, PDF Page Organizer, PDF Compress (lossless & raster), PDF Viewer, PDF Text Extractor, CSV to PDF, PDF to Images, Images to PDF
- **Sign, Redact & Inspect:** PDF Sign, PDF Watermark, PDF Page Numbers, **PDF Redactor** (auto-detect Aadhaar/PAN/phone/email + permanent 200 DPI flattening), **Compare PDF Files** (text + red pixel diff overlay), PDF Metadata Viewer/Editor, PDF Signature Inspector, Bulk PDF Signature Audit (up to 50 PDFs), **Indian PDF Password Finder** (14 official formats + local unlock test)
- **Office & Markdown:** DOCX → TXT/HTML, Markdown → HTML, Live Markdown Preview & Editor

</details>

<details>
<summary><strong>2. Images &amp; 3D — 16 tools</strong></summary>

- **Compress & Resize:** Image Compressor (Target KB & quality slider), Resize, Crop, Round Corners & Circle Avatar, Exam Photo & Signature Resizer (SSC/UPSC/NTA/PAN presets), Passport Photo Print Sheet (4×6 / A4 cut marks)
- **Edit, Mask & Compare:** ID / Aadhaar Masker, Format Converter (PNG/JPG/WebP), Image Filters & B&W, Watermark, Background Color Picker, **Compare Images** (swipe slider, side-by-side & pixel diff), **Photo Collage Maker** (2–9 photos)
- **Inspect & Export:** EXIF Viewer & Metadata Remover, **Favicon & App Icon Pack** (multi-res `favicon.ico` + PNGs + `site.webmanifest`), **3D Model Viewer** (STL / OBJ)

</details>

<details>
<summary><strong>3. Audio &amp; Video — 6 tools</strong></summary>

- Audio Trimmer & Volume, Audio Merger, Audio Speed Changer, Audio → 16-bit PCM WAV, Video Frame Extractor, Video → Animated GIF

</details>

<details>
<summary><strong>4. Text &amp; Speech — 14 tools</strong></summary>

- **Count & Clean:** Word & Character Counter, Reading Time Estimator, Case Converter, Remove Duplicate Lines, Sort Lines, Find & Replace (regex), Text Cleaner
- **Extract & Edit:** Text Diff Checker, Email / URL / Phone Extractor, Online Notepad (`localStorage`), Text to Speech, Speech to Text, Subtitle Converter (SRT ↔ VTT), Lorem Ipsum Generator

</details>

<details>
<summary><strong>5. Developer Tools — 19 tools</strong></summary>

- **Format & Validate:** JSON Formatter & Tree Inspector, SQL Formatter, XML ↔ JSON, **YAML ↔ JSON Converter**, EDI / HL7 Viewer, Regex Tester + Cheat Sheet
- **Encode, Hash & Network:** Base64, URL Encoder, HTML Entities, UUID v4/v7, Hash Generator (SHA-256/384/512 + HMAC), JWT Decoder, Unix Timestamp, Cron Explainer, **IPv4 Subnet & CIDR Calculator**
- **Inspect & UI:** File Type Magic-Byte Checker, SEO Meta & Robots Generator, Color Converter (HEX/RGB/HSL + WCAG), **CSS Gradient & Box-Shadow Studio**

</details>

<details>
<summary><strong>6. Calculators &amp; Converters — 18 tools</strong></summary>

- **Finance & India Tax:** Loan / EMI Calculator + CSV, SIP & Compound Calculator, FD & RD Calculator, **PPF / SSY / NSC / EPF & NPS Calculator**, GST / VAT Calculator, Income Tax Regime Comparison (Old vs New), **In-Hand Salary & Gratuity Calculator**, **Margin, Break-Even & ROI Calculator**, Discount Calculator, Overtime & Salary Calculator
- **Everyday, Dates & Engineering:** Unit Converter, Percentage Calculator, Age Calculator, Date Difference Calculator, CBM Freight Calculator, 3D Print Cost Calculator, Concrete Volume Calculator, Tip Splitter

</details>

<details>
<summary><strong>7. Data &amp; Spreadsheets — 4 tools</strong></summary>

- CSV → JSON, JSON → CSV (nested flattening), Interactive CSV Viewer & Sorter, Excel (`.xlsx` / `.xls` / `.ods`) → CSV / JSON

</details>

<details>
<summary><strong>8. Business, QR &amp; Policy Generators — 11 tools</strong></summary>

- **Business Documents:** Invoice Generator (Saved Business Profile, Logo upload, India CGST/SGST & IGST, lakh/crore numbering, Print/PDF), Quotation / PO Generator, **Rent & Payment Receipt Generator** (HRA / Credit & Debit Notes), Business & HR Letter Generator, **Privacy, Terms & Cookie Policy Builder** (India DPDP / GDPR), Checklist Generator
- **Codes & IDs:** QR Code Generator (PNG/SVG), **Wi-Fi Card, vCard `.vcf` & UPI QR**, Code 128 Barcode Generator (PNG/SVG), Password & Passphrase Generator, Random Number & List Picker

</details>

---

## Guides & Transparency Pages

- **12 Practical Guides (`/guides/`):** Compressing PDFs/photos to 100 KB, exam photo/signature rules, EXIF/GPS privacy, proper PDF redaction, GST Rule 46(b) numbering, Old vs New Tax Regime, PPF 5th-of-month rule, CBM & volumetric weight, offline spreadsheets, and more.
- **Trust & Legal:** `/about/`, `/how-we-build-tools/`, `/editorial-policy/`, `/privacy/` (live storage inspector), `/terms/`, `/contact/`, and `/offline/`.

---

## Local Development

```bash
git clone https://github.com/BKiran27/officeTools.git
cd officeTools
npm install
npm run dev        # http://localhost:3000
```

> **Windows PowerShell:** If execution policy blocks `.ps1` scripts, run `npm.cmd` and `npx.cmd`.

### Checks & Production Static Build

```bash
npm run typecheck  # tsc --noEmit
npm run lint       # eslint .
npm run build      # Static HTML/JS export into ./out
```

---

## Hosting Configuration

`officeTools` uses `output: "export"` and `trailingSlash: true` in [next.config.ts](next.config.ts).

- **Cloudflare Pages (Primary — `https://officetools-app.pages.dev/`):**  
  Connected to `BKiran27/officeTools` (`main`).  
  Build command: `NEXT_PUBLIC_BASE_PATH="" npm run build` · Output directory: `out`.
- **GitHub Pages (Mirror — `https://bkiran27.github.io/officeTools/`):**  
  Automated by [.github/workflows/deploy.yml](.github/workflows/deploy.yml) with `NEXT_PUBLIC_BASE_PATH=/officeTools`.
- **Vercel / Netlify:** Preconfigured via [vercel.json](vercel.json) and [netlify.toml](netlify.toml).

---

## Project Structure

```text
src/
├── app/          # App Router routes (/, /category/[id], /tools/[slug], /guides, /privacy, sitemap.ts)
├── components/   # Shell (navbar, footer, command palette, tool-layout, storage inspector, file-dropzone)
├── hooks/        # localStorage hooks (pins, recents)
├── lib/          # Tool registry (single source of truth), guides, IndexedDB file-handoff, business profile
└── tools/        # 110 standalone client-side tools organized by category
public/
├── sw.js                 # Offline PWA service worker
├── pdf.worker.min.mjs    # Self-hosted PDF.js worker
└── manifest.webmanifest  # PWA install metadata
```

### Add a New Tool in 3 Steps

1. **Create component:** Add `src/tools/<category>/<slug>.tsx` using `ToolGrid` / `ToolPanel` (lazy-load heavy packages via dynamic `import(...)`).
2. **Register metadata:** Add the `ToolMeta` entry to `TOOLS` in [src/lib/tools-registry.ts](src/lib/tools-registry.ts).
3. **Map import:** Add `<slug>` to `TOOL_COMPONENTS` in [src/components/tool-renderer.tsx](src/components/tool-renderer.tsx).

Category counts, search, `Cmd/Ctrl + K`, home dropzone matching, related tools, Open Graph metadata, and `sitemap.xml` update automatically.
