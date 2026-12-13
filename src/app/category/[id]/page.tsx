import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES, CategoryId, getCategoryById, getToolsByCategory } from "@/lib/tools-registry";
import { SITE_CONFIG } from "@/lib/site";
import { CategoryClient } from "@/components/category-client";

interface CategoryPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { id } = await params;
  const cat = getCategoryById(id as CategoryId);
  if (!cat) return {};
  const count = getToolsByCategory(cat.id).length;

  return {
    title: `${cat.name} Tools (${count} Free Browser Utilities)`,
    description: `${cat.description} All ${count} ${cat.name.toLowerCase()} tools run locally with zero uploads.`,
    alternates: { canonical: `${SITE_CONFIG.url}/category/${cat.id}` },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { id } = await params;
  const cat = getCategoryById(id as CategoryId);
  if (!cat) notFound();

  return <CategoryClient category={cat} />;
}
