# DropStreet (`EC-01`) — Minimalist Editorial Streetwear Storefront

Portfolio storefront built on **Engine A (Minimalist Editorial)** from the 50 E-Commerce Portfolio Tracker (`dropstreet.attsoftech.in`).

## Highlights
- **Live Server-Synced Drop Countdown** — Reads active and upcoming drop windows directly from MongoDB with server timestamp offset synchronization.
- **Instant Cart Drawer** — Persistent MongoDB-backed session cart (`x-session-id`), free express shipping progress bar, promo code engine (`DROP10`, `FIRST500`), cross-sell strip, and inline checkout with atomic stock decrement.
- **Editorial Lookbook Plates** — Interactive coordinate hotspot pins launching the Quick-View Drawer with live per-size inventory.
- **Size & Fit Matrix Modal** — `IN / CM` toggle plus quick height/weight/fit-preference calculator.
- **Product Detail Sheet (`/products/[slug]`)** — Full gallery, GSM construction notes, colorway & live size stock selector, related pairings.
- **Live Order Tracker (`/orders`)** — Real lookup against MongoDB by `orderNumber` + `email` with status history.
- **Protected Drop Ops Console (`/admin`)** — Live drop countdown reset, per-size inventory controls, order fulfillment status transitions, and waitlist viewer.

## Structure
```
EC-01-dropstreet/
├── frontend/   # Next.js 15 App Router + TypeScript + Tailwind CSS v4 (Vercel)
└── backend/    # Node.js / Express 5 + Mongoose + MongoDB (Vercel Serverless Functions)
```

## Local Development

### 1. Backend
```bash
cd backend
cp .env.example .env
# Set MONGODB_URI, ADMIN_PASSWORD, and JWT_SECRET in .env
npm install
npm run seed
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:5000
npm install
npm run dev
```

## Vercel Deployment
- **Backend project**: Set Root Directory to `backend`. Add env vars `MONGODB_URI`, `CORS_ORIGIN`, `ADMIN_PASSWORD`, `JWT_SECRET`. Run `npm run seed:prod` once against your MongoDB Atlas URI.
- **Frontend project**: Set Root Directory to `frontend`. Add env var `NEXT_PUBLIC_API_URL` pointing to your deployed backend URL.
- **Custom domain**: Map `dropstreet.attsoftech.in` to the frontend Vercel project.
