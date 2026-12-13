# officeTools

**Free, fast office and productivity tools that run 100% in your browser.**  
Zero file uploads · No sign-up · No ads · Offline PWA · Static export ready

---

## Highlights

- **81 Working Client-Side Tools** across 8 categories (PDFs, Images, Audio & Video, Text, Developer, Calculators, Data & Spreadsheets, Generators)
- **Privacy by Architecture**: Files, images, audio, and text stay in browser memory—nothing is ever uploaded
- **Fast Global UX**: Grouped category mega-menus, `Cmd/Ctrl + K` command palette, `/` quick search, `?` shortcuts modal, universal file-type dropzone, pinned favourites, and recent history (`localStorage`)
- **System / Light / Dark Theme**: Forest-tinted dark mode + crisp light mode, WCAG 2.1 AA accessible
- **Offline PWA**: Service worker + self-hosted `pdf.worker.min.mjs`

---

## Categories (81 Tools)

| Category | Examples |
| --- | --- |
| **Documents (14)** | PDF Merge, Split, Rotate, Organize Pages, Compress, Sign, Watermark, Signature Checker, Bulk Signature Audit, Metadata Editor, Viewer, PDF ↔ Images, DOCX → TXT/HTML, Markdown |
| **Images (11)** | Compress (target KB), Resize, Exam Photo & Signature Resizer, Passport Print Sheet, ID/Aadhaar Masker, Format Converter, Crop, Filters & B&W, Watermark, EXIF Remover, Color Picker |
| **Audio & Video (4)** | Audio Trimmer & Volume, Audio Merger, Audio → WAV, Video Frame & Thumbnail Extractor |
| **Text & Writing (13)** | Word Counter, Reading Time, Case Converter, Dedupe, Sort, Find & Replace, Text Cleaner, Diff Checker, Email/URL/Phone Extractor, Online Notepad, Text to Speech, Subtitle SRT/VTT, Lorem Ipsum |
| **Developer (14)** | JSON Formatter & Tree, XML ↔ JSON, Base64, URL & HTML Entities, UUID v4/v7, SHA-256/512 & HMAC, JWT Decoder, Unix Timestamp, Cron Explainer, Regex Tester, File Magic Bytes, SEO Meta & Robots, Color + WCAG |
| **Calculators (12)** | Unit Converter, Percentage, Age, Date Difference, Loan/EMI + CSV, SIP & Compound, GST/VAT, Old vs New Tax Regime, Discount, Overtime & Salary, CBM Freight, Tip Splitter |
| **Data (4)** | CSV → JSON, JSON → CSV (nested flatten), CSV Viewer & Sorter, Excel (`.xlsx`/`.xls`/`.ods`) → CSV/JSON |
| **Generators (7)** | Invoice (Print/PDF), Quotation / PO / Receipt, Checklist, QR Code (PNG/SVG), Code 128 Barcode (PNG/SVG), Password & Passphrase, Random Number & List Picker |

---

## Quick Start

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run typecheck
npm run lint
npm run build    # Static export into ./out
```

*(On Windows PowerShell with restricted execution policy, run `npm.cmd`.)*

---

## Deploy

Builds to static files in `out/` (`output: "export"` in `next.config.ts`):

- **GitHub Pages**: [.github/workflows/deploy.yml](.github/workflows/deploy.yml) builds with `NEXT_PUBLIC_BASE_PATH=/officeTools` on push to `main`. Enable **Settings → Pages → Source: GitHub Actions**.
- **Vercel / Netlify**: Connect the repo (`vercel.json` and `netlify.toml` point to `out/`).

---

## Add a New Tool in 3 Steps

1. Create `src/tools/<category>/<slug>.tsx` using `ToolGrid` / `ToolPanel` (import heavy libraries dynamically with `await import(...)`).
2. Add the tool metadata to `TOOLS` in `src/lib/tools-registry.ts` (and icon in `src/components/tool-icon.tsx`).
3. Register the dynamic import in `src/components/tool-renderer.tsx`.

Routes, category pages, search, `Cmd/Ctrl + K`, Open Graph images, and `sitemap.xml` update automatically.
