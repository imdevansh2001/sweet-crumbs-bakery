import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";
import { getCatalog } from "@/server/products";

// Tells search engines which pages to visit.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await getCatalog();
  const pages = [
    "",
    "/shop",
    "/about",
    "/contact",
    "/faq",
    "/delivery",
    "/refunds",
    "/privacy",
    "/terms",
    ...catalog.map((product) => `/shop/${product.slug}`),
  ];
  return pages.map((page) => ({ url: `${siteUrl}${page}` }));
}
