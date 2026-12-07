# QAFILA — Digital Sourcing & Import-Export Platform

A bilingual (English / Arabic, full RTL) B2B and B2C sourcing platform. It covers:

- the corporate website
- a product catalog
- custom sourcing and RFQs
- a landed-cost calculator
- shipment tracking
- a customer dashboard with quotations, orders, payments and documents
- a role-based admin console

Built against the scope in [`docs/Platform_Development_Scope.pdf`](docs/Platform_Development_Scope.pdf).

> **Demo mode.** Every flow works end to end. Data is seeded and stored in the browser's `localStorage`. There is no database, real authentication or real payment gateway yet. "Reset demo data" in the footer restores the seed.

## Demo accounts

| Role | Email | Lands on |
|---|---|---|
| Customer (corporate) | `client@qafila.demo` | `/en/account` |
| Administrator | `admin@qafila.demo` | `/en/admin` |

Any password works. The login page also has one-click demo buttons. Registering creates a new local customer.

In the admin console, the **Viewing as** switcher changes the role (Super Admin, Sales, Operations or Content Editor). Navigation and actions then follow that role's permissions matrix, which you can edit under *Roles & Access*.

### Try the full loop
1. As a customer, submit an RFQ from `/rfq` or a sourcing request from `/sourcing`.
2. As an admin, go to **Requests** and open the request. **Auto-calculate** fills freight, duty, VAT and fees from the cost engine. Then click **Send to customer**.
3. As the customer, go to **Quotations** and **Approve**. This creates an order and opens the payment dialog for the 50% deposit.
4. As an admin, go to **Orders** or **Shipments** and advance the status. The customer is notified, and the order timeline, map and documents update.

## Scope mapping

| Spec item | Where |
|---|---|
| 01 Website development: B2B/B2C, bilingual, responsive, corporate profile, services, CMS, blog/FAQ/contact, SEO, security | `/`, `/about`, `/services`, `/blog`, `/faq`, `/contact`; `src/i18n/*`; `src/app/sitemap.ts`, `robots.ts`, JSON-LD, hreflang; security headers and CSP in `next.config.ts` |
| 02 UI/UX design | Design system in `src/app/globals.css` (`@theme`), `src/components/ui/*` |
| 03 Product catalog, search and filters, specs, custom sourcing, external links, RFQ | `/catalog`, `/catalog/[category]`, `/product/[slug]`, `/sourcing` (link tab), `/rfq` |
| 04 Customer accounts: corporate and individual, profile, quotation and order history, documents, notifications | `/register`, `/login`, `/account/*` |
| 05 Quotation and order management: cost breakdown, approval, payment status, documents, order/customs/delivery status | `/account/quotations/[id]`, `/account/orders/[id]` |
| 06 Advanced features: payment gateway, automated cost calculation, shipment tracking | Payment dialog (`src/components/dashboard/payment.tsx`), `/calculator` + `src/lib/cost.ts`, `/track` (Leaflet route map) |
| 07 Admin panel: customers, products, suppliers, requests, quotations, orders, payments, shipments, content, roles and permissions, reports | `/admin/*` |

## Stack

- **Next.js 16** (App Router, Turbopack) and **React 19**, TypeScript.
- **Tailwind CSS v4**, using logical properties for RTL.
- `motion` for animation.
- `cobe` for the WebGL hero globe.
- `react-leaflet` with CARTO dark tiles for maps.
- `recharts` for charts.
- `zustand` with persist for demo state.
- `zod` for validation.

## Develop

```bash
npm install
npm run dev        # http://localhost:3000 → redirects to /en or /ar
npm run build && npm start
npm run lint
```

## Customise

- **Brand:** edit `src/config/brand.ts` for the name, tagline, contacts and offices. Colours and fonts are in `src/app/globals.css` (`@theme`) and `src/lib/fonts.ts`. Set `NEXT_PUBLIC_SITE_URL` for canonical URLs and the sitemap.
- **Copy:** edit `src/i18n/en.ts` and `src/i18n/ar.ts`. These are typed, so a missing Arabic key fails the build.
- **Seed data:** products and suppliers are in `src/lib/data/products.ts`. Lanes, origins, destinations and duty rates are in `src/lib/data/reference.ts`. Demo orders and users are in `src/lib/data/seed.ts`.
- **Cost rules:** freight rates, chargeable weight, duty, VAT and service fees are in `src/lib/cost.ts`.

## Going to production

The demo store (`src/lib/store.ts`) is the single place where state changes. Its actions map one to one onto the API you would build:

- `submitRequest`
- `createQuote`
- `approveQuote`
- `pay`
- `advanceOrder`
- the `upsert*` actions

To go live:

1. Replace these actions with server actions backed by a database.
2. Swap the demo login for real authentication.
3. Swap the payment dialog for a hosted checkout (for example a Mada, Visa or Apple Pay processor).
4. Feed tracking events from the carrier's API.
