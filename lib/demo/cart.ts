import { cookies } from "next/headers";

import { CURRENCY_CODE, SALES_TAX_RATE } from "@/lib/market";
import type { Cart, CartItem } from "@/lib/shopify/types";

import { demoProducts } from "./catalog";

/**
 * Cookie-backed cart used in demo mode. Only variant ids and quantities are
 * persisted; everything else is rebuilt from the local catalogue on read, which
 * keeps the cookie well under the 4 KB browser limit.
 */

const DEMO_CART_COOKIE = "demoCart";

/** GST 5 % + QST 9.975 %, the rates that apply to a Québec-based shop. */


type StoredLine = { merchandiseId: string; quantity: number };

function money(amount: number) {
  return { amount: amount.toFixed(2), currencyCode: CURRENCY_CODE };
}

async function readLines(): Promise<StoredLine[]> {
  const raw = (await cookies()).get(DEMO_CART_COOKIE)?.value;

  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.flatMap((entry): StoredLine[] => {
      if (
        typeof entry === "object" &&
        entry !== null &&
        typeof (entry as StoredLine).merchandiseId === "string" &&
        typeof (entry as StoredLine).quantity === "number"
      ) {
        const line = entry as StoredLine;
        return line.quantity > 0 ? [line] : [];
      }
      return [];
    });
  } catch {
    return [];
  }
}

async function writeLines(lines: StoredLine[]) {
  (await cookies()).set(DEMO_CART_COOKIE, JSON.stringify(lines), {
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
  });
}

async function findVariant(merchandiseId: string) {
  for (const product of await demoProducts()) {
    const variant = product.variants.find((entry) => entry.id === merchandiseId);
    if (variant) {
      return { product, variant };
    }
  }
  return undefined;
}

async function buildCart(lines: StoredLine[]): Promise<Cart> {
  const items: CartItem[] = [];

  for (const line of lines) {
    const match = await findVariant(line.merchandiseId);
    if (!match) continue;

    const { product, variant } = match;
    const lineTotal = Number.parseFloat(variant.price.amount) * line.quantity;

    items.push({
      // Shopify line ids are opaque; reusing the variant id is enough here
      // because a variant can only appear once in the cart.
      id: `demo-line-${variant.id}`,
      quantity: line.quantity,
      cost: { totalAmount: money(lineTotal) },
      merchandise: {
        id: variant.id,
        title: variant.title,
        selectedOptions: variant.selectedOptions,
        product: {
          id: product.id,
          handle: product.handle,
          title: product.title,
          featuredImage: product.featuredImage,
        },
      },
    });
  }

  const subtotal = items.reduce(
    (total, item) => total + Number.parseFloat(item.cost.totalAmount.amount),
    0
  );
  const tax = subtotal * SALES_TAX_RATE;

  return {
    id: "demo-cart",
    checkoutUrl: "/cart",
    cost: {
      subtotalAmount: money(subtotal),
      totalTaxAmount: money(tax),
      totalAmount: money(subtotal + tax),
    },
    lines: items,
    totalQuantity: items.reduce((total, item) => total + item.quantity, 0),
  };
}

export async function demoGetCart(): Promise<Cart | undefined> {
  const lines = await readLines();
  return lines.length ? await buildCart(lines) : undefined;
}

export async function demoCreateCart(): Promise<Cart> {
  return await buildCart([]);
}

export async function demoAddToCart(
  incoming: { merchandiseId: string; quantity: number }[]
): Promise<Cart> {
  const lines = await readLines();

  for (const line of incoming) {
    const existing = lines.find(
      (entry) => entry.merchandiseId === line.merchandiseId
    );

    if (existing) {
      existing.quantity += line.quantity;
    } else {
      lines.push({ ...line });
    }
  }

  await writeLines(lines);
  return await buildCart(lines);
}

export async function demoRemoveFromCart(lineIds: string[]): Promise<Cart> {
  const lines = (await readLines()).filter(
    (line) => !lineIds.includes(`demo-line-${line.merchandiseId}`)
  );

  await writeLines(lines);
  return await buildCart(lines);
}

export async function demoUpdateCart(
  updates: { id: string; merchandiseId: string; quantity: number }[]
): Promise<Cart> {
  let lines = await readLines();

  for (const update of updates) {
    const existing = lines.find(
      (line) => line.merchandiseId === update.merchandiseId
    );

    if (existing) {
      existing.quantity = update.quantity;
    } else if (update.quantity > 0) {
      lines.push({
        merchandiseId: update.merchandiseId,
        quantity: update.quantity,
      });
    }
  }

  lines = lines.filter((line) => line.quantity > 0);

  await writeLines(lines);
  return await buildCart(lines);
}
