import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  // Demo/staging deployments are hidden from search engines entirely.
  if (!siteConfig.allowIndexing) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/mr/admin", "/api/", "/cart", "/mr/cart", "/checkout", "/mr/checkout", "/order/", "/mr/order/"],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
