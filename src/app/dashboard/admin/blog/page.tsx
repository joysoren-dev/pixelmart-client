"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, ExternalLink, Upload, X } from "lucide-react";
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
    const obj = res as {
      data?: AdminBlog[] | { blogs?: AdminBlog[]; data?: AdminBlog[] };
      blogs?: AdminBlog[];
    };
    if (Array.isArray(obj.data)) return obj.data;
    if (Array.isArray(obj.blogs)) return obj.blogs;
    if (obj.data && typeof obj.data === "object") {
      if (Array.isArray(obj.data.blogs)) return obj.data.blogs;
      if (Array.isArray(obj.data.data)) return obj.data.data;
    }
  }
  return [];
}

function extractProductList(res: unknown): ProductOption[] {
  if (Array.isArray(res)) return res as ProductOption[];
  if (res && typeof res === "object") {
    const obj = res as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as ProductOption[];
    if (Array.isArray(obj.products)) return obj.products as ProductOption[];
    if (Array.isArray(obj.items)) return obj.items as ProductOption[];
    if (obj.data && typeof obj.data === "object") {
      const inner = obj.data as Record<string, unknown>;
      if (Array.isArray(inner.products))
        return inner.products as ProductOption[];
      if (Array.isArray(inner.items)) return inner.items as ProductOption[];
      if (Array.isArray(inner.data)) return inner.data as ProductOption[];
    }
  }
  return [];
}

function resolveProductId(rel: AdminBlog["relatedProductId"]): string {
  if (!rel) return "";
  if (typeof rel === "string") return rel;
  return rel._id || "";
}

async function uploadImageFile(file: File): Promise<string> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (cloudName && uploadPreset) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", uploadPreset);
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: fd,
      },
    );
    if (!res.ok) throw new Error("Cloudinary upload failed.");
    const data = (await res.json()) as { secure_url?: string };
    if (data.secure_url) return data.secure_url;
  }

  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<AdminBlog[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [statusFilter, setStatusFilter] = useState<
    "all" | "draft" | "published"
  >("all");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminBlog | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<AdminBlog | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const productMap = useMemo(() => {
    const map = new Map<string, ProductOption>();
    for (const p of products) {
      if (p._id) map.set(p._id, p);
    }
    return map;
  }, [products]);

  const filteredPosts = useMemo(() => {
    if (statusFilter === "all") return posts;
    return posts.filter((p) => p.status === statusFilter);
  }, [posts, statusFilter]);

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
      const res = await apiFetch<unknown>("/api/blogs/admin/list");
      setPosts(extractBlogList(res));
    } catch {
      const fallback = await apiFetch<unknown>("/api/blogs").catch(() => []);
      setPosts(extractBlogList(fallback));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [blogsRes, productsRes] = await Promise.all([
          apiFetch<unknown>("/api/blogs/admin/list").catch(() =>
            apiFetch<unknown>("/api/blogs"),
          ),
          apiFetch<unknown>("/api/products?limit=200").catch(() =>
            apiFetch<unknown>("/api/products").catch(() => []),
          ),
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

  async function handleCoverFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error("Image must be under 3 MB.");
      return;
    }

    setUploadingCover(true);
    try {
      const url = await uploadImageFile(file);
      setForm((prev) => ({ ...prev, coverImage: url }));
      toast.success("Cover image uploaded.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingCover(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (busy || uploadingCover) return;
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

  if (loading) return <TableSkeleton rows={4} cols={5} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Blog &amp; Reviews</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Create and manage SEO review articles with drafts, uploads, and
            affiliate CTAs.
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

      <div className="flex items-center gap-2">
        {(["all", "draft", "published"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer transition ${
              statusFilter === tab
                ? "bg-indigo-600 text-white"
                : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:bg-[var(--bg-tint)]"
            }`}
          >
            {tab} (
            {tab === "all"
              ? posts.length
              : posts.filter((p) => p.status === tab).length}
            )
          </button>
        ))}
      </div>

      {filteredPosts.length === 0 ? (
        <EmptyState
          title="No blog posts found"
          description="Write your first review article or switch the status filter."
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
                {filteredPosts.map((post) => (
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
                        {post.status === "published" && (
                          <Link
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            View
                          </Link>
                        )}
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
              <div className="space-y-2">
                <label className="block text-xs font-medium">
                  Cover Image (URL or Upload from PC/Mobile)
                </label>
                <input
                  type="text"
                  value={form.coverImage}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, coverImage: e.target.value }))
                  }
                  placeholder="Paste URL or upload file below"
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleCoverFileChange}
                    className="hidden"
                    id="blog-cover-upload"
                  />
                  <label
                    htmlFor="blog-cover-upload"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-tint)] text-xs font-medium cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingCover ? "Uploading..." : "Upload from Device"}
                  </label>
                  {form.coverImage && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, coverImage: "" }))
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Related Product ({products.length} loaded)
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
                disabled={busy || uploadingCover}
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
