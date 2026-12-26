# PixelMart — Digital Product Marketplace

**PixelMart** is a full-stack, multi-vendor digital product marketplace where independent creators can publish and sell digital assets—including website templates, UI kits, source-code packages, graphics, illustrations, e-books, presentation templates, and print/packaging files—while buyers can discover, purchase, review, and securely download them.

## Live Links & Repositories

- **Live Site (Client):** https://pixelmart-client-gamma.vercel.app
- **Live API (Server):** https://pixelmart-server-wine.vercel.app
- **GitHub Repository (Client):** https://github.com/joysoren-dev/pixelmart-client
- **GitHub Repository (Server):** https://github.com/joysoren-dev/pixelmart-server

## Purpose & Architecture Overview

PixelMart separates public discovery, authenticated workflows, and role-based administration across a Next.js App Router frontend and a modular Express + TypeScript + MongoDB backend. Protected routes and mutations verify Better Auth sessions/tokens server-side, enforce ownership and role rules, and prevent unauthenticated reloads from breaking private views.

## Key Features

### Public Storefront & Guest Guardrails
- **Home Page & Hero Search:** Search by product name, description, and tags, redirecting to `/explore` with query parameters and rendering featured/trending products, featured creators, dynamic customer reviews, and Framer Motion animations.
- **Explore Catalog (`/explore`):** Responsive grid of approved products with server-side search, filtering (category, price range, rating, file type), sorting (price low-to-high, price high-to-low, recently added, best selling), and pagination.
- **Product Details (`/products/[id]`):** Full asset specs, pricing/discounts, seller profile link, reviews, wishlist toggle, affiliate `Get Deal` redirects, and cart actions.
- **Guest Guardrails:** Visitors can browse public routes and stage items in the cart; checkout/Stripe payment, review submission, wishlist actions, and seller applications redirect guests to `/login?redirect=...` and return them after authentication.
- **Info & Legal Pages:** `/about`, `/contact`, `/become-a-seller`, `/privacy-policy`, and `/terms` with role-aware footer workspace links.

### Authentication & Role-Based Access Control (RBAC)
- **Better Auth + MongoDB Adapter:** Email/password registration and login plus Google OAuth, assigning the `buyer` role by default (without email verification or forgot-password flows, per assignment guidelines).
- **Three Stakeholder Roles:** `admin`, `seller`, and `buyer` with server-side role and ownership checks; users cannot self-assign `admin` or `seller` privileges.

### Role-Based Dashboards
- **Buyer (`/dashboard/buyer`):** Dynamic overview metrics, `/purchases` order & download history, `/reviews` management for purchased products, and `/profile` updates.
- **Seller (`/dashboard/seller`):** Sales and earnings charts, add/manage products (`pending`, `approved`, `rejected`, `archived`), 10% platform commission and 90% net seller allocation, sales table, and customer review views.
- **Admin (`/dashboard/admin`):** MongoDB aggregation analytics, user management (role changes, block/unblock with single-admin protection), seller application review/approval, product moderation (with required rejection reason plus affiliate product creation and URL edit/remove modals), and order, payment, and review moderation.

### Payments, AI & Challenges
- **Stripe Checkout:** Server-initiated and verified checkout sessions with coupon validation.
- **AI Product Recommendations:** Backend-integrated AI recommendation endpoint using marketplace product data and server-side API keys.
- **Challenge Requirements:** Server-side search/filter/sort/pagination, MongoDB aggregation pipelines and indexes, and Better Auth JWT/session verification middleware (`verifyToken`, `verifyAdmin`, `verifySeller`, `verifyBuyer`).
- **Optional Features:** Wishlist, coupon & discount system, and seller verification workflows.

## NPM Packages Used

### Client (`pixelmart-client`)
- `next` (App Router)
- `react`, `react-dom`
- `typescript`
- `tailwindcss`
- `framer-motion`
- `lucide-react`
- `sonner`
- `better-auth` *(verify exact client package name in `package.json`)*

### Server (`pixelmart-server`)
- `express`
- `mongodb` (native driver)
- `typescript`, `tsx`
- `better-auth`
- `stripe`
- `cors`, `dotenv` *(verify exact dependencies in `server/package.json`)*

## Environment Variables & Security

All frontend keys and MongoDB/Stripe/AI secrets are secured via environment variables.

### Client (`.env.local` / Vercel)

NEXT_PUBLIC_API_URL=https://pixelmart-server-wine.vercel.app

### Server (`.env` / Vercel)

PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/pixelmart
BETTER_AUTH_SECRET=<secret>
BETTER_AUTH_URL=https://pixelmart-server-wine.vercel.app
CLIENT_URL=https://pixelmart-client-gamma.vercel.app
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
AI_API_KEY=<backend-ai-key>

## Express Backend Auth Verification

Protected Express endpoints validate Better Auth session cookies/tokens on the server before running route handlers. Middleware derives the authenticated user ID and role strictly from the verified session/token (never from client payloads), enforces resource ownership and account-status checks (blocking suspended users), and returns `401`/`403` for missing, invalid, or expired credentials.

## Local Setup

# Client
git clone https://github.com/joysoren-dev/pixelmart-client.git
cd pixelmart-client
npm install
npm run dev

# Server
git clone https://github.com/joysoren-dev/pixelmart-server.git
cd pixelmart-server
npm install
npm run dev

## Submission Details

- **Admin Email:** admin@pixelmart.com
- **Admin Password:** Admin@2027
- **Live Site Link:** https://pixelmart-client-gamma.vercel.app
- **GitHub Repository (Server):** https://github.com/joysoren-dev/pixelmart-server
- **GitHub Repository (Client):** https://github.com/joysoren-dev/pixelmart-client

## Author & Contact

- **Developer:** Joy Soren
- **Portfolio:** https://joy-soren-portfolio.vercel.app
- **Email:** joysoren4@gmail.com
- **Phone:** +880 1850794723