"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus, Loader2, Store, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

interface MeResponse {
  success?: boolean;
  data?: {
    name?: string;
    email?: string;
    phone?: string;
    bio?: string;
    image?: string;
  };
}

export default function SellerProfilePage() {
  const { data: session } = useSession();
  const [name, setName] = useState(session?.user?.name || "");
  const [image, setImage] = useState(session?.user?.image || "");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      try {
        const res = await apiFetch<MeResponse>("/api/users/me");
        const user = res?.data;
        if (!active || !user) return;
        if (user.name) setName(user.name);
        if (user.image) setImage(user.image);
        if (user.phone) setPhone(user.phone);
        if (user.bio) setBio(user.bio);
      } catch {
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/png", "image/jpeg", "image/webp"];
    if (!allowed.includes(file.type)) {
      toast.error("Only PNG, JPG, or WEBP images are allowed.");
      return;
    }

    if (file.size > 1024 * 1024) {
      toast.error("Please select an image under 1MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    toast.loading("Updating seller profile...", { id: "seller-profile" });
    try {
      await apiFetch("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: name.trim(),
          image: image.trim(),
          phone: phone.trim(),
          bio: bio.trim(),
        }),
      });
      toast.success("Seller profile updated.", { id: "seller-profile" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.", {
        id: "seller-profile",
      });
    } finally {
      setSaving(false);
    }
  }

  const initials = (name || session?.user?.name || session?.user?.email || "S")
    .trim()
    .slice(0, 2)
    .toUpperCase();

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-5 max-w-2xl"
    >
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
          <Store className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Seller Profile</h1>
          <p className="text-sm text-[var(--text-muted)]">
            {session?.user?.email ||
              "Update your creator branding and profile details."}
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
        <div className="w-20 h-20 rounded-full overflow-hidden border border-[var(--border-subtle)] bg-indigo-500/10 flex items-center justify-center shrink-0">
          {image ? (
            <img
              src={image}
              alt={name || "Seller"}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
              {initials}
            </span>
          )}
        </div>

        <div className="flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)] text-xs font-medium cursor-pointer">
              <ImagePlus className="w-4 h-4" />
              Select Image
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {image && (
              <button
                type="button"
                onClick={() => setImage("")}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 text-xs font-medium cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            )}
          </div>

          <input
            type="text"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="Or paste image URL (https://...)"
            className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs"
          />
          <p className="text-[11px] text-[var(--text-muted)]">
            PNG, JPG, or WEBP (max 1MB) or paste a direct image URL.
          </p>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-[var(--text-muted)]">
          Creator / Display Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name or studio name"
          disabled={loading}
          className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm disabled:opacity-60"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-[var(--text-muted)]">
          Phone
        </label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+880 1XXXXXXXXX"
          disabled={loading}
          className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm disabled:opacity-60"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-[var(--text-muted)]">
          Storefront Bio
        </label>
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Tell buyers about your digital products..."
          disabled={loading}
          className="w-full p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm disabled:opacity-60"
        />
      </div>

      <button
        type="submit"
        disabled={saving || loading}
        aria-busy={saving}
        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white disabled:opacity-60 cursor-pointer"
      >
        {saving && <Loader2 className="w-4 h-4 animate-spin" />}
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
}
