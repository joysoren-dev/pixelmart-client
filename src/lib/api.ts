const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://pixelmart-server-wine.vercel.app";

export interface ApiUser {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  image?: string;
  role: "buyer" | "seller" | "admin";
  status?: "active" | "blocked";
  phone?: string;
  bio?: string;
  wishlist?: string[];
  sellerApplication?: {
    storeName?: string;
    storeDescription?: string;
    portfolioUrl?: string;
    status: "none" | "pending" | "approved" | "rejected";
  };
  sellerVerification?: {
    status: "none" | "pending" | "approved" | "rejected";
    details?: string;
  };
}

export interface ProductItem {
  _id: string;
  name: string;
  title?: string;
  shortDescription: string;
  fullDescription?: string;
  description?: string;
  thumbnail: string;
  imageUrl?: string;
  previewImages?: string[];
  fileType?: string;
  fileSize?: string;
  price: number;
  discountPrice?: number;
  tags?: string[];
  categoryId?: string | { _id: string; name: string; slug: string };
  categoryName?: string;
  category?: string;
  productType?: "native" | "affiliate" | string;
  affiliateUrl?: string;
  sellerId?: string | { _id: string; name: string; image?: string };
  sellerName?: string;
  status?: "pending" | "approved" | "rejected" | "archived";
  rejectionReason?: string;
  totalSales?: number;
  averageRating?: number;
  reviewCount?: number;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data?.message || data?.error || `Request failed (${res.status})`,
    );
  }
  return data as T;
}

export { API_BASE };
