# officeTools

> **Office tools that respect your privacy.**  
> A collection of 75 free, fast office and productivity utilities that run **100% locally in your browser**. Zero file uploads, zero tracking, zero ads, and offline-ready as an installable PWA.

---

## Features

- **75 Working Client-Side Tools** across 8 categories:
  - **Documents**: PDF Merge, PDF Split, Rotate PDF, Organize PDF Pages, Compress PDF, Sign PDF, Add Watermark to PDF, PDF Signature Checker, Bulk PDF Signature Checker, PDF Viewer, PDF to Images, Images to PDF, DOCX to TXT & HTML, Markdown to HTML, Markdown Preview
  - **Images**: Compress JPG/PNG/WebP (with target KB mode), Resize, Exam Photo & Signature Resizer, ID / Aadhaar Masker, Format Converter, Crop & Transform, Image Filters & B&W, Add Watermark, EXIF Viewer & Remover, Background Color Picker & Filler
  - **Audio & Video**: Audio Trimmer & Volume Studio, Audio to WAV Converter, Video Frame & Thumbnail Extractor
  - **Text & Writing**: Word/Character Counter, Reading Time Estimator, Case Converter, Remove Duplicate Lines, Sort Lines, Find & Replace (with RegEx), Text Diff Checker, Email/URL/Phone Extractor, Online Notepad, Text to Speech, Subtitle & SRT Converter, Lorem Ipsum Generator
  - **Developer**: JSON Formatter/Validator/Tree, XML to JSON Converter, Base64 Encode/Decode, URL Encode/Decode & Query Editor, HTML Entity Encoder/Decoder, UUID v4/v7 Generator, SHA-256/512 & HMAC Hash Generator, Unix Timestamp Converter, Regex Tester, File Type & Magic Bytes Checker, SEO Meta & Robots.txt Generator, Color Converter + WCAG Contrast Checker
  - **Calculators & Converters**: Unit Converter (Length, Weight, Temp, Data, Time), Percentage Calculator, Age Calculator, Date Difference & Business Days, Loan/EMI Calculator with Amortization CSV Export, SIP & Compound Interest Calculator, GST/VAT & Discount Calculator, Old vs New Tax Regime Calculator, Discount Calculator, Overtime & Salary Calculator, CBM & Freight Volume Calculator, Tip Splitter
  - **Data & Spreadsheets**: CSV to JSON, JSON to CSV (with nested flattening), CSV Viewer & Sorter, Excel (XLSX/XLS/ODS) to CSV/JSON
  - **Generators**: Invoice & Receipt Generator (Print/PDF), Quotation, PO & Receipt Generator, Checklist Generator, QR Code Generator (PNG + SVG), Barcode Generator (Code 128 PNG + SVG), Password & Passphrase Generator with Entropy Meter, Random Number & List Picker
- **Global UX**: Grouped Category Mega-Menus, `Cmd/Ctrl + K` Command Palette, `?` Keyboard Shortcuts Modal, `/` Quick Search focus, Hero Universal File Dropzone, `Our picks` grid, Signature & Finance Spotlight card, Pinned Favourites, Recently Used tools (`localStorage`), Guides (`/guides`), 3-state `System / Light / Dark` theme toggle, accessible WCAG 2.1 AA controls, and reduced-motion support.
- **PWA & Offline Support**: Installable web app with a local Service Worker (`public/sw.js`) and self-hosted PDF.js worker (`public/pdf.worker.min.mjs`).
- **Static Export Ready**: Builds to a pure static `out/` directory with unique SEO metadata, Open Graph images, `SoftwareApplication` JSON-LD structured data, `sitemap.xml`, and `robots.txt`.

---

## Project Structure

