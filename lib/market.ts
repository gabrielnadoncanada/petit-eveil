/**
 * Market settings — deliberately separate from language.
 *
 * The shop sells from Québec in Canadian dollars and charges Québec sales tax
 * no matter which of the three languages a visitor reads. An anglophone in
 * Montréal must not be switched to USD because they picked English, so nothing
 * in here may ever be keyed on a locale.
 *
 * Copy that *describes* these values (`"Free shipping over $75"`) belongs in
 * `messages/`, which interpolates them.
 */

export const CURRENCY_CODE = "CAD";

export const SHOP_COUNTRY = "CA";

/**
 * Time zone of the shop. Pass it when formatting a real timestamp — an order
 * placed at 20 h in Montréal must not read as the next day.
 */
export const SHOP_TIME_ZONE = "America/Toronto";

/** Order subtotal, in CAD, above which shipping is offered. */
export const FREE_SHIPPING_THRESHOLD = 75;

/** GST 5 % + QST 9.975 %. */
export const SALES_TAX_RATE = 0.14975;

/** Flat return fee deducted from a refund, in CAD. */
export const RETURN_FEE = 9.95;

/**
 * Shipping zones. `id` names the label in `Shipping.destinations`; the amount
 * and the delay are market data, identical in the three languages — only their
 * presentation changes. Placeholder rates: replace before launch.
 */
export const SHIPPING_ZONES: { id: string; cost: number }[] = [
  { id: "montreal", cost: 9.95 },
  { id: "quebec", cost: 12.95 },
  { id: "ontarioMaritimes", cost: 15.95 },
  { id: "westTerritories", cost: 19.95 },
];
