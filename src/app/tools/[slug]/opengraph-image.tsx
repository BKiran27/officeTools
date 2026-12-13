import { ImageResponse } from "next/og";
import { TOOLS, getCategoryById, getToolBySlug } from "@/lib/tools-registry";

export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  const category = tool ? getCategoryById(tool.category) : undefined;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#09090b",
          color: "#fafafa",
          padding: "64px 72px",
          fontFamily: "sans-serif",
          backgroundImage:
            "radial-gradient(circle at 85% 15%, rgba(20, 184, 166, 0.22), transparent 45%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                backgroundColor: "#0f766e",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 26,
                fontWeight: 700,
                color: "#ffffff",
              }}
            >
              oT
            </div>
            <span style={{ fontSize: 30, fontWeight: 700 }}>officeTools</span>
          </div>
          {category && (
            <div
              style={{
                fontSize: 22,
                padding: "8px 20px",
                borderRadius: 999,
                border: "1px solid rgba(45, 212, 191, 0.4)",
                backgroundColor: "rgba(15, 118, 110, 0.25)",
                color: "#5eead4",
              }}
            >
              {category.name}
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.1 }}>
            {tool?.name || "officeTools"}
          </div>
          <div style={{ fontSize: 30, color: "#a1a1aa", lineHeight: 1.4, maxWidth: 960 }}>
            {tool?.description || "Fast, private office tools that run in your browser."}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 28,
            fontSize: 22,
            color: "#5eead4",
          }}
        >
          <span>100% Client-Side</span>
          <span>•</span>
          <span>No Uploads</span>
          <span>•</span>
          <span>Works Offline</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
