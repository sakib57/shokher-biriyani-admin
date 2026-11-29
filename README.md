# Alif Layla Admin Panel

A clean, minimal admin dashboard for the Alif Layla wholesale marketplace.
Built with **Next.js 15**, **TypeScript**, **Tailwind CSS**, **shadcn/ui**, and **Recharts**.

---

## 🚀 Quick Start

```bash
npm install
npm run dev
# Opens on http://localhost:3001
```

> Run alongside the main storefront (`npm run dev` on port 3000) at the same time.

---

## 📄 Pages

| Route           | Page                                                          |
| --------------- | ------------------------------------------------------------- |
| `/`             | Dashboard — stats, revenue chart, pie chart, recent orders    |
| `/analytics`    | Analytics — conversion funnel, multi-line chart, top products |
| `/products`     | Product Management — table, toggle active/featured/flash      |
| `/products/new` | Add Product — full form with SEO & visibility settings        |
| `/orders`       | Order Management — status filter tabs, update status modal    |
| `/users`        | Customer Management — role/status filters, detail modal       |
| `/categories`   | Category Management — drag-sort list, add/edit/delete         |
| `/brands`       | Brand Management — add/edit/delete, featured toggle           |
| `/banners`      | Banner Management — grouped by placement, add/edit            |
| `/settings`     | Site Settings — store info, order config, feature toggles     |

---

## 🎨 Design System

**Clean & Minimal** white/gray aesthetic:

- Background: `#f7f8fa` (very light gray)
- Cards: pure white with subtle borders
- Brand accent: `#e8212a` for CTAs and highlights
- Typography: Inter (clean, professional)
- No dark sidebar — fully white left nav with gray active states

---

## 🧩 Tech Stack

- **Next.js 15** App Router
- **React 19** + TypeScript
- **Tailwind CSS 3** utility styling
- **shadcn/ui** + **Radix UI** components
- **Recharts** for all charts
- **Lucide React** icons
- Fully self-contained — no external API needed (mock data)

---

## 🔗 Connect to Backend

Replace mock data in `src/data/mock.ts` with real API calls:

```ts
// Example: fetch orders from your API
const orders = await fetch("http://localhost:3000/api/orders").then((r) =>
  r.json(),
);
```

Use the Mongoose schemas from `Alif Layla-mongoose` package for your API routes.
