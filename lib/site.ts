import type { AppPathname } from "@/i18n/routing";

export const SITE_NAME = "Petit Éveil Montessori";

export const COMPANY_NAME = "Petit Éveil Montessori";

export const CONTACT_EMAIL = "bonjour@petiteveilmontessori.ca";

export const RETURNS_EMAIL = "retours@petiteveilmontessori.ca";

export const CONTACT_PHONE = "514 555-0142";

export const CONTACT_PHONE_HREF = "tel:+15145550142";

export const INSTAGRAM_HANDLE = "@petiteveil.montessori";

/**
 * Postal address, written the way Canada Post expects it. An address is data,
 * not copy: it is not translated, in any language.
 */
export const WORKSHOP_ADDRESS = ["Longueuil (Québec)", "Canada"];

/**
 * A navigation entry carries a message *key*, never a label: the label is
 * resolved by the component from the `Nav` / `Footer` namespace. `hash` targets
 * a section id, which is why those ids are English and stable across locales.
 */
export type NavLink = {
  readonly key: string;
  readonly pathname: AppPathname;
  readonly params?: Readonly<Record<string, string>>;
  readonly query?: Readonly<Record<string, string>>;
  readonly hash?: string;
};

/**
 * Fallback navigation, used when the Shopify `main-menu` menu is unavailable.
 * Age-based collections mirror how the shop is merchandised; their handles are
 * Shopify identifiers and stay identical in every language.
 */
export const MAIN_MENU = [
  { key: "home", pathname: "/" },
  { key: "shop", pathname: "/shop" },
  { key: "age0to1", pathname: "/shop/[collection]", params: { collection: "0-1-an" } },
  { key: "age1to3", pathname: "/shop/[collection]", params: { collection: "1-3-ans" } },
  { key: "age3to6", pathname: "/shop/[collection]", params: { collection: "3-6-ans" } },
  { key: "about", pathname: "/about" },
  { key: "blog", pathname: "/blog" },
] as const satisfies readonly NavLink[];

export const FOOTER_COLUMNS = [
  {
    id: "shop",
    items: [
      { key: "shop.all", pathname: "/shop" },
      { key: "shop.new", pathname: "/shop", query: { sort: "latest-desc" } },
      { key: "shop.bestSellers", pathname: "/shop", query: { sort: "trending-desc" } },
      { key: "shop.gifts", pathname: "/shop/[collection]", params: { collection: "idees-cadeaux" } },
      { key: "shop.sale", pathname: "/shop/[collection]", params: { collection: "promotions" } },
    ],
  },
  {
    id: "help",
    items: [
      { key: "help.shipping", pathname: "/shipping-and-returns" },
      { key: "help.faq", pathname: "/faq" },
      { key: "help.orderTracking", pathname: "/order-tracking" },
      { key: "help.securePayments", pathname: "/secure-payments" },
      { key: "help.contact", pathname: "/contact" },
    ],
  },
  {
    id: "about",
    items: [
      { key: "about.story", pathname: "/about" },
      { key: "about.values", pathname: "/about", hash: "values" },
      { key: "about.criteria", pathname: "/about", hash: "criteria" },
      { key: "about.commitments", pathname: "/about", hash: "commitments" },
      { key: "about.blog", pathname: "/blog" },
    ],
  },
] as const satisfies readonly {
  id: "shop" | "help" | "about";
  items: readonly NavLink[];
}[];

export const LEGAL_LINKS = [
  { key: "legal.privacy", pathname: "/privacy-policy" },
  { key: "legal.terms", pathname: "/terms-and-conditions" },
  { key: "legal.accessibility", pathname: "/accessibility" },
] as const satisfies readonly NavLink[];

export const SOCIAL_LINKS = [
  { title: "Instagram", href: "https://www.instagram.com/petiteveil.montessori" },
  { title: "Facebook", href: "https://www.facebook.com/petiteveilmontessori" },
  { title: "Pinterest", href: "https://www.pinterest.com/petiteveilmontessori" },
];
