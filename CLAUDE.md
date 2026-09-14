# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev                # dev server on http://localhost:3000
npm run build              # production build (Sentry plugin runs only in production)
npm run start              # serve the production build
npm run lint               # next lint (eslint-config-next core-web-vitals)
npm run load:translations  # regenerate public/locales/*/translation.json from Google Sheets
```

There is no test suite and no test runner configured — do not invent test commands.

Formatting is enforced by a husky `pre-commit` hook running `lint-staged` → `prettier --write` on every staged file. Prettier config: double quotes, semicolons, 2-space indent, trailing commas, 80 cols, LF.

`npm run load:translations` requires `credentials.json` (a Google service-account key) at the repo root and overwrites every locale file wholesale — the Google Sheet ("Web App Translations" tab) is the source of truth for translations, not hand edits.

## Stack

Next.js 14 **Pages Router** (not App Router — the README's mention of `app/page.js` is stale boilerplate), React 18, TypeScript with `strict: false` and `typescript.ignoreBuildErrors: true` (type errors will _not_ fail the build — they must be caught by reading), Tailwind + Radix primitives (shadcn-style components in `components/ui/`), TanStack Query v5 for server state, Zustand for client state, react-hook-form + zod for forms, next-i18next for translations, Sentry for errors, Mixpanel for analytics.

Import alias: `@/*` → repo root (e.g. `@/features/parties/services`).

Mixed JS/TS codebase. Large parts are `.js`; new code should be `.ts`/`.tsx`.

## Region white-labelling (read this before touching anything user-facing)

This one codebase ships as five separate apps, selected at build time by `NEXT_PUBLIC_REGION`: Karobar (Nepal), myBisnis (Indonesia), Karbar (Bangladesh), SokoBook (Nigeria), KwentaPro (Philippines). `config/region/index.ts` defines a `Region` class and a `REGIONS` map, and exports the single resolved `region` object.

`region` controls app name, languages, currency and currency position, number grouping (Nepali lakh/crore vs international), date/time format, calendar type (AD vs Bikram Sambat), PDF font, and feature flags (`hasPhoneLogin`, `hasSocialLogin`, `enableMultiBusiness`, `enableMultiStaff`, `enableAccountDeletion`, `enableReferAndEarnOrWin`). Never hardcode a currency symbol, date format, digit grouping, or the word "Karobar" — read it from `region` or from the user's stored preferences.

Formatting is funnelled through hooks, not raw `date-fns`/`Intl` calls: `use-date-formatter` (handles BS↔AD via `nepali-date-converter`), `use-number-formatter`, `use-currency-position-formatter`, `use-decimal-place-formatter`, `use-quantity-formatter`, `use-number-to-words-formatter`. Use them.

## Architecture

### Data layer: services → queries-mutations → components

Every feature follows the same three-file shape under `features/<domain>/`:

- `services.js|ts` — thin `authAxios` calls returning `response.data`. List endpoints export a _factory_ (`getPartiesList(params)` returns the `queryFn`) so params close over the fetcher.
- `queries-mutations.js` — exports a `<domain>Keys` query-key factory (`all` / `lists()` / `list(filters)` / `details()` / `detail(id)`) plus `useX` hooks wrapping `useQuery`/`useInfiniteQuery`/`useMutation`. Mutations invalidate via those key factories and often fire Mixpanel events and toasts. Cross-domain invalidation is done by importing another domain's helpers (e.g. `useInvalidateAllQueriesRelatedToTransaction`).
- `components/` — feature UI.

Root-level `services/` and `query-mutations/` are an older flat variant of the same pattern (inventory, items, sales, invoice settings, …). New domains go under `features/`.

`lib/axios.ts` exports two clients: `axios` (public) and `authAxios` (attaches `Authorization: Token <cookie>`, `X-Business-Idx`, and `Accept-Language` from the `i18next` cookie). Always use `authAxios` for business data.

The single `QueryClient` lives in `context/global.js`: no retries, no refetch-on-focus, a global 403 → toast handler, and `throwOnError` for 404-on-empty and 500 so `ErrorBoundary` catches them.

### Auth, business context, and access control (three layers)

1. **`middleware.ts` (edge, every non-API route)** — fetches `/user/` with the token cookie and redirects: unauthenticated → `/login`; no businesses → `/account-setup`; unknown/absent `__business_idx__` → `/choose-account` (clearing the cookie); mobile user-agent → `/download-app`; expired trial/subscription → `/upgrade-plan`; app-lock enabled and not unlocked → `/lock`. App-lock state is a JWT cookie verified by HMAC-SHA256 of the PIN keyed by the auth token.
2. **`layouts/protected.js` (client)** — the big one. Holds `routePermissionMapping` (route → required staff permission(s)), `personalFinanceRestrictedRoutes`, `archivedBusinessRestrictedRoutes`, and referral-route lists, and redirects to `/` when the current staff role, personal-finance profile type, or archived business disallows the route. **Any new page must be registered here** or it will be silently unguarded.
3. **`useStaffPermissionCheck(permission)`** — same permission list from `useBusinessStore`, for hiding/disabling UI inside a page.

State is split: `stores/user.js` (persisted to localStorage; user + client-only display preferences — calendar type, date/time format, currency, decimal places, privacy mode) and `stores/business.js` (current business, `role`, `permissions`, `settings` from the business roles-permissions endpoint, snake→camel converted). `business.idx` also keys the dashboard layout's `<Fragment>`, so switching business remounts the whole page tree.

The selected business lives in the `__business_idx__` cookie; `use-sync-business-across-tab` keeps tabs in sync. Cookie/localStorage key names are all constants in `data/constants.js`.

### Pages and layouts

Pages opt into chrome by calling a wrapper at the bottom of the file, which sets `Component.getLayout` (consumed in `pages/_app.js`):

```js
DashboardLayoutWrapper(SomePage);
export default SomePage;
```

Wrappers live in `layouts/` (`dashboard/`, `parties.js`, `inventory/`, `settings/`, `browse-and-detail.js`, `manage-account.js`, `recycle-bin.js`) and all nest `ProtectedLayout` inside themselves.

Only pages that need SSR translations (currently `pages/login.tsx`) define `getServerSideProps` with `serverSideTranslations`; the rest load translations client-side over the HTTP backend from `public/locales/<locale>/translation.json`. `pageProps.fontName` picked in `getServerSideProps` selects the region/language font class applied in `_app.js`.

`pages/api/` is deliberately tiny: `firebase.ts` (server-side Firebase Remote Config, country-wise, read via `use-firestore.ts`), `encrypt.js`, `proxy-image.js`. Everything else talks to the external API at `NEXT_PUBLIC_API_URL`.

### i18n

Use `useTranslation` from `@/lib/next-i18next` (typed re-export), not from `next-i18next` directly. Locale is stored in the `i18next` cookie and drives both the UI language and the `Accept-Language` request header. Keys are flat in one `translation` namespace.

### Printing / PDF

Invoices and receipts support thermal (Bluetooth/USB over Web Serial — `context/thermal-print-context.js` with `@point-of-sale/receipt-printer-encoder` and `jsprintmanager`) and A4/PDF (`@react-pdf/renderer`, `react-to-print`) paths, with region-specific PDF fonts from `config/region/fonts.ts`.

## Conventions

- Files and folders are kebab-case; React components are PascalCase.
- Tailwind classes are merged through `cn()` in `utils.ts`, which uses an **extended** `tailwind-merge` config — use `cn`, not manual string concatenation.
- API payloads are snake_case; `snakeToCamelCase` in `utils.ts` converts at store boundaries. Both shapes exist in the codebase — check which side of the boundary you are on.
- `utils.ts` is a large shared grab-bag (date-range keywords, serial-number/prefix handling, fiscal year per country, barcode encoding, Excel sanitising). Check it before writing a new helper.
- `features/banner-and-ads/componentss/` is spelled with a double "s" — the path is real, and imports depend on it.
