import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TOOLS, getCategoryById, getToolBySlug } from "@/lib/tools-registry";
import { SITE_CONFIG } from "@/lib/site";
import { ToolLayout } from "@/components/tool-layout";
import { ToolRenderer } from "@/components/tool-renderer";

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return {};

  const category = getCategoryById(tool.category);
  const title = `${tool.name} — Free Online Browser Tool`;
  const description = `${tool.description} Runs 100% locally in your browser with zero file uploads.`;
  const url = `${SITE_CONFIG.url}/tools/${tool.slug}`;

  return {
    title,
    description,
    keywords: [...tool.keywords, category?.name || "", "client-side", "privacy", "officeTools"],
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: SITE_CONFIG.name,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  const category = getCategoryById(tool.category);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${tool.name} — officeTools`,
    description: tool.description,
    applicationCategory: category?.name || "UtilitiesApplication",
    operatingSystem: "Any (Web Browser)",
    url: `${SITE_CONFIG.url}/tools/${tool.slug}`,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: "100% client-side processing, zero file uploads, works offline",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ToolLayout tool={tool}>
        <ToolRenderer slug={tool.slug} />
      </ToolLayout>
    </>
  );
}
