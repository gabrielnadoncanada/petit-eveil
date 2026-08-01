# Petit Éveil Montessori

Storefront for a Québécois Montessori shop, built on Next.js 16 (App Router,
Turbopack), Tailwind CSS 4 and shadcn (`base-nova` style, on Base UI).

The commerce architecture is derived from Vercel's Next.js Commerce starter; the
UI layer was rewritten on shadcn and restyled to the brand design system in
`moodboard/`.

## Getting started

```bash
pnpm install
pnpm dev
```

The shop runs on <http://localhost:3000> with **no configuration**: with no
Shopify credentials present, every data function falls back to the local demo
catalogue in `lib/demo/`, and the cart lives in a `demoCart` cookie. The whole
storefront — browsing, filtering, variants, cart, checkout redirect — is
exercisable before a store exists.

## Connecting Shopify

Copy `.env.example` to `.env.local` and fill in:

| Variable | Purpose |
| --- | --- |
| `SHOPIFY_STORE_DOMAIN` | `your-shop.myshopify.com` |
| `SHOPIFY_STOREFRONT_ACCESS_TOKEN` | Storefront API token |
| `SHOPIFY_REVALIDATION_SECRET` | Shared secret for the webhooks hitting `/api/revalidate` |

As soon as both of the first two are set, `isShopifyConfigured` flips and every
page reads from the real store instead. Nothing else has to change.

Customer accounts (`/compte`, `/compte/connexion`, `/compte/inscription`,
`/compte/mot-de-passe-oublie`) talk to the Storefront customer mutations
directly and only work once the store is connected; without it they say so
rather than pretending to sign anyone in. The access token is kept in an
httpOnly `customerAccessToken` cookie.

Two conventions the shop needs to honour for the UI to light up fully:

- **Facets** — sidebar filters read product tags shaped as `group:value`
  (`age:18-24-mois`, `matiere:bois`, `categorie:vie-pratique`,
  `dev:autonomie`). The groups are declared in `lib/filters.ts`.
- **Ratings** — star ratings come from the `reviews.rating` and
  `reviews.rating_count` metafields written by a reviews app. Without them the
  stars simply do not render. Individual review bodies are not exposed by the
  Storefront API: `getProductReviews` returns demo data only, and is the seam to
  wire a reviews provider into.

## Blog

Articles are **not** in Shopify — they live in the repo as MDX under
`content/blog/`, compiled by [Content Collections](https://content-collections.dev)
(`content-collections.ts`). Adding a post means adding a file:

```mdx
---
title: Titre de l'article
excerpt: Résumé affiché sur la liste et dans les métadonnées.
publishedAt: 2026-06-18
author: Camille Fortin
image: /demo/blocs-empilage-1.svg
imageAlt: Description de l'image
tags:
  - Aménagement
draft: false        # optional — a draft never reaches the site
---
```

The file name becomes the URL (`/blog/<nom-du-fichier>`), so renaming a title
never breaks a link. Reading time is computed at build time, and `tags` drive
the theme filter on `/blog`.

## Layout

```
app/                    routes: home, /search, /search/[collection],
                        /product/[handle], /cart, /blog, /blog/[handle],
                        /a-propos, /faq, /nous-contacter,
                        /livraison-et-retours, /suivi-de-commande,
                        /paiements-securises,
                        /politique-de-confidentialite, /conditions-generales,
                        /accessibilite, /compte (+ /connexion, /inscription,
                        /mot-de-passe-oublie), /[page] (Shopify Pages)
content/blog/           MDX articles compiled by Content Collections
components/ui/          shadcn primitives
components/account/     account shell, login and password-reset forms, actions
components/blog/        article card and MDX body renderer
components/contact/     contact form
components/legal/       shared shell for the three legal routes
components/cart/        cart context, server actions, drawer and cart page
components/product/     card, grid, gallery, variant selector, buy box, reviews
components/search/      facets, active-filter chips, sort
components/sections/    hero, categories, values, testimonials, newsletter, FAQ
lib/shopify/            Storefront API client, queries, mutations, types
lib/blog.ts             article lookup, theme filter, related posts
lib/demo/               local catalogue and cookie cart used without Shopify
moodboard/              style guide and page mockups — the design source of truth
```

## Design system

Tokens live in `app/globals.css` and follow `moodboard/style-guide.png`: warm
cream background, dark olive primary, terracotta for commerce CTAs, Playfair
Display for display type and Poppins for UI, with a 12 px radius base giving
16 px cards / 12 px buttons / 10 px inputs.

Product imagery under `public/demo/` is placeholder artwork generated in brand
colours — replace it with real photography (see `moodboard/image_prompt.txt` for
the art direction) when the catalogue is real. Article covers point at the same
folder.

Two conventions worth knowing when editing French copy:

- Write the apostrophe as `’`, never as `&apos;`. Beyond being the correct
  French glyph, the current SWC build drops the leading space of any JSX text
  node containing an HTML entity, which silently glues words together.
- Dates go through `formatDate`, which formats in UTC by default because most
  values are calendar dates. Pass `{ timeZone: SHOP_TIME_ZONE }` for real
  timestamps such as an order date.

## Scripts

```bash
pnpm dev      # dev server
pnpm build    # production build + type check
pnpm lint     # eslint
```
