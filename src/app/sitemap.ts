import type { MetadataRoute } from "next";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://pixelmart-client-gamma.vercel.app"
).replace(/\/+$/, "");
const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/explore`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.5 },
  ];

  const dynamicRoutes: MetadataRoute.Sitemap = [];

  if (API_BASE) {
    try {
      const prodRes = await fetch(`${API_BASE}/api/products?limit=200`, {
        next: { revalidate: 3600 },
      });
      if (prodRes.ok) {
        const json = (await prodRes.json()) as {
          data?: Array<{ _id?: string; updatedAt?: string }>;
          products?: Array<{ _id?: string; updatedAt?: string }>;
        };
        const list = Array.isArray(json)
          ? json
          : json.data || json.products || [];
        for (const p of list) {
          if (p?._id) {
            dynamicRoutes.push({
              url: `${SITE_URL}/products/${p._id}`,
              lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
              changeFrequency: "weekly",
              priority: 0.8,
            });
          }
        }
      }
    } catch {
      // skip if API unavailable during build
    }

    try {
      const blogRes = await fetch(`${API_BASE}/api/blogs?status=published`, {
        next: { revalidate: 3600 },
      });
      if (blogRes.ok) {
        const json = (await blogRes.json()) as {
          data?: Array<{ slug?: string; updatedAt?: string }>;
          blogs?: Array<{ slug?: string; updatedAt?: string }>;
        };
        const list = Array.isArray(json) ? json : json.data || json.blogs || [];
        for (const b of list) {
          if (b?.slug) {
            dynamicRoutes.push({
              url: `${SITE_URL}/blog/${b.slug}`,
              lastModified: b.updatedAt ? new Date(b.updatedAt) : undefined,
              changeFrequency: "weekly",
              priority: 0.7,
            });
          }
        }
      }
    } catch {
      // skip if API unavailable during build
    }
  }

  return [...staticRoutes, ...dynamicRoutes];
}
