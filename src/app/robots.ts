import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

// Asks search engines to skip private pages. Login is what protects them.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/account", "/api", "/cart", "/checkout", "/orders"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
