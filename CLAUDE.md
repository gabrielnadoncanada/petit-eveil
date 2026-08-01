# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev         # dev server on :3000 (Turbopack)
pnpm build       # production build — runs i18n:check, then the type check
pnpm lint        # eslint
pnpm i18n:check  # message parity + article parity across the three locales
```

There is no test suite. `pnpm build` is the only gate that catches type errors, so
run it (not just `tsc`) before declaring work done.

Only one `next dev` may run at a time; it refuses to start otherwise and prints
the PID to kill. If Content Collections output looks truncated or the dev server
serves stale JSX, delete `.next` and `.content-collections` and restart.

## Language

- Identifiers, comments, filenames, message keys, folder names under `app/`:
  **English**.
- User-facing copy lives in `messages/<locale>/*.json` — **never** in a
  component. Three locales: `en` (default, no prefix), `fr` (Québec French),
  `es`.

### The three gates

Nothing enforces "the site is translated" on its own; three checks do, and each
catches what the other two cannot:

1. **The type checker** — `i18n/types.d.ts` declares the English catalogue as
   `AppConfig["Messages"]`, so a key that does not exist is a build error.
2. **`pnpm i18n:check`** — proves `fr` and `es` hold exactly the same keys as
   `en`, with the same ICU placeholders, and that every blog article exists in
   all three languages or is a draft. Runs as part of `pnpm build`.
3. **`react/jsx-no-literals`** — a sentence written straight into JSX never
   becomes a key at all, so the other two would never see it.

A message key must be **statically literal** at the call site: a template
literal only compiles when its interpolated part is a literal union. That is
why `lib/site.ts`, `lib/filters.ts` and the section components store *full*
keys (`"shop.all"`, `"groups.age.0-12-mois"`) instead of composing them from a
group id and an option id.

Only an object whose values are **all strings** works as a namespace:
`useTranslations("Contact.form")` fails because `form` contains `subjects`.
Read from the parent namespace and keep the prefix on the key.

## Internationalisation

`i18n/routing.ts` is the single source of truth: locales, BCP 47 tags for
`Intl`, and `pathnames` — the map from the folder under `app/[locale]` to what
a visitor actually sees. English is the base language and carries **no prefix**;
French and Spanish do (`/shop`, `/fr/boutique`, `/es/tienda`).

- Import `Link`, `redirect`, `usePathname`, `useRouter` from
  `@/i18n/navigation`, never from `next/link` / `next/navigation`. An href is
  written as the internal pathname (`/about`) and resolved per locale.
- Menus are the one exception: some entries carry a fragment (`#values`), which
  the typed href has no room for, so they go through `navHref` in `lib/nav.ts`.
- **Every page calls `setRequestLocale(locale)`** and exports
  `generateStaticParams`. Without it next-intl reaches for `headers()` and opts
  the route out of static rendering.
- Anything reading `useSearchParams` — the language switcher — must sit behind a
  `<Suspense>` boundary for the same reason.
- The switcher changes locale **in place**: it reads the internal pathname, the
  route params and the search params, so filters and sort order survive.

### Language is not market

`lib/market.ts` holds currency, tax rate, time zone and shipping rates. None of
it may ever be keyed on a locale: an anglophone in Montréal still pays CAD with
Québec tax. Only the *presentation* changes — `formatPrice` takes the locale as
a **required** argument, so a caller cannot silently fall back to French.

### Slugs and identifiers

Shopify handles, facet values (`age:18-24-mois`), sort slugs (`price-asc`) and
query parameter names are data, identical in the three languages. That is what
lets a visitor switch language without losing their filters. Blog slugs *are*
translated, so articles are tied together by a `translationKey` in the front
matter — `hreflang` and the sitemap resolve alternates through it.

`hreflang` uses bare language codes (`fr`, not `fr-CA`): there is one variant
per language, so `fr-CA` would wrongly tell Google the page is for Canada only.
The regional tags in `localeTags` exist for `Intl` formatting alone.

## Architecture

Next.js 16 App Router + Tailwind 4 + shadcn. Commerce architecture derived from
Vercel's Next.js Commerce; the UI layer was rewritten on shadcn and restyled to
`moodboard/`.

### The demo/Shopify seam

`lib/shopify/index.ts` exports `isShopifyConfigured` (true when both
`SHOPIFY_STORE_DOMAIN` and `SHOPIFY_STOREFRONT_ACCESS_TOKEN` are set). **Every
data function early-returns demo data when it is false**, so the whole storefront
is browsable with no credentials.

Demo data lives in `lib/demo/` and returns the *same shapes* as the Shopify
functions. Pages must stay provider-agnostic: never branch on
`isShopifyConfigured` in a page except to explain that a feature needs a store
(see `app/[locale]/[page]/page.tsx`, `app/[locale]/account/page.tsx`).

`lib/demo/catalog.ts` holds prices, handles, tags and images; every word lives
in `messages/<locale>/demo.json`, which is why its accessors are async. A
configured store gets its catalogue translated by Shopify instead, through the
`@inContext(language:, country:)` directive that `shopifyFetch({ localized: true })`
injects — that directive is the only seam through which product copy arrives
translated.

Customer accounts are the one exception — they have no demo equivalent. Those
actions check `isShopifyConfigured` and say so rather than faking a session.

Two conventions a real shop must honour:

- **Facets** — sidebar filters read product tags shaped `group:value`
  (`age:18-24-mois`, `matiere:bois`). Groups declared in `lib/filters.ts`.
- **Ratings** — stars come from `reviews.rating` / `reviews.rating_count`
  metafields. Absent ⇒ stars simply do not render. Individual review bodies are
  not exposed by the Storefront API; `getProductReviews` returns demo data only
  and is the seam for a reviews provider.

### Blog

Articles are **not** Shopify content. They are MDX in `content/blog/<locale>/`,
compiled by Content Collections (`content-collections.ts`, wired through
`withContentCollections` in `next.config.ts`). `lib/blog.ts` is the only access
point — every accessor takes a locale, filters drafts, sorts newest-first, and
resolves related posts.

The **file name is the URL**; renaming a title never breaks a link. Slugs are
translated, so `translationKey` in the front matter is what ties the language
versions together. An article must exist in all three languages or be a draft —
`scripts/check-articles.mjs` enforces it. Reading time is computed in the
transform. `schema` must be a Standard Schema object (zod) — the `(z) => ({...})`
callback form was removed in Content Collections 0.15.

### Cart

`components/cart/cart-context.tsx` holds the optimistic reducer **and** the
drawer's open state.

**The cart is loaded from the browser, not from the layout.** Reading the
cookie on the server marks every route dynamic, which would cost the whole
storefront its static rendering — for a value that is per-visitor and never
indexed. `CartProvider` therefore calls the `readCart` server action from an
effect on mount. That is the one place in the app that sets state from an
effect, and it is the case the rule was never about: synchronising with an
external store. Two alternatives were tried and are worse — a promise built in
a state initialiser either renders an empty cart on the server while the client
suspends (hydration mismatch, React #418) or never resolves during the
prerender (the response never closes).

Because the cart no longer travels through the router, **`refresh()` cannot
update it**. Every mutation awaits its server action and then calls
`refreshCart()` from the same handler:

```tsx
optimisticUpdate(merchandiseId, "delete");
setMessage((await removeItem(null, merchandiseId)) ?? null);
refreshCart();
```

Forgetting the `refreshCart()` leaves the badge showing an optimistic value
that silently reverts on the next render.

Demo cart is a `demoCart` cookie storing only `{merchandiseId, quantity}[]`,
rebuilt from the demo catalogue on read. The Québec tax rate lives in
`lib/market.ts`.

Checkout is hosted by Shopify, so `redirectToCheckout` appends `?locale=` — the
one place a shopper would otherwise switch language mid-purchase.

### Static rendering

`cacheComponents` is on: every route is a **partial prerender** (`◐`) — a shell
built at compile time with the per-visitor parts streamed in. 194 pages are
prerendered, three languages included.

What that costs, and what it buys, is a single rule: **anything per-request
must sit behind a `<Suspense>` boundary**, or the whole page falls back to
being rendered on demand. In practice that means:

- `useSearchParams` — the language switcher, the buy box's variant selector.
- `usePathname` on a dynamic route — the nav's "you are here" mark.
- `cookies()` — the account page's session read.
- `searchParams` — the blog's theme filter.
- `new Date()` — the footer's copyright year, which is a client component.
- Server-action forms — the three account forms.

`/[locale]/[page]` is the one route with no static shell of its own: its handle
comes from the Shopify CMS, so there is no set of params to prerender. Its body
is wrapped and `params` is deliberately **not** awaited in the page function —
touching it there would make the shared shell per-request too.

`generateStaticParams` on the product and collection routes uses
`getProductHandles()` / `getCollectionHandles()`, which are deliberately
unlocalised: it runs at build time, where there is no request and therefore no
active locale.

## shadcn is on Base UI, not Radix

The installed style is `base-nova`. This changes the API of every primitive:

- `render={<Link href="…" />}` instead of `asChild`. When the render target is
  not a native `<button>`, also pass `nativeButton={false}` or Base UI logs a
  console error.
- State attributes are `data-checked` / `data-active`.
- Toasts come from `createToastManager`; `Toaster` already contains the provider
  and portal, so it *wraps* the app in `app/[locale]/layout.tsx` rather than
  sitting beside it.
- `SelectValue` needs children-as-function to map a raw value to its label.

## Two traps that bite silently

**Never write `&apos;` (or any HTML entity) in JSX.** The current SWC build drops
the leading whitespace of a text node containing an entity, gluing words
together — `<strong>X</strong> — y` renders as `X— y`. Use the typographic
apostrophe `’` directly, which is also correct French — and, in a message, it
avoids ICU reading a straight `'` as an escape character.

**Dates go through `useFormatter().dateTime(d, "long")`**, whose named formats
live in `i18n/formats.ts`. `long` and `monthYear` render in UTC because most
values are calendar dates (`"2026-06-18"` parses as UTC midnight and would
display as 17 June otherwise); use `instant` for a real timestamp such as an
order date, which belongs to the shop's time zone.

Also: `tsconfig` targets ES2017, so the regex `s` flag is a build error — use
`[\s\S]` instead.

## Design system

Tokens in `app/globals.css` follow `moodboard/style-guide.png`. `--radius: 12px`
yields the guide's 16 px cards / 12 px buttons / 10 px inputs. `--accent` is
deliberately a neutral cream, not terracotta, so shadcn hover states stay calm.
Brand colours are exposed as `--color-*` through `@theme inline` (`bg-terracotta`,
`text-sage`, …).

`moodboard/` holds the style guide plus mockups for home, collection, product and
cart — it is the design source of truth. `public/demo/*.svg` is generated
placeholder artwork, not photography.

Base styles set `h1`–`h3` in the display face (Playfair) at the guide's exact
scale (48/56, 32/40, 24/32) and the body at 16/26. Components that render a
heading in a UI context — accordion triggers, product-card titles — must opt back
out with `font-sans`.

The guide's three buttons map to Button variants: `default` (olive, "Primaire"),
`ctaOutline` (terracotta border + text, "Secondaire") and `outline` (neutral,
"Contour"). `cta` is the terracotta fill used for commerce actions — checkout,
buy now, hero. Do not hand-roll terracotta classes on a Button.

German and Spanish run 20–30 % longer than French. When adding a component,
check the longest of the three labels at 360 px before calling it done.

## Known gaps

Newsletter, contact form and the promo-code field are front-end only. Shipping
rates, delays, return fees, phone numbers and the legal pages' `LAST_UPDATED`
dates are plausible placeholders that must be replaced with real values before
launch.

The three catalogues were written by one author and have not been reviewed by
native speakers. The legal, privacy and accessibility pages in particular should
be read by someone who owns the wording in that language before launch — a
mistranslated warranty clause is a liability, not a typo.
