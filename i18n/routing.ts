import { defineRouting } from "next-intl/routing";

export const locales = ["en", "fr", "es"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale = "en" satisfies Locale;

/**
 * BCP 47 tags used for `<html lang>`, `hreflang` and every `Intl` formatter.
 * The shop is Québécois, so French is `fr-CA` — that is what makes `34,90 $`
 * render with the sign after the amount instead of before it.
 */
export const localeTags: Record<Locale, string> = {
  en: "en-CA",
  fr: "fr-CA",
  es: "es-MX",
};

/** Language names written in their own language, for the language switcher. */
export const localeNames: Record<Locale, string> = {
  en: "English",
  fr: "Français",
  es: "Español",
};

/**
 * Every route the storefront owns, keyed by its *internal* pathname — which is
 * the folder name under `app/[locale]`, always English per the repo's
 * filename convention. The values are what a visitor actually sees.
 *
 * Dynamic segments (`[handle]`, `[collection]`, `[page]`) carry Shopify or MDX
 * handles: they are data identifiers, not UI copy, so only the surrounding
 * segments are translated. Translating a product handle is Shopify Markets'
 * job, not the router's.
 */
export const pathnames = {
  "/": "/",

  "/shop": {
    en: "/shop",
    fr: "/boutique",
    es: "/tienda",
  },
  "/shop/[collection]": {
    en: "/shop/[collection]",
    fr: "/boutique/[collection]",
    es: "/tienda/[collection]",
  },
  "/product/[handle]": {
    en: "/product/[handle]",
    fr: "/produit/[handle]",
    es: "/producto/[handle]",
  },
  "/cart": {
    en: "/cart",
    fr: "/panier",
    es: "/carrito",
  },

  "/blog": "/blog",
  "/blog/[handle]": "/blog/[handle]",

  "/about": {
    en: "/about",
    fr: "/a-propos",
    es: "/nosotros",
  },
  "/contact": {
    en: "/contact",
    fr: "/nous-contacter",
    es: "/contacto",
  },
  "/faq": {
    en: "/faq",
    fr: "/faq",
    es: "/preguntas-frecuentes",
  },
  "/shipping-and-returns": {
    en: "/shipping-and-returns",
    fr: "/livraison-et-retours",
    es: "/envios-y-devoluciones",
  },
  "/order-tracking": {
    en: "/order-tracking",
    fr: "/suivi-de-commande",
    es: "/seguimiento-de-pedido",
  },
  "/secure-payments": {
    en: "/secure-payments",
    fr: "/paiements-securises",
    es: "/pagos-seguros",
  },
  "/privacy-policy": {
    en: "/privacy-policy",
    fr: "/politique-de-confidentialite",
    es: "/politica-de-privacidad",
  },
  "/terms-and-conditions": {
    en: "/terms-and-conditions",
    fr: "/conditions-generales",
    es: "/condiciones-generales",
  },
  "/accessibility": {
    en: "/accessibility",
    fr: "/accessibilite",
    es: "/accesibilidad",
  },

  "/account": {
    en: "/account",
    fr: "/compte",
    es: "/cuenta",
  },
  "/account/login": {
    en: "/account/login",
    fr: "/compte/connexion",
    es: "/cuenta/iniciar-sesion",
  },
  "/account/register": {
    en: "/account/register",
    fr: "/compte/inscription",
    es: "/cuenta/crear-cuenta",
  },
  "/account/forgot-password": {
    en: "/account/forgot-password",
    fr: "/compte/mot-de-passe-oublie",
    es: "/cuenta/contrasena-olvidada",
  },

  // Shopify CMS pages: the handle comes from the store, so it is the same in
  // every language until the merchant translates it in Shopify.
  "/[page]": "/[page]",
} as const;

export type AppPathname = keyof typeof pathnames;

export const routing = defineRouting({
  locales,
  defaultLocale,
  // English is the base language and gets no prefix; `/fr` and `/es` do.
  localePrefix: "as-needed",
  // A visitor's cookie decides, never `Accept-Language` alone — an automatic
  // redirect would otherwise override an explicit choice and show crawlers a
  // single language.
  localeDetection: true,
  pathnames,
});
