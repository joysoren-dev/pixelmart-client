import { JsonLd, buildProductJsonLd } from "@/components/seo/JsonLd";
import ProductDetailsClient from "./ProductDetailsClient";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://pixelmart-client-gamma.vercel.app"
).replace(/\/+$/, "");

function stripMarkdown(input: string): string {
  return input
    .replace(/#{1,6}\s+/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`>~_-]{1,3}/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchProductForSeo(id: string) {
  if (!API_BASE || !id) return null;
  try {
    const res = await fetch(`${API_BASE}/api/products/${encodeURIComponent(id)}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as Record<string, unknown>;
    const item = (json.product || json.data || json) as Record<string, unknown>;
    return item && (item._id || item.title || item.name) ? item : null;
  } catch {
    return null;
  }
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await fetchProductForSeo(id);

  let productSchema: Record<string, unknown> | null = null;
  if (product) {
    const title = String(product.title || product.name || "PixelMart Deal").trim();
    const rawDesc = String(
      product.fullDescription || product.description || product.shortDescription || ""
    );
    const cleanDesc = stripMarkdown(rawDesc).slice(0, 300);
    const imgRaw = String(
      product.thumbnail || product.imageUrl || "/images/affiliate-placeholder.svg"
    ).trim();
    const imgUrl = imgRaw.startsWith("http") ? imgRaw : `${SITE_URL}${imgRaw}`;
    const price = Number(product.discountPrice ?? product.price ?? 0);
    const ratingVal = Number(product.averageRating ?? product.rating ?? 0);
    const reviewCount = Number(product.reviewCount ?? 0);

    productSchema = buildProductJsonLd({
      name: title,
      description: cleanDesc,
      url: `${SITE_URL}/products/${id}`,
      images: [imgUrl],
      sku: id,
      brand: title,
      price: Number.isFinite(price) ? price : 0,
      priceCurrency: "USD",
      availability: "InStock",
    });

    if (ratingVal > 0 && reviewCount > 0) {
      productSchema.aggregateRating = {
        "@type": "AggregateRating",
        ratingValue: ratingVal,
        reviewCount,
      };
    }
  }

  return (
    <>
      {productSchema && <JsonLd data={productSchema} />}
      <ProductDetailsClient />
    </>
  );
}
