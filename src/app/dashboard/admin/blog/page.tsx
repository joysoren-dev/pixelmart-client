"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

interface AdminBlog {
  _id: string;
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
  relatedProductId?: string | { _id?: string } | null;
  relatedProduct?: {
    _id?: string;
    title?: string;
    name?: string;
    thumbnail?: string;
    imageUrl?: string;
  } | null;
  status: "draft" | "published";
}

interface ProductOption {
  _id: string;
  title?: string;
  name?: string;
  slug?: string;
  thumbnail?: string;
  imageUrl?: string;
}

const EMPTY_FORM = {
  title: "",
  slug: "",
  excerpt: "",
  coverImage: "",
  body: "",
  category: "Reviews",
  tagsInput: "",
  metaTitle: "",
  metaDescription: "",
  ctaLabel: "Get Deal",
  ctaUrl: "",
  relatedProductId: "",
  status: "draft" as "draft" | "published",
};

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function extractBlogList(res: unknown): AdminBlog[] {
  if (Array.isArray(res)) return res as AdminBlog[];
  if (res && typeof res === "object") {
    const obj = res as { data?: AdminBlog[]; blogs?: AdminBlog[] };
    return obj.data || obj.blogs || [];
  }
  return [];
}

function extractProductList(res: unknown): ProductOption[] {
  if (Array.isArray(res)) return res as ProductOption[];
  if (res && typeof res === "object") {
    const obj = res as { data?: ProductOption[]; products?: ProductOption[] };
    return obj.data || obj.products || [];
  }
  return [];
}

