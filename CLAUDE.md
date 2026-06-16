# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server at http://localhost:3000
npm run build    # Production build
npm run start    # Serve the production build
npm run lint     # next lint (eslint-config-next / core-web-vitals)
npm run load:translations   # Pull translations from Google Sheets into public/locales/
```

There is no test suite. Husky runs `lint-staged` on commit, which only runs `prettier --write` over staged files (`.prettierrc`: double quotes, semicolons, 2-space indent, 80-col, trailing commas).

## Multi-region (white-label) architecture

This is **one codebase deployed as five separate apps**, selected at build time by the `NEXT_PUBLIC_REGION` env var (`nepal`, `indonesia`, `bangladesh`, `nigeria`, `philippines`). The same product ships as Karobar, myBisnis, Karbar, SokoBook, and KwentaPro.

`config/region/index.ts` is the single source of truth: it builds a `Region` object per market (app name, currencies, languages, calendar type, date/number formats, and feature flags like `enableMultiBusiness`, `hasPhoneLogin`, `enableReferAndEarnOrWin`). Import `region` from `@/config/region` instead of hardcoding anything market-specific. Region feature flags gate routes — see `layouts/protected.js`.

## App overview

A bookkeeping / digital-khata SaaS for small businesses: inventory, sales/purchase invoices, parties (customers/suppliers), payment accounts, income/expense, reports, staff management, and subscriptions. Next.js 14 **Pages Router** (`pages/`, not `app/` — the README's mention of `app/page.js` is stale). Mixed JavaScript and TypeScript; `tsconfig.json` has `strict: false` and `next.config.mjs` sets `typescript.ignoreBuildErrors: true`, so type errors do not fail the build. Path alias `@/*` maps to the repo root.

## Authentication & route protection (two layers)

1. **`middleware.ts`** — server-side gate on every non-`api`/non-static page. Reads the `__token__` cookie, calls the backend `/user/` endpoint, and redirects through the onboarding funnel: login → account setup → choose business → mobile download (mobile UA) → upgrade plan (trial/subscription expired) → app lock. A request only reaches the page after passing all of these.

2. **`layouts/protected.js`** — client-side guard rendered inside page layouts. Holds the `routePermissionMapping` (route → required staff permission), plus restricted-route lists for personal-finance profiles, archived businesses, admin-only pages, and region-disabled features. Redirects to `/` when access is denied.

Pages opt into layouts by calling a wrapper at the bottom of the file, which attaches a `getLayout` static (consumed in `pages/_app.js`):

```js
export default function ItemsListPage() { ... }
DashboardLayoutWrapper(ItemsListPage);   // or ProtectedLayoutWrapper(...)
```

## Data layer

- **`lib/axios.ts`** exports two clients: `axios` (public) and `authAxios` (attaches `Authorization: Token …`, `X-Business-Idx`, and `Accept-Language` headers). Use `authAxios` for anything behind login.
- **Services** = thin functions that call the API and return `response.data`.
- **Query-mutations** = React Query (`@tanstack/react-query`) hooks that wrap services, own query keys, and handle cache invalidation.
- Two parallel locations exist for these. Older shared code lives in top-level `services/` and `query-mutations/`. Newer code is colocated per feature as `features/<feature>/services.js` and `features/<feature>/queries-mutations.js`. **Prefer the per-feature pattern for new code.**
- The React Query client is configured in `context/global.js`: `retry: 0`, no refetch on window focus, and a global `onError` that toasts a permission message on any `403`.
- API responses are typically `snake_case`; convert with `snakeToCamelCase` from `@/utils` (see `stores/business.js`).

**Local Next.js API routes** live in `pages/api/` (these run server-side, separate from the main backend): `firebase.ts` (server-side fetch of Firebase Remote Config flags), `proxy-image.js` (image proxy gated by an `ALLOWED_HOSTS` allowlist of per-region S3 buckets — add new hosts there), and `encrypt.js` (JWT signing via `jose`). Most app data still goes through the backend via `authAxios`; reach for an API route only when you need a server-side secret or a proxy.

## State management

Zustand stores in `stores/`:

- `user.js` — current user; populated once in `context/global.js` on app mount.
- `business.js` — active business plus `role`, `permissions`, and `settings`; populated by `fetchAndPopulateBusinessStore()` when `ProtectedLayout` mounts. The active business is keyed by the `__business_idx__` cookie; switching writes a `localStorage` flag so other tabs reload (`use-sync-business-across-tab`).
- `notification.ts`.

## Code organization

- **`features/`** — primary unit of organization (~21 features: subscription, parties, inventory, quick-pos, transaction, reports, etc.). Each has a `components/` folder and optionally its own services/queries.
- **`components/ui/`** — shadcn-style design system built on Radix primitives + `class-variance-authority` + `tailwind-merge` (use the `cn` helper from `@/utils`).
- **`components/`** (root) — shared app-level components not tied to one feature.
- **`components/reports/`** — the report UI lives here, not under `features/reports/`. **Reports is the exception** to the per-feature pattern: `features/reports/` holds only the data layer (`services.js`, `queries-mutations.js`, `utils.ts`) while each report type gets a folder under `components/reports/` (e.g. `day-book-report`, `profit-and-loss-report`, `vat-sales-report`, `stock-summary-report`, `cash-in-hand-statement`, `party-statement`, `staff-report`, …). Shared report scaffolding sits alongside: `report-pdf.js` / `reports-pdf-components.js` (`@react-pdf/renderer` building blocks), `report-navigation-section.js`, `report-card.js`, and `static-data.js` (shared filter option lists, e.g. invoice/transaction-type dropdowns). `pages/reports/[type].js` dispatches on the URL `type` param via a `switch` that renders the matching `*ReportSection` component. Add a new report by creating a folder under `components/reports/` and adding a `case` to that switch.
- **`layouts/`** — `dashboard`, `settings`, `protected`, etc. (header + sidebar shells).
- **`hooks/`** — many region/locale-aware formatters (currency, dates, Nepali numbers, decimal places). Use these rather than formatting inline.
- **`utils.ts`** — large shared utilities helper (`cn`, case converters, business helpers).
- **`data/constants.js`** — cookie/storage key names and shared enums.

## i18n

`next-i18next` with `react-i18next`. Translations live in `public/locales/<locale>/` and are sourced from a Google Sheet via `npm run load:translations` (uses `credentials.json`). Available languages per market come from `region.languages`; the active language is stored in the `i18next` cookie and sent as `Accept-Language`.

## Other notes

- **Error monitoring:** Sentry (`sentry.*.config.ts`, `instrumentation*.ts`); only active in production builds.
- **Analytics:** Mixpanel via `lib/mixpanel.js`; page views tracked by `use-page-view-track`.
- **Printing:** thermal/receipt printing (`@point-of-sale/receipt-printer-encoder`, `jsprintmanager`) and PDF generation (`@react-pdf/renderer`) — relevant for invoices.
- Required env vars are `NEXT_PUBLIC_*` prefixed (region, API URL, OAuth client IDs, Mixpanel, Sentry, payment gateways) plus `FIREBASE_*`.
