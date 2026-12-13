"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyButton, DownloadButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

export default function SeoMetaGeneratorTool() {
  const [title, setTitle] = useState("officeTools — Free Browser Office Utilities");
  const [description, setDescription] = useState(
    "Merge PDFs, compress images, convert spreadsheets, and format JSON locally in your browser."
  );
  const [canonicalUrl, setCanonicalUrl] = useState("https://officetools.app");
  const [ogImage, setOgImage] = useState("https://officetools.app/og-default.svg");
  const [noIndex, setNoIndex] = useState(false);

  const [sitemapUrl, setSitemapUrl] = useState("https://officetools.app/sitemap.xml");
  const [disallowPaths, setDisallowPaths] = useState("/offline\n/private/");
  const [allowAll, setAllowAll] = useState(true);

  const metaHtml = useMemo(() => {
    const esc = (s: string) => s.replace(/"/g, "&quot;");
    return [
      `<title>${title}</title>`,
      `<meta name="description" content="${esc(description)}" />`,
      noIndex ? `<meta name="robots" content="noindex, nofollow" />` : `<meta name="robots" content="index, follow" />`,
      canonicalUrl ? `<link rel="canonical" href="${esc(canonicalUrl)}" />` : "",
      `<meta property="og:type" content="website" />`,
      `<meta property="og:title" content="${esc(title)}" />`,
      `<meta property="og:description" content="${esc(description)}" />`,
      canonicalUrl ? `<meta property="og:url" content="${esc(canonicalUrl)}" />` : "",
      ogImage ? `<meta property="og:image" content="${esc(ogImage)}" />` : "",
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${esc(title)}" />`,
      `<meta name="twitter:description" content="${esc(description)}" />`,
    ]
      .filter(Boolean)
      .join("\n");
  }, [title, description, canonicalUrl, ogImage, noIndex]);

  const robotsTxt = useMemo(() => {
    const lines = ["User-agent: *"];
    if (!allowAll) {
      lines.push("Disallow: /");
    } else {
      lines.push("Allow: /");
      disallowPaths
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((path) => lines.push(`Disallow: ${path}`));
    }
    if (sitemapUrl.trim()) {
      lines.push("", `Sitemap: ${sitemapUrl.trim()}`);
    }
    return lines.join("\n");
  }, [allowAll, disallowPaths, sitemapUrl]);

  return (
    <ToolGrid>
      <ToolPanel title="SEO & Crawler Configuration">
        <Tabs defaultValue="meta">
          <TabsList>
            <TabsTrigger value="meta">Meta &amp; Open Graph</TabsTrigger>
            <TabsTrigger value="robots">Robots.txt</TabsTrigger>
          </TabsList>

          <TabsContent value="meta" className="space-y-3.5">
            <div>
              <div className="mb-1 flex justify-between text-xs text-zinc-500">
                <label htmlFor="seo-title">Page Title</label>
                <span className={title.length > 60 ? "text-amber-600" : ""}>{title.length}/60</span>
              </div>
              <Input id="seo-title" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs text-zinc-500">
                <label htmlFor="seo-desc">Meta Description</label>
                <span className={description.length > 160 ? "text-amber-600" : ""}>{description.length}/160</span>
              </div>
              <Textarea
                id="seo-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[90px]"
              />
            </div>
            <div>
              <label htmlFor="seo-url" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Canonical URL
              </label>
              <Input id="seo-url" value={canonicalUrl} onChange={(e) => setCanonicalUrl(e.target.value)} />
            </div>
            <div>
              <label htmlFor="seo-og" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Open Graph Image URL
              </label>
              <Input id="seo-og" value={ogImage} onChange={(e) => setOgImage(e.target.value)} />
            </div>
            <Switch checked={noIndex} onCheckedChange={setNoIndex} label="Set noindex, nofollow" />
          </TabsContent>

          <TabsContent value="robots" className="space-y-4">
            <Switch checked={allowAll} onCheckedChange={setAllowAll} label="Allow search crawlers" />
            <div>
              <label htmlFor="rob-dis" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Disallowed Paths (one per line)
              </label>
              <Textarea
                id="rob-dis"
                value={disallowPaths}
                onChange={(e) => setDisallowPaths(e.target.value)}
                disabled={!allowAll}
                className="min-h-[110px] font-mono text-xs"
              />
            </div>
            <div>
              <label htmlFor="rob-sm" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Sitemap URL
              </label>
              <Input id="rob-sm" value={sitemapUrl} onChange={(e) => setSitemapUrl(e.target.value)} />
            </div>
          </TabsContent>
        </Tabs>
      </ToolPanel>

      <ToolPanel title="Generated Snippets & Search Preview">
        <div className="space-y-5">
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
              Search Result Preview
            </p>
            <p className="mt-1.5 truncate text-xs text-emerald-700 dark:text-emerald-400">
              {canonicalUrl || "https://example.com"}
            </p>
            <p className="mt-0.5 text-base font-medium text-sky-700 dark:text-sky-400">
              {title || "Untitled Page"}
            </p>
            <p className="mt-1 line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">
              {description || "Meta description preview..."}
            </p>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">HTML Meta Tags</span>
              <CopyButton text={metaHtml} />
            </div>
            <Textarea
              readOnly
              value={metaHtml}
              className="min-h-[160px] bg-zinc-50 font-mono text-xs dark:bg-zinc-950"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">robots.txt</span>
              <div className="flex gap-2">
                <CopyButton text={robotsTxt} />
                <DownloadButton label=".txt" onDownload={() => downloadText(robotsTxt, "robots.txt")} />
              </div>
            </div>
            <Textarea
              readOnly
              value={robotsTxt}
              className="min-h-[110px] bg-zinc-50 font-mono text-xs dark:bg-zinc-950"
            />
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}