function resolveProductId(rel: AdminBlog["relatedProductId"]): string {
  if (!rel) return "";
  if (typeof rel === "string") return rel;
  return rel._id || "";
}

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<AdminBlog[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminBlog | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<AdminBlog | null>(null);
  const [busy, setBusy] = useState(false);

  const productMap = useMemo(() => {
    const map = new Map<string, ProductOption>();
    for (const p of products) {
      if (p._id) map.set(p._id, p);
    }
    return map;
  }, [products]);

  const selectedProduct = form.relatedProductId
    ? productMap.get(form.relatedProductId) || null
    : null;

  const effectiveCoverPreview =
    form.coverImage.trim() ||
    selectedProduct?.thumbnail ||
    selectedProduct?.imageUrl ||
    "";

  const refreshPosts = useCallback(async () => {
    try {
      const res = await apiFetch<
        { data?: AdminBlog[]; blogs?: AdminBlog[] } | AdminBlog[]
      >("/api/blogs");
      setPosts(extractBlogList(res));
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [blogsRes, productsRes] = await Promise.all([
          apiFetch<{ data?: AdminBlog[]; blogs?: AdminBlog[] } | AdminBlog[]>(
            "/api/blogs",
          ),
          apiFetch<
            | { data?: ProductOption[]; products?: ProductOption[] }
            | ProductOption[]
          >("/api/products").catch(() => []),
        ]);
        if (!active) return;
        setPosts(extractBlogList(blogsRes));
        setProducts(extractProductList(productsRes));
      } catch {
        if (active) setPosts([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(post: AdminBlog) {
    setEditing(post);
    const linkedId = resolveProductId(post.relatedProductId);
    setForm({
      title: post.title || "",
      slug: post.slug || "",
      excerpt: post.excerpt || "",
      coverImage: post.coverImage || "",
      body: post.content || post.body || "",
      category: post.category || "Reviews",
      tagsInput: Array.isArray(post.tags) ? post.tags.join(", ") : "",
      metaTitle: post.seoTitle || post.metaTitle || "",
      metaDescription: post.seoDescription || post.metaDescription || "",
      ctaLabel: post.ctaLabel || "Get Deal",
      ctaUrl: post.ctaUrl || "",
      relatedProductId: linkedId,
      status: post.status || "draft",
    });
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!form.title.trim() || !form.body.trim()) {
      toast.error("Title and body are required.");
      return;
    }

    setBusy(true);
    const toastId = editing ? `upd-blog-${editing._id}` : "add-blog";
    toast.loading(editing ? "Updating post..." : "Creating post...", {
      id: toastId,
    });

    try {
      const tags = form.tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim() || toSlug(form.title),
        excerpt: form.excerpt.trim(),
        coverImage: form.coverImage.trim(),
        body: form.body,
        content: form.body,
        category: form.category.trim() || "Reviews",
        tags,
        metaTitle: form.metaTitle.trim(),
        metaDescription: form.metaDescription.trim(),
        seoTitle: form.metaTitle.trim(),
        seoDescription: form.metaDescription.trim(),
        ctaLabel: form.ctaLabel.trim() || "Get Deal",
        ctaUrl: form.ctaUrl.trim(),
        relatedProductId: form.relatedProductId || null,
        status: form.status,
      };

      if (editing) {
        await apiFetch(`/api/blogs/${editing._id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        toast.success("Post updated.", { id: toastId });
      } else {
        await apiFetch("/api/blogs", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Post created.", { id: toastId });
      }
      setModalOpen(false);
      await refreshPosts();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save post.", {
        id: toastId,
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget || busy) return;
    setBusy(true);
    try {
      await apiFetch(`/api/blogs/${deleteTarget._id}`, { method: "DELETE" });
      setPosts((prev) => prev.filter((p) => p._id !== deleteTarget._id));
      toast.success("Post deleted.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <TableSkeleton rows={4} cols={4} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Blog &amp; Reviews</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Create and manage SEO review articles with Markdown and affiliate
            CTAs.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Post
        </button>
      </div>

      {posts.length === 0 ? (
        <EmptyState
          title="No blog posts yet"
          description="Write your first review article to drive organic SEO traffic."
        />
      ) : (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[var(--bg-tint)] text-[var(--text-muted)] text-xs uppercase">
                <tr>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Slug</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {posts.map((post) => (
                  <tr key={post._id}>
                    <td className="px-5 py-4 font-semibold">{post.title}</td>
                    <td className="px-5 py-4 text-[var(--text-muted)]">
                      {post.category || "Reviews"}
                    </td>
                    <td className="px-5 py-4 text-[var(--text-muted)]">
                      /blog/{post.slug}
                    </td>
                    <td className="px-5 py-4 capitalize">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          post.status === "published"
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                        }`}
                      >
                        {post.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex gap-1.5">
                        <Link
                          href={`/blog/${post.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          View
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEdit(post)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-indigo-500/30 text-indigo-600 text-xs cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(post)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-500/30 text-rose-600 text-xs cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4"
          >
            <h2 className="text-lg font-bold">
              {editing ? "Edit Blog Post" : "Create Blog Post"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      title: e.target.value,
                      slug: prev.slug || toSlug(e.target.value),
                    }))
                  }
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Slug *</label>
                <input
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, slug: e.target.value }))
                  }
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Category
                </label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, category: e.target.value }))
                  }
                  placeholder="Reviews"
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={form.tagsInput}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, tagsInput: e.target.value }))
                  }
                  placeholder="ai, saas, deal"
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      status: e.target.value as "draft" | "published",
                    }))
                  }
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Cover Image URL
                </label>
                <input
                  type="url"
                  value={form.coverImage}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, coverImage: e.target.value }))
                  }
                  placeholder="Leave blank to use linked product thumbnail"
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Related Product
                </label>
                <select
                  value={form.relatedProductId}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      relatedProductId: e.target.value,
                    }))
                  }
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                >
                  <option value="">None</option>
                  {products.map((prod) => (
                    <option key={prod._id} value={prod._id}>
                      {prod.title || prod.name || prod.slug || prod._id}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {effectiveCoverPreview && (
              <div className="flex items-center gap-3 p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                <img
                  src={effectiveCoverPreview}
                  alt="Cover preview"
                  className="w-16 h-12 rounded-lg object-cover shrink-0"
                />
                <div className="text-xs text-[var(--text-muted)] truncate">
                  {form.coverImage.trim()
                    ? "Manual cover image selected"
                    : "Using linked product thumbnail fallback"}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium mb-1">
                Excerpt / Short Summary
              </label>
              <textarea
                rows={2}
                value={form.excerpt}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, excerpt: e.target.value }))
                }
                className="w-full p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">
                Body * (Markdown: ## heading, - list, **bold**, [link](url))
              </label>
              <textarea
                rows={8}
                required
                value={form.body}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, body: e.target.value }))
                }
                className="w-full p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">
                  CTA Button Label
                </label>
                <input
                  type="text"
                  value={form.ctaLabel}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, ctaLabel: e.target.value }))
                  }
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  CTA Affiliate URL
                </label>
                <input
                  type="url"
                  value={form.ctaUrl}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, ctaUrl: e.target.value }))
                  }
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">
                  SEO Meta Title
                </label>
                <input
                  type="text"
                  value={form.metaTitle}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, metaTitle: e.target.value }))
                  }
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  SEO Meta Description
                </label>
                <input
                  type="text"
                  value={form.metaDescription}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      metaDescription: e.target.value,
                    }))
                  }
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm disabled:opacity-60 cursor-pointer"
              >
                Save Post
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete blog post?"
        description={
          deleteTarget ? `Remove "${deleteTarget.title}" permanently?` : ""
        }
        confirmLabel="Delete"
        loading={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
