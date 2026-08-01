/**
 * FAQ structure — which questions appear where. The questions and answers
 * themselves live in `Faq.entries.<key>` in `messages/`, so an entry reused by
 * both the short list and a themed section is translated exactly once.
 */

export const FAQ_ENTRY_KEYS = [
  "ages",
  "safety",
  "woodCare",
  "deliveryTimes",
  "returns",
  "origin",
  "colours",
  "paymentMethods",
  "modifyOrder",
  "giftCards",
  "taxes",
  "outsideQuebec",
  "trackOrder",
  "damaged",
  "accountRequired",
  "dataUse",
  "deleteAccount",
] as const;

export type FaqEntryKey = (typeof FAQ_ENTRY_KEYS)[number];

/** Short list shown on the product-adjacent pages (contact, home). */
export const GENERAL_FAQ_KEYS: FaqEntryKey[] = [
  "ages",
  "safety",
  "woodCare",
  "deliveryTimes",
  "returns",
];

/**
 * Full question set, grouped by theme for the dedicated `/faq` route. The ids
 * stay literal so `Faq.sections.<id>` is a checkable message key — and they
 * double as the anchor targets, identical in every language.
 */
export const FAQ_SECTIONS = [
  {
    id: "products",
    keys: ["ages", "safety", "woodCare", "origin", "colours"],
  },
  {
    id: "order",
    keys: ["paymentMethods", "modifyOrder", "giftCards", "taxes"],
  },
  {
    id: "shipping",
    keys: ["deliveryTimes", "returns", "outsideQuebec", "trackOrder", "damaged"],
  },
  {
    id: "account",
    keys: ["accountRequired", "dataUse", "deleteAccount"],
  },
] as const satisfies readonly { id: string; keys: readonly FaqEntryKey[] }[];
