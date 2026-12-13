import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/offline"],
    },
    sitemap: `${SITE_CONFIG.url}/sitemap.xml`,
  };
}
