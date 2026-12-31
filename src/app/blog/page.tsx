"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { SkeletonGrid } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";

export interface BlogPostItem {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  coverImage?: string;
  body?: string;
  status?: "draft" | "published";
  createdAt?: string;
}

const FALLBACK_COVER = "/images/affiliate-placeholder.svg";

function extractBlogs(payload: unknown): BlogPostItem[] {
  if (Array.isArray(payload)) return payload as BlogPostItem[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as BlogPostItem[];
    if (Array.isArray(obj.blogs)) return obj.blogs as BlogPostItem[];
    if (Array.isArray(obj.posts)) return obj.posts as BlogPostItem[];
    if (obj.data && typeof obj.data === "object") {
      const inner = obj.data as Record<string, unknown>;
      if (Array.isArray(inner.blogs)) return inner.blogs as BlogPostItem[];
      if (Array.isArray(inner.posts)) return inner.posts as BlogPostItem[];
    }
  }
  return [];
}

export default function BlogListPage() {
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<unknown>("/api/blogs?status=published")
      .then((res) => {
        if (active) setPosts(extractBlogs(res));
      })
      .catch(() => {
        if (active) setPosts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          Reviews &amp; Guides
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold">PixelMart Blog</h1>
        <p className="text-sm text-[var(--text-muted)] max-w-2xl">
          Honest software reviews, lifetime deal breakdowns, pros &amp; cons,
          and who should buy or skip each tool.
        </p>
      </div>

      {loading ? (
        <SkeletonGrid count={3} />
      ) : posts.length === 0 ? (
        <EmptyState
          title="No articles published yet"
          description="Check back soon for detailed reviews and deal guides."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <article
              key={post._id || post.slug}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden flex flex-col justify-between"
            >
              <div>
                <Link href={`/blog/${post.slug}`}>
                  <img
                    src={post.coverImage || FALLBACK_COVER}
                    alt={post.title}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_COVER;
                    }}
                    className="w-full aspect-[16/9] object-cover"
                  />
                </Link>
                <div className="p-5 space-y-2">
                  {post.createdAt && (
                    <p className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(post.createdAt).toLocaleDateString()}
                    </p>
                  )}
                  <Link
                    href={`/blog/${post.slug}`}
                    className="block text-lg font-bold hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                  >
                    {post.title}
                  </Link>
                  {post.excerpt && (
                    <p className="text-sm text-[var(--text-muted)] line-clamp-3">
                      {post.excerpt}
                    </p>
                  )}
                </div>
              </div>
              <div className="px-5 pb-5">
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Read Review <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
