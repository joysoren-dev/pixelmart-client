import type { MetadataRoute } from "next";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://pixelmart-client-gamma.vercel.app"
).replace(/\/+$/, "");
const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

function extractArray(
  json: unknown,
  keys: string[],
): Array<Record<string, unknown>> {
  if (Array.isArray(json)) return json as Array<Record<string, unknown>>;
  if (json && typeof json === "object") {
    const obj = json as Record<string, unknown>;
    for (const key of keys) {
      if (Array.isArray(obj[key])) {
        return obj[key] as Array<Record<string, unknown>>;
      }
    }
    if (obj.data && typeof obj.data === "object") {
      const inner = obj.data as Record<string, unknown>;
      for (const key of keys) {
        if (Array.isArray(inner[key])) {
          return inner[key] as Array<Record<string, unknown>>;
        }
      }
    }
  }
  return [];
}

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
        next: { revalidate: 300 },
      });
      if (prodRes.ok) {
        const json = await prodRes.json();
        const list = extractArray(json, ["data", "products", "items"]);
        for (const p of list) {
          const id = p._id ? String(p._id) : "";
          if (id) {
            dynamicRoutes.push({
              url: `${SITE_URL}/products/${id}`,
              lastModified: p.updatedAt
                ? new Date(String(p.updatedAt))
                : undefined,
              changeFrequency: "weekly",
              priority: 0.8,
            });
          }
        }
      }
    } catch {
      // skip if API unavailable
    }

    try {
      const blogRes = await fetch(`${API_BASE}/api/blogs?status=published`, {
        next: { revalidate: 300 },
      });
      if (blogRes.ok) {
        const json = await blogRes.json();
        const list = extractArray(json, ["data", "blogs", "items"]);
        for (const b of list) {
          const slug = b.slug ? String(b.slug) : "";
          if (slug) {
            dynamicRoutes.push({
              url: `${SITE_URL}/blog/${slug}`,
              lastModified: b.updatedAt
                ? new Date(String(b.updatedAt))
                : undefined,
              changeFrequency: "weekly",
              priority: 0.7,
            });
          }
        }
      }
    } catch {
      // skip if API unavailable
    }
  }

  return [...staticRoutes, ...dynamicRoutes];
}