```text
├── public/
│   ├── icons/icon.svg            # App icon (SVG, maskable)
│   ├── manifest.webmanifest      # PWA manifest
│   ├── og-default.svg            # Default Open Graph artwork
│   ├── pdf.worker.min.mjs        # Self-hosted PDF.js worker (works offline)
│   └── sw.js                     # Offline Service Worker
├── src/
│   ├── app/
│   │   ├── globals.css           # Design tokens, theme vars, checkerboard, reduced-motion
│   │   ├── layout.tsx            # Root layout, Inter + JetBrains Mono, theme init
│   │   ├── page.tsx              # Home directory + WebApplication JSON-LD
│   │   ├── not-found.tsx         # Styled 404 page
│   │   ├── offline/page.tsx      # Offline fallback page
│   │   ├── privacy/page.tsx      # Privacy policy
│   │   ├── terms/page.tsx        # Terms of use
│   │   ├── contact/page.tsx      # Contact & feedback
│   │   ├── sitemap.ts            # Static sitemap.xml from registry
│   │   ├── robots.ts             # Static robots.txt
│   │   └── tools/[slug]/
│   │       ├── page.tsx          # Static tool page + SoftwareApplication schema
│   │       └── opengraph-image.tsx # Per-tool generated OG PNG
│   ├── components/
│   │   ├── providers/            # ThemeProvider, ToastProvider
│   │   ├── ui/                   # Hand-crafted accessible primitives + Radix wrappers
│   │   ├── command-palette.tsx   # Cmd/Ctrl+K quick switcher
│   │   ├── footer.tsx
│   │   ├── home-client.tsx
│   │   ├── navbar.tsx
│   │   ├── pwa-register.tsx
│   │   ├── tool-card.tsx
│   │   ├── tool-icon.tsx
│   │   ├── tool-layout.tsx       # Shared tool template (breadcrumb, how-it-works, 2-panel grid)
│   │   └── tool-renderer.tsx     # Lazy dynamic import map for heavy libs
│   ├── hooks/
│   │   └── use-tool-preferences.ts # Favorites & recent history in localStorage
│   ├── lib/
│   │   ├── image-utils.ts        # Shared Canvas & color helpers
│   │   ├── markdown.ts           # Lazy marked + DOMPurify sanitizer
│   │   ├── site.ts               # Site metadata constants
│   │   ├── tools-registry.ts     # Single source of truth for all tools & categories
│   │   └── utils.ts              # cn, formatBytes, downloadBlob, downloadText
│   └── tools/                    # 38 client-side tool implementations grouped by category
│       ├── calculators/
│       ├── data/
│       ├── developer/
│       ├── documents/
│       ├── generators/
│       ├── images/
│       └── text/
├── next.config.ts                # output: "export", images: { unoptimized: true }
├── netlify.toml
└── vercel.json
```

---

## Getting Started Locally

### Prerequisites
- Node.js 20+ (tested on Node 24)
- npm 10+

### Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Quality Checks & Static Build

```bash
# TypeScript check
npm run typecheck

# ESLint
npm run lint

# Build static export into ./out
npm run build
```

You can preview the production static export locally with:

```bash
npx serve out
```

---

## Deployment

Because `next.config.ts` sets `output: "export"`, the site builds to pure HTML/CSS/JS in `out/` with zero Node.js server runtime required.

### Deploy to GitHub Pages (Included)
1. `.github/workflows/deploy.yml` automatically builds with `NEXT_PUBLIC_BASE_PATH=/officeTools` and deploys `out/` on every push to `main`.
2. In your GitHub repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Your live site will publish to `https://bkiran27.github.io/officeTools/`.

### Deploy to Vercel
1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in the [Vercel Dashboard](https://vercel.com/new).
3. Vercel automatically detects Next.js (`vercel.json` specifies `outputDirectory: "out"`).
4. Optional environment variable: set `NEXT_PUBLIC_SITE_URL=https://your-domain.com` for canonical URLs and `sitemap.xml`.
5. Click **Deploy**.

### Deploy to Netlify
1. Push this repository to GitHub/GitLab/Bitbucket.
2. Create a new site from Git in [Netlify](https://app.netlify.com/).
3. `netlify.toml` already configures:
   - Build command: `npm run build`
   - Publish directory: `out`
   - Clean 404 fallback & cache headers.
4. Click **Deploy site**.

---

## How to Add a New Tool in Under 10 Minutes

1. **Create the tool component** inside `src/tools/<category>/<slug>.tsx` using `"use client"`, `ToolGrid`, `ToolPanel`, and the shared UI primitives (`FileDropzone`, `CopyButton`, `DownloadButton`, `ResetButton`).
   - If the tool needs a heavy third-party library, import it dynamically (`await import("...")`) inside an event handler or `useEffect` so the main bundle stays fast.
2. **Register the tool** in `src/lib/tools-registry.ts`:
   - Add a `ToolMeta` entry to `TOOLS` (`slug`, `name`, `description`, `category`, `icon`, `keywords`, `howItWorks`, `related`).
   - If the icon name isn't already imported in `src/components/tool-icon.tsx`, add it to `ICON_MAP`.
3. **Wire lazy loading** in `src/components/tool-renderer.tsx`:
   - Add `"<slug>": dynamic(() => import("@/tools/<category>/<slug>"), { loading })` to `TOOL_COMPONENTS`.
4. **Done!** The home page grid, category filter, `Cmd/Ctrl+K` command palette, `/tools/<slug>` static route, per-tool SEO metadata, `SoftwareApplication` schema, Open Graph image, and `sitemap.xml` all update automatically from the registry.
