import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import MarkdownContent from "@/components/shared/MarkdownContent";
import { JsonLd, buildArticleJsonLd } from "@/components/seo/JsonLd";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://pixelmart-client-gamma.vercel.app"
).replace(/\/+$/, "");
const FALLBACK_COVER = "/images/affiliate-placeholder.svg";

interface BlogDetail {
  _id?: string;
  title: string;
  slug: string;
  excerpt?: string;
  coverImage?: string;
  content?: string;
  body?: string;
  category?: string;
  tags?: string[];
  seoTitle?: string;
  seoDescription?: string;
  metaTitle?: string;
  metaDescription?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  relatedProductId?:
    | string
    | { _id?: string; title?: string; name?: string }
    | null;
  relatedProduct?: {
    _id?: string;
    title?: string;
    name?: string;
    thumbnail?: string;
    imageUrl?: string;
    price?: number;
    discountPrice?: number;
  } | null;
  createdAt?: string;
  updatedAt?: string;
}

async function fetchBlogBySlug(slug: string): Promise<BlogDetail | null> {
  if (!API_BASE) return null;
  try {
    const res = await fetch(
      `${API_BASE}/api/blogs/${encodeURIComponent(slug)}`,
      {
        next: { revalidate: 60 },
      },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as
      | { data?: BlogDetail; blog?: BlogDetail }
      | BlogDetail;
    const item =
      "data" in json && json.data
        ? json.data
        : "blog" in json && json.blog
          ? json.blog
          : (json as BlogDetail);
    return item?.title ? item : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchBlogBySlug(slug);
  if (!post) return { title: "Article Not Found | PixelMart" };

  const seoTitle =
    post.seoTitle || post.metaTitle || `${post.title} | PixelMart`;
  const seoDescription =
    post.seoDescription || post.metaDescription || post.excerpt || "";
  const canonicalUrl = `${SITE_URL}/blog/${post.slug}`;
  const coverUrl =
    post.coverImage ||
    post.relatedProduct?.thumbnail ||
    post.relatedProduct?.imageUrl ||
    `${SITE_URL}${FALLBACK_COVER}`;

  return {
    title: seoTitle,
    description: seoDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      url: canonicalUrl,
      type: "article",
      images: [{ url: coverUrl }],
    },
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await fetchBlogBySlug(slug);
  if (!post) notFound();

  const relatedId =
    post.relatedProduct?._id ||
    (typeof post.relatedProductId === "object" && post.relatedProductId !== null
      ? post.relatedProductId._id
      : post.relatedProductId);

  const effectiveCover =
    post.coverImage ||
    post.relatedProduct?.thumbnail ||
    post.relatedProduct?.imageUrl ||
    FALLBACK_COVER;

  const bodyMarkdown = post.content || post.body || "";
  const canonicalUrl = `${SITE_URL}/blog/${post.slug}`;
  const articleSchema = buildArticleJsonLd({
    headline: post.title,
    description:
      post.seoDescription || post.metaDescription || post.excerpt || "",
    url: canonicalUrl,
    images: effectiveCover.startsWith("http")
      ? [effectiveCover]
      : [`${SITE_URL}${effectiveCover}`],
    datePublished: post.createdAt,
    dateModified: post.updatedAt || post.createdAt,
    authorName: "PixelMart Editorial",
    publisherName: "PixelMart",
  });

  const relatedTitle = post.relatedProduct?.title || post.relatedProduct?.name;
  const relatedThumb =
    post.relatedProduct?.thumbnail || post.relatedProduct?.imageUrl;
  const relatedPrice =
    typeof post.relatedProduct?.discountPrice === "number" &&
    post.relatedProduct.discountPrice > 0
      ? post.relatedProduct.discountPrice
      : post.relatedProduct?.price;

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <JsonLd data={articleSchema} />

      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-muted)] hover:text-indigo-600 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Blog
      </Link>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {post.category && (
            <span className="px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-medium">
              {post.category}
            </span>
          )}
          {Array.isArray(post.tags) &&
            post.tags.slice(0, 5).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-md bg-[var(--bg-tint)] text-[var(--text-muted)]"
              >
                #{tag}
              </span>
            ))}
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold leading-tight">
          {post.title}
        </h1>
        {post.excerpt && (
          <p className="text-base text-[var(--text-muted)] leading-relaxed">
            {post.excerpt}
          </p>
        )}
        <div className="rounded-2xl overflow-hidden border border-[var(--border-subtle)]">
          <img
            src={effectiveCover}
            alt={post.title}
            className="w-full aspect-[16/9] object-cover"
          />
        </div>
      </header>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <MarkdownContent content={bodyMarkdown} />
      </div>

      {(post.ctaUrl || relatedId) && (
        <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/5 p-6 space-y-4">
          {post.relatedProduct && relatedTitle && (
            <div className="flex items-center gap-4 pb-4 border-b border-indigo-500/15">
              {relatedThumb && (
                <img
                  src={relatedThumb}
                  alt={relatedTitle}
                  className="w-20 h-14 rounded-xl object-cover border border-[var(--border-subtle)] shrink-0"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-indigo-600 dark:text-indigo-300">
                  Featured Product
                </p>
                <p className="text-base font-bold truncate">{relatedTitle}</p>
                {typeof relatedPrice === "number" && relatedPrice > 0 && (
                  <p className="text-sm font-semibold text-[var(--text-muted)]">
                    ${relatedPrice.toFixed(2)}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold">
                {relatedTitle
                  ? `Explore ${relatedTitle}`
                  : "Ready to try this deal?"}
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                Check the full listing or claim the partner offer directly.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {relatedId && (
                <Link
                  href={`/products/${relatedId}`}
                  className="inline-flex items-center justify-center px-5 h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-medium hover:bg-[var(--bg-tint)] transition"
                >
                  View on PixelMart
                </Link>
              )}
              {post.ctaUrl && (
                <a
                  href={post.ctaUrl}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="inline-flex items-center gap-2 px-5 h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-medium text-white transition"
                >
                  <ExternalLink className="w-4 h-4" />
                  {post.ctaLabel || "Get This Deal"}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
