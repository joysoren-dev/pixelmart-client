import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import MarkdownContent from "@/components/shared/MarkdownContent";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
const FALLBACK_COVER = "/images/affiliate-placeholder.svg";

interface BlogDetail {
  _id?: string;
  title: string;
  slug: string;
  excerpt?: string;
  coverImage?: string;
  body: string;
  metaTitle?: string;
  metaDescription?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  relatedProductId?: string | { _id?: string; title?: string; name?: string };
  createdAt?: string;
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

  return {
    title: post.metaTitle || `${post.title} | PixelMart`,
    description: post.metaDescription || post.excerpt || "",
    openGraph: {
      title: post.metaTitle || post.title,
      description: post.metaDescription || post.excerpt || "",
      images: post.coverImage ? [{ url: post.coverImage }] : [],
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
    typeof post.relatedProductId === "object" && post.relatedProductId !== null
      ? post.relatedProductId._id
      : post.relatedProductId;

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-muted)] hover:text-indigo-600 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Blog
      </Link>

      <header className="space-y-4">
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
            src={post.coverImage || FALLBACK_COVER}
            alt={post.title}
            className="w-full aspect-[16/9] object-cover"
          />
        </div>
      </header>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <MarkdownContent content={post.body || ""} />
      </div>

      {(post.ctaUrl || relatedId) && (
        <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/5 p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold">Ready to try this deal?</h2>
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
      )}
    </article>
  );
}
