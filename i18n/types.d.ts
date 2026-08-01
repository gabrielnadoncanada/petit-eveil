import type { formats } from "./formats";
import type { routing } from "./routing";

type Messages = typeof import("../messages/en/common.json") &
  typeof import("../messages/en/home.json") &
  typeof import("../messages/en/catalog.json") &
  typeof import("../messages/en/content.json") &
  typeof import("../messages/en/help.json") &
  typeof import("../messages/en/legal.json") &
  typeof import("../messages/en/account.json") &
  typeof import("../messages/en/demo.json");

/**
 * Wiring the English catalogue in as the shape of `Messages` is what turns a
 * typo — or a message that was never written — into a build error rather than
 * a `⚠️ Namespace.key` string shipped to a visitor. English is the reference
 * because it is the default locale; `scripts/check-messages.mjs` then proves
 * French and Spanish carry exactly the same keys.
 */
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: Messages;
    Formats: typeof formats;
  }
}
