import type { ProductItem } from "@/lib/api";

export const DEMO_PRODUCTS = [
  {
    _id: "demo-1",
    name: "Aurora SaaS UI Kit v4",
    shortDescription:
      "Production Figma components and dark/light design tokens.",
    description:
      "A complete SaaS design system built with auto-layout, multi-theme variables, responsive dashboard screens, and production-ready Tailwind CSS mappings. Ideal for startups and product teams shipping fast.",
    thumbnail:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900&q=80",
    categoryName: "UI Kits",
    categoryId: "ui-kits",
    price: 49,
    discountPrice: 29,
    averageRating: 4.9,
    reviewCount: 28,
    totalSales: 310,
    fileType: "FIG",
    sellerName: "Studio Kumo",
  },
  {
    _id: "demo-2",
    name: "Next.js Commerce Starter",
    shortDescription: "App Router storefront template with checkout UX.",
    description:
      "Modern Next.js App Router storefront featuring modular product cards, cart drawer, responsive filter layouts, and clean TypeScript architecture ready for Stripe integration.",
    thumbnail:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=900&q=80",
    categoryName: "Templates",
    categoryId: "templates",
    price: 79,
    discountPrice: 54,
    averageRating: 4.8,
    reviewCount: 34,
    totalSales: 245,
    fileType: "ZIP",
    sellerName: "DevForge",
  },
  {
    _id: "demo-3",
    name: "PrintPack Foil & Box Mockups",
    shortDescription: "High-resolution packaging scenes for print previews.",
    description:
      "Smart-object PSD mockups crafted for rotogravure, foil, pouch, and folding carton workflows. Easily swap artwork layers to present realistic print concepts to clients.",
    thumbnail:
      "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=900&q=80",
    categoryName: "Packaging",
    categoryId: "packaging",
    price: 35,
    averageRating: 4.7,
    reviewCount: 19,
    totalSales: 180,
    fileType: "PSD",
    sellerName: "Pulak Print Lab",
  },
  {
    _id: "demo-4",
    name: "Stroke Line Icons (1,200+)",
    shortDescription: "Consistent vector icon set for web and mobile.",
    description:
      "Over 1,200 pixel-perfect stroke icons built on a 24x24 grid. Editable stroke weights, clean naming conventions, and Figma component variants included.",
    thumbnail:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=900&q=80",
    categoryName: "Icons",
    categoryId: "icons",
    price: 24,
    averageRating: 4.6,
    reviewCount: 16,
    totalSales: 140,
    fileType: "FIG",
    sellerName: "GridCraft",
  },
  {
    _id: "demo-5",
    name: "Product Copy & SEO Prompt Pack",
    shortDescription: "Structured prompts for listings and landing pages.",
    description:
      "A practical PDF guide containing battle-tested prompts for writing product descriptions, value propositions, SEO meta tags, and email launch sequences.",
    thumbnail:
      "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=900&q=80",
    categoryName: "Prompts",
    categoryId: "prompts",
    price: 19,
    averageRating: 4.5,
    reviewCount: 12,
    totalSales: 95,
    fileType: "PDF",
    sellerName: "PromptWorks",
  },
  {
    _id: "demo-6",
    name: "Design Tokens JSON Bundle",
    shortDescription: "Multi-brand spacing, color, and typography tokens.",
    description:
      "Ready-to-import JSON design tokens compatible with Style Dictionary, Figma Tokens, and Tailwind CSS. Supports light, dark, and high-contrast themes.",
    thumbnail:
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=900&q=80",
    categoryName: "UI Kits",
    categoryId: "ui-kits",
    price: 39,
    discountPrice: 25,
    averageRating: 4.8,
    reviewCount: 22,
    totalSales: 162,
    fileType: "JSON",
    sellerName: "TokenLab",
  },
  {
    _id: "demo-7",
    name: "Agency Portfolio Landing Kit",
    shortDescription: "Conversion-focused marketing sections and case layouts.",
    description:
      "Responsive landing page sections tailored for digital agencies, freelancers, and product studios. Includes hero layouts, case study grids, pricing cards, and CTA blocks.",
    thumbnail:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900&q=80",
    categoryName: "Templates",
    categoryId: "templates",
    price: 59,
    discountPrice: 39,
    averageRating: 4.9,
    reviewCount: 27,
    totalSales: 205,
    fileType: "ZIP",
    sellerName: "Northgrid",
  },
  {
    _id: "demo-8",
    name: "Agro & FMCG Pouch Dielines",
    shortDescription: "Print-ready pouch, label, and carton mockup pack.",
    description:
      "Standard stand-up pouch, gusset bag, and retail carton dielines paired with realistic PSD mockups. Built for fast client approvals before press production.",
    thumbnail:
      "https://images.unsplash.com/photo-1545235617-9465d2a55698?w=900&q=80",
    categoryName: "Packaging",
    categoryId: "packaging",
    price: 42,
    averageRating: 4.8,
    reviewCount: 15,
    totalSales: 134,
    fileType: "PSD",
    sellerName: "PackCraft BD",
  },
  {
    _id: "demo-9",
    name: "Duotone App Icon System",
    shortDescription: "600+ layered icons for dashboards and mobile apps.",
    description:
      "Crisp two-tone vector icons organized by category inside Figma. Quickly swap primary and accent colors globally using color styles.",
    thumbnail:
      "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=900&q=80",
    categoryName: "Icons",
    categoryId: "icons",
    price: 29,
    discountPrice: 18,
    averageRating: 4.7,
    reviewCount: 21,
    totalSales: 156,
    fileType: "FIG",
    sellerName: "VectorMint",
  },
  {
    _id: "demo-10",
    name: "Founder Pitch & Sales Prompts",
    shortDescription: "Playbooks for cold outreach, demos, and positioning.",
    description:
      "Actionable prompt templates designed for SaaS founders and freelancers to refine pitch decks, outreach emails, and customer discovery interviews.",
    thumbnail:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&q=80",
    categoryName: "Prompts",
    categoryId: "prompts",
    price: 22,
    averageRating: 4.6,
    reviewCount: 14,
    totalSales: 112,
    fileType: "PDF",
    sellerName: "GrowthNotes",
  },
  {
    _id: "demo-11",
    name: "Analytics Bento Component Pack",
    shortDescription: "Charts, KPI cards, and table patterns for SaaS apps.",
    description:
      "Clean bento-grid analytics components including metric cards, sparklines, status badges, and sortable data tables built for modern web dashboards.",
    thumbnail:
      "https://images.unsplash.com/photo-1551434678-e076c223a692?w=900&q=80",
    categoryName: "UI Kits",
    categoryId: "ui-kits",
    price: 45,
    averageRating: 4.9,
    reviewCount: 31,
    totalSales: 224,
    fileType: "FIG",
    sellerName: "MetricUI",
  },
  {
    _id: "demo-12",
    name: "Theme Config & Schema JSON",
    shortDescription: "Reusable JSON presets for multi-tenant storefronts.",
    description:
      "Structured JSON schemas and theme preset configurations for powering customizable storefronts, brand colors, typography, and layout toggles.",
    thumbnail:
      "https://images.unsplash.com/photo-1522542550221-31fd19575a2d?w=900&q=80",
    categoryName: "Templates",
    categoryId: "templates",
    price: 32,
    discountPrice: 21,
    averageRating: 4.7,
    reviewCount: 18,
    totalSales: 129,
    fileType: "JSON",
    sellerName: "SchemaLab",
  },
] as unknown as ProductItem[];

export function findDemoProduct(id: string): ProductItem | undefined {
  return DEMO_PRODUCTS.find((item) => item._id === id);
}
